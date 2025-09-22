import { Action } from '../../types';

export function generateMergeSortActions(array: number[]): Action[] {
  const actions: Action[] = [];
  let comparisons = 0;
  let arrayWrites = 0;
  let recursionDepth = 0;
  let maxRecursionDepth = 0;
  let memoryUsage = 0;
  let maxMemoryUsage = 0;
  
  function mergeSort(arr: number[], left: number, right: number, depth: number = 0) {
    recursionDepth = Math.max(recursionDepth, depth);
    maxRecursionDepth = Math.max(maxRecursionDepth, depth);
    
    if (left < right) {
      const mid = Math.floor((left + right) / 2);
      
      actions.push({
        type: 'split',
        payload: { 
          range: [left, right],
          mid,
          leftRange: [left, mid],
          rightRange: [mid + 1, right],
          depth
        },
        description: `Splitting array [${left}..${right}] at position ${mid} (depth: ${depth})`
      });
      
      // Recursively sort left and right halves
      mergeSort(arr, left, mid, depth + 1);
      mergeSort(arr, mid + 1, right, depth + 1);
      
      // Merge the sorted halves
      merge(arr, left, mid, right, depth);
    } else {
      actions.push({
        type: 'highlight',
        payload: { 
          indices: [left],
          type: 'base-case',
          value: arr[left]
        },
        description: `Base case: single element ${arr[left]} at position ${left}`
      });
    }
  }
  
  function merge(arr: number[], left: number, mid: number, right: number, depth: number) {
    const leftArray = arr.slice(left, mid + 1);
    const rightArray = arr.slice(mid + 1, right + 1);
    
    // Track memory usage
    memoryUsage += leftArray.length + rightArray.length;
    maxMemoryUsage = Math.max(maxMemoryUsage, memoryUsage);
    
    actions.push({
      type: 'merge',
      payload: { 
        leftArray: [...leftArray],
        rightArray: [...rightArray],
        leftRange: [left, mid],
        rightRange: [mid + 1, right],
        targetRange: [left, right],
        depth,
        memoryUsage
      },
      description: `Merging [${left}..${mid}] and [${mid + 1}..${right}] into [${left}..${right}]`
    });
    
    let i = 0, j = 0, k = left;
    
    // Merge the two arrays
    while (i < leftArray.length && j < rightArray.length) {
      comparisons++;
      actions.push({
        type: 'compare',
        payload: { 
          leftValue: leftArray[i],
          rightValue: rightArray[j],
          leftIndex: left + i,
          rightIndex: mid + 1 + j,
          targetIndex: k,
          comparisons
        },
        description: `Comparing ${leftArray[i]} (left) and ${rightArray[j]} (right)`
      });
      
      if (leftArray[i] <= rightArray[j]) {
        arr[k] = leftArray[i];
        arrayWrites++;
        actions.push({
          type: 'highlight',
          payload: { 
            index: k,
            value: leftArray[i],
            source: 'left',
            arrayWrites,
            type: 'merge-write'
          },
          description: `Placing ${leftArray[i]} from left array at position ${k}`
        });
        i++;
      } else {
        arr[k] = rightArray[j];
        arrayWrites++;
        actions.push({
          type: 'highlight',
          payload: { 
            index: k,
            value: rightArray[j],
            source: 'right',
            arrayWrites,
            type: 'merge-write'
          },
          description: `Placing ${rightArray[j]} from right array at position ${k}`
        });
        j++;
      }
      k++;
    }
    
    // Copy remaining elements from left array
    while (i < leftArray.length) {
      arr[k] = leftArray[i];
      arrayWrites++;
      actions.push({
        type: 'highlight',
        payload: { 
          index: k,
          value: leftArray[i],
          source: 'left-remaining',
          arrayWrites,
          type: 'merge-write'
        },
        description: `Copying remaining element ${leftArray[i]} from left array to position ${k}`
      });
      i++;
      k++;
    }
    
    // Copy remaining elements from right array
    while (j < rightArray.length) {
      arr[k] = rightArray[j];
      arrayWrites++;
      actions.push({
        type: 'highlight',
        payload: { 
          index: k,
          value: rightArray[j],
          source: 'right-remaining',
          arrayWrites,
          type: 'merge-write'
        },
        description: `Copying remaining element ${rightArray[j]} from right array to position ${k}`
      });
      j++;
      k++;
    }
    
    // Free memory (conceptual)
    memoryUsage -= leftArray.length + rightArray.length;
    
    actions.push({
      type: 'highlight',
      payload: { 
        range: [left, right],
        type: 'merge-complete',
        sortedSubarray: arr.slice(left, right + 1),
        depth
      },
      description: `Merge complete for range [${left}..${right}]: [${arr.slice(left, right + 1).join(', ')}]`
    });
  }
  
  mergeSort(array, 0, array.length - 1);
  
  // Mark all elements as sorted
  for (let i = 0; i < array.length; i++) {
    actions.push({
      type: 'mark-sorted',
      payload: { 
        indices: [i],
        value: array[i],
        type: 'final'
      },
      description: `Final sorted position: ${array[i]} at index ${i}`
    });
  }
  
  actions.push({
    type: 'highlight',
    payload: { 
      type: 'completion',
      comparisons,
      arrayWrites,
      maxRecursionDepth,
      maxMemoryUsage,
      stability: 'Stable sort - equal elements maintain relative order'
    },
    description: `Merge Sort completed: ${comparisons} comparisons, ${arrayWrites} writes, max depth: ${maxRecursionDepth}, max memory: ${maxMemoryUsage} elements`
  });
  
  return actions;
}

export function getMergeSortMetrics(actions: Action[]) {
  let comparisons = 0;
  let arrayWrites = 0;
  let recursionDepth = 0;
  let memoryUsage = 0;
  
  actions.forEach(action => {
    if (action.type === 'compare') {
      comparisons = action.payload.comparisons || comparisons + 1;
    } else if (action.type === 'highlight' && action.payload.arrayWrites) {
      arrayWrites = action.payload.arrayWrites;
    } else if (action.type === 'split' && action.payload.depth !== undefined) {
      recursionDepth = Math.max(recursionDepth, action.payload.depth);
    } else if (action.type === 'merge' && action.payload.memoryUsage) {
      memoryUsage = Math.max(memoryUsage, action.payload.memoryUsage);
    }
  });
  
  return { comparisons, arrayWrites, recursionDepth, memoryUsage };
}