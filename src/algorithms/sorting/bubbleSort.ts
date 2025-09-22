import { Action } from '../../types';

export function generateBubbleSortActions(array: number[]): Action[] {
  const actions: Action[] = [];
  const n = array.length;
  let comparisons = 0;
  let swaps = 0;
  let passNumber = 0;
  
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    passNumber++;
    
    actions.push({
      type: 'highlight',
      payload: { 
        type: 'pass-start',
        passNumber,
        description: `Starting pass ${passNumber}`
      },
      description: `Pass ${passNumber}: Bubbling largest unsorted element to position ${n - 1 - i}`
    });
    
    for (let j = 0; j < n - i - 1; j++) {
      // Compare adjacent elements
      comparisons++;
      actions.push({
        type: 'compare',
        payload: { 
          indices: [j, j + 1],
          values: [array[j], array[j + 1]],
          comparisons
        },
        description: `Comparing ${array[j]} and ${array[j + 1]} at positions ${j} and ${j + 1}`
      });
      
      if (array[j] > array[j + 1]) {
        // Swap elements
        swaps++;
        actions.push({
          type: 'swap',
          payload: { 
            indices: [j, j + 1],
            values: [array[j], array[j + 1]],
            swaps
          },
          description: `Swapping ${array[j]} and ${array[j + 1]} (${array[j]} > ${array[j + 1]})`
        });
        
        [array[j], array[j + 1]] = [array[j + 1], array[j]];
        swapped = true;
      }
    }
    
    // Mark the last element of this pass as sorted
    actions.push({
      type: 'mark-sorted',
      payload: { 
        indices: [n - i - 1],
        value: array[n - i - 1],
        position: n - i - 1
      },
      description: `Element ${array[n - i - 1]} is now in its final position ${n - i - 1}`
    });
    
    // Early termination optimization
    if (!swapped) {
      // If no swapping occurred, array is sorted
      for (let k = 0; k < n - i - 1; k++) {
        actions.push({
          type: 'mark-sorted',
          payload: { 
            indices: [k],
            value: array[k],
            position: k
          },
          description: `Element ${array[k]} is already in correct position ${k} (early termination)`
        });
      }
      
      actions.push({
        type: 'highlight',
        payload: { 
          type: 'early-termination',
          passNumber,
          totalPasses: i + 1,
          comparisons,
          swaps
        },
        description: `Array is sorted! Early termination after ${i + 1} passes`
      });
      break;
    }
  }
  
  // Final completion action
  actions.push({
    type: 'highlight',
    payload: { 
      type: 'completion',
      totalPasses: passNumber,
      comparisons,
      swaps,
      efficiency: swaps === 0 ? 'Best case O(n)' : 'Average/Worst case O(n²)'
    },
    description: `Bubble Sort completed in ${passNumber} passes with ${comparisons} comparisons and ${swaps} swaps`
  });
  
  return actions;
}

export function getBubbleSortMetrics(actions: Action[]) {
  let comparisons = 0;
  let swaps = 0;
  let passes = 0;
  
  actions.forEach(action => {
    if (action.type === 'compare') {
      comparisons = action.payload.comparisons || comparisons + 1;
    } else if (action.type === 'swap') {
      swaps = action.payload.swaps || swaps + 1;
    } else if (action.type === 'highlight' && action.payload.type === 'pass-start') {
      passes = action.payload.passNumber;
    }
  });
  
  return { comparisons, swaps, passes };
}