import type { LayerMapping } from './schema.js';

/**
 * Directory pattern detection rules for mapping existing project dirs to harness layers.
 * Ordered by priority: first match wins.
 */
export const LAYER_DETECTION_RULES: Record<
  'frontend' | 'backend',
  Record<string, string[]>
> = {
  frontend: {
    types: [
      'src/types',
      'src/interfaces',
      'src/@types',
      'src/shared/types',
      'types',
    ],
    config: [
      'src/config',
      'src/constants',
      'src/env',
      'src/settings',
      'src/configuration',
    ],
    service: [
      'src/services',
      'src/api',
      'src/lib/api',
      'src/queries',
      'src/hooks/api',
      'src/data',
    ],
    ui: [
      'src/components',
      'src/pages',
      'src/views',
      'src/app',
      'src/features',
      'src/modules',
      'src/screens',
      'src/layouts',
    ],
    hooks: [
      'src/hooks',
      'src/composables',
      'src/use',
    ],
  },
  backend: {
    types: [
      'src/types',
      'src/models',
      'src/entities',
      'src/dto',
      'src/domain/model',
      'src/shared/types',
    ],
    config: [
      'src/config',
      'src/configuration',
      'src/settings',
      'src/env',
    ],
    repository: [
      'src/repositories',
      'src/repository',
      'src/dao',
      'src/persistence',
      'src/data/repositories',
    ],
    service: [
      'src/services',
      'src/service',
      'src/domain',
      'src/business',
      'src/usecases',
      'src/application',
    ],
    runtime: [
      'src/routes',
      'src/controllers',
      'src/handlers',
      'src/middleware',
      'src/app',
      'src/server',
    ],
  },
};

/**
 * Java/Spring Boot package path suffixes used to infer layers
 * from fully-qualified Java package names.
 */
export const SPRING_BOOT_LAYER_SUFFIXES: Record<string, string[]> = {
  types: ['dto', 'model', 'entity', 'domain', 'vo', 'valueobject'],
  config: ['config', 'configuration', 'properties'],
  repository: ['repository', 'dao', 'persistence', 'jpa'],
  service: ['service', 'business', 'usecase', 'application'],
  runtime: ['controller', 'rest', 'web', 'api', 'endpoint'],
};

/**
 * Given a list of existing directory paths and a repo role,
 * return a suggested LayerMapping with best-match paths.
 */
export function suggestLayersFromPaths(
  existingDirs: string[],
  role: 'frontend' | 'backend',
): LayerMapping {
  const rules = LAYER_DETECTION_RULES[role];
  const result: LayerMapping = {};

  for (const [layer, patterns] of Object.entries(rules)) {
    for (const pattern of patterns) {
      const match = existingDirs.find(
        (d) => d === pattern || d.startsWith(pattern + '/'),
      );
      if (match) {
        result[layer] = pattern;
        break;
      }
    }
  }

  return result;
}

/** Returns human-readable layer description for MAP.md generation */
export function layerDescription(layer: string): string {
  const descriptions: Record<string, string> = {
    types: 'Pure type definitions — zero runtime dependencies',
    config: 'Configuration and environment variable access',
    repository: 'Data access — database queries and external storage',
    service: 'Business logic — orchestrates repositories and domain rules',
    runtime: 'Application bootstrap, routing, middleware, controllers',
    ui: 'UI components, pages, and presentation logic',
    hooks: 'Reusable stateful logic (React hooks, Vue composables)',
  };
  return descriptions[layer] ?? layer;
}

/** Returns layers that a given layer may import from */
export function layerMayImportFrom(layer: string, allLayers: string[]): string {
  const order = ['types', 'config', 'repository', 'service', 'runtime', 'ui', 'hooks'];
  const idx = order.indexOf(layer);
  if (idx <= 0) return 'nothing';
  const allowed = allLayers.filter((l) => order.indexOf(l) < idx);
  return allowed.length > 0 ? allowed.map((l) => `\`${l}\``).join(', ') : 'nothing';
}

/** Returns layers that a given layer must NOT import from */
export function layerMustNotImportFrom(layer: string, allLayers: string[]): string {
  const order = ['types', 'config', 'repository', 'service', 'runtime', 'ui', 'hooks'];
  const idx = order.indexOf(layer);
  if (idx < 0) return 'none';
  const forbidden = allLayers.filter((l) => order.indexOf(l) > idx);
  return forbidden.length > 0 ? forbidden.map((l) => `\`${l}\``).join(', ') : 'none';
}
