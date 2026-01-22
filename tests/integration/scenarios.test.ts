import { processOperations } from '../../src/application/processor';
import { Operation } from '../../src/domain/types';

describe('Integration Tests - Challenge Cases', () => {
  describe('Case #1: Small Operations Under Threshold', () => {
    it('should return zero tax for all operations under R$20k threshold', () => {
      const operations: Operation[] = [
        { operation: 'buy', 'unit-cost': 10.00, quantity: 100 },
        { operation: 'sell', 'unit-cost': 15.00, quantity: 50 },
        { operation: 'sell', 'unit-cost': 15.00, quantity: 50 }
      ];

      const result = processOperations(operations);

      expect(result).toEqual([
        { tax: 0.0 },
        { tax: 0.0 },
        { tax: 0.0 }
      ]);
    });
  });

  describe('Case #2: Profit and Loss', () => {
    it('should calculate tax on profit and handle loss', () => {
      const operations: Operation[] = [
        { operation: 'buy', 'unit-cost': 10.00, quantity: 10000 },
        { operation: 'sell', 'unit-cost': 20.00, quantity: 5000 },
        { operation: 'sell', 'unit-cost': 5.00, quantity: 5000 }
      ];

      const result = processOperations(operations);

      expect(result).toEqual([
        { tax: 0.0 },
        { tax: 10000.0 },
        { tax: 0.0 }
      ]);
    });
  });

  describe('Case #3: Loss Carryforward', () => {
    it('should deduct accumulated loss from future profit', () => {
      const operations: Operation[] = [
        { operation: 'buy', 'unit-cost': 10.00, quantity: 10000 },
        { operation: 'sell', 'unit-cost': 5.00, quantity: 5000 },
        { operation: 'sell', 'unit-cost': 20.00, quantity: 3000 }
      ];

      const result = processOperations(operations);

      expect(result).toEqual([
        { tax: 0.0 },
        { tax: 0.0 },
        { tax: 1000.0 }
      ]);
    });
  });

  describe('Case #4: Weighted Average - No Profit/Loss', () => {
    it('should handle weighted average resulting in break-even', () => {
      const operations: Operation[] = [
        { operation: 'buy', 'unit-cost': 10.00, quantity: 10000 },
        { operation: 'buy', 'unit-cost': 25.00, quantity: 5000 },
        { operation: 'sell', 'unit-cost': 15.00, quantity: 10000 }
      ];

      const result = processOperations(operations);

      expect(result).toEqual([
        { tax: 0.0 },
        { tax: 0.0 },
        { tax: 0.0 }
      ]);
    });
  });

  describe('Case #5: Weighted Average - Profit on Second Sell', () => {
    it('should calculate tax on second sell after weighted average', () => {
      const operations: Operation[] = [
        { operation: 'buy', 'unit-cost': 10.00, quantity: 10000 },
        { operation: 'buy', 'unit-cost': 25.00, quantity: 5000 },
        { operation: 'sell', 'unit-cost': 15.00, quantity: 10000 },
        { operation: 'sell', 'unit-cost': 25.00, quantity: 5000 }
      ];

      const result = processOperations(operations);

      expect(result).toEqual([
        { tax: 0.0 },
        { tax: 0.0 },
        { tax: 0.0 },
        { tax: 10000.0 }
      ]);
    });
  });

  describe('Case #6: Loss Under Threshold Still Accumulates', () => {
    it('should accumulate loss even when under threshold', () => {
      const operations: Operation[] = [
        { operation: 'buy', 'unit-cost': 10.00, quantity: 10000 },
        { operation: 'sell', 'unit-cost': 2.00, quantity: 5000 },
        { operation: 'sell', 'unit-cost': 20.00, quantity: 2000 },
        { operation: 'sell', 'unit-cost': 20.00, quantity: 2000 },
        { operation: 'sell', 'unit-cost': 25.00, quantity: 1000 }
      ];

      const result = processOperations(operations);

      expect(result).toEqual([
        { tax: 0.0 },
        { tax: 0.0 },
        { tax: 0.0 },
        { tax: 0.0 },
        { tax: 3000.0 }
      ]);
    });
  });

  describe('Case #7: Buy After Complete Selloff', () => {
    it('should reset weighted average after buying again', () => {
      const operations: Operation[] = [
        { operation: 'buy', 'unit-cost': 10.00, quantity: 10000 },
        { operation: 'sell', 'unit-cost': 2.00, quantity: 5000 },
        { operation: 'sell', 'unit-cost': 20.00, quantity: 2000 },
        { operation: 'sell', 'unit-cost': 20.00, quantity: 2000 },
        { operation: 'sell', 'unit-cost': 25.00, quantity: 1000 },
        { operation: 'buy', 'unit-cost': 20.00, quantity: 10000 },
        { operation: 'sell', 'unit-cost': 15.00, quantity: 5000 },
        { operation: 'sell', 'unit-cost': 30.00, quantity: 4350 },
        { operation: 'sell', 'unit-cost': 30.00, quantity: 650 }
      ];

      const result = processOperations(operations);

      expect(result).toEqual([
        { tax: 0.0 },
        { tax: 0.0 },
        { tax: 0.0 },
        { tax: 0.0 },
        { tax: 3000.0 },
        { tax: 0.0 },
        { tax: 0.0 },
        { tax: 3700.0 },
        { tax: 0.0 }
      ]);
    });
  });

  describe('Case #8: Multiple Buy-Sell Cycles', () => {
    it('should handle complete sell followed by new buy cycle', () => {
      const operations: Operation[] = [
        { operation: 'buy', 'unit-cost': 10.00, quantity: 10000 },
        { operation: 'sell', 'unit-cost': 50.00, quantity: 10000 },
        { operation: 'buy', 'unit-cost': 20.00, quantity: 10000 },
        { operation: 'sell', 'unit-cost': 50.00, quantity: 10000 }
      ];

      const result = processOperations(operations);

      expect(result).toEqual([
        { tax: 0.0 },
        { tax: 80000.0 },
        { tax: 0.0 },
        { tax: 60000.0 }
      ]);
    });
  });

  describe('Case #9: Complex Weighted Average', () => {
    it('should handle complex weighted average with threshold edge case', () => {
      const operations: Operation[] = [
        { operation: 'buy', 'unit-cost': 5000.00, quantity: 10 },
        { operation: 'sell', 'unit-cost': 4000.00, quantity: 5 },
        { operation: 'buy', 'unit-cost': 15000.00, quantity: 5 },
        { operation: 'buy', 'unit-cost': 4000.00, quantity: 2 },
        { operation: 'buy', 'unit-cost': 23000.00, quantity: 2 },
        { operation: 'sell', 'unit-cost': 20000.00, quantity: 1 },
        { operation: 'sell', 'unit-cost': 12000.00, quantity: 10 },
        { operation: 'sell', 'unit-cost': 15000.00, quantity: 3 }
      ];

      const result = processOperations(operations);

      expect(result).toEqual([
        { tax: 0.0 },
        { tax: 0.0 },
        { tax: 0.0 },
        { tax: 0.0 },
        { tax: 0.0 },
        { tax: 0.0 },
        { tax: 1000.0 },
        { tax: 2400.0 }
      ]);
    });
  });

  describe('Multi-Line Independence', () => {
    it('should process each simulation independently', () => {
      const simulation1: Operation[] = [
        { operation: 'buy', 'unit-cost': 10.00, quantity: 100 },
        { operation: 'sell', 'unit-cost': 15.00, quantity: 50 },
        { operation: 'sell', 'unit-cost': 15.00, quantity: 50 }
      ];

      const simulation2: Operation[] = [
        { operation: 'buy', 'unit-cost': 10.00, quantity: 10000 },
        { operation: 'sell', 'unit-cost': 20.00, quantity: 5000 },
        { operation: 'sell', 'unit-cost': 5.00, quantity: 5000 }
      ];

      const result1 = processOperations(simulation1);
      const result2 = processOperations(simulation2);

      expect(result1).toEqual([
        { tax: 0.0 },
        { tax: 0.0 },
        { tax: 0.0 }
      ]);

      expect(result2).toEqual([
        { tax: 0.0 },
        { tax: 10000.0 },
        { tax: 0.0 }
      ]);
    });
  });
});
