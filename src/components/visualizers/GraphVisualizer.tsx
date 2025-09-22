import React, { useEffect, useRef, useState } from 'react';
import { AlgorithmType, VisualizationState, Node, Edge } from '../../types';
import { generateBFSActions } from '../../algorithms/graph/bfs';
import { generateDFSActions } from '../../algorithms/graph/dfs';
import { generateDijkstraActions } from '../../algorithms/graph/dijkstra';

interface GraphVisualizerProps {
  algorithm: AlgorithmType;
  state: VisualizationState;
  setState: React.Dispatch<React.SetStateAction<VisualizationState>>;
  darkMode: boolean;
}

const GraphVisualizer: React.FC<GraphVisualizerProps> = ({
  algorithm,
  state,
  setState,
  darkMode
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selectedStartNode, setSelectedStartNode] = useState<string>('0');
  const [selectedTargetNode, setSelectedTargetNode] = useState<string>('');
  const animationRef = useRef<number>();

  useEffect(() => {
    if (!state.graph || state.graph.nodes.length === 0) {
      generateSampleGraph();
    }
  }, [algorithm]);

  useEffect(() => {
    if (state.graph && state.graph.nodes.length > 0 && state.actions.length === 0) {
      generateActions();
    }
  }, [state.graph, selectedStartNode, selectedTargetNode, algorithm]);

  useEffect(() => {
    if (state.isPlaying) {
      startAnimation();
    } else {
      stopAnimation();
    }
    return () => stopAnimation();
  }, [state.isPlaying, state.speed]);

  const generateSampleGraph = () => {
    let nodes: Node[] = [];
    let edges: Edge[] = [];

    if (algorithm === 'a-star') {
      // Generate grid for A* pathfinding
      const gridSize = 10;
      const cellSize = 40;
      const offsetX = 50;
      const offsetY = 50;
      
      for (let i = 0; i < gridSize; i++) {
        for (let j = 0; j < gridSize; j++) {
          nodes.push({
            id: `${i}-${j}`,
            x: j * cellSize + offsetX,
            y: i * cellSize + offsetY,
            value: 0,
            isObstacle: Math.random() < 0.2, // 20% obstacles
            isStart: i === 0 && j === 0,
            isEnd: i === gridSize - 1 && j === gridSize - 1,
            gScore: Infinity,
            fScore: Infinity,
            heuristic: Math.abs(i - (gridSize - 1)) + Math.abs(j - (gridSize - 1))
          });
        }
      }
      
      // Add edges for adjacent cells (4-directional)
      for (let i = 0; i < gridSize; i++) {
        for (let j = 0; j < gridSize; j++) {
          const currentId = `${i}-${j}`;
          const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];
          
          directions.forEach(([di, dj]) => {
            const ni = i + di;
            const nj = j + dj;
            if (ni >= 0 && ni < gridSize && nj >= 0 && nj < gridSize) {
              const neighborId = `${ni}-${nj}`;
              edges.push({
                from: currentId,
                to: neighborId,
                weight: 1
              });
            }
          });
        }
      }
      
      setSelectedStartNode('0-0');
      setSelectedTargetNode(`${gridSize-1}-${gridSize-1}`);
    } else {
      // Generate random graph for other algorithms
      const nodeCount = algorithm.includes('dijkstra') ? 8 : 10;
      const positions = generateCircularLayout(nodeCount, 200, 300, 200);
      
      for (let i = 0; i < nodeCount; i++) {
        nodes.push({
          id: i.toString(),
          x: positions[i].x,
          y: positions[i].y,
          value: i,
          visited: false,
          distance: Infinity,
          parent: null
        });
      }

      // Generate edges with weights
      const edgeProbability = algorithm.includes('mst') ? 0.4 : 0.3;
      for (let i = 0; i < nodeCount; i++) {
        for (let j = i + 1; j < nodeCount; j++) {
          if (Math.random() < edgeProbability) {
            edges.push({
              from: i.toString(),
              to: j.toString(),
              weight: algorithm.includes('dijkstra') || algorithm.includes('mst') 
                ? Math.floor(Math.random() * 10) + 1 
                : 1,
            });
          }
        }
      }
      
      // Ensure connectivity
      for (let i = 0; i < nodeCount - 1; i++) {
        const hasConnection = edges.some(e => 
          (e.from === i.toString() || e.to === i.toString()) &&
          (e.from === (i+1).toString() || e.to === (i+1).toString())
        );
        
        if (!hasConnection) {
          edges.push({
            from: i.toString(),
            to: (i + 1).toString(),
            weight: algorithm.includes('dijkstra') || algorithm.includes('mst') 
              ? Math.floor(Math.random() * 5) + 1 
              : 1,
          });
        }
      }
      
      setSelectedStartNode('0');
      if (algorithm.includes('dijkstra')) {
        setSelectedTargetNode((nodeCount - 1).toString());
      }
    }

    setState(prev => ({ 
      ...prev, 
      graph: { nodes, edges },
      actions: [],
      currentStep: 0,
      isComplete: false,
      metadata: {
        ...prev.metadata,
        visits: 0,
        queueSize: 0,
        stackSize: 0,
        relaxations: 0,
        pqOperations: 0,
        pathLength: 0,
        nodesExpanded: 0
      }
    }));
  };

  const generateCircularLayout = (nodeCount: number, centerX: number, centerY: number, radius: number) => {
    const positions = [];
    for (let i = 0; i < nodeCount; i++) {
      const angle = (2 * Math.PI * i) / nodeCount;
      positions.push({
        x: centerX + radius * Math.cos(angle),
        y: centerY + radius * Math.sin(angle)
      });
    }
    return positions;
  };

  const generateActions = () => {
    if (!state.graph) return;
    
    let actions = [];
    
    switch (algorithm) {
      case 'bfs':
        actions = generateBFSActions(state.graph.nodes, state.graph.edges, selectedStartNode);
        break;
      case 'dfs':
        actions = generateDFSActions(state.graph.nodes, state.graph.edges, selectedStartNode);
        break;
      case 'dijkstra':
        actions = generateDijkstraActions(
          state.graph.nodes, 
          state.graph.edges, 
          selectedStartNode, 
          selectedTargetNode || undefined
        );
        break;
      // Add other algorithms here
    }
    
    setState(prev => ({ 
      ...prev, 
      actions,
      currentStep: 0,
      isComplete: false,
      metadata: {
        ...prev.metadata,
        visits: 0,
        queueSize: 0,
        stackSize: 0,
        relaxations: 0,
        pqOperations: 0,
        pathLength: 0,
        nodesExpanded: 0
      }
    }));
  };

  const startAnimation = () => {
    const animate = () => {
      setState(prev => {
        if (prev.currentStep < prev.actions.length - 1) {
          const nextStep = prev.currentStep + 1;
          const action = prev.actions[nextStep];
          
          // Update metrics based on action
          const newMetadata = { ...prev.metadata };
          
          if (action.type === 'visit') {
            newMetadata.visits = (newMetadata.visits || 0) + 1;
          } else if (action.type === 'enqueue') {
            newMetadata.queueSize = action.payload.queue?.length || 0;
          } else if (action.type === 'relax' && action.payload.improvement) {
            newMetadata.relaxations = (newMetadata.relaxations || 0) + 1;
          } else if (action.type === 'highlight' && action.payload.pqOperations) {
            newMetadata.pqOperations = action.payload.pqOperations;
          }
          
          return { 
            ...prev, 
            currentStep: nextStep,
            metadata: newMetadata
          };
        } else {
          return { ...prev, isPlaying: false, isComplete: true };
        }
      });
      
      animationRef.current = setTimeout(animate, state.speed);
    };
    
    animationRef.current = setTimeout(animate, state.speed);
  };

  const stopAnimation = () => {
    if (animationRef.current) {
      clearTimeout(animationRef.current);
    }
  };

  useEffect(() => {
    draw();
  }, [state.currentStep, state.graph, darkMode]);

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas || !state.graph) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = canvas;
    ctx.clearRect(0, 0, width, height);

    const { nodes, edges } = state.graph;
    
    // Apply current state from actions
    const currentNodes = nodes.map(node => ({ ...node }));
    const currentEdges = edges.map(edge => ({ ...edge }));
    let highlightedNodes: string[] = [];
    let highlightedEdges: { from: string; to: string }[] = [];
    let queue: string[] = [];
    let distances: { [key: string]: number } = {};
    let visitedNodes: string[] = [];
    
    // Process actions up to current step
    for (let i = 0; i <= state.currentStep && i < state.actions.length; i++) {
      const action = state.actions[i];
      
      switch (action.type) {
        case 'visit':
          const nodeId = action.payload.nodeId;
          const node = currentNodes.find(n => n.id === nodeId);
          if (node) {
            node.visited = true;
            if (action.payload.distance !== undefined) {
              node.distance = action.payload.distance;
            }
          }
          visitedNodes.push(nodeId);
          break;
          
        case 'enqueue':
          if (action.payload.queue) {
            queue = [...action.payload.queue];
          }
          highlightedNodes = [action.payload.nodeId];
          break;
          
        case 'dequeue':
          if (action.payload.queue) {
            queue = [...action.payload.queue];
          }
          highlightedNodes = [action.payload.nodeId];
          break;
          
        case 'set-distance':
          const distNode = currentNodes.find(n => n.id === action.payload.nodeId);
          if (distNode) {
            distNode.distance = action.payload.distance;
          }
          distances[action.payload.nodeId] = action.payload.distance;
          break;
          
        case 'relax':
          highlightedEdges = [{
            from: action.payload.from,
            to: action.payload.to
          }];
          break;
          
        case 'highlight':
          if (action.payload.nodeId) {
            highlightedNodes = [action.payload.nodeId];
          }
          if (action.payload.from && action.payload.to) {
            highlightedEdges = [{
              from: action.payload.from,
              to: action.payload.to
            }];
          }
          break;
      }
    }

    if (algorithm === 'a-star') {
      drawGrid(ctx, currentNodes, currentEdges, highlightedNodes, visitedNodes);
    } else {
      drawGraph(ctx, currentNodes, currentEdges, highlightedNodes, highlightedEdges, visitedNodes, distances);
    }
    
    // Draw queue/stack visualization
    if (queue.length > 0) {
      drawQueue(ctx, queue, width, height);
    }
    
    // Draw current action description
    if (state.currentStep >= 0 && state.currentStep < state.actions.length) {
      const action = state.actions[state.currentStep];
      if (action.description) {
        ctx.fillStyle = darkMode ? '#E5E7EB' : '#374151';
        ctx.font = '14px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(action.description, 10, 20);
      }
    }
  };

  const drawGraph = (
    ctx: CanvasRenderingContext2D, 
    nodes: Node[], 
    edges: Edge[], 
    highlightedNodes: string[],
    highlightedEdges: { from: string; to: string }[],
    visitedNodes: string[],
    distances: { [key: string]: number }
  ) => {
    // Draw edges
    edges.forEach(edge => {
      const fromNode = nodes.find(n => n.id === edge.from);
      const toNode = nodes.find(n => n.id === edge.to);
      
      if (fromNode && toNode) {
        const isHighlighted = highlightedEdges.some(he => 
          (he.from === edge.from && he.to === edge.to) ||
          (he.from === edge.to && he.to === edge.from)
        );
        
        ctx.strokeStyle = isHighlighted 
          ? '#EF4444' 
          : (darkMode ? '#6B7280' : '#9CA3AF');
        ctx.lineWidth = isHighlighted ? 3 : 2;
        
        ctx.beginPath();
        ctx.moveTo(fromNode.x, fromNode.y);
        ctx.lineTo(toNode.x, toNode.y);
        ctx.stroke();

        // Draw weight labels
        if (edge.weight && edge.weight > 1) {
          const midX = (fromNode.x + toNode.x) / 2;
          const midY = (fromNode.y + toNode.y) / 2;
          
          ctx.fillStyle = darkMode ? '#E5E7EB' : '#374151';
          ctx.font = '12px monospace';
          ctx.textAlign = 'center';
          ctx.fillRect(midX - 10, midY - 8, 20, 16);
          ctx.fillStyle = darkMode ? '#1F2937' : '#FFFFFF';
          ctx.fillText(edge.weight.toString(), midX, midY + 4);
        }
      }
    });

    // Draw nodes
    nodes.forEach(node => {
      let color = darkMode ? '#4B5563' : '#9CA3AF'; // Default
      
      if (node.id === selectedStartNode) {
        color = '#10B981'; // Green for start
      } else if (node.id === selectedTargetNode) {
        color = '#EF4444'; // Red for target
      } else if (visitedNodes.includes(node.id)) {
        color = '#3B82F6'; // Blue for visited
      } else if (highlightedNodes.includes(node.id)) {
        color = '#F59E0B'; // Orange for highlighted
      }

      ctx.beginPath();
      ctx.arc(node.x, node.y, 20, 0, 2 * Math.PI);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = darkMode ? '#E5E7EB' : '#374151';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Draw node labels
      ctx.fillStyle = darkMode ? '#1F2937' : '#FFFFFF';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        node.value?.toString() || node.id, 
        node.x, 
        node.y + 5
      );

      // Draw distance labels for shortest path algorithms
      if (node.distance !== undefined && node.distance !== Infinity) {
        ctx.fillStyle = darkMode ? '#E5E7EB' : '#374151';
        ctx.font = '12px monospace';
        ctx.fillText(node.distance.toString(), node.x, node.y - 30);
      }
    });
  };

  const drawGrid = (
    ctx: CanvasRenderingContext2D, 
    nodes: Node[], 
    edges: Edge[], 
    highlightedNodes: string[],
    visitedNodes: string[]
  ) => {
    const cellSize = 40;
    
    nodes.forEach(node => {
      let color = darkMode ? '#4B5563' : '#E5E7EB'; // Default
      
      if (node.isObstacle) {
        color = '#374151'; // Dark for obstacles
      } else if (node.isStart) {
        color = '#10B981'; // Green for start
      } else if (node.isEnd) {
        color = '#EF4444'; // Red for end
      } else if (visitedNodes.includes(node.id)) {
        color = '#3B82F6'; // Blue for visited
      } else if (highlightedNodes.includes(node.id)) {
        color = '#F59E0B'; // Orange for highlighted
      }

      ctx.fillStyle = color;
      ctx.fillRect(node.x - cellSize/2, node.y - cellSize/2, cellSize - 2, cellSize - 2);
      
      ctx.strokeStyle = darkMode ? '#6B7280' : '#9CA3AF';
      ctx.lineWidth = 1;
      ctx.strokeRect(node.x - cellSize/2, node.y - cellSize/2, cellSize - 2, cellSize - 2);
      
      // Draw f, g, h values for A*
      if (node.gScore !== undefined && node.gScore !== Infinity) {
        ctx.fillStyle = darkMode ? '#E5E7EB' : '#374151';
        ctx.font = '10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`g:${node.gScore}`, node.x, node.y - 8);
        if (node.heuristic !== undefined) {
          ctx.fillText(`h:${node.heuristic}`, node.x, node.y + 4);
        }
        if (node.fScore !== undefined && node.fScore !== Infinity) {
          ctx.fillText(`f:${node.fScore}`, node.x, node.y + 16);
        }
      }
    });
  };

  const drawQueue = (ctx: CanvasRenderingContext2D, queue: string[], width: number, height: number) => {
    const queueY = height - 60;
    const itemWidth = 40;
    const itemHeight = 30;
    
    ctx.fillStyle = darkMode ? '#374151' : '#F3F4F6';
    ctx.fillRect(10, queueY - 5, Math.max(queue.length * itemWidth + 20, 100), itemHeight + 10);
    
    ctx.fillStyle = darkMode ? '#E5E7EB' : '#374151';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Queue:', 15, queueY - 10);
    
    queue.forEach((nodeId, index) => {
      const x = 20 + index * itemWidth;
      
      ctx.fillStyle = '#3B82F6';
      ctx.fillRect(x, queueY, itemWidth - 2, itemHeight);
      
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '12px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(nodeId, x + itemWidth/2, queueY + itemHeight/2 + 4);
    });
  };

  return (
    <div className="w-full h-full flex flex-col">
      <canvas
        ref={canvasRef}
        width={800}
        height={500}
        className="w-full h-full border rounded-lg cursor-pointer"
        style={{ backgroundColor: darkMode ? '#1F2937' : '#F9FAFB' }}
      />
      
      {/* Controls */}
      <div className="mt-4 flex flex-wrap gap-4 items-center">
        <div className="flex items-center gap-2">
          <label className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
            Start Node:
          </label>
          <select
            value={selectedStartNode}
            onChange={(e) => setSelectedStartNode(e.target.value)}
            className={`px-2 py-1 text-sm rounded border ${
              darkMode 
                ? 'bg-gray-700 border-gray-600 text-white' 
                : 'bg-white border-gray-300 text-gray-700'
            }`}
          >
            {state.graph?.nodes.map(node => (
              <option key={node.id} value={node.id}>
                {node.value !== undefined ? `Node ${node.value}` : node.id}
              </option>
            ))}
          </select>
        </div>
        
        {(algorithm === 'dijkstra' || algorithm === 'a-star') && (
          <div className="flex items-center gap-2">
            <label className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
              Target Node:
            </label>
            <select
              value={selectedTargetNode}
              onChange={(e) => setSelectedTargetNode(e.target.value)}
              className={`px-2 py-1 text-sm rounded border ${
                darkMode 
                  ? 'bg-gray-700 border-gray-600 text-white' 
                  : 'bg-white border-gray-300 text-gray-700'
              }`}
            >
              <option value="">All nodes</option>
              {state.graph?.nodes.map(node => (
                <option key={node.id} value={node.id}>
                  {node.value !== undefined ? `Node ${node.value}` : node.id}
                </option>
              ))}
            </select>
          </div>
        )}
        
        <button
          onClick={generateSampleGraph}
          className={`px-3 py-1 text-sm rounded ${
            darkMode 
              ? 'bg-gray-700 hover:bg-gray-600 text-white' 
              : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
          }`}
        >
          Generate New Graph
        </button>
      </div>
      
      {algorithm === 'a-star' && (
        <div className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          Grid-based A* pathfinding. Dark cells are obstacles. Green = start, Red = end.
        </div>
      )}
    </div>
  );
};

export default GraphVisualizer;