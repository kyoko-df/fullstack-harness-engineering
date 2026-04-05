/**
 * Entropy check: Scan for exported symbols that are never imported elsewhere.
 * Adapted for the react-node monorepo layout (packages/backend, packages/frontend, packages/shared).
 * A heuristic check — not a full treeshaking analysis. Flags candidates for review.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { glob } from 'glob';

const ROOT = resolve(import.meta.dirname, '../..');

const EXPORT_RE = /export\s+(?:async\s+)?(?:function|const|class|type|interface|enum)\s+(\w+)/g;
const IMPORT_RE = /import\s+.*?(?:{([^}]+)}|(\w+))\s+from/g;

async function scanDeadCode(): Promise<string[]> {
  const violations: string[] = [];

  const files = await glob('packages/*/src/**/*.{ts,tsx}', {
    cwd: ROOT,
    ignore: ['**/*.test.ts', '**/*.test.tsx', '**/index.ts'],
    absolute: true,
  });

  const exportMap = new Map<string, string>(); // symbol → file

  // Collect all exports
  for (const file of files) {
    const source = readFileSync(file, 'utf-8');
    let match: RegExpExecArray | null;
    EXPORT_RE.lastIndex = 0;
    while ((match = EXPORT_RE.exec(source)) !== null) {
      exportMap.set(match[1], file.replace(ROOT, ''));
    }
  }

  // Collect all imports across the entire codebase
  const allFiles = await glob('packages/*/src/**/*.{ts,tsx}', {
    cwd: ROOT,
    ignore: ['**/*.test.ts', '**/*.test.tsx'],
    absolute: true,
  });

  const usedSymbols = new Set<string>();
  for (const file of allFiles) {
    const source = readFileSync(file, 'utf-8');
    let match: RegExpExecArray | null;
    IMPORT_RE.lastIndex = 0;
    while ((match = IMPORT_RE.exec(source)) !== null) {
      const named = match[1];
      if (named) {
        named.split(',').map((s) => s.trim().split(' as ')[0].trim()).forEach((s) => {
          if (s) usedSymbols.add(s);
        });
      }
      if (match[2]) usedSymbols.add(match[2]);
    }
  }

  for (const [symbol, file] of exportMap) {
    if (!usedSymbols.has(symbol)) {
      violations.push(`UNUSED EXPORT: "${symbol}" in ${file} is exported but never imported`);
    }
  }

  return violations;
}

const results = await scanDeadCode();
if (results.length > 0) {
  console.warn('\n⚠️  dead-code-scanner candidates (review manually):\n');
  results.forEach((v) => console.warn('  ' + v));
  // Dead code is a warning, not a hard failure
  process.exit(0);
} else {
  console.log('✅ dead-code-scanner: no unused exports detected');
}
