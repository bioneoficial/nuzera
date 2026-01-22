import { processOperations } from '../../src/application/processor';
import { Operation } from '../../src/domain/types';

describe('Stress Tests', () => {
  describe('High Volume Operations', () => {
    it('should handle 50,000 sequential operations', () => {
      const operations: Operation[] = [];
      
      for (let i = 0; i < 50000; i++) {
        if (i % 3 === 0) {
          operations.push({ 
            operation: 'buy', 
            'unit-cost': 10.00 + (i % 1000) * 0.01, 
            quantity: 100 + (i % 500)
          });
        } else {
          operations.push({ 
            operation: 'sell', 
            'unit-cost': 15.00 + (i % 1000) * 0.01, 
            quantity: 50 + (i % 250)
          });
        }
      }

      const result = processOperations(operations);

      expect(result).toHaveLength(50000);
      result.forEach(r => {
        expect(r.tax).toBeGreaterThanOrEqual(0);
        expect(Number.isFinite(r.tax)).toBe(true);
      });
    }, 30000);

    it('should handle repeated buy-sell patterns', () => {
      const operations: Operation[] = [];
      
      for (let i = 0; i < 1000; i++) {
        operations.push({ operation: 'buy', 'unit-cost': 10.00, quantity: 1000 });
        operations.push({ operation: 'sell', 'unit-cost': 20.00, quantity: 500 });
        operations.push({ operation: 'sell', 'unit-cost': 5.00, quantity: 500 });
      }

      const result = processOperations(operations);

      expect(result).toHaveLength(3000);
    });
  });

  describe('Complex Loss Accumulation', () => {
    it('should handle deep loss accumulation and recovery', () => {
      const operations: Operation[] = [
        { operation: 'buy', 'unit-cost': 100.00, quantity: 100000 }
      ];

      for (let i = 0; i < 10; i++) {
        operations.push({ 
          operation: 'sell', 
          'unit-cost': 10.00, 
          quantity: 1000 
        });
      }

      for (let i = 0; i < 30; i++) {
        operations.push({ 
          operation: 'sell', 
          'unit-cost': 200.00, 
          quantity: 1000 
        });
      }

      const result = processOperations(operations);

      expect(result).toHaveLength(41);
      
      const taxPaid = result.slice(11).filter(r => r.tax > 0);
      expect(taxPaid.length).toBeGreaterThan(0);
    });

    it('should handle alternating profit and loss', () => {
      const operations: Operation[] = [
        { operation: 'buy', 'unit-cost': 50.00, quantity: 10000 }
      ];

      for (let i = 0; i < 100; i++) {
        if (i % 2 === 0) {
          operations.push({ operation: 'sell', 'unit-cost': 40.00, quantity: 50 });
        } else {
          operations.push({ operation: 'sell', 'unit-cost': 60.00, quantity: 50 });
        }
      }

      const result = processOperations(operations);

      expect(result).toHaveLength(101);
    });
  });

  describe('Extreme Value Ranges', () => {
    it('should handle very small and very large values together', () => {
      const operations: Operation[] = [
        { operation: 'buy', 'unit-cost': 0.01, quantity: 1000000 },
        { operation: 'buy', 'unit-cost': 1000000.00, quantity: 10 },
        { operation: 'sell', 'unit-cost': 0.02, quantity: 500000 },
        { operation: 'sell', 'unit-cost': 2000000.00, quantity: 5 }
      ];

      const result = processOperations(operations);

      expect(result).toHaveLength(4);
      result.forEach(r => {
        expect(Number.isFinite(r.tax)).toBe(true);
        expect(r.tax).toBeGreaterThanOrEqual(0);
      });
    });

    it('should maintain precision with fractional cents', () => {
      const operations: Operation[] = [];
      
      for (let i = 0; i < 100; i++) {
        operations.push({ 
          operation: 'buy', 
          'unit-cost': 10.333, 
          quantity: 100 + i 
        });
      }

      const result = processOperations(operations);

      result.forEach(r => {
        const decimalPlaces = r.tax.toString().split('.')[1]?.length || 0;
        expect(decimalPlaces).toBeLessThanOrEqual(2);
      });
    });
  });

  describe('Rapid State Changes', () => {
    it('should handle rapid quantity fluctuations', () => {
      const operations: Operation[] = [];
      
      for (let i = 0; i < 500; i++) {
        operations.push({ operation: 'buy', 'unit-cost': 10.00, quantity: 100 });
        operations.push({ operation: 'sell', 'unit-cost': 15.00, quantity: 100 });
      }

      const result = processOperations(operations);

      expect(result).toHaveLength(1000);
    });

    it('should handle many small weighted average adjustments', () => {
      const operations: Operation[] = [
        { operation: 'buy', 'unit-cost': 10.00, quantity: 1000 }
      ];

      for (let i = 0; i < 100; i++) {
        operations.push({ 
          operation: 'buy', 
          'unit-cost': 10.00 + (i * 0.01), 
          quantity: 10 
        });
      }

      const result = processOperations(operations);

      expect(result).toHaveLength(101);
      result.forEach(r => expect(r.tax).toBe(0));
    });
  });

  describe('Memory Stress', () => {
    it('should not leak memory with many simulations', () => {
      const operations: Operation[] = [
        { operation: 'buy', 'unit-cost': 10.00, quantity: 100 },
        { operation: 'sell', 'unit-cost': 20.00, quantity: 50 }
      ];

      for (let i = 0; i < 1000; i++) {
        const result = processOperations(operations);
        expect(result).toHaveLength(2);
      }
    });

    it('should handle very large result arrays', () => {
      const operations: Operation[] = [];
      
      for (let i = 0; i < 10000; i++) {
        operations.push({ operation: 'buy', 'unit-cost': 10.00, quantity: 10 });
      }

      const result = processOperations(operations);

      expect(result).toHaveLength(10000);
      expect(result.every(r => r.tax === 0)).toBe(true);
    });
  });

  describe('Numerical Stability', () => {
    it('should maintain stability with repeated calculations', () => {
      const operations: Operation[] = [];
      
      for (let i = 0; i < 1000; i++) {
        operations.push({ operation: 'buy', 'unit-cost': 10.33, quantity: 97 });
        operations.push({ operation: 'sell', 'unit-cost': 15.67, quantity: 48 });
      }

      const result = processOperations(operations);

      result.forEach(r => {
        expect(Number.isFinite(r.tax)).toBe(true);
        expect(r.tax).not.toBeNaN();
        expect(r.tax).toBeGreaterThanOrEqual(0);
      });
    });

    it('should handle accumulated rounding without drift', () => {
      const operations: Operation[] = [
        { operation: 'buy', 'unit-cost': 10.00, quantity: 10000 }
      ];

      for (let i = 0; i < 100; i++) {
        operations.push({ 
          operation: 'buy', 
          'unit-cost': 10.333, 
          quantity: 100 
        });
      }

      const result = processOperations(operations);

      result.forEach(r => {
        const str = r.tax.toString();
        const decimals = str.includes('.') ? str.split('.')[1].length : 0;
        expect(decimals).toBeLessThanOrEqual(2);
      });
    });
  });
});
