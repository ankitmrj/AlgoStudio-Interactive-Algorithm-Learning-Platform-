import React, { useEffect } from 'react';
import { AlgorithmType, VisualizationState } from '../types';
import SortingVisualizer from './visualizers/SortingVisualizer';
import GraphVisualizer from './visualizers/GraphVisualizer';
import DataStructureVisualizer from './visualizers/DataStructureVisualizer';
import PseudocodePanel from './PseudocodePanel';
import MetricsPanel from './MetricsPanel';
import { getAlgorithmConfig } from '../algorithms/config';

interface VisualizationPanelProps {
  algorithm: AlgorithmType;
  state: VisualizationState;
  setState: React.Dispatch<React.SetStateAction<VisualizationState>>;
  darkMode: boolean;
}

const VisualizationPanel: React.FC<VisualizationPanelProps> = ({
  algorithm,
  state,
  setState,
  darkMode
}) => {
  const config = getAlgorithmConfig(algorithm);

  useEffect(() => {
    // Reset state when algorithm changes
    setState(prev => ({
      ...prev,
      currentStep: 0,
      isComplete: false,
      isPlaying: false,
      actions: [],
      data: generateInitialData(algorithm),
      metadata: {
        comparisons: 0,
        swaps: 0,
        visits: 0,
        complexity: config.complexity.time,
        spaceComplexity: config.complexity.space,
      }
    }));
  }, [algorithm]);

  const generateInitialData = (alg: AlgorithmType) => {
    if (alg.includes('sort')) {
      return Array.from({ length: 12 }, () => Math.floor(Math.random() * 100) + 1);
    }
    // Other algorithm-specific initial data generation
    return [];
  };

  const getVisualizer = () => {
    if (algorithm.includes('sort') || algorithm === 'heap-sort') {
      return (
        <SortingVisualizer
          algorithm={algorithm}
          state={state}
          setState={setState}
          darkMode={darkMode}
        />
      );
    }
    
    if (['bfs', 'dfs', 'dijkstra', 'a-star', 'mst-prims', 'mst-kruskals', 
         'union-find', 'bellman-ford', 'floyd-warshall', 'topological-sort',
         'graph-coloring'].includes(algorithm)) {
      return (
        <GraphVisualizer
          algorithm={algorithm}
          state={state}
          setState={setState}
          darkMode={darkMode}
        />
      );
    }

    if (['bst', 'stack', 'queue', 'segment-tree'].includes(algorithm)) {
      return (
        <DataStructureVisualizer
          algorithm={algorithm}
          state={state}
          setState={setState}
          darkMode={darkMode}
        />
      );
    }

    return <div>Visualizer coming soon for {algorithm}</div>;
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      {/* Main Visualization */}
      <div className="xl:col-span-2">
        <div className={`rounded-lg border p-6 ${
          darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
        }`}>
          <div className="mb-4">
            <h2 className="text-xl font-semibold">{config.name}</h2>
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              {config.description}
            </p>
          </div>
          
          <div className="min-h-[400px] flex items-center justify-center">
            {getVisualizer()}
          </div>
        </div>
      </div>

      {/* Side Panels */}
      <div className="space-y-4">
        <PseudocodePanel
          pseudocode={config.pseudocode}
          currentStep={state.currentStep}
          darkMode={darkMode}
        />
        
        <MetricsPanel
          metadata={state.metadata}
          darkMode={darkMode}
        />
      </div>
    </div>
  );
};

export default VisualizationPanel;