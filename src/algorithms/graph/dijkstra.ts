import { Action, Node, Edge } from '../../types';

interface PriorityQueueItem {
  nodeId: string;
  distance: number;
}

export function generateDijkstraActions(nodes: Node[], edges: Edge[], startNodeId: string, targetNodeId?: string): Action[] {
  const actions: Action[] = [];
  const distances: { [key: string]: number } = {};
  const parents: { [key: string]: string | null } = {};
  const visited = new Set<string>();
  const priorityQueue: PriorityQueueItem[] = [];
  let relaxations = 0;
  let pqOperations = 0;
  let nodesSettled = 0;
  
  // Initialize distances
  nodes.forEach(node => {
    distances[node.id] = node.id === startNodeId ? 0 : Infinity;
    parents[node.id] = null;
  });
  
  // Add start node to priority queue
  priorityQueue.push({ nodeId: startNodeId, distance: 0 });
  pqOperations++;
  
  actions.push({
    type: 'highlight',
    payload: { 
      type: 'dijkstra-start',
      startNode: startNodeId,
      targetNode: targetNodeId,
      totalNodes: nodes.length
    },
    description: `Starting Dijkstra's algorithm from node ${startNodeId}${targetNodeId ? ` to find shortest path to ${targetNodeId}` : ' to find shortest paths to all nodes'}`
  });
  
  actions.push({
    type: 'set-distance',
    payload: { 
      nodeId: startNodeId,
      distance: 0,
      type: 'initialization'
    },
    description: `Initializing distance to start node ${startNodeId} as 0`
  });
  
  while (priorityQueue.length > 0) {
    // Sort priority queue to get minimum distance node
    priorityQueue.sort((a, b) => a.distance - b.distance);
    const current = priorityQueue.shift()!;
    pqOperations++;
    
    actions.push({
      type: 'highlight',
      payload: { 
        type: 'extract-min',
        nodeId: current.nodeId,
        distance: current.distance,
        pqSize: priorityQueue.length,
        pqOperations
      },
      description: `Extracting node ${current.nodeId} with minimum distance ${current.distance} from priority queue`
    });
    
    // Skip if we've already processed this node with a better distance
    if (current.distance > distances[current.nodeId]) {
      actions.push({
        type: 'highlight',
        payload: { 
          type: 'skip-outdated',
          nodeId: current.nodeId,
          oldDistance: current.distance,
          currentDistance: distances[current.nodeId]
        },
        description: `Skipping outdated entry for node ${current.nodeId} (distance ${current.distance} > current ${distances[current.nodeId]})`
      });
      continue;
    }
    
    // Mark node as visited/settled
    if (!visited.has(current.nodeId)) {
      visited.add(current.nodeId);
      nodesSettled++;
      
      actions.push({
        type: 'visit',
        payload: { 
          nodeId: current.nodeId,
          distance: current.distance,
          nodesSettled,
          type: 'settle'
        },
        description: `Settling node ${current.nodeId} with final shortest distance ${current.distance}`
      });
      
      // Early termination if we reached the target
      if (targetNodeId && current.nodeId === targetNodeId) {
        actions.push({
          type: 'highlight',
          payload: { 
            type: 'target-reached',
            targetNode: targetNodeId,
            shortestDistance: distances[targetNodeId],
            nodesSettled
          },
          description: `Target node ${targetNodeId} reached with shortest distance ${distances[targetNodeId]}`
        });
        break;
      }
      
      // Get neighbors
      const neighborEdges = edges.filter(edge => 
        edge.from === current.nodeId || edge.to === current.nodeId
      );
      
      actions.push({
        type: 'highlight',
        payload: { 
          type: 'explore-neighbors',
          nodeId: current.nodeId,
          neighborsCount: neighborEdges.length
        },
        description: `Exploring ${neighborEdges.length} neighbors of node ${current.nodeId}`
      });
      
      // Relax edges
      neighborEdges.forEach(edge => {
        const neighborId = edge.from === current.nodeId ? edge.to : edge.from;
        const weight = edge.weight || 1;
        
        if (!visited.has(neighborId)) {
          const newDistance = distances[current.nodeId] + weight;
          
          actions.push({
            type: 'relax',
            payload: { 
              from: current.nodeId,
              to: neighborId,
              weight,
              currentDistance: distances[neighborId],
              newDistance,
              improvement: newDistance < distances[neighborId]
            },
            description: `Relaxing edge ${current.nodeId} → ${neighborId} (weight: ${weight}): ${distances[current.nodeId]} + ${weight} = ${newDistance}`
          });
          
          if (newDistance < distances[neighborId]) {
            relaxations++;
            distances[neighborId] = newDistance;
            parents[neighborId] = current.nodeId;
            
            // Add to priority queue
            priorityQueue.push({ nodeId: neighborId, distance: newDistance });
            pqOperations++;
            
            actions.push({
              type: 'set-distance',
              payload: { 
                nodeId: neighborId,
                distance: newDistance,
                parentId: current.nodeId,
                relaxations,
                type: 'improvement'
              },
              description: `Improved distance to node ${neighborId}: ${distances[neighborId] === Infinity ? '∞' : 'previous'} → ${newDistance} (via ${current.nodeId})`
            });
            
            actions.push({
              type: 'set-parent',
              payload: { 
                nodeId: neighborId,
                parentId: current.nodeId
              },
              description: `Updated parent of node ${neighborId} to ${current.nodeId}`
            });
          } else {
            actions.push({
              type: 'highlight',
              payload: { 
                type: 'no-improvement',
                from: current.nodeId,
                to: neighborId,
                currentDistance: distances[neighborId],
                proposedDistance: newDistance
              },
              description: `No improvement for node ${neighborId}: current distance ${distances[neighborId]} ≤ proposed ${newDistance}`
            });
          }
        } else {
          actions.push({
            type: 'highlight',
            payload: { 
              type: 'already-settled',
              nodeId: neighborId,
              distance: distances[neighborId]
            },
            description: `Node ${neighborId} already settled with distance ${distances[neighborId]}`
          });
        }
      });
    }
  }
  
  // Construct shortest path if target specified
  if (targetNodeId && distances[targetNodeId] !== Infinity) {
    const path: string[] = [];
    let current = targetNodeId;
    
    while (current !== null) {
      path.unshift(current);
      current = parents[current];
    }
    
    actions.push({
      type: 'highlight',
      payload: { 
        type: 'shortest-path',
        path,
        distance: distances[targetNodeId],
        pathLength: path.length - 1
      },
      description: `Shortest path from ${startNodeId} to ${targetNodeId}: ${path.join(' → ')} (distance: ${distances[targetNodeId]})`
    });
  }
  
  // Final results
  const reachableNodes = nodes.filter(node => distances[node.id] !== Infinity);
  const unreachableNodes = nodes.filter(node => distances[node.id] === Infinity);
  
  actions.push({
    type: 'highlight',
    payload: { 
      type: 'dijkstra-complete',
      relaxations,
      pqOperations,
      nodesSettled,
      reachableNodes: reachableNodes.length,
      unreachableNodes: unreachableNodes.length,
      distances: { ...distances },
      parents: { ...parents }
    },
    description: `Dijkstra's algorithm completed: ${relaxations} relaxations, ${pqOperations} PQ operations, ${nodesSettled} nodes settled`
  });
  
  return actions;
}

export function getDijkstraMetrics(actions: Action[]) {
  let relaxations = 0;
  let pqOperations = 0;
  let nodesSettled = 0;
  let pathLength = 0;
  
  actions.forEach(action => {
    if (action.type === 'relax' && action.payload.improvement) {
      relaxations++;
    } else if (action.type === 'highlight' && action.payload.pqOperations) {
      pqOperations = action.payload.pqOperations;
    } else if (action.type === 'visit' && action.payload.type === 'settle') {
      nodesSettled = action.payload.nodesSettled || nodesSettled + 1;
    } else if (action.type === 'highlight' && action.payload.type === 'shortest-path') {
      pathLength = action.payload.pathLength;
    }
  });
  
  return { relaxations, pqOperations, nodesSettled, pathLength };
}