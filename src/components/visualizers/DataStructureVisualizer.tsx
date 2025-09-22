import React, { useEffect, useRef } from 'react';
import { AlgorithmType, VisualizationState } from '../../types';

interface DataStructureVisualizerProps {
  algorithm: AlgorithmType;
  state: VisualizationState;
  setState: React.Dispatch<React.SetStateAction<VisualizationState>>;
  darkMode: boolean;
}

const DataStructureVisualizer: React.FC<DataStructureVisualizerProps> = ({
  algorithm,
  state,
  setState,
  darkMode
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    draw();
  }, [state.data, state.currentStep, darkMode]);

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = canvas;
    ctx.clearRect(0, 0, width, height);

    switch (algorithm) {
      case 'stack':
        drawStack(ctx, width, height);
        break;
      case 'queue':
        drawQueue(ctx, width, height);
        break;
      case 'bst':
        drawBST(ctx, width, height);
        break;
    }
  };

  const drawStack = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const stack = state.data || [];
    const itemHeight = 40;
    const itemWidth = 120;
    const startX = (width - itemWidth) / 2;
    const startY = height - 50;

    // Draw stack items from bottom to top
    stack.forEach((item: number, index: number) => {
      const y = startY - (index + 1) * itemHeight;
      
      ctx.fillStyle = darkMode ? '#4B5563' : '#E5E7EB';
      ctx.fillRect(startX, y, itemWidth, itemHeight - 2);
      
      ctx.strokeStyle = darkMode ? '#6B7280' : '#9CA3AF';
      ctx.strokeRect(startX, y, itemWidth, itemHeight - 2);
      
      ctx.fillStyle = darkMode ? '#E5E7EB' : '#374151';
      ctx.font = '16px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(item.toString(), startX + itemWidth / 2, y + itemHeight / 2 + 5);
    });

    // Draw "TOP" indicator
    if (stack.length > 0) {
      ctx.fillStyle = '#EF4444';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('← TOP', startX + itemWidth + 10, startY - (stack.length - 1) * itemHeight + 20);
    }
  };

  const drawQueue = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const queue = state.data || [];
    const itemHeight = 40;
    const itemWidth = 60;
    const startX = 50;
    const startY = (height - itemHeight) / 2;

    // Draw queue items from left to right
    queue.forEach((item: number, index: number) => {
      const x = startX + index * (itemWidth + 5);
      
      ctx.fillStyle = darkMode ? '#4B5563' : '#E5E7EB';
      ctx.fillRect(x, startY, itemWidth, itemHeight);
      
      ctx.strokeStyle = darkMode ? '#6B7280' : '#9CA3AF';
      ctx.strokeRect(x, startY, itemWidth, itemHeight);
      
      ctx.fillStyle = darkMode ? '#E5E7EB' : '#374151';
      ctx.font = '16px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(item.toString(), x + itemWidth / 2, startY + itemHeight / 2 + 5);
    });

    // Draw "FRONT" and "REAR" indicators
    if (queue.length > 0) {
      ctx.fillStyle = '#10B981';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('FRONT', startX + itemWidth / 2, startY - 10);
      
      ctx.fillStyle = '#EF4444';
      ctx.fillText('REAR', startX + (queue.length - 1) * (itemWidth + 5) + itemWidth / 2, startY + itemHeight + 20);
    }
  };

  const drawBST = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    // Simple BST visualization - this would be expanded with actual tree data
    const centerX = width / 2;
    const centerY = height / 2;
    
    ctx.fillStyle = darkMode ? '#E5E7EB' : '#374151';
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Binary Search Tree visualization coming soon...', centerX, centerY);
  };

  return (
    <div className="w-full h-full">
      <canvas
        ref={canvasRef}
        width={600}
        height={300}
        className="w-full h-full border rounded"
        style={{ backgroundColor: darkMode ? '#1F2937' : '#F9FAFB' }}
      />
    </div>
  );
};

export default DataStructureVisualizer;