/**
 * Entropy check: Enforce naming conventions across the codebase.
 * - Service files: must end in .service.ts
 * - Repository files: must end in .repository.ts
 * - Component files: must be PascalCase
 * - Hook files: must start with use (camelCase)
 */
import { resolve } from 'node:path';
import { glob } from 'glob';
import { basename } from 'node:path';

const ROOT = resolve(import.meta.dirname, '../..');

const PASCAL_CASE_RE = /^[A-Z][A-Za-z0-9]*\.tsx?$/;
const HOOK_RE = /^use[A-Z][A-Za-z0-9]*\.(ts|tsx)$/;
const SERVICE_RE = /\.service\.(ts|tsx)$/;
const REPO_RE = /\.repository\.(ts|tsx)$/;

async function checkNamingConventions(): Promise<string[]> {
  const violations: string[] = [];

  // Service layer: all files (except index, barrel) must be *.service.ts
  const serviceFiles = await glob('src/service/**/*.ts', {
    cwd: ROOT,
    ignore: ['**/index.ts', '**/*.test.ts'],
    absolute: true,
  });
  for (const f of serviceFiles) {
    const name = basename(f);
    if (!SERVICE_RE.test(name)) {
      violations.push(`NAMING: ${f.replace(ROOT, '')} — service layer files should end in .service.ts`);
    }
  }

  // Repository layer: all files (except index, barrel) must be *.repository.ts
  const repoFiles = await glob('src/repository/**/*.ts', {
    cwd: ROOT,
    ignore: ['**/index.ts', '**/*.test.ts'],
    absolute: true,
  });
  for (const f of repoFiles) {
    const name = basename(f);
    if (!REPO_RE.test(name)) {
      violations.push(`NAMING: ${f.replace(ROOT, '')} — repository layer files should end in .repository.ts`);
    }
  }

  // Components: must be PascalCase
  const componentFiles = await glob('src/components/**/*.{ts,tsx}', {
    cwd: ROOT,
    ignore: ['**/index.ts', '**/*.test.tsx'],
    absolute: true,
  });
  for (const f of componentFiles) {
    const name = basename(f);
    if (!PASCAL_CASE_RE.test(name)) {
      violations.push(`NAMING: ${f.replace(ROOT, '')} — component files must be PascalCase (e.g., UserCard.tsx)`);
    }
  }

  // Hooks: must start with use
  const hookFiles = await glob('src/hooks/**/*.{ts,tsx}', {
    cwd: ROOT,
    ignore: ['**/index.ts', '**/*.test.ts'],
    absolute: true,
  });
  for (const f of hookFiles) {
    const name = basename(f);
    if (!HOOK_RE.test(name)) {
      violations.push(`NAMING: ${f.replace(ROOT, '')} — hook files must start with "use" (e.g., useUser.ts)`);
    }
  }

  return violations;
}

const results = await checkNamingConventions();
if (results.length > 0) {
  console.error('\n❌ naming-convention violations:\n');
  results.forEach((v) => console.error('  ' + v));
  process.exit(1);
} else {
  console.log('✅ naming-convention: all files follow naming rules');
}
