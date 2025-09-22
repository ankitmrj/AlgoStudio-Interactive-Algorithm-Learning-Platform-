import { Action, Node, Edge } from '../../types';

export function generateDFSActions(nodes: Node[], edges: Edge[], startNodeId: string): Action[] {
  const actions: Action[] = [];
  const visited = new Set<string>();
  const stack: string[] = [];
  const parents: { [key: string]: string | null } = {};
  const discoveryTime: { [key: string]: number } = {};
  const finishTime: { [key: string]: number } = {};
  let visits = 0;
  let time = 0;
  let maxStackSize = 0;
  let backEdges = 0;
  
  // Initialize
  nodes.forEach(node => {
    parents[node.id] = null;
    discoveryTime[node.id] = -1;
    finishTime[node.id] = -1;
  });
  
  actions.push({
    type: 'highlight',
    payload: { 
      type: 'dfs-start',
      startNode: startNodeId,
      method: 'recursive-simulation'
    },
    description: `Starting DFS from node ${startNodeId}`
  });
  
  function dfsVisit(nodeId: string, depth: number = 0) {
    visited.add(nodeId);
    visits++;
    time++;
    discoveryTime[nodeId] = time;
    stack.push(nodeId);
    maxStackSize = Math.max(maxStackSize, stack.length);
    
    actions.push({
      type: 'visit',
      payload: { 
        nodeId,
        discoveryTime: time,
        depth,
        visits,
        stackSize: stack.length,
        visitType: 'discovery'
      },
      description: `Discovering node ${nodeId} at time ${time} (depth: ${depth}, visit #${visits})`
    });
    
    // Get neighbors
    const neighbors = edges
      .filter(edge => edge.from === nodeId || edge.to === nodeId)
      .map(edge => edge.from === nodeId ? edge.to : edge.from);
    
    actions.push({
      type: 'highlight',
      payload: { 
        type: 'explore-neighbors',
        nodeId,
        neighbors,
        neighborsCount: neighbors.length,
        depth
      },
      description: `Exploring ${neighbors.length} neighbors of node ${nodeId}`
    });
    
    // Process each neighbor
    neighbors.forEach(neighborId => {
      const edge = edges.find(e => 
        (e.from === nodeId && e.to === neighborId) || 
        (e.to === nodeId && e.from === neighborId)
      );
      
      if (!visited.has(neighborId)) {
        parents[neighborId] = nodeId;
        
        actions.push({
          type: 'highlight',
          payload: { 
            type: 'tree-edge',
            from: nodeId,
            to: neighborId,
            edgeType: 'tree'
          },
          description: `Tree edge: ${nodeId} → ${neighborId} (exploring unvisited neighbor)`
        });
        
        actions.push({
          type: 'set-parent',
          payload: { 
            nodeId: neighborId,
            parentId: nodeId
          },
          description: `Setting parent of ${neighborId} to ${nodeId}`
        });
        
        // Recursive call simulation
        dfsVisit(neighborId, depth + 1);
        
      } else if (finishTime[neighborId] === -1) {
        // Back edge (to ancestor)
        backEdges++;
        actions.push({
          type: 'highlight',
          payload: { 
            type: 'back-edge',
            from: nodeId,
            to: neighborId,
            edgeType: 'back',
            cycleDetected: true
          },
          description: `Back edge detected: ${nodeId} → ${neighborId} (indicates cycle)`
        });
        
      } else {
        // Forward or cross edge
        const edgeType = discoveryTime[nodeId] < discoveryTime[neighborId] ? 'forward' : 'cross';
        actions.push({
          type: 'highlight',
          payload: { 
            type: `${edgeType}-edge`,
            from: nodeId,
            to: neighborId,
            edgeType
          },
          description: `${edgeType.charAt(0).toUpperCase() + edgeType.slice(1)} edge: ${nodeId} → ${neighborId}`
        });
      }
    });
    
    // Finish processing node
    time++;
    finishTime[nodeId] = time;
    stack.pop();
    
    actions.push({
      type: 'highlight',
      payload: { 
        type: 'finish-node',
        nodeId,
        finishTime: time,
        depth,
        stackSize: stack.length,
        visitType: 'finish'
      },
      description: `Finishing node ${nodeId} at time ${time} (backtracking from depth ${depth})`
    });
  }
  
  // Start DFS
  dfsVisit(startNodeId);
  
  // Check for unreachable nodes and start DFS from them if needed
  const unreachableNodes = nodes.filter(node => !visited.has(node.id));
  
  if (unreachableNodes.length > 0) {
    actions.push({
      type: 'highlight',
      payload: { 
        type: 'disconnected-components',
        unreachableNodes: unreachableNodes.map(n => n.id),
        count: unreachableNodes.length
      },
      description: `Found ${unreachableNodes.length} unreachable nodes - graph has multiple components`
    });
    
    // Continue DFS from unreachable nodes
    unreachableNodes.forEach(node => {
      if (!visited.has(node.id)) {
        actions.push({
          type: 'highlight',
          payload: { 
            type: 'new-component',
            startNode: node.id
          },
          description: `Starting DFS for new component from node ${node.id}`
        });
        dfsVisit(node.id);
      }
    });
  }
  
  // Final results
  const components = new Set(Object.values(parents).filter(p => p === null)).size;
  
  actions.push({
    type: 'highlight',
    payload: { 
      type: 'dfs-complete',
      visits,
      maxStackSize,
      backEdges,
      components,
      hasCycle: backEdges > 0,
      discoveryTimes: { ...discoveryTime },
      finishTimes: { ...finishTime },
      parents: { ...parents }
    },
    description: `DFS completed: ${visits} nodes visited, max stack size: ${maxStackSize}, ${backEdges} back edges, ${components} components`
  });
  
  return actions;
}

export function getDFSMetrics(actions: Action[]) {
  let visits = 0;
  let maxStackSize = 0;
  let backEdges = 0;
  let components = 1;
  
  actions.forEach(action => {
    if (action.type === 'visit') {
      visits = action.payload.visits || visits + 1;
      maxStackSize = Math.max(maxStackSize, action.payload.stackSize || 0);
    } else if (action.type === 'highlight') {
      if (action.payload.type === 'back-edge') {
        backEdges++;
      } else if (action.payload.type === 'new-component') {
        components++;
      }
    }
  });
  
  return { visits, maxStackSize, backEdges, components };
}