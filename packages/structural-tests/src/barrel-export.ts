import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { glob } from 'glob';
import type { ArchTestConfig, ArchTestResult, ArchViolation } from './types.js';

/**
 * Checks that every module directory (that contains source files)
 * exposes a barrel `index.ts` / `index.js` file.
 */
export async function runBarrelExportTest(
  name: string,
  config: ArchTestConfig,
): Promise<ArchTestResult> {
  const rootDir = resolve(config.rootDir ?? process.cwd());
  const excludePatterns = config.exclude ?? ['**/node_modules/**', '**/dist/**'];

  const dirs = await glob('src/**/', {
    cwd: rootDir,
    ignore: excludePatterns,
    absolute: true,
  });

  const violations: ArchViolation[] = [];

  for (const dir of dirs) {
    const hasSourceFiles = await glob('*.{ts,tsx}', {
      cwd: dir,
      ignore: ['*.test.ts', '*.test.tsx', '*.spec.ts', '*.spec.tsx', 'index.ts', 'index.tsx'],
      absolute: false,
    });

    if (hasSourceFiles.length === 0) continue;

    const hasIndex =
      existsSync(join(dir, 'index.ts')) ||
      existsSync(join(dir, 'index.tsx')) ||
      existsSync(join(dir, 'index.js'));

    if (!hasIndex) {
      violations.push({
        file: dir.replace(rootDir, '').replace(/^\//, ''),
        importPath: '',
        message: `Directory has source files but no barrel index.ts: ${dir.replace(rootDir, '')}`,
      });
    }
  }

  return { name, passed: violations.length === 0, violations };
}
