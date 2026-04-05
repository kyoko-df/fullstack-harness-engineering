/**
 * Entropy check: Enforce naming conventions across the react-node monorepo.
 * - Backend service files: must end in .service.ts
 * - Backend repository files: must end in .repository.ts
 * - Backend route files: must end in .routes.ts
 * - Frontend component files (if present): must be PascalCase
 * - Frontend hook files (if present): must start with use (camelCase)
 */
import { resolve, basename } from 'node:path';
import { glob } from 'glob';

const ROOT = resolve(import.meta.dirname, '../..');

const PASCAL_CASE_RE = /^[A-Z][A-Za-z0-9]*\.tsx?$/;
const HOOK_RE = /^use[A-Z][A-Za-z0-9]*\.(ts|tsx)$/;
const SERVICE_RE = /\.service\.(ts|tsx)$/;
const REPO_RE = /\.repository\.(ts|tsx)$/;
const ROUTE_RE = /\.routes?\.(ts|tsx)$/;

async function checkNamingConventions(): Promise<string[]> {
  const violations: string[] = [];

  // Backend service layer: all files (except index, barrel) must be *.service.ts
  const serviceFiles = await glob('packages/backend/src/service/**/*.ts', {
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

  // Backend repository layer: all files (except index, barrel) must be *.repository.ts
  const repoFiles = await glob('packages/backend/src/repository/**/*.ts', {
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

  // Backend routes layer: all files (except index, barrel) must be *.routes.ts
  const routeFiles = await glob('packages/backend/src/routes/**/*.ts', {
    cwd: ROOT,
    ignore: ['**/index.ts', '**/*.test.ts'],
    absolute: true,
  });
  for (const f of routeFiles) {
    const name = basename(f);
    if (!ROUTE_RE.test(name)) {
      violations.push(`NAMING: ${f.replace(ROOT, '')} — route files should end in .routes.ts`);
    }
  }

  // Frontend components: must be PascalCase (if components dir exists)
  const componentFiles = await glob('packages/frontend/src/components/**/*.{ts,tsx}', {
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

  // Frontend hooks: must start with use (if hooks dir exists)
  const hookFiles = await glob('packages/frontend/src/hooks/**/*.{ts,tsx}', {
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
