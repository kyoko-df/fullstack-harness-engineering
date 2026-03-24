import type { Rule } from 'eslint';
import { layerRank, resolveFileLayer } from '../utils/layer-order.js';

/**
 * ESLint rule: no-layer-violation
 *
 * Enforces that files in a lower architectural layer cannot import from
 * a higher layer. Configured via rule options in the ESLint config.
 *
 * @example
 * // eslint.config.js
 * import harnessPlugin from 'eslint-plugin-harness';
 * export default [
 *   {
 *     plugins: { harness: harnessPlugin },
 *     rules: {
 *       'harness/no-layer-violation': ['error', {
 *         layers: {
 *           types:   'src/types',
 *           config:  'src/config',
 *           service: 'src/services',
 *           ui:      ['src/components', 'src/pages'],
 *         }
 *       }]
 *     }
 *   }
 * ];
 */
const noLayerViolation: Rule.RuleModule = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Prevent imports from higher architectural layers into lower layers',
      recommended: true,
      url: 'https://github.com/your-org/create-harness/docs/rules/no-layer-violation',
    },
    schema: [
      {
        type: 'object',
        properties: {
          layers: {
            type: 'object',
            description: 'Map of layer name to directory path(s)',
            additionalProperties: {
              oneOf: [{ type: 'string' }, { type: 'array', items: { type: 'string' } }],
            },
          },
        },
        required: ['layers'],
        additionalProperties: false,
      },
    ],
    messages: {
      layerViolation:
        'Layer violation: "{{importerLayer}}" layer cannot import from "{{importedLayer}}" layer. ' +
        '(Rule: {{importerLayer}} → {{importedLayer}} is forbidden)',
    },
  },

  create(context) {
    const options = context.options[0] as
      | { layers: Record<string, string | string[]> }
      | undefined;

    if (!options?.layers) return {};

    const { layers } = options;
    const filename = context.filename ?? context.getFilename();

    const importerLayer = resolveFileLayer(filename, layers);
    if (!importerLayer) return {};
    const importerRank = layerRank(importerLayer);
    if (importerRank < 0) return {};

    const fileDir = filename.replace(/\\/g, '/').split('/').slice(0, -1).join('/');

    return {
      ImportDeclaration(node) {
        const importPath = node.source.value as string;
        if (importPath.startsWith('.')) {
          const importedLayer = resolveFileLayer(importPath, layers, fileDir);
          if (!importedLayer) return;
          const importedRank = layerRank(importedLayer);
          if (importedRank < 0) return;

          if (importedRank > importerRank) {
            context.report({
              node,
              messageId: 'layerViolation',
              data: {
                importerLayer,
                importedLayer,
              },
            });
          }
        }
      },
    };
  },
};

export { noLayerViolation };
