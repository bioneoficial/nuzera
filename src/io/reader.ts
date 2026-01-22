import * as readline from 'readline';

export async function* readLines(): AsyncGenerator<string> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    terminal: false
  });
  
  for await (const line of rl) {
    if (line.trim() === '') {
      break;
    }
    yield line;
  }
}
