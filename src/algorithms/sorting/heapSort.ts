import { Action } from '../../types';

export function generateHeapSortActions(array: number[]): Action[] {
  const actions: Action[] = [];
  const n = array.length;
  let comparisons = 0;
  let swaps = 0;
  let heapSize = n;
  
  // Build max heap phase
  actions.push({
    type: 'highlight',
    payload: { 
      type: 'build-heap-start',
      heapSize: n,
      phase: 'build'
    },
    description: 'Building max heap from unsorted array'
  });
  
  // Build heap (rearrange array)
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    actions.push({
      type: 'highlight',
      payload: { 
        type: 'heapify-start',
        index: i,
        value: array[i],
        heapSize
      },
      description: `Heapifying subtree rooted at index ${i} (value: ${array[i]})`
    });
    
    heapify(array, n, i, actions, comparisons, swaps);
  }
  
  actions.push({
    type: 'build-heap',
    payload: { 
      type: 'build-complete',
      heap: [...array],
      heapSize: n
    },
    description: 'Max heap construction complete'
  });
  
  // Extract elements from heap one by one
  actions.push({
    type: 'highlight',
    payload: { 
      type: 'extraction-start',
      phase: 'sort'
    },
    description: 'Starting heap sort: extracting maximum elements'
  });
  
  for (let i = n - 1; i > 0; i--) {
    // Move current root to end
    swaps++;
    actions.push({
      type: 'extract-max',
      payload: { 
        maxIndex: 0,
        maxValue: array[0],
        targetIndex: i,
        targetValue: array[i],
        swaps,
        heapSize: i
      },
      description: `Extracting max element ${array[0]} to position ${i}`
    });
    
    [array[0], array[i]] = [array[i], array[0]];
    
    actions.push({
      type: 'mark-sorted',
      payload: { 
        indices: [i],
        value: array[i],
        type: 'extracted'
      },
      description: `Element ${array[i]} is now in its final sorted position ${i}`
    });
    
    // Reduce heap size and heapify root
    heapSize = i;
    actions.push({
      type: 'highlight',
      payload: { 
        type: 'heap-size-reduced',
        heapSize,
        excludedIndex: i
      },
      description: `Heap size reduced to ${heapSize} (excluding sorted elements)`
    });
    
    heapify(array, i, 0, actions, comparisons, swaps);
  }
  
  // Mark the first element as sorted
  actions.push({
    type: 'mark-sorted',
    payload: { 
      indices: [0],
      value: array[0],
      type: 'final'
    },
    description: `Final element ${array[0]} is in correct position`
  });
  
  actions.push({
    type: 'highlight',
    payload: { 
      type: 'completion',
      comparisons,
      swaps,
      heapOperations: Math.floor(n / 2) + (n - 1),
      efficiency: 'Guaranteed O(n log n) performance'
    },
    description: `Heap Sort completed: ${comparisons} comparisons, ${swaps} swaps`
  });
  
  return actions;
}

function heapify(arr: number[], n: number, i: number, actions: Action[], comparisons: number, swaps: number) {
  let largest = i;
  const left = 2 * i + 1;
  const right = 2 * i + 2;
  
  // Check if left child exists and is greater than root
  if (left < n) {
    comparisons++;
    actions.push({
      type: 'compare',
      payload: { 
        indices: [left, largest],
        values: [arr[left], arr[largest]],
        relationship: 'left-child-parent',
        comparisons
      },
      description: `Comparing left child ${arr[left]} (index ${left}) with parent ${arr[largest]} (index ${largest})`
    });
    
    if (arr[left] > arr[largest]) {
      largest = left;
      actions.push({
        type: 'highlight',
        payload: { 
          index: left,
          value: arr[left],
          type: 'new-largest',
          reason: 'left-child-larger'
        },
        description: `Left child ${arr[left]} is larger, updating largest`
      });
    }
  }
  
  // Check if right child exists and is greater than largest so far
  if (right < n) {
    comparisons++;
    actions.push({
      type: 'compare',
      payload: { 
        indices: [right, largest],
        values: [arr[right], arr[largest]],
        relationship: 'right-child-largest',
        comparisons
      },
      description: `Comparing right child ${arr[right]} (index ${right}) with largest ${arr[largest]} (index ${largest})`
    });
    
    if (arr[right] > arr[largest]) {
      largest = right;
      actions.push({
        type: 'highlight',
        payload: { 
          index: right,
          value: arr[right],
          type: 'new-largest',
          reason: 'right-child-larger'
        },
        description: `Right child ${arr[right]} is larger, updating largest`
      });
    }
  }
  
  // If largest is not root, swap and continue heapifying
  if (largest !== i) {
    swaps++;
    actions.push({
      type: 'swap',
      payload: { 
        indices: [i, largest],
        values: [arr[i], arr[largest]],
        reason: 'maintain-heap-property',
        swaps
      },
      description: `Swapping ${arr[i]} and ${arr[largest]} to maintain heap property`
    });
    
    [arr[i], arr[largest]] = [arr[largest], arr[i]];
    
    actions.push({
      type: 'highlight',
      payload: { 
        type: 'recursive-heapify',
        index: largest,
        value: arr[largest],
        reason: 'continue-heapify'
      },
      description: `Recursively heapifying subtree rooted at index ${largest}`
    });
    
    // Recursively heapify the affected sub-tree
    heapify(arr, n, largest, actions, comparisons, swaps);
  } else {
    actions.push({
      type: 'highlight',
      payload: { 
        type: 'heap-property-satisfied',
        index: i,
        value: arr[i]
      },
      description: `Heap property satisfied at index ${i} (value: ${arr[i]})`
    });
  }
}

export function getHeapSortMetrics(actions: Action[]) {
  let comparisons = 0;
  let swaps = 0;
  let heapOperations = 0;
  
  actions.forEach(action => {
    if (action.type === 'compare') {
      comparisons = action.payload.comparisons || comparisons + 1;
    } else if (action.type === 'swap') {
      swaps = action.payload.swaps || swaps + 1;
    } else if (action.type === 'extract-max' || action.type === 'build-heap') {
      heapOperations++;
    }
  });
  
  return { comparisons, swaps, heapOperations };
}