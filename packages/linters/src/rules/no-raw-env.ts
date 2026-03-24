import type { Rule } from 'eslint';

/**
 * ESLint rule: no-raw-env
 *
 * Prevents direct `process.env` access outside the designated config layer.
 * All environment variable reads must go through the config layer.
 *
 * @example
 * // eslint.config.js
 * 'harness/no-raw-env': ['error', { allowedPaths: ['src/config'] }]
 */
const noRawEnv: Rule.RuleModule = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Prevent direct process.env access outside the config layer',
      recommended: true,
      url: 'https://github.com/your-org/create-harness/docs/rules/no-raw-env',
    },
    schema: [
      {
        type: 'object',
        properties: {
          allowedPaths: {
            type: 'array',
            items: { type: 'string' },
            description: 'Directory path(s) where process.env access is permitted',
            default: ['src/config'],
          },
        },
        additionalProperties: false,
      },
    ],
    messages: {
      noRawEnv:
        'Direct `process.env` access is not allowed outside the config layer. ' +
        'Read environment variables through the config layer instead.',
    },
  },

  create(context) {
    const options = context.options[0] as { allowedPaths?: string[] } | undefined;
    const allowedPaths = options?.allowedPaths ?? ['src/config'];
    const filename = (context.filename ?? context.getFilename()).replace(/\\/g, '/');

    const isAllowed = allowedPaths.some((p) => {
      const normPath = p.replace(/\\/g, '/');
      return filename.includes(`/${normPath}/`) || filename.includes(`/${normPath}`);
    });

    if (isAllowed) return {};

    return {
      MemberExpression(node) {
        if (
          node.object.type === 'Identifier' &&
          node.object.name === 'process' &&
          node.property.type === 'Identifier' &&
          node.property.name === 'env'
        ) {
          context.report({ node, messageId: 'noRawEnv' });
        }
      },
    };
  },
};

export { noRawEnv };
