import React from 'react';
import { Code } from 'lucide-react';

interface PseudocodePanelProps {
  pseudocode: string[];
  currentStep: number;
  darkMode: boolean;
}

const PseudocodePanel: React.FC<PseudocodePanelProps> = ({ 
  pseudocode, 
  currentStep, 
  darkMode 
}) => {
  return (
    <div className={`rounded-lg border p-4 ${
      darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
    }`}>
      <div className="flex items-center space-x-2 mb-3">
        <Code className="w-4 h-4 text-purple-500" />
        <h3 className="font-medium">Pseudocode</h3>
      </div>
      
      <div className={`rounded-lg p-3 font-mono text-sm overflow-auto max-h-64 ${
        darkMode ? 'bg-gray-900' : 'bg-gray-50'
      }`}>
        {pseudocode.map((line, index) => (
          <div
            key={index}
            className={`py-1 px-2 rounded transition-colors duration-200 ${
              index === Math.floor(currentStep / 2) // Rough mapping of step to line
                ? darkMode
                  ? 'bg-blue-800 text-blue-200'
                  : 'bg-blue-100 text-blue-800'
                : darkMode
                ? 'text-gray-300'
                : 'text-gray-700'
            }`}
          >
            <span className={`text-xs mr-3 ${
              darkMode ? 'text-gray-500' : 'text-gray-400'
            }`}>
              {String(index + 1).padStart(2, '0')}
            </span>
            {line}
          </div>
        ))}
      </div>
    </div>
  );
};

export default PseudocodePanel;