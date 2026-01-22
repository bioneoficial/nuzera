import { Operation, SimulationState, TAX_RATE, TAX_FREE_THRESHOLD } from './types';

export function calculateWeightedAverage(
  currentQuantity: number,
  currentAverage: number,
  buyQuantity: number,
  buyPrice: number
): number {
  if (currentQuantity === 0) {
    return buyPrice;
  }
  
  const numerator = (currentQuantity * currentAverage) + (buyQuantity * buyPrice);
  const denominator = currentQuantity + buyQuantity;
  
  return round(numerator / denominator);
}

export function calculateProfitOrLoss(
  sellPrice: number,
  weightedAverage: number,
  quantity: number
): number {
  return (sellPrice - weightedAverage) * quantity;
}

export function calculateTax(
  operation: Operation,
  state: SimulationState
): { tax: number; newState: SimulationState } {
  if (operation.operation === 'buy') {
    return processBuyOperation(operation, state);
  }
  
  return processSellOperation(operation, state);
}

function processBuyOperation(
  operation: Operation,
  state: SimulationState
): { tax: number; newState: SimulationState } {
  const newQuantity = state.totalQuantity + operation.quantity;
  const newAverage = calculateWeightedAverage(
    state.totalQuantity,
    state.weightedAverage,
    operation.quantity,
    operation['unit-cost']
  );
  
  return {
    tax: 0,
    newState: {
      totalQuantity: newQuantity,
      weightedAverage: newAverage,
      accumulatedLoss: state.accumulatedLoss
    }
  };
}

function processSellOperation(
  operation: Operation,
  state: SimulationState
): { tax: number; newState: SimulationState } {
  const profitOrLoss = calculateProfitOrLoss(
    operation['unit-cost'],
    state.weightedAverage,
    operation.quantity
  );
  
  const operationTotal = operation['unit-cost'] * operation.quantity;
  const newQuantity = state.totalQuantity - operation.quantity;
  
  if (profitOrLoss < 0) {
    return {
      tax: 0,
      newState: {
        totalQuantity: newQuantity,
        weightedAverage: state.weightedAverage,
        accumulatedLoss: state.accumulatedLoss + Math.abs(profitOrLoss)
      }
    };
  }
  
  if (operationTotal <= TAX_FREE_THRESHOLD) {
    return {
      tax: 0,
      newState: {
        totalQuantity: newQuantity,
        weightedAverage: state.weightedAverage,
        accumulatedLoss: state.accumulatedLoss
      }
    };
  }
  
  const taxableProfit = Math.max(0, profitOrLoss - state.accumulatedLoss);
  const tax = round(taxableProfit * TAX_RATE);
  const remainingLoss = Math.max(0, state.accumulatedLoss - profitOrLoss);
  
  return {
    tax,
    newState: {
      totalQuantity: newQuantity,
      weightedAverage: state.weightedAverage,
      accumulatedLoss: remainingLoss
    }
  };
}

const ROUND_FACTOR_2 = 100;

export function round(value: number, decimals: number = 2): number {
  if (decimals === 2) {
    return Math.round(value * ROUND_FACTOR_2) / ROUND_FACTOR_2;
  }
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}
