import { Action } from '../../types';

export function generateQuickSortActions(array: number[]): Action[] {
  const actions: Action[] = [];
  let comparisons = 0;
  let swaps = 0;
  let recursionDepth = 0;
  let maxRecursionDepth = 0;
  
  function quickSort(arr: number[], low: number, high: number, depth: number = 0) {
    recursionDepth = Math.max(recursionDepth, depth);
    maxRecursionDepth = Math.max(maxRecursionDepth, depth);
    
    if (low < high) {
      actions.push({
        type: 'highlight',
        payload: { 
          type: 'subarray',
          range: [low, high],
          depth,
          size: high - low + 1
        },
        description: `Sorting subarray from index ${low} to ${high} (size: ${high - low + 1}, depth: ${depth})`
      });
      
      const pivotIndex = partition(arr, low, high, depth);
      
      actions.push({
        type: 'mark-sorted',
        payload: { 
          indices: [pivotIndex],
          value: arr[pivotIndex],
          type: 'pivot-final'
        },
        description: `Pivot ${arr[pivotIndex]} is now in its final position ${pivotIndex}`
      });
      
      // Recursively sort left and right subarrays
      quickSort(arr, low, pivotIndex - 1, depth + 1);
      quickSort(arr, pivotIndex + 1, high, depth + 1);
    } else if (low === high) {
      // Single element is already sorted
      actions.push({
        type: 'mark-sorted',
        payload: { 
          indices: [low],
          value: arr[low],
          type: 'single-element'
        },
        description: `Single element ${arr[low]} at position ${low} is sorted`
      });
    }
  }
  
  function partition(arr: number[], low: number, high: number, depth: number): number {
    // Choose pivot (last element in this implementation)
    const pivot = arr[high];
    
    actions.push({
      type: 'mark-pivot',
      payload: { 
        index: high,
        value: pivot,
        range: [low, high]
      },
      description: `Choosing pivot: ${pivot} at position ${high}`
    });
    
    let i = low - 1; // Index of smaller element
    
    for (let j = low; j < high; j++) {
      comparisons++;
      actions.push({
        type: 'compare',
        payload: { 
          indices: [j, high],
          values: [arr[j], pivot],
          comparisons,
          partitionIndex: i + 1
        },
        description: `Comparing ${arr[j]} with pivot ${pivot}`
      });
      
      if (arr[j] <= pivot) {
        i++;
        if (i !== j) {
          swaps++;
          actions.push({
            type: 'swap',
            payload: { 
              indices: [i, j],
              values: [arr[i], arr[j]],
              swaps,
              reason: 'partition'
            },
            description: `Moving ${arr[j]} to left partition (swapping positions ${i} and ${j})`
          });
          [arr[i], arr[j]] = [arr[j], arr[i]];
        } else {
          actions.push({
            type: 'highlight',
            payload: { 
              indices: [j],
              type: 'already-positioned',
              value: arr[j]
            },
            description: `${arr[j]} is already in correct partition position`
          });
        }
      }
    }
    
    // Place pivot in correct position
    swaps++;
    actions.push({
      type: 'swap',
      payload: { 
        indices: [i + 1, high],
        values: [arr[i + 1], arr[high]],
        swaps,
        reason: 'pivot-placement'
      },
      description: `Placing pivot ${pivot} in its correct position ${i + 1}`
    });
    [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
    
    actions.push({
      type: 'partition',
      payload: { 
        pivotIndex: i + 1,
        leftPartition: [low, i],
        rightPartition: [i + 2, high],
        pivotValue: arr[i + 1]
      },
      description: `Partition complete: left [${low}..${i}], pivot at ${i + 1}, right [${i + 2}..${high}]`
    });
    
    return i + 1;
  }
  
  quickSort(array, 0, array.length - 1);
  
  // Mark any remaining elements as sorted
  for (let i = 0; i < array.length; i++) {
    const alreadyMarked = actions.some(action => 
      action.type === 'mark-sorted' && 
      action.payload.indices && 
      action.payload.indices.includes(i)
    );
    
    if (!alreadyMarked) {
      actions.push({
        type: 'mark-sorted',
        payload: { 
          indices: [i],
          value: array[i],
          type: 'final'
        },
        description: `Final: ${array[i]} at position ${i}`
      });
    }
  }
  
  actions.push({
    type: 'highlight',
    payload: { 
      type: 'completion',
      comparisons,
      swaps,
      maxRecursionDepth,
      efficiency: maxRecursionDepth <= Math.log2(array.length) * 2 ? 'Good O(n log n)' : 'Poor O(n²)'
    },
    description: `Quick Sort completed with ${comparisons} comparisons, ${swaps} swaps, max recursion depth: ${maxRecursionDepth}`
  });
  
  return actions;
}

export function getQuickSortMetrics(actions: Action[]) {
  let comparisons = 0;
  let swaps = 0;
  let recursionDepth = 0;
  
  actions.forEach(action => {
    if (action.type === 'compare') {
      comparisons = action.payload.comparisons || comparisons + 1;
    } else if (action.type === 'swap') {
      swaps = action.payload.swaps || swaps + 1;
    } else if (action.type === 'highlight' && action.payload.depth !== undefined) {
      recursionDepth = Math.max(recursionDepth, action.payload.depth);
    }
  });
  
  return { comparisons, swaps, recursionDepth };
}