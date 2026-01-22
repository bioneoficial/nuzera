import { Operation, TaxResult, SimulationState, initialState } from '../domain/types';
import { calculateTax } from '../domain/calculator';

export function processOperations(operations: Operation[]): TaxResult[] {
  let state: SimulationState = initialState();
  const results: TaxResult[] = [];
  
  for (const operation of operations) {
    const { tax, newState } = calculateTax(operation, state);
    results.push({ tax });
    state = newState;
  }
  
  return results;
}
