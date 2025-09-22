export type AlgorithmType = 
  // Sorting
  | 'bubble-sort' 
  | 'quick-sort' 
  | 'merge-sort' 
  | 'heap-sort'
  // Graph Traversal
  | 'bfs' 
  | 'dfs'
  // Shortest Path
  | 'dijkstra' 
  | 'a-star'
  // Data Structures
  | 'bst' 
  | 'stack' 
  | 'queue'
  // Advanced
  | 'mst-prims'
  | 'mst-kruskals'
  | 'union-find'
  | 'bellman-ford'
  | 'floyd-warshall'
  | 'topological-sort'
  | 'segment-tree'
  | 'graph-coloring';

export interface Action {
  type: 'compare' | 'swap' | 'mark-sorted' | 'highlight' | 'visit' | 'enqueue' | 'dequeue' 
       | 'relax' | 'set-distance' | 'set-parent' | 'mark-mst' | 'union' | 'find'
       | 'insert' | 'delete' | 'traverse' | 'color-node' | 'update-segment'
       | 'push' | 'pop' | 'peek' | 'build-heap' | 'heapify' | 'extract-max'
       | 'partition' | 'merge' | 'split' | 'mark-pivot' | 'path-compress'
       | 'union-by-rank' | 'detect-cycle' | 'add-to-queue' | 'remove-from-queue'
       | 'mark-visited' | 'set-in-degree' | 'topological-add';
  payload: any;
  description?: string;
  stepNumber?: number;
}

export interface VisualizationState {
  isPlaying: boolean;
  currentStep: number;
  speed: number;
  isComplete: boolean;
  actions: Action[];
  data: any[];
  metadata?: {
    comparisons?: number;
    swaps?: number;
    visits?: number;
    complexity?: string;
    spaceComplexity?: string;
    // Additional metrics
    arrayWrites?: number;
    recursionDepth?: number;
    memoryUsage?: number;
    relaxations?: number;
    pqOperations?: number;
    pathLength?: number;
    mstWeight?: number;
    edgesConsidered?: number;
    edgesAccepted?: number;
    cyclesDetected?: number;
    unionOperations?: number;
    findOperations?: number;
    pathCompressions?: number;
    heapSize?: number;
    queueSize?: number;
    stackSize?: number;
    nodesExpanded?: number;
    heuristicValue?: number;
    passNumber?: number;
    inDegreeUpdates?: number;
    colorsUsed?: number;
    conflicts?: number;
    segmentUpdates?: number;
    rangeQueries?: number;
  };
  // Additional state for complex algorithms
  graph?: {
    nodes: Node[];
    edges: Edge[];
  };
  matrix?: number[][];
  tree?: TreeNode;
  heap?: number[];
  stack?: any[];
  queue?: any[];
  distances?: { [key: string]: number };
  parents?: { [key: string]: string };
  visited?: { [key: string]: boolean };
  inDegrees?: { [key: string]: number };
  colors?: { [key: string]: number };
  dsuParent?: { [key: string]: string };
  dsuRank?: { [key: string]: number };
}

export interface AlgorithmConfig {
  name: string;
  category: string;
  description: string;
  complexity: {
    time: string;
    space: string;
  };
  pseudocode: string[];
  features?: string[];
  edgeCases?: string[];
}

export interface Node {
  id: string;
  x: number;
  y: number;
  value?: number;
  visited?: boolean;
  distance?: number;
  parent?: string;
  color?: string;
  inDegree?: number;
  finishTime?: number;
  discoveryTime?: number;
  heuristic?: number;
  fScore?: number;
  gScore?: number;
  isObstacle?: boolean;
  isStart?: boolean;
  isEnd?: boolean;
  inMST?: boolean;
}

export interface Edge {
  from: string;
  to: string;
  weight?: number;
  highlighted?: boolean;
  inMST?: boolean;
  rejected?: boolean;
  relaxed?: boolean;
}

export interface TreeNode {
  id: string;
  value: number;
  left?: TreeNode;
  right?: TreeNode;
  parent?: TreeNode;
  x?: number;
  y?: number;
  highlighted?: boolean;
}

export interface DSUNode {
  id: string;
  parent: string;
  rank: number;
  highlighted?: boolean;
}

export interface SegmentTreeNode {
  id: string;
  value: number;
  left: number;
  right: number;
  leftChild?: SegmentTreeNode;
  rightChild?: SegmentTreeNode;
  x?: number;
  y?: number;
  highlighted?: boolean;
}