import { readFileSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { glob } from 'glob';
import type { ArchTestConfig, ArchTestResult, ArchViolation } from './types.js';

const IMPORT_RE = /(?:^|\n)\s*import\s+(?:type\s+)?(?:[\w\s{},*]+from\s+)?['"]([^'"]+)['"]/g;

function extractImports(source: string): string[] {
  const imports: string[] = [];
  let match: RegExpExecArray | null;
  IMPORT_RE.lastIndex = 0;
  while ((match = IMPORT_RE.exec(source)) !== null) {
    imports.push(match[1]);
  }
  return imports;
}

/**
 * Resolves a relative import specifier to an absolute file path.
 * Tries .ts, .tsx, /index.ts, /index.tsx extensions.
 */
function resolveImport(importPath: string, fromFile: string): string | null {
  if (!importPath.startsWith('.')) return null;

  const dir = dirname(fromFile);
  const base = join(dir, importPath);

  const candidates = [
    base + '.ts',
    base + '.tsx',
    base + '.js',
    base + '.jsx',
    join(base, 'index.ts'),
    join(base, 'index.tsx'),
    join(base, 'index.js'),
    base, // exact match (already has extension)
  ];

  for (const candidate of candidates) {
    try {
      readFileSync(candidate);
      return candidate;
    } catch {
      // not found, try next
    }
  }
  return null;
}

/**
 * Detects circular import dependencies using DFS cycle detection.
 * Scans all TypeScript/JavaScript source files and reports any import
 * cycles found.
 */
export async function runNoCircularTest(
  name: string,
  config: ArchTestConfig,
): Promise<ArchTestResult> {
  const rootDir = resolve(config.rootDir ?? process.cwd());
  const excludePatterns = config.exclude ?? ['**/node_modules/**', '**/dist/**'];
  const entryPatterns = config.entryPatterns ?? ['src/**/*.{ts,tsx,js,jsx}'];

  const allFiles = new Set<string>();
  for (const pattern of entryPatterns) {
    const matched = await glob(pattern, {
      cwd: rootDir,
      ignore: excludePatterns,
      absolute: true,
    });
    matched.forEach((f: string) => allFiles.add(f));
  }

  // Build adjacency list
  const graph = new Map<string, string[]>();
  for (const file of allFiles) {
    let source: string;
    try {
      source = readFileSync(file, 'utf-8');
    } catch {
      continue;
    }
    const imports = extractImports(source);
    const resolved: string[] = [];
    for (const imp of imports) {
      const target = resolveImport(imp, file);
      if (target && allFiles.has(target)) {
        resolved.push(target);
      }
    }
    graph.set(file, resolved);
  }

  // DFS cycle detection
  const violations: ArchViolation[] = [];
  const visited = new Set<string>();
  const inStack = new Set<string>();
  const reportedCycles = new Set<string>();

  function dfs(node: string, path: string[]): void {
    if (inStack.has(node)) {
      // Found a cycle — extract the cycle portion
      const cycleStart = path.indexOf(node);
      if (cycleStart === -1) return;
      const cycle = path.slice(cycleStart).concat(node);
      const cycleKey = [...cycle].sort().join('|');

      if (!reportedCycles.has(cycleKey)) {
        reportedCycles.add(cycleKey);
        const cycleDisplay = cycle
          .map((f) => f.replace(rootDir, '').replace(/^\//, ''))
          .join(' → ');
        violations.push({
          file: node.replace(rootDir, '').replace(/^\//, ''),
          importPath: '',
          message: `Circular dependency detected: ${cycleDisplay}`,
        });
      }
      return;
    }

    if (visited.has(node)) return;

    visited.add(node);
    inStack.add(node);
    path.push(node);

    const neighbors = graph.get(node) ?? [];
    for (const neighbor of neighbors) {
      dfs(neighbor, path);
    }

    path.pop();
    inStack.delete(node);
  }

  for (const file of allFiles) {
    if (!visited.has(file)) {
      dfs(file, []);
    }
  }

  return { name, passed: violations.length === 0, violations };
}
