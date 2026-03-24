import { RuleTester } from 'eslint';
import { describe, it } from 'vitest';
import { noRawEnv } from './no-raw-env.js';

const tester = new RuleTester({
  parserOptions: { ecmaVersion: 2022, sourceType: 'module' },
});

describe('no-raw-env', () => {
  it('passes valid tests and fails invalid tests', () => {
    tester.run('no-raw-env', noRawEnv, {
      valid: [
        {
          name: 'process.env allowed in config layer',
          filename: '/project/src/config/env.ts',
          code: 'export const API_URL = process.env.API_URL;',
          options: [{ allowedPaths: ['src/config'] }],
        },
        {
          name: 'no process.env usage anywhere is fine',
          filename: '/project/src/services/UserService.ts',
          code: "import { config } from '../config/env.js'; const url = config.API_URL;",
          options: [{ allowedPaths: ['src/config'] }],
        },
      ],
      invalid: [
        {
          name: 'process.env in service layer is forbidden',
          filename: '/project/src/services/UserService.ts',
          code: 'const url = process.env.API_URL;',
          options: [{ allowedPaths: ['src/config'] }],
          errors: [{ messageId: 'noRawEnv' }],
        },
        {
          name: 'process.env in ui component is forbidden',
          filename: '/project/src/components/Header.tsx',
          code: 'const key = process.env.PUBLIC_KEY;',
          options: [{ allowedPaths: ['src/config'] }],
          errors: [{ messageId: 'noRawEnv' }],
        },
      ],
    });
  });
});
