import React, { useEffect, useRef } from 'react';
import { AlgorithmType, VisualizationState, Action } from '../../types';
import { generateBubbleSortActions } from '../../algorithms/sorting/bubbleSort';
import { generateQuickSortActions } from '../../algorithms/sorting/quickSort';
import { generateMergeSortActions } from '../../algorithms/sorting/mergeSort';
import { generateHeapSortActions } from '../../algorithms/sorting/heapSort';

interface SortingVisualizerProps {
  algorithm: AlgorithmType;
  state: VisualizationState;
  setState: React.Dispatch<React.SetStateAction<VisualizationState>>;
  darkMode: boolean;
}

const SortingVisualizer: React.FC<SortingVisualizerProps> = ({
  algorithm,
  state,
  setState,
  darkMode
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();

  useEffect(() => {
    if (state.data.length > 0 && state.actions.length === 0) {
      generateActions();
    }
  }, [state.data, algorithm]);

  useEffect(() => {
    if (state.isPlaying) {
      startAnimation();
    } else {
      stopAnimation();
    }
    return () => stopAnimation();
  }, [state.isPlaying, state.speed]);

  const generateActions = () => {
    let actions: Action[] = [];
    
    switch (algorithm) {
      case 'bubble-sort':
        actions = generateBubbleSortActions([...state.data]);
        break;
      case 'quick-sort':
        actions = generateQuickSortActions([...state.data]);
        break;
      case 'merge-sort':
        actions = generateMergeSortActions([...state.data]);
        break;
      case 'heap-sort':
        actions = generateHeapSortActions([...state.data]);
        break;
    }
    
    setState(prev => ({ 
      ...prev, 
      actions,
      metadata: {
        ...prev.metadata,
        comparisons: 0,
        swaps: 0,
        arrayWrites: 0,
        recursionDepth: 0,
        memoryUsage: 0,
        heapSize: state.data.length,
        passNumber: 0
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
          
          if (action.type === 'compare') {
            newMetadata.comparisons = (newMetadata.comparisons || 0) + 1;
          } else if (action.type === 'swap') {
            newMetadata.swaps = (newMetadata.swaps || 0) + 1;
          } else if (action.type === 'highlight' && action.payload.arrayWrites) {
            newMetadata.arrayWrites = action.payload.arrayWrites;
          } else if (action.type === 'split' && action.payload.depth !== undefined) {
            newMetadata.recursionDepth = Math.max(newMetadata.recursionDepth || 0, action.payload.depth);
          } else if (action.type === 'merge' && action.payload.memoryUsage) {
            newMetadata.memoryUsage = Math.max(newMetadata.memoryUsage || 0, action.payload.memoryUsage);
          } else if (action.type === 'highlight' && action.payload.passNumber) {
            newMetadata.passNumber = action.payload.passNumber;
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
  }, [state.currentStep, state.data, darkMode]);

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = canvas;
    ctx.clearRect(0, 0, width, height);

    if (state.data.length === 0) return;

    const barWidth = Math.max(width / state.data.length, 8);
    const maxValue = Math.max(...state.data);
    const barSpacing = 2;
    const actualBarWidth = barWidth - barSpacing;
    
    let currentData = [...state.data];
    let highlightIndices: number[] = [];
    let sortedIndices: number[] = [];
    let compareIndices: number[] = [];
    let pivotIndex: number = -1;
    let partitionInfo: any = null;
    
    // Apply actions up to current step
    for (let i = 0; i <= state.currentStep && i < state.actions.length; i++) {
      const action = state.actions[i];
      
      switch (action.type) {
        case 'compare':
          compareIndices = action.payload.indices || [];
          break;
        case 'swap':
          const [a, b] = action.payload.indices || [];
          if (a !== undefined && b !== undefined) {
            [currentData[a], currentData[b]] = [currentData[b], currentData[a]];
            highlightIndices = [a, b];
          }
          break;
        case 'mark-sorted':
          if (action.payload.indices) {
            sortedIndices.push(...action.payload.indices);
          }
          break;
        case 'highlight':
          if (action.payload.indices) {
            highlightIndices = action.payload.indices;
          }
          break;
        case 'mark-pivot':
          pivotIndex = action.payload.index;
          break;
        case 'partition':
          partitionInfo = action.payload;
          break;
        case 'extract-max':
          const { maxIndex, targetIndex } = action.payload;
          if (maxIndex !== undefined && targetIndex !== undefined) {
            [currentData[maxIndex], currentData[targetIndex]] = [currentData[targetIndex], currentData[maxIndex]];
            highlightIndices = [maxIndex, targetIndex];
          }
          break;
      }
    }

    // Draw bars
    currentData.forEach((value, index) => {
      const barHeight = Math.max((value / maxValue) * (height - 60), 4);
      const x = index * barWidth + barSpacing / 2;
      const y = height - barHeight - 30;

      // Determine bar color based on state
      let color = darkMode ? '#4B5563' : '#9CA3AF'; // Default gray
      
      if (sortedIndices.includes(index)) {
        color = '#10B981'; // Green for sorted
      } else if (pivotIndex === index) {
        color = '#8B5CF6'; // Purple for pivot
      } else if (compareIndices.includes(index)) {
        color = '#F59E0B'; // Yellow/orange for comparison
      } else if (highlightIndices.includes(index)) {
        color = '#EF4444'; // Red for highlighted/swapped
      }

      // Draw bar with gradient effect
      const gradient = ctx.createLinearGradient(x, y, x, y + barHeight);
      gradient.addColorStop(0, color);
      gradient.addColorStop(1, adjustBrightness(color, -20));
      
      ctx.fillStyle = gradient;
      ctx.fillRect(x, y, actualBarWidth, barHeight);

      // Draw border
      ctx.strokeStyle = darkMode ? '#6B7280' : '#D1D5DB';
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, actualBarWidth, barHeight);

      // Draw value labels
      ctx.fillStyle = darkMode ? '#E5E7EB' : '#374151';
      ctx.font = `${Math.min(12, actualBarWidth / 3)}px monospace`;
      ctx.textAlign = 'center';
      ctx.fillText(value.toString(), x + actualBarWidth / 2, height - 8);
    });

    // Draw partition lines for QuickSort
    if (partitionInfo && algorithm === 'quick-sort') {
      const { pivotIndex: pIdx, leftPartition, rightPartition } = partitionInfo;
      
      // Left partition boundary
      if (leftPartition && leftPartition[1] >= 0) {
        const x = (leftPartition[1] + 1) * barWidth;
        ctx.strokeStyle = '#3B82F6';
        ctx.lineWidth = 3;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(x, 20);
        ctx.lineTo(x, height - 40);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      
      // Right partition boundary
      if (rightPartition && rightPartition[0] < currentData.length) {
        const x = rightPartition[0] * barWidth;
        ctx.strokeStyle = '#3B82F6';
        ctx.lineWidth = 3;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(x, 20);
        ctx.lineTo(x, height - 40);
        ctx.stroke();
        ctx.setLineDash([]);
      }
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

    // Draw algorithm-specific information
    drawAlgorithmSpecificInfo(ctx, width, height);
  };

  const drawAlgorithmSpecificInfo = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const currentAction = state.actions[state.currentStep];
    if (!currentAction) return;

    ctx.fillStyle = darkMode ? '#9CA3AF' : '#6B7280';
    ctx.font = '12px monospace';
    ctx.textAlign = 'right';

    let infoY = height - 10;
    
    // Show current metrics
    if (state.metadata) {
      const metrics = [];
      if (state.metadata.comparisons !== undefined) {
        metrics.push(`Comparisons: ${state.metadata.comparisons}`);
      }
      if (state.metadata.swaps !== undefined) {
        metrics.push(`Swaps: ${state.metadata.swaps}`);
      }
      if (state.metadata.arrayWrites !== undefined) {
        metrics.push(`Writes: ${state.metadata.arrayWrites}`);
      }
      if (state.metadata.passNumber !== undefined) {
        metrics.push(`Pass: ${state.metadata.passNumber}`);
      }
      
      metrics.forEach((metric, index) => {
        ctx.fillText(metric, width - 10, infoY - (metrics.length - 1 - index) * 15);
      });
    }
  };

  const adjustBrightness = (color: string, amount: number): string => {
    // Simple brightness adjustment for gradient effect
    const hex = color.replace('#', '');
    const num = parseInt(hex, 16);
    const r = Math.max(0, Math.min(255, (num >> 16) + amount));
    const g = Math.max(0, Math.min(255, (num >> 8 & 0x00FF) + amount));
    const b = Math.max(0, Math.min(255, (num & 0x0000FF) + amount));
    return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
  };

  return (
    <div className="w-full h-full flex flex-col">
      <canvas
        ref={canvasRef}
        width={800}
        height={400}
        className="w-full h-full border rounded-lg"
        style={{ backgroundColor: darkMode ? '#1F2937' : '#F9FAFB' }}
      />
      
      {/* Algorithm-specific controls */}
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          onClick={() => {
            const newData = Array.from({ length: 12 }, () => Math.floor(Math.random() * 100) + 1);
            setState(prev => ({
              ...prev,
              data: newData,
              actions: [],
              currentStep: 0,
              isComplete: false,
              isPlaying: false
            }));
          }}
          className={`px-3 py-1 text-sm rounded ${
            darkMode 
              ? 'bg-gray-700 hover:bg-gray-600 text-white' 
              : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
          }`}
        >
          Generate New Array
        </button>
        
        <button
          onClick={() => {
            const sortedData = [...state.data].sort((a, b) => a - b);
            setState(prev => ({
              ...prev,
              data: sortedData,
              actions: [],
              currentStep: 0,
              isComplete: false,
              isPlaying: false
            }));
          }}
          className={`px-3 py-1 text-sm rounded ${
            darkMode 
              ? 'bg-gray-700 hover:bg-gray-600 text-white' 
              : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
          }`}
        >
          Best Case (Sorted)
        </button>
        
        <button
          onClick={() => {
            const reversedData = [...state.data].sort((a, b) => b - a);
            setState(prev => ({
              ...prev,
              data: reversedData,
              actions: [],
              currentStep: 0,
              isComplete: false,
              isPlaying: false
            }));
          }}
          className={`px-3 py-1 text-sm rounded ${
            darkMode 
              ? 'bg-gray-700 hover:bg-gray-600 text-white' 
              : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
          }`}
        >
          Worst Case (Reversed)
        </button>
      </div>
    </div>
  );
};

export default SortingVisualizer;