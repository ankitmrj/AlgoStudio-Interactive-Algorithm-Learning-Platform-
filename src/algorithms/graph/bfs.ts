import { Action, Node, Edge } from '../../types';

export function generateBFSActions(nodes: Node[], edges: Edge[], startNodeId: string): Action[] {
  const actions: Action[] = [];
  const visited = new Set<string>();
  const queue: string[] = [];
  const distances: { [key: string]: number } = {};
  const parents: { [key: string]: string | null } = {};
  let visits = 0;
  let queueOperations = 0;
  let currentLevel = 0;
  
  // Initialize distances and parents
  nodes.forEach(node => {
    distances[node.id] = Infinity;
    parents[node.id] = null;
  });
  
  // Start BFS
  distances[startNodeId] = 0;
  queue.push(startNodeId);
  queueOperations++;
  
  actions.push({
    type: 'highlight',
    payload: { 
      type: 'bfs-start',
      startNode: startNodeId,
      queueSize: queue.length
    },
    description: `Starting BFS from node ${startNodeId}`
  });
  
  actions.push({
    type: 'enqueue',
    payload: { 
      nodeId: startNodeId,
      queue: [...queue],
      distance: 0,
      queueOperations
    },
    description: `Enqueuing start node ${startNodeId} with distance 0`
  });
  
  while (queue.length > 0) {
    const currentNodeId = queue.shift()!;
    queueOperations++;
    
    actions.push({
      type: 'dequeue',
      payload: { 
        nodeId: currentNodeId,
        queue: [...queue],
        queueOperations
      },
      description: `Dequeuing node ${currentNodeId} for processing`
    });
    
    if (!visited.has(currentNodeId)) {
      visited.add(currentNodeId);
      visits++;
      
      actions.push({
        type: 'visit',
        payload: { 
          nodeId: currentNodeId,
          distance: distances[currentNodeId],
          level: distances[currentNodeId],
          visits,
          visitOrder: visits
        },
        description: `Visiting node ${currentNodeId} at distance ${distances[currentNodeId]} (visit #${visits})`
      });
      
      // Get neighbors
      const neighbors = edges
        .filter(edge => edge.from === currentNodeId || edge.to === currentNodeId)
        .map(edge => edge.from === currentNodeId ? edge.to : edge.from)
        .filter(neighborId => !visited.has(neighborId));
      
      actions.push({
        type: 'highlight',
        payload: { 
          type: 'explore-neighbors',
          nodeId: currentNodeId,
          neighbors,
          neighborsCount: neighbors.length
        },
        description: `Exploring ${neighbors.length} unvisited neighbors of node ${currentNodeId}`
      });
      
      // Process each neighbor
      neighbors.forEach(neighborId => {
        if (!visited.has(neighborId) && !queue.includes(neighborId)) {
          distances[neighborId] = distances[currentNodeId] + 1;
          parents[neighborId] = currentNodeId;
          queue.push(neighborId);
          queueOperations++;
          
          actions.push({
            type: 'enqueue',
            payload: { 
              nodeId: neighborId,
              parentId: currentNodeId,
              distance: distances[neighborId],
              queue: [...queue],
              queueOperations
            },
            description: `Enqueuing neighbor ${neighborId} with distance ${distances[neighborId]} (parent: ${currentNodeId})`
          });
          
          actions.push({
            type: 'set-distance',
            payload: { 
              nodeId: neighborId,
              distance: distances[neighborId],
              parentId: currentNodeId
            },
            description: `Setting distance of node ${neighborId} to ${distances[neighborId]}`
          });
        } else if (queue.includes(neighborId)) {
          actions.push({
            type: 'highlight',
            payload: { 
              type: 'already-queued',
              nodeId: neighborId,
              currentDistance: distances[neighborId]
            },
            description: `Node ${neighborId} is already in queue with distance ${distances[neighborId]}`
          });
        }
      });
      
      // Show current level completion
      if (queue.length === 0 || (queue.length > 0 && distances[queue[0]] > distances[currentNodeId])) {
        currentLevel = distances[currentNodeId];
        const nodesAtLevel = nodes.filter(node => distances[node.id] === currentLevel);
        
        actions.push({
          type: 'highlight',
          payload: { 
            type: 'level-complete',
            level: currentLevel,
            nodesAtLevel: nodesAtLevel.map(n => n.id),
            nodesCount: nodesAtLevel.length
          },
          description: `Completed level ${currentLevel} with ${nodesAtLevel.length} nodes`
        });
      }
    }
  }
  
  // Show final results
  const reachableNodes = nodes.filter(node => distances[node.id] !== Infinity);
  const unreachableNodes = nodes.filter(node => distances[node.id] === Infinity);
  
  actions.push({
    type: 'highlight',
    payload: { 
      type: 'bfs-complete',
      visits,
      queueOperations,
      reachableNodes: reachableNodes.length,
      unreachableNodes: unreachableNodes.length,
      maxDistance: Math.max(...Object.values(distances).filter(d => d !== Infinity)),
      distances: { ...distances },
      parents: { ...parents }
    },
    description: `BFS completed: ${visits} nodes visited, ${queueOperations} queue operations, ${reachableNodes.length} reachable nodes`
  });
  
  return actions;
}

export function getBFSMetrics(actions: Action[]) {
  let visits = 0;
  let queueOperations = 0;
  let maxQueueSize = 0;
  let levelsExplored = 0;
  
  actions.forEach(action => {
    if (action.type === 'visit') {
      visits = action.payload.visits || visits + 1;
    } else if (action.type === 'enqueue' || action.type === 'dequeue') {
      queueOperations = action.payload.queueOperations || queueOperations + 1;
      if (action.payload.queue) {
        maxQueueSize = Math.max(maxQueueSize, action.payload.queue.length);
      }
    } else if (action.type === 'highlight' && action.payload.type === 'level-complete') {
      levelsExplored = Math.max(levelsExplored, action.payload.level + 1);
    }
  });
  
  return { visits, queueOperations, maxQueueSize, levelsExplored };
}