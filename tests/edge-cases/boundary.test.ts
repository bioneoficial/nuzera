import { processOperations } from '../../src/application/processor';
import { calculateWeightedAverage, calculateProfitOrLoss, round } from '../../src/domain/calculator';
import { Operation } from '../../src/domain/types';

describe('Boundary Condition Tests', () => {
  describe('Threshold Boundary', () => {
    it('should not tax at exactly R$20,000.00', () => {
      const operations: Operation[] = [
        { operation: 'buy', 'unit-cost': 10.00, quantity: 10000 },
        { operation: 'sell', 'unit-cost': 20.00, quantity: 1000 }
      ];

      const result = processOperations(operations);

      expect(result[1].tax).toBe(0);
    });

    it('should tax at R$20,000.01', () => {
      const operations: Operation[] = [
        { operation: 'buy', 'unit-cost': 10.00, quantity: 10000 },
        { operation: 'sell', 'unit-cost': 20.0001, quantity: 1000 }
      ];

      const result = processOperations(operations);

      expect(result[1].tax).toBeGreaterThan(0);
    });

    it('should not tax at R$19,999.99', () => {
      const operations: Operation[] = [
        { operation: 'buy', 'unit-cost': 10.00, quantity: 10000 },
        { operation: 'sell', 'unit-cost': 100.00, quantity: 199 }
      ];

      const result = processOperations(operations);

      expect(result[1].tax).toBe(0);
    });
  });

  describe('Zero and Negative Edge Cases', () => {
    it('should handle zero quantity edge case (theoretical)', () => {
      const avg = calculateWeightedAverage(0, 0, 100, 10.00);
      expect(avg).toBe(10.00);
    });

    it('should handle very small quantities', () => {
      const operations: Operation[] = [
        { operation: 'buy', 'unit-cost': 10000.00, quantity: 1 },
        { operation: 'sell', 'unit-cost': 25000.00, quantity: 1 }
      ];

      const result = processOperations(operations);

      expect(result[1].tax).toBe(3000);
    });

    it('should handle very large quantities', () => {
      const operations: Operation[] = [
        { operation: 'buy', 'unit-cost': 0.01, quantity: 10000000 },
        { operation: 'sell', 'unit-cost': 0.02, quantity: 5000000 }
      ];

      const result = processOperations(operations);

      expect(result[1].tax).toBe(10000);
    });
  });

  describe('Precision Boundaries', () => {
    it('should handle very small unit costs', () => {
      const operations: Operation[] = [
        { operation: 'buy', 'unit-cost': 0.01, quantity: 10000000 },
        { operation: 'sell', 'unit-cost': 0.02, quantity: 5000000 }
      ];

      const result = processOperations(operations);

      expect(result[0].tax).toBe(0);
      expect(result[1].tax).toBeGreaterThan(0);
    });

    it('should handle very large unit costs', () => {
      const operations: Operation[] = [
        { operation: 'buy', 'unit-cost': 1000000.00, quantity: 10 },
        { operation: 'sell', 'unit-cost': 2000000.00, quantity: 5 }
      ];

      const result = processOperations(operations);

      expect(result[1].tax).toBe(1000000);
    });

    it('should round 0.005 correctly', () => {
      expect(round(0.005)).toBe(0.01);
      expect(round(0.004)).toBe(0);
    });

    it('should round 0.995 correctly', () => {
      expect(round(0.995)).toBe(1);
      expect(round(0.994)).toBe(0.99);
    });

    it('should handle numbers very close to zero', () => {
      const profit = calculateProfitOrLoss(10.001, 10.000, 100);
      expect(profit).toBeCloseTo(0.1, 10);
    });
  });

  describe('State Transition Boundaries', () => {
    it('should handle transition from 0 to non-zero quantity', () => {
      const operations: Operation[] = [
        { operation: 'buy', 'unit-cost': 10.00, quantity: 100 }
      ];

      const result = processOperations(operations);

      expect(result[0].tax).toBe(0);
    });

    it('should handle transition back to 0 quantity', () => {
      const operations: Operation[] = [
        { operation: 'buy', 'unit-cost': 10.00, quantity: 100 },
        { operation: 'sell', 'unit-cost': 20.00, quantity: 100 }
      ];

      const result = processOperations(operations);

      expect(result).toHaveLength(2);
    });

    it('should handle buying after selling all stocks', () => {
      const operations: Operation[] = [
        { operation: 'buy', 'unit-cost': 10.00, quantity: 100 },
        { operation: 'sell', 'unit-cost': 20.00, quantity: 100 },
        { operation: 'buy', 'unit-cost': 15.00, quantity: 200 }
      ];

      const result = processOperations(operations);

      expect(result).toHaveLength(3);
      expect(result[2].tax).toBe(0);
    });
  });

  describe('Loss Carryforward Boundaries', () => {
    it('should handle loss exactly equal to profit', () => {
      const operations: Operation[] = [
        { operation: 'buy', 'unit-cost': 20.00, quantity: 10000 },
        { operation: 'sell', 'unit-cost': 10.00, quantity: 5000 },
        { operation: 'sell', 'unit-cost': 30.00, quantity: 5000 }
      ];

      const result = processOperations(operations);

      expect(result[2].tax).toBe(0);
    });

    it('should handle very large accumulated loss', () => {
      const operations: Operation[] = [
        { operation: 'buy', 'unit-cost': 1000.00, quantity: 100000 },
        { operation: 'sell', 'unit-cost': 1.00, quantity: 50000 },
        { operation: 'sell', 'unit-cost': 1001.00, quantity: 50000 }
      ];

      const result = processOperations(operations);

      expect(result[2].tax).toBe(0);
    });

    it('should handle loss greater than subsequent profit', () => {
      const operations: Operation[] = [
        { operation: 'buy', 'unit-cost': 100.00, quantity: 10000 },
        { operation: 'sell', 'unit-cost': 10.00, quantity: 5000 },
        { operation: 'sell', 'unit-cost': 110.00, quantity: 2000 }
      ];

      const result = processOperations(operations);

      expect(result[2].tax).toBe(0);
    });
  });

  describe('Weighted Average Boundaries', () => {
    it('should handle weighted average calculation with equal prices', () => {
      const avg = calculateWeightedAverage(100, 10.00, 100, 10.00);
      expect(avg).toBe(10.00);
    });

    it('should handle weighted average with very different quantities', () => {
      const avg = calculateWeightedAverage(1, 100.00, 10000, 10.00);
      expect(avg).toBeCloseTo(10.01, 2);
    });

    it('should handle weighted average with very different prices', () => {
      const avg = calculateWeightedAverage(100, 1.00, 100, 10000.00);
      expect(avg).toBe(5000.50);
    });
  });

  describe('Multiple Simulation Independence', () => {
    it('should not leak state between simulations', () => {
      const sim1: Operation[] = [
        { operation: 'buy', 'unit-cost': 10.00, quantity: 10000 },
        { operation: 'sell', 'unit-cost': 5.00, quantity: 5000 }
      ];

      const sim2: Operation[] = [
        { operation: 'buy', 'unit-cost': 20.00, quantity: 10000 },
        { operation: 'sell', 'unit-cost': 30.00, quantity: 5000 }
      ];

      processOperations(sim1);
      const result2 = processOperations(sim2);

      expect(result2[1].tax).toBe(10000);
    });
  });

  describe('Empty and Single Operation Cases', () => {
    it('should handle empty operations array', () => {
      const result = processOperations([]);
      expect(result).toEqual([]);
    });

    it('should handle single buy operation', () => {
      const result = processOperations([
        { operation: 'buy', 'unit-cost': 10.00, quantity: 100 }
      ]);
      expect(result).toEqual([{ tax: 0 }]);
    });

    it('should handle single sell operation (theoretical edge case)', () => {
      const result = processOperations([
        { operation: 'sell', 'unit-cost': 10.00, quantity: 100 }
      ]);
      
      expect(result).toHaveLength(1);
    });
  });
});
