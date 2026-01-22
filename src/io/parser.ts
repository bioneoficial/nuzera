import { Operation, TaxResult } from '../domain/types';

export function parseOperations(line: string): Operation[] {
  return JSON.parse(line) as Operation[];
}

export function formatTaxResults(results: TaxResult[]): string {
  return JSON.stringify(results);
}
