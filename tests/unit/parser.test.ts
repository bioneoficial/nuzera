import { parseOperations, formatTaxResults } from '../../src/io/parser';

describe('parseOperations', () => {
  it('should parse valid JSON operation array', () => {
    const input = '[{"operation":"buy", "unit-cost":10.00, "quantity": 100}]';
    const result = parseOperations(input);

    expect(result).toEqual([
      { operation: 'buy', 'unit-cost': 10.00, quantity: 100 }
    ]);
  });

  it('should parse multiple operations', () => {
    const input = '[{"operation":"buy", "unit-cost":10.00, "quantity": 100},{"operation":"sell", "unit-cost":15.00, "quantity": 50}]';
    const result = parseOperations(input);

    expect(result).toHaveLength(2);
    expect(result[0].operation).toBe('buy');
    expect(result[1].operation).toBe('sell');
  });

  it('should handle decimal numbers correctly', () => {
    const input = '[{"operation":"buy", "unit-cost":5000.00, "quantity": 10}]';
    const result = parseOperations(input);

    expect(result[0]['unit-cost']).toBe(5000.00);
  });
});

describe('formatTaxResults', () => {
  it('should format single tax result', () => {
    const input = [{ tax: 0.0 }];
    const result = formatTaxResults(input);

    expect(result).toBe('[{"tax":0}]');
  });

  it('should format multiple tax results', () => {
    const input = [{ tax: 0.0 }, { tax: 10000.0 }];
    const result = formatTaxResults(input);

    expect(result).toBe('[{"tax":0},{"tax":10000}]');
  });

  it('should preserve decimal precision', () => {
    const input = [{ tax: 1000.0 }, { tax: 3700.0 }];
    const result = formatTaxResults(input);

    expect(result).toBe('[{"tax":1000},{"tax":3700}]');
  });
});
