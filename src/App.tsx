import React, { useState } from 'react';
import Header from './components/Header';
import AlgorithmSelector from './components/AlgorithmSelector';
import VisualizationPanel from './components/VisualizationPanel';
import ControlPanel from './components/ControlPanel';
import { AlgorithmType, VisualizationState } from './types';

function App() {
  const [selectedAlgorithm, setSelectedAlgorithm] = useState<AlgorithmType>('bubble-sort');
  const [visualizationState, setVisualizationState] = useState<VisualizationState>({
    isPlaying: false,
    currentStep: 0,
    speed: 500,
    isComplete: false,
    actions: [],
    data: [],
  });
  const [darkMode, setDarkMode] = useState(false);

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      darkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'
    }`}>
      <Header darkMode={darkMode} setDarkMode={setDarkMode} />
      
      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Algorithm Selection Sidebar */}
          <div className="lg:col-span-1">
            <AlgorithmSelector
              selectedAlgorithm={selectedAlgorithm}
              onAlgorithmChange={setSelectedAlgorithm}
              darkMode={darkMode}
            />
          </div>

          {/* Main Visualization Area */}
          <div className="lg:col-span-3 space-y-6">
            <VisualizationPanel
              algorithm={selectedAlgorithm}
              state={visualizationState}
              setState={setVisualizationState}
              darkMode={darkMode}
            />
            
            <ControlPanel
              state={visualizationState}
              setState={setVisualizationState}
              darkMode={darkMode}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;