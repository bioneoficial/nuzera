export type OperationType = 'buy' | 'sell';

export type Operation = {
  operation: OperationType;
  'unit-cost': number;
  quantity: number;
};

export type TaxResult = {
  tax: number;
};

export type SimulationState = {
  readonly totalQuantity: number;
  readonly weightedAverage: number;
  readonly accumulatedLoss: number;
};

export const TAX_RATE = 0.20;
export const TAX_FREE_THRESHOLD = 20000.00;

export const initialState = (): SimulationState => ({
  totalQuantity: 0,
  weightedAverage: 0,
  accumulatedLoss: 0
});
