import React from 'react';
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  RotateCcw, 
  Shuffle,
  Settings
} from 'lucide-react';
import { VisualizationState } from '../types';

interface ControlPanelProps {
  state: VisualizationState;
  setState: React.Dispatch<React.SetStateAction<VisualizationState>>;
  darkMode: boolean;
}

const ControlPanel: React.FC<ControlPanelProps> = ({ state, setState, darkMode }) => {
  const handlePlay = () => {
    setState(prev => ({ ...prev, isPlaying: !prev.isPlaying }));
  };

  const handleStep = (direction: 'forward' | 'backward') => {
    setState(prev => ({
      ...prev,
      currentStep: direction === 'forward' 
        ? Math.min(prev.currentStep + 1, prev.actions.length - 1)
        : Math.max(prev.currentStep - 1, 0),
      isPlaying: false
    }));
  };

  const handleReset = () => {
    setState(prev => ({
      ...prev,
      currentStep: 0,
      isPlaying: false,
      isComplete: false,
      metadata: {
        ...prev.metadata,
        comparisons: 0,
        swaps: 0,
        visits: 0,
      }
    }));
  };

  const handleShuffle = () => {
    setState(prev => ({
      ...prev,
      data: prev.data.map(() => Math.floor(Math.random() * 100) + 1),
      currentStep: 0,
      isPlaying: false,
      isComplete: false,
      actions: [],
      metadata: {
        ...prev.metadata,
        comparisons: 0,
        swaps: 0,
        visits: 0,
      }
    }));
  };

  const handleSpeedChange = (speed: number) => {
    setState(prev => ({ ...prev, speed }));
  };

  return (
    <div className={`rounded-lg border p-4 ${
      darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
    }`}>
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Playback Controls */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleStep('backward')}
            disabled={state.currentStep === 0}
            className={`p-2 rounded-lg transition-colors duration-200 ${
              state.currentStep === 0
                ? darkMode ? 'bg-gray-700 text-gray-500' : 'bg-gray-100 text-gray-400'
                : darkMode ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
            }`}
          >
            <SkipBack className="w-4 h-4" />
          </button>

          <button
            onClick={handlePlay}
            className={`p-3 rounded-lg transition-colors duration-200 ${
              darkMode 
                ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                : 'bg-blue-500 hover:bg-blue-600 text-white'
            }`}
          >
            {state.isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
          </button>

          <button
            onClick={() => handleStep('forward')}
            disabled={state.currentStep >= state.actions.length - 1}
            className={`p-2 rounded-lg transition-colors duration-200 ${
              state.currentStep >= state.actions.length - 1
                ? darkMode ? 'bg-gray-700 text-gray-500' : 'bg-gray-100 text-gray-400'
                : darkMode ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
            }`}
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>

        {/* Speed Control */}
        <div className="flex items-center space-x-3">
          <span className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
            Speed:
          </span>
          <input
            type="range"
            min="100"
            max="2000"
            value={state.speed}
            onChange={(e) => handleSpeedChange(Number(e.target.value))}
            className="w-20 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
          />
          <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            {state.speed}ms
          </span>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-2">
          <button
            onClick={handleReset}
            className={`p-2 rounded-lg transition-colors duration-200 ${
              darkMode 
                ? 'bg-gray-700 hover:bg-gray-600 text-white' 
                : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
            }`}
            title="Reset"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            onClick={handleShuffle}
            className={`p-2 rounded-lg transition-colors duration-200 ${
              darkMode 
                ? 'bg-gray-700 hover:bg-gray-600 text-white' 
                : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
            }`}
            title="Shuffle Data"
          >
            <Shuffle className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mt-4">
        <div className="flex justify-between items-center mb-2">
          <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            Progress
          </span>
          <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            {state.currentStep} / {Math.max(state.actions.length - 1, 0)}
          </span>
        </div>
        <div className={`w-full h-2 rounded-full ${
          darkMode ? 'bg-gray-700' : 'bg-gray-200'
        }`}>
          <div
            className="h-2 bg-gradient-to-r from-blue-500 to-teal-500 rounded-full transition-all duration-300"
            style={{
              width: `${state.actions.length > 0 ? (state.currentStep / (state.actions.length - 1)) * 100 : 0}%`
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default ControlPanel;