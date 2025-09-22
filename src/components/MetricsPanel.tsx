import React from 'react';
import { BarChart3, Clock, HardDrive, Activity, Zap, Target } from 'lucide-react';

interface MetricsPanelProps {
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
  darkMode: boolean;
}

const MetricsPanel: React.FC<MetricsPanelProps> = ({ metadata, darkMode }) => {
  if (!metadata) return null;

  const getMetricColor = (metricType: string): string => {
    const colors: { [key: string]: string } = {
      comparisons: '#3B82F6', // Blue
      swaps: '#EF4444', // Red
      visits: '#10B981', // Green
      arrayWrites: '#F59E0B', // Orange
      relaxations: '#8B5CF6', // Purple
      pqOperations: '#06B6D4', // Cyan
      pathLength: '#84CC16', // Lime
      mstWeight: '#F97316', // Orange
      edgesConsidered: '#6366F1', // Indigo
      edgesAccepted: '#10B981', // Green
      unionOperations: '#EC4899', // Pink
      findOperations: '#14B8A6', // Teal
      pathCompressions: '#F59E0B', // Amber
      heapSize: '#8B5CF6', // Purple
      queueSize: '#06B6D4', // Cyan
      stackSize: '#EF4444', // Red
      nodesExpanded: '#10B981', // Green
      passNumber: '#3B82F6', // Blue
      colorsUsed: '#F97316', // Orange
      conflicts: '#EF4444', // Red
    };
    return colors[metricType] || '#6B7280';
  };

  const formatMetricValue = (value: number | undefined, type: string): string => {
    if (value === undefined) return '0';
    
    if (type === 'mstWeight' && value > 1000) {
      return (value / 1000).toFixed(1) + 'K';
    }
    
    return value.toString();
  };

  const getMetricIcon = (metricType: string) => {
    const iconMap: { [key: string]: React.ReactNode } = {
      comparisons: <BarChart3 className="w-3 h-3" />,
      swaps: <Activity className="w-3 h-3" />,
      visits: <Target className="w-3 h-3" />,
      arrayWrites: <Zap className="w-3 h-3" />,
      relaxations: <Activity className="w-3 h-3" />,
      pqOperations: <BarChart3 className="w-3 h-3" />,
      pathLength: <Target className="w-3 h-3" />,
      mstWeight: <Activity className="w-3 h-3" />,
      edgesConsidered: <BarChart3 className="w-3 h-3" />,
      edgesAccepted: <Target className="w-3 h-3" />,
      unionOperations: <Activity className="w-3 h-3" />,
      findOperations: <Target className="w-3 h-3" />,
      pathCompressions: <Zap className="w-3 h-3" />,
      heapSize: <BarChart3 className="w-3 h-3" />,
      queueSize: <BarChart3 className="w-3 h-3" />,
      stackSize: <BarChart3 className="w-3 h-3" />,
      nodesExpanded: <Target className="w-3 h-3" />,
      passNumber: <Activity className="w-3 h-3" />,
      colorsUsed: <Target className="w-3 h-3" />,
      conflicts: <Activity className="w-3 h-3" />,
    };
    return iconMap[metricType] || <BarChart3 className="w-3 h-3" />;
  };

  const getMetricLabel = (metricType: string): string => {
    const labels: { [key: string]: string } = {
      comparisons: 'Comparisons',
      swaps: 'Swaps',
      visits: 'Visits',
      arrayWrites: 'Array Writes',
      recursionDepth: 'Max Depth',
      memoryUsage: 'Memory (elements)',
      relaxations: 'Relaxations',
      pqOperations: 'PQ Operations',
      pathLength: 'Path Length',
      mstWeight: 'MST Weight',
      edgesConsidered: 'Edges Considered',
      edgesAccepted: 'Edges Accepted',
      cyclesDetected: 'Cycles Detected',
      unionOperations: 'Union Ops',
      findOperations: 'Find Ops',
      pathCompressions: 'Path Compressions',
      heapSize: 'Heap Size',
      queueSize: 'Queue Size',
      stackSize: 'Stack Size',
      nodesExpanded: 'Nodes Expanded',
      heuristicValue: 'Heuristic Value',
      passNumber: 'Current Pass',
      inDegreeUpdates: 'In-Degree Updates',
      colorsUsed: 'Colors Used',
      conflicts: 'Conflicts',
      segmentUpdates: 'Segment Updates',
      rangeQueries: 'Range Queries',
    };
    return labels[metricType] || metricType;
  };

  // Group metrics by category
  const sortingMetrics = ['comparisons', 'swaps', 'arrayWrites', 'passNumber'];
  const graphMetrics = ['visits', 'relaxations', 'pqOperations', 'pathLength', 'nodesExpanded'];
  const structureMetrics = ['heapSize', 'queueSize', 'stackSize', 'recursionDepth', 'memoryUsage'];
  const advancedMetrics = ['mstWeight', 'edgesConsidered', 'edgesAccepted', 'unionOperations', 'findOperations', 'pathCompressions', 'colorsUsed', 'conflicts'];

  const renderMetricGroup = (title: string, metrics: string[], icon: React.ReactNode) => {
    const availableMetrics = metrics.filter(metric => metadata[metric as keyof typeof metadata] !== undefined);
    
    if (availableMetrics.length === 0) return null;

    return (
      <div className="mb-4">
        <div className="flex items-center space-x-2 mb-2">
          {icon}
          <h4 className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
            {title}
          </h4>
        </div>
        
        <div className="grid grid-cols-1 gap-2">
          {availableMetrics.map(metric => {
            const value = metadata[metric as keyof typeof metadata];
            const color = getMetricColor(metric);
            const label = getMetricLabel(metric);
            const icon = getMetricIcon(metric);
            
            return (
              <div
                key={metric}
                className={`flex items-center justify-between p-2 rounded ${
                  darkMode ? 'bg-gray-700' : 'bg-gray-50'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <div style={{ color }}>{icon}</div>
                  <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    {label}
                  </span>
                </div>
                <div className="text-sm font-semibold" style={{ color }}>
                  {formatMetricValue(value as number, metric)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className={`rounded-lg border p-4 ${
      darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
    }`}>
      <div className="flex items-center space-x-2 mb-3">
        <BarChart3 className="w-4 h-4 text-green-500" />
        <h3 className="font-medium">Algorithm Metrics</h3>
      </div>
      
      <div className="space-y-1 max-h-80 overflow-y-auto">
        {renderMetricGroup('Sorting Operations', sortingMetrics, <Activity className="w-4 h-4 text-blue-500" />)}
        {renderMetricGroup('Graph Operations', graphMetrics, <Target className="w-4 h-4 text-green-500" />)}
        {renderMetricGroup('Data Structures', structureMetrics, <BarChart3 className="w-4 h-4 text-purple-500" />)}
        {renderMetricGroup('Advanced Operations', advancedMetrics, <Zap className="w-4 h-4 text-orange-500" />)}

        {/* Complexity Information */}
        {(metadata.complexity || metadata.spaceComplexity) && (
          <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
            <div className="space-y-2">
              {metadata.complexity && (
                <div className="flex items-center space-x-2">
                  <Clock className="w-3 h-3 text-yellow-500" />
                  <span className={`text-xs ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    Time: 
                  </span>
                  <span className="text-xs font-mono text-yellow-600 dark:text-yellow-400">
                    {metadata.complexity}
                  </span>
                </div>
              )}
              
              {metadata.spaceComplexity && (
                <div className="flex items-center space-x-2">
                  <HardDrive className="w-3 h-3 text-purple-500" />
                  <span className={`text-xs ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    Space: 
                  </span>
                  <span className="text-xs font-mono text-purple-600 dark:text-purple-400">
                    {metadata.spaceComplexity}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Performance Indicators */}
        {(metadata.comparisons !== undefined && metadata.swaps !== undefined) && (
          <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
            <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              <div className="mb-1">
                Efficiency Ratio: {metadata.swaps > 0 ? (metadata.comparisons / metadata.swaps).toFixed(2) : 'N/A'}
              </div>
              {metadata.passNumber && (
                <div>
                  Progress: Pass {metadata.passNumber}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MetricsPanel;