import {
  calculateWeightedAverage,
  calculateProfitOrLoss,
  calculateTax,
  round
} from '../../src/domain/calculator';
import { Operation, SimulationState } from '../../src/domain/types';

describe('round', () => {
  it('should round to 2 decimal places by default', () => {
    expect(round(16.666)).toBe(16.67);
    expect(round(16.664)).toBe(16.66);
    expect(round(10.005)).toBe(10.01);
  });

  it('should handle whole numbers', () => {
    expect(round(10)).toBe(10);
    expect(round(100.00)).toBe(100);
  });

  it('should handle negative numbers', () => {
    expect(round(-16.666)).toBe(-16.67);
    expect(round(-10.005)).toBe(-10.01);
  });
});

describe('calculateWeightedAverage', () => {
  it('should return buy price when current quantity is zero', () => {
    const result = calculateWeightedAverage(0, 0, 100, 10.00);
    expect(result).toBe(10.00);
  });

  it('should calculate weighted average for two purchases', () => {
    const result = calculateWeightedAverage(10, 20.00, 5, 10.00);
    expect(result).toBe(16.67);
  });

  it('should calculate weighted average correctly (Case #4 example)', () => {
    const result = calculateWeightedAverage(10000, 10.00, 5000, 25.00);
    expect(result).toBe(15.00);
  });

  it('should calculate complex weighted average (Case #9)', () => {
    let avg = 5000.00;
    let qty = 5;
    
    avg = calculateWeightedAverage(qty, avg, 5, 15000.00);
    expect(avg).toBe(10000.00);
    qty = 10;
    
    avg = calculateWeightedAverage(qty, avg, 2, 4000.00);
    expect(avg).toBe(9000.00);
    qty = 12;
    
    avg = calculateWeightedAverage(qty, avg, 2, 23000.00);
    expect(avg).toBe(11000.00);
  });

  it('should handle single stock unit purchases', () => {
    const result = calculateWeightedAverage(1, 100.00, 1, 200.00);
    expect(result).toBe(150.00);
  });
});

describe('calculateProfitOrLoss', () => {
  it('should calculate profit when sell price > weighted average', () => {
    const result = calculateProfitOrLoss(20.00, 10.00, 5000);
    expect(result).toBe(50000);
  });

  it('should calculate loss when sell price < weighted average', () => {
    const result = calculateProfitOrLoss(5.00, 10.00, 5000);
    expect(result).toBe(-25000);
  });

  it('should return zero when sell price = weighted average', () => {
    const result = calculateProfitOrLoss(15.00, 15.00, 10000);
    expect(result).toBe(0);
  });

  it('should handle decimal prices correctly', () => {
    const result = calculateProfitOrLoss(15.50, 10.25, 1000);
    expect(result).toBe(5250);
  });
});

describe('calculateTax - Buy Operations', () => {
  it('should always return tax 0 for buy operations', () => {
    const operation: Operation = {
      operation: 'buy',
      'unit-cost': 10.00,
      quantity: 100
    };
    const state: SimulationState = {
      totalQuantity: 0,
      weightedAverage: 0,
      accumulatedLoss: 0
    };

    const result = calculateTax(operation, state);

    expect(result.tax).toBe(0);
  });

  it('should update quantity on buy', () => {
    const operation: Operation = {
      operation: 'buy',
      'unit-cost': 10.00,
      quantity: 100
    };
    const state: SimulationState = {
      totalQuantity: 0,
      weightedAverage: 0,
      accumulatedLoss: 0
    };

    const result = calculateTax(operation, state);

    expect(result.newState.totalQuantity).toBe(100);
  });

  it('should set weighted average on first buy', () => {
    const operation: Operation = {
      operation: 'buy',
      'unit-cost': 10.00,
      quantity: 100
    };
    const state: SimulationState = {
      totalQuantity: 0,
      weightedAverage: 0,
      accumulatedLoss: 0
    };

    const result = calculateTax(operation, state);

    expect(result.newState.weightedAverage).toBe(10.00);
  });

  it('should update weighted average on subsequent buys', () => {
    const operation: Operation = {
      operation: 'buy',
      'unit-cost': 25.00,
      quantity: 5000
    };
    const state: SimulationState = {
      totalQuantity: 10000,
      weightedAverage: 10.00,
      accumulatedLoss: 0
    };

    const result = calculateTax(operation, state);

    expect(result.newState.weightedAverage).toBe(15.00);
    expect(result.newState.totalQuantity).toBe(15000);
  });

  it('should preserve accumulated loss on buy', () => {
    const operation: Operation = {
      operation: 'buy',
      'unit-cost': 20.00,
      quantity: 5000
    };
    const state: SimulationState = {
      totalQuantity: 0,
      weightedAverage: 0,
      accumulatedLoss: 25000
    };

    const result = calculateTax(operation, state);

    expect(result.newState.accumulatedLoss).toBe(25000);
  });
});

describe('calculateTax - Sell Operations with Loss', () => {
  it('should return tax 0 on loss', () => {
    const operation: Operation = {
      operation: 'sell',
      'unit-cost': 5.00,
      quantity: 5000
    };
    const state: SimulationState = {
      totalQuantity: 10000,
      weightedAverage: 10.00,
      accumulatedLoss: 0
    };

    const result = calculateTax(operation, state);

    expect(result.tax).toBe(0);
  });

  it('should accumulate loss', () => {
    const operation: Operation = {
      operation: 'sell',
      'unit-cost': 5.00,
      quantity: 5000
    };
    const state: SimulationState = {
      totalQuantity: 10000,
      weightedAverage: 10.00,
      accumulatedLoss: 0
    };

    const result = calculateTax(operation, state);

    expect(result.newState.accumulatedLoss).toBe(25000);
  });

  it('should add to existing accumulated loss', () => {
    const operation: Operation = {
      operation: 'sell',
      'unit-cost': 2.00,
      quantity: 5000
    };
    const state: SimulationState = {
      totalQuantity: 10000,
      weightedAverage: 10.00,
      accumulatedLoss: 10000
    };

    const result = calculateTax(operation, state);

    expect(result.newState.accumulatedLoss).toBe(50000);
  });

  it('should update quantity on sell with loss', () => {
    const operation: Operation = {
      operation: 'sell',
      'unit-cost': 5.00,
      quantity: 5000
    };
    const state: SimulationState = {
      totalQuantity: 10000,
      weightedAverage: 10.00,
      accumulatedLoss: 0
    };

    const result = calculateTax(operation, state);

    expect(result.newState.totalQuantity).toBe(5000);
  });
});

describe('calculateTax - Sell Operations Under Threshold', () => {
  it('should return tax 0 when operation total <= 20000', () => {
    const operation: Operation = {
      operation: 'sell',
      'unit-cost': 15.00,
      quantity: 50
    };
    const state: SimulationState = {
      totalQuantity: 100,
      weightedAverage: 10.00,
      accumulatedLoss: 0
    };

    const result = calculateTax(operation, state);

    expect(result.tax).toBe(0);
  });

  it('should return tax 0 when operation total exactly 20000', () => {
    const operation: Operation = {
      operation: 'sell',
      'unit-cost': 4000.00,
      quantity: 5
    };
    const state: SimulationState = {
      totalQuantity: 10,
      weightedAverage: 5000.00,
      accumulatedLoss: 0
    };

    const result = calculateTax(operation, state);

    expect(result.tax).toBe(0);
  });

  it('should not modify accumulated loss when under threshold', () => {
    const operation: Operation = {
      operation: 'sell',
      'unit-cost': 20000.00,
      quantity: 1
    };
    const state: SimulationState = {
      totalQuantity: 14,
      weightedAverage: 11000.00,
      accumulatedLoss: 5000
    };

    const result = calculateTax(operation, state);

    expect(result.tax).toBe(0);
    expect(result.newState.accumulatedLoss).toBe(5000);
  });
});

describe('calculateTax - Sell Operations with Profit Over Threshold', () => {
  it('should calculate 20% tax on profit', () => {
    const operation: Operation = {
      operation: 'sell',
      'unit-cost': 20.00,
      quantity: 5000
    };
    const state: SimulationState = {
      totalQuantity: 10000,
      weightedAverage: 10.00,
      accumulatedLoss: 0
    };

    const result = calculateTax(operation, state);

    expect(result.tax).toBe(10000);
  });

  it('should deduct accumulated loss from profit before tax', () => {
    const operation: Operation = {
      operation: 'sell',
      'unit-cost': 20.00,
      quantity: 3000
    };
    const state: SimulationState = {
      totalQuantity: 7000,
      weightedAverage: 10.00,
      accumulatedLoss: 25000
    };

    const result = calculateTax(operation, state);

    const profit = (20 - 10) * 3000;
    const taxableProfit = profit - 25000;
    const expectedTax = taxableProfit * 0.20;

    expect(result.tax).toBe(expectedTax);
    expect(result.newState.accumulatedLoss).toBe(0);
  });

  it('should partially deduct loss when profit > loss', () => {
    const operation: Operation = {
      operation: 'sell',
      'unit-cost': 30.00,
      quantity: 4350
    };
    const state: SimulationState = {
      totalQuantity: 5000,
      weightedAverage: 20.00,
      accumulatedLoss: 25000
    };

    const result = calculateTax(operation, state);

    const profit = (30 - 20) * 4350;
    const taxableProfit = profit - 25000;
    const expectedTax = round(taxableProfit * 0.20);

    expect(result.tax).toBe(expectedTax);
    expect(result.newState.accumulatedLoss).toBe(0);
  });

  it('should leave remaining loss when profit < loss', () => {
    const operation: Operation = {
      operation: 'sell',
      'unit-cost': 20.00,
      quantity: 2000
    };
    const state: SimulationState = {
      totalQuantity: 5000,
      weightedAverage: 10.00,
      accumulatedLoss: 40000
    };

    const result = calculateTax(operation, state);

    const profit = (20 - 10) * 2000;
    const remainingLoss = 40000 - profit;

    expect(result.tax).toBe(0);
    expect(result.newState.accumulatedLoss).toBe(remainingLoss);
  });

  it('should handle large profit amounts (Case #8)', () => {
    const operation: Operation = {
      operation: 'sell',
      'unit-cost': 50.00,
      quantity: 10000
    };
    const state: SimulationState = {
      totalQuantity: 10000,
      weightedAverage: 10.00,
      accumulatedLoss: 0
    };

    const result = calculateTax(operation, state);

    const profit = (50 - 10) * 10000;
    const expectedTax = profit * 0.20;

    expect(result.tax).toBe(expectedTax);
  });
});

describe('calculateTax - Edge Cases', () => {
  it('should handle break-even sale', () => {
    const operation: Operation = {
      operation: 'sell',
      'unit-cost': 15.00,
      quantity: 10000
    };
    const state: SimulationState = {
      totalQuantity: 15000,
      weightedAverage: 15.00,
      accumulatedLoss: 0
    };

    const result = calculateTax(operation, state);

    expect(result.tax).toBe(0);
    expect(result.newState.accumulatedLoss).toBe(0);
  });

  it('should preserve weighted average after sell', () => {
    const operation: Operation = {
      operation: 'sell',
      'unit-cost': 20.00,
      quantity: 5000
    };
    const state: SimulationState = {
      totalQuantity: 10000,
      weightedAverage: 10.00,
      accumulatedLoss: 0
    };

    const result = calculateTax(operation, state);

    expect(result.newState.weightedAverage).toBe(10.00);
  });

  it('should handle selling all stocks', () => {
    const operation: Operation = {
      operation: 'sell',
      'unit-cost': 50.00,
      quantity: 10000
    };
    const state: SimulationState = {
      totalQuantity: 10000,
      weightedAverage: 20.00,
      accumulatedLoss: 0
    };

    const result = calculateTax(operation, state);

    expect(result.newState.totalQuantity).toBe(0);
  });
});
