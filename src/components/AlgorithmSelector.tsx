import React from 'react';
import { AlgorithmType } from '../types';
import { 
  BarChart3, 
  GitBranch, 
  Navigation, 
  Database,
  TreePine,
  Layers
} from 'lucide-react';

interface AlgorithmSelectorProps {
  selectedAlgorithm: AlgorithmType;
  onAlgorithmChange: (algorithm: AlgorithmType) => void;
  darkMode: boolean;
}

const algorithmCategories = [
  {
    name: 'Sorting Algorithms',
    icon: BarChart3,
    algorithms: [
      { id: 'bubble-sort', name: 'Bubble Sort', complexity: 'O(n²)' },
      { id: 'quick-sort', name: 'Quick Sort', complexity: 'O(n log n)' },
      { id: 'merge-sort', name: 'Merge Sort', complexity: 'O(n log n)' },
      { id: 'heap-sort', name: 'Heap Sort', complexity: 'O(n log n)' },
    ]
  },
  {
    name: 'Graph Traversal',
    icon: GitBranch,
    algorithms: [
      { id: 'bfs', name: 'Breadth-First Search', complexity: 'O(V + E)' },
      { id: 'dfs', name: 'Depth-First Search', complexity: 'O(V + E)' },
    ]
  },
  {
    name: 'Shortest Path',
    icon: Navigation,
    algorithms: [
      { id: 'dijkstra', name: 'Dijkstra\'s Algorithm', complexity: 'O(E log V)' },
      { id: 'a-star', name: 'A* Search', complexity: 'O(b^d)' },
    ]
  },
  {
    name: 'Data Structures',
    icon: Database,
    algorithms: [
      { id: 'bst', name: 'Binary Search Tree', complexity: 'O(log n)' },
      { id: 'stack', name: 'Stack Operations', complexity: 'O(1)' },
      { id: 'queue', name: 'Queue Operations', complexity: 'O(1)' },
    ]
  },
  {
    name: 'Minimum Spanning Tree',
    icon: TreePine,
    algorithms: [
      { id: 'mst-prims', name: 'Prim\'s Algorithm', complexity: 'O(E log V)' },
      { id: 'mst-kruskals', name: 'Kruskal\'s Algorithm', complexity: 'O(E log E)' },
    ]
  },
  {
    name: 'Advanced Algorithms',
    icon: Layers,
    algorithms: [
      { id: 'union-find', name: 'Union-Find', complexity: 'O(α(n))' },
      { id: 'bellman-ford', name: 'Bellman-Ford', complexity: 'O(VE)' },
      { id: 'floyd-warshall', name: 'Floyd-Warshall', complexity: 'O(V³)' },
      { id: 'topological-sort', name: 'Topological Sort', complexity: 'O(V + E)' },
    ]
  }
];

const AlgorithmSelector: React.FC<AlgorithmSelectorProps> = ({ 
  selectedAlgorithm, 
  onAlgorithmChange, 
  darkMode 
}) => {
  return (
    <div className={`rounded-lg border p-4 ${
      darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
    }`}>
      <h2 className="text-lg font-semibold mb-4">Select Algorithm</h2>
      
      <div className="space-y-4">
        {algorithmCategories.map((category) => {
          const Icon = category.icon;
          return (
            <div key={category.name}>
              <div className="flex items-center space-x-2 mb-2">
                <Icon className="w-4 h-4 text-blue-500" />
                <h3 className={`text-sm font-medium ${
                  darkMode ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  {category.name}
                </h3>
              </div>
              
              <div className="space-y-1">
                {category.algorithms.map((algorithm) => (
                  <button
                    key={algorithm.id}
                    onClick={() => onAlgorithmChange(algorithm.id as AlgorithmType)}
                    className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors duration-200 ${
                      selectedAlgorithm === algorithm.id
                        ? 'bg-blue-500 text-white'
                        : darkMode
                        ? 'text-gray-300 hover:bg-gray-700'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span>{algorithm.name}</span>
                      <span className={`text-xs ${
                        selectedAlgorithm === algorithm.id
                          ? 'text-blue-200'
                          : darkMode
                          ? 'text-gray-500'
                          : 'text-gray-500'
                      }`}>
                        {algorithm.complexity}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AlgorithmSelector;