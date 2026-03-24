import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { glob } from 'glob';
import type { ArchTestConfig, ArchTestResult, ArchViolation } from './types.js';

/**
 * Canonical layer order — lower index = more foundational.
 */
const LAYER_ORDER = [
  'types',
  'config',
  'repository',
  'service',
  'runtime',
  'ui',
  'hooks',
] as const;

function layerRank(layer: string): number {
  return LAYER_ORDER.indexOf(layer as (typeof LAYER_ORDER)[number]);
}

function resolveFileLayer(
  filePath: string,
  layers: Record<string, string | string[]>,
): string | null {
  for (const [layer, paths] of Object.entries(layers)) {
    const dirs = Array.isArray(paths) ? paths : [paths];
    const normalized = filePath.replace(/\\/g, '/');
    for (const dir of dirs) {
      const normDir = dir.replace(/\\/g, '/').replace(/\/$/, '');
      if (normalized.includes(`/${normDir}/`) || normalized.endsWith(`/${normDir}`)) {
        return layer;
      }
    }
  }
  return null;
}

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
 * Runs a layer-dependency architectural test.
 * Scans all TypeScript/JavaScript source files in the project and reports
 * any imports that violate the layer ordering rule.
 */
export async function runLayerDependencyTest(
  name: string,
  config: ArchTestConfig,
): Promise<ArchTestResult> {
  if (!config.layers) {
    return { name, passed: true, violations: [] };
  }

  const rootDir = resolve(config.rootDir ?? process.cwd());
  const excludePatterns = config.exclude ?? ['**/node_modules/**', '**/dist/**'];

  const files = await glob('**/*.{ts,tsx,js,jsx}', {
    cwd: rootDir,
    ignore: excludePatterns,
    absolute: true,
  });

  const violations: ArchViolation[] = [];

  for (const file of files) {
    const importerLayer = resolveFileLayer(file, config.layers);
    if (!importerLayer) continue;

    const importerRank = layerRank(importerLayer);
    if (importerRank < 0) continue;

    let source: string;
    try {
      source = readFileSync(file, 'utf-8');
    } catch {
      continue;
    }

    const imports = extractImports(source);

    for (const importPath of imports) {
      if (!importPath.startsWith('.')) continue;

      const importedLayer = resolveFileLayer(importPath, config.layers);
      if (!importedLayer) continue;

      const importedRank = layerRank(importedLayer);
      if (importedRank < 0) continue;

      if (importedRank > importerRank) {
        violations.push({
          file: file.replace(rootDir, '').replace(/^\//, ''),
          importPath,
          message:
            `"${importerLayer}" layer (rank ${importerRank}) imports from ` +
            `"${importedLayer}" layer (rank ${importedRank}): '${importPath}'`,
        });
      }
    }
  }

  return { name, passed: violations.length === 0, violations };
}
