#!/usr/bin/env node

import { readLines } from './io/reader';
import { writeLine } from './io/writer';
import { parseOperations, formatTaxResults } from './io/parser';
import { processOperations } from './application/processor';

async function main(): Promise<void> {
  for await (const line of readLines()) {
    const operations = parseOperations(line);
    const results = processOperations(operations);
    const output = formatTaxResults(results);
    writeLine(output);
  }
}

main().catch(() => {
  process.exit(1);
});
