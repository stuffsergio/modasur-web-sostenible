import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));

export function loadConfig(targetDir = process.cwd()) {
  const defaultPath = join(__dirname, '..', 'config.default.json');
  const candidates = [
    join(targetDir, 'modasur-sostenible.config.json'),
    join(targetDir, '.modasur-sostenible.json'),
    defaultPath,
  ];
  for (const path of candidates) {
    if (existsSync(path)) {
      return JSON.parse(readFileSync(path, 'utf8'));
    }
  }
  return JSON.parse(readFileSync(defaultPath, 'utf8'));
}

export function parseArgs(argv) {
  const args = { target: process.cwd(), url: null, output: null, json: false };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--target' && argv[i + 1]) args.target = argv[++i];
    else if (a === '--url' && argv[i + 1]) args.url = argv[++i];
    else if (a === '--output' && argv[i + 1]) args.output = argv[++i];
    else if (a === '--json') args.json = true;
  }
  return args;
}