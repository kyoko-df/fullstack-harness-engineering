import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { glob } from 'glob';
import type { ArchTestConfig, ArchTestResult, ArchViolation } from './types.js';

const FETCH_RE = /\b(?:fetch|axios)\s*\(/g;
const API_URL_RE = /['"`](?:https?:\/\/|\/api\/)/;

/**
 * Checks that no raw fetch/axios calls to API endpoints exist outside the service layer.
 * This enforces: all API calls must go through the generated client or service layer.
 */
export async function runImportRestrictionTest(
  name: string,
  config: ArchTestConfig,
): Promise<ArchTestResult> {
  const rootDir = resolve(config.rootDir ?? process.cwd());
  const excludePatterns = config.exclude ?? ['**/node_modules/**', '**/dist/**'];

  const files = await glob('src/**/*.{ts,tsx,js,jsx}', {
    cwd: rootDir,
    ignore: excludePatterns,
    absolute: true,
  });

  const violations: ArchViolation[] = [];
  const serviceLayerPaths = config.layers?.['service'];
  const allowedPaths = serviceLayerPaths
    ? (Array.isArray(serviceLayerPaths) ? serviceLayerPaths : [serviceLayerPaths])
    : [];

  for (const file of files) {
    const normalized = file.replace(/\\/g, '/');
    const isInServiceLayer = allowedPaths.some((p) => {
      const normP = p.replace(/\\/g, '/');
      return normalized.includes(`/${normP}/`) || normalized.endsWith(`/${normP}`);
    });
    if (isInServiceLayer) continue;

    let source: string;
    try {
      source = readFileSync(file, 'utf-8');
    } catch {
      continue;
    }

    const lines = source.split('\n');
    lines.forEach((line, idx) => {
      if (FETCH_RE.test(line) && API_URL_RE.test(line)) {
        violations.push({
          file: file.replace(rootDir, '').replace(/^\//, ''),
          importPath: '',
          message:
            `Line ${idx + 1}: Raw API call detected outside service layer — ` +
            `use the generated client or service layer instead. Content: "${line.trim()}"`,
        });
      }
      FETCH_RE.lastIndex = 0;
    });
  }

  return { name, passed: violations.length === 0, violations };
}
