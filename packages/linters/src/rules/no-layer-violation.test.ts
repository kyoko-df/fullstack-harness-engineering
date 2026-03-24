import { RuleTester } from 'eslint';
import { describe, it } from 'vitest';
import { noLayerViolation } from './no-layer-violation.js';

const tester = new RuleTester({
  parserOptions: { ecmaVersion: 2022, sourceType: 'module' },
});

describe('no-layer-violation', () => {
  it('passes valid tests and fails invalid tests', () => {
    tester.run('no-layer-violation', noLayerViolation, {
      valid: [
        {
          name: 'service importing from types is allowed',
          filename: '/project/src/services/UserService.js',
          code: "import { User } from '../types/User.js';",
          options: [{ layers: { types: 'src/types', service: 'src/services' } }],
        },
        {
          name: 'types layer importing nothing is fine',
          filename: '/project/src/types/User.js',
          code: 'var x = 1;',
          options: [{ layers: { types: 'src/types', service: 'src/services' } }],
        },
        {
          name: 'external package imports are ignored',
          filename: '/project/src/types/User.js',
          code: "import { z } from 'zod';",
          options: [{ layers: { types: 'src/types', service: 'src/services' } }],
        },
        {
          name: 'file not in any layer is not checked',
          filename: '/project/scripts/generate.js',
          code: "import { something } from '../src/services/Foo.js';",
          options: [{ layers: { types: 'src/types', service: 'src/services' } }],
        },
      ],
      invalid: [
        {
          name: 'types layer importing from service layer is forbidden',
          filename: '/project/src/types/User.js',
          code: "import { fetchUser } from '../services/UserService.js';",
          options: [{ layers: { types: 'src/types', service: 'src/services' } }],
          errors: [{ messageId: 'layerViolation' }],
        },
        {
          name: 'config layer importing from runtime is forbidden',
          filename: '/project/src/config/env.js',
          code: "import { app } from '../runtime/app.js';",
          options: [{ layers: { config: 'src/config', runtime: 'src/runtime' } }],
          errors: [{ messageId: 'layerViolation' }],
        },
      ],
    });
  });
});
