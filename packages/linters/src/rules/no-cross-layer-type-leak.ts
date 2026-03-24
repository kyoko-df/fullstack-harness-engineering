import type { Rule } from 'eslint';
import { layerRank, resolveFileLayer } from '../utils/layer-order.js';

/**
 * ESLint rule: no-cross-layer-type-leak
 *
 * Prevents higher-layer concrete types (classes, interfaces with implementation details)
 * from leaking into lower layers as function parameters or return types.
 *
 * The primary check is structural: if a file in a lower layer imports a type
 * from a higher layer's path (as a type-only import), it is flagged.
 *
 * @example
 * // eslint.config.js
 * 'harness/no-cross-layer-type-leak': ['warn', {
 *   layers: { types: 'src/types', service: 'src/services', ui: 'src/components' }
 * }]
 */
const noCrossLayerTypeLeak: Rule.RuleModule = {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Warn when lower layers import types from higher layers',
      recommended: false,
      url: 'https://github.com/your-org/create-harness/docs/rules/no-cross-layer-type-leak',
    },
    schema: [
      {
        type: 'object',
        properties: {
          layers: {
            type: 'object',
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
      crossLayerTypeLeak:
        'Type leak: "{{importerLayer}}" layer imports types from "{{importedLayer}}" layer. ' +
        'Consider moving shared types to the types layer.',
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

    return {
      ImportDeclaration(node) {
        const importKind = (node as unknown as { importKind?: string }).importKind;
        if (importKind !== 'type') return;

        const importPath = node.source.value as string;
        if (!importPath.startsWith('.')) return;

        const importedLayer = resolveFileLayer(importPath, layers);
        if (!importedLayer) return;
        const importedRank = layerRank(importedLayer);
        if (importedRank < 0) return;

        if (importedRank > importerRank) {
          context.report({
            node,
            messageId: 'crossLayerTypeLeak',
            data: { importerLayer, importedLayer },
          });
        }
      },
    };
  },
};

export { noCrossLayerTypeLeak };
