import { processOperations } from '../../src/application/processor';
import { Operation } from '../../src/domain/types';

describe('Performance Benchmarks', () => {
  describe('Throughput Tests', () => {
    it('should process 1000 operations in under 100ms', () => {
      const operations: Operation[] = [];
      
      for (let i = 0; i < 500; i++) {
        operations.push({ operation: 'buy', 'unit-cost': 10.00 + i, quantity: 100 });
        operations.push({ operation: 'sell', 'unit-cost': 15.00 + i, quantity: 50 });
      }

      const startTime = performance.now();
      const result = processOperations(operations);
      const endTime = performance.now();
      const duration = endTime - startTime;

      expect(result).toHaveLength(1000);
      expect(duration).toBeLessThan(100);
    });

    it('should handle 10000 operations efficiently', () => {
      const operations: Operation[] = [];
      
      for (let i = 0; i < 10000; i++) {
        operations.push({ 
          operation: i % 2 === 0 ? 'buy' : 'sell', 
          'unit-cost': 10.00 + (i % 100), 
          quantity: 100 
        });
      }

      const startTime = performance.now();
      const result = processOperations(operations);
      const endTime = performance.now();
      const duration = endTime - startTime;

      expect(result).toHaveLength(10000);
      expect(duration).toBeLessThan(1000);
    });
  });

  describe('Memory Efficiency', () => {
    it('should maintain constant state size regardless of operations count', () => {
      const smallOps: Operation[] = [
        { operation: 'buy', 'unit-cost': 10.00, quantity: 100 },
        { operation: 'sell', 'unit-cost': 20.00, quantity: 50 }
      ];

      const largeOps: Operation[] = [];
      for (let i = 0; i < 1000; i++) {
        largeOps.push({ operation: 'buy', 'unit-cost': 10.00, quantity: 100 });
      }

      const result1 = processOperations(smallOps);
      const result2 = processOperations(largeOps);

      expect(result1).toHaveLength(2);
      expect(result2).toHaveLength(1000);
    });
  });

  describe('Worst Case Scenarios', () => {
    it('should handle alternating buy/sell efficiently', () => {
      const operations: Operation[] = [];
      
      for (let i = 0; i < 500; i++) {
        operations.push({ operation: 'buy', 'unit-cost': 10.00, quantity: 100 });
        operations.push({ operation: 'sell', 'unit-cost': 20.00, quantity: 50 });
      }

      const startTime = performance.now();
      processOperations(operations);
      const duration = performance.now() - startTime;

      expect(duration).toBeLessThan(50);
    });

    it('should handle large loss accumulation efficiently', () => {
      const operations: Operation[] = [
        { operation: 'buy', 'unit-cost': 100.00, quantity: 10000 }
      ];

      for (let i = 0; i < 100; i++) {
        operations.push({ operation: 'sell', 'unit-cost': 1.00, quantity: 50 });
      }

      const startTime = performance.now();
      const result = processOperations(operations);
      const duration = performance.now() - startTime;

      expect(result).toHaveLength(101);
      expect(duration).toBeLessThan(20);
    });
  });

  describe('Precision Under Load', () => {
    it('should maintain precision with many decimal operations', () => {
      const operations: Operation[] = [];
      
      for (let i = 0; i < 100; i++) {
        operations.push({ 
          operation: 'buy', 
          'unit-cost': 10.33 + (i * 0.01), 
          quantity: 100 + i 
        });
      }

      for (let i = 0; i < 50; i++) {
        operations.push({ 
          operation: 'sell', 
          'unit-cost': 15.67 + (i * 0.01), 
          quantity: 50 
        });
      }

      const result = processOperations(operations);

      result.forEach(r => {
        expect(r.tax).toBeGreaterThanOrEqual(0);
        expect(Number.isFinite(r.tax)).toBe(true);
        expect(r.tax.toString().split('.')[1]?.length || 0).toBeLessThanOrEqual(2);
      });
    });
  });
});
