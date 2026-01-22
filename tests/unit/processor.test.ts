import { processOperations } from '../../src/application/processor';
import { Operation } from '../../src/domain/types';

describe('processOperations', () => {
  it('should process empty array', () => {
    const result = processOperations([]);
    expect(result).toEqual([]);
  });

  it('should process single buy operation', () => {
    const operations: Operation[] = [
      { operation: 'buy', 'unit-cost': 10.00, quantity: 100 }
    ];

    const result = processOperations(operations);

    expect(result).toEqual([{ tax: 0 }]);
  });

  it('should process multiple operations maintaining state', () => {
    const operations: Operation[] = [
      { operation: 'buy', 'unit-cost': 10.00, quantity: 10000 },
      { operation: 'sell', 'unit-cost': 20.00, quantity: 5000 }
    ];

    const result = processOperations(operations);

    expect(result).toEqual([
      { tax: 0 },
      { tax: 10000 }
    ]);
  });

  it('should maintain loss carryforward across operations', () => {
    const operations: Operation[] = [
      { operation: 'buy', 'unit-cost': 10.00, quantity: 10000 },
      { operation: 'sell', 'unit-cost': 5.00, quantity: 5000 },
      { operation: 'sell', 'unit-cost': 20.00, quantity: 3000 }
    ];

    const result = processOperations(operations);

    expect(result).toEqual([
      { tax: 0 },
      { tax: 0 },
      { tax: 1000 }
    ]);
  });

  it('should update weighted average across multiple buys', () => {
    const operations: Operation[] = [
      { operation: 'buy', 'unit-cost': 10.00, quantity: 10000 },
      { operation: 'buy', 'unit-cost': 25.00, quantity: 5000 },
      { operation: 'sell', 'unit-cost': 15.00, quantity: 10000 }
    ];

    const result = processOperations(operations);

    expect(result).toEqual([
      { tax: 0 },
      { tax: 0 },
      { tax: 0 }
    ]);
  });
});
