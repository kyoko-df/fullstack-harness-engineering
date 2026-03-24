/**
 * Canonical layer order for dependency validation.
 * Lower index = lower layer = fewer allowed imports.
 */
export const LAYER_ORDER = [
  'types',
  'config',
  'repository',
  'service',
  'runtime',
  'ui',
  'hooks',
] as const;

export type LayerName = (typeof LAYER_ORDER)[number];

/**
 * Returns the numeric rank of a layer (lower = more foundational).
 * Returns -1 if the layer name is not recognized.
 */
export function layerRank(layer: string): number {
  return LAYER_ORDER.indexOf(layer as LayerName);
}

/**
 * Given a file path and a layer-to-directories mapping,
 * returns the name of the layer this file belongs to, or null.
 *
 * @param filePath - Absolute or relative file path to classify
 * @param layerPaths - Map of layer name → directory path(s)
 * @param baseDir - Optional base directory for resolving relative paths
 */
export function resolveFileLayer(
  filePath: string,
  layerPaths: Record<string, string | string[]>,
  baseDir?: string,
): string | null {
  for (const [layer, paths] of Object.entries(layerPaths)) {
    const dirs = Array.isArray(paths) ? paths : [paths];
    const normalized = filePath.replace(/\\/g, '/');

    for (const dir of dirs) {
      const normDir = dir.replace(/\\/g, '/');
      // Direct substring match (absolute paths or paths already containing the layer dir)
      if (normalized.includes(`/${normDir}/`) || normalized.endsWith(`/${normDir}`)) {
        return layer;
      }
      // Resolve relative import paths against the base directory when provided
      if (baseDir && filePath.startsWith('.')) {
        const resolved = resolveRelative(baseDir, filePath);
        if (resolved.includes(`/${normDir}/`) || resolved.endsWith(`/${normDir}`)) {
          return layer;
        }
      }
    }
  }
  return null;
}

/**
 * Simple relative path resolver — joins baseDir and relative path
 * without requiring Node's path module (keeps this util side-effect-free).
 */
function resolveRelative(baseDir: string, relativePath: string): string {
  const baseParts = baseDir.replace(/\\/g, '/').split('/');
  const relParts = relativePath.replace(/\\/g, '/').split('/');

  for (const part of relParts) {
    if (part === '..') {
      baseParts.pop();
    } else if (part !== '.') {
      baseParts.push(part);
    }
  }
  return baseParts.join('/');
}
