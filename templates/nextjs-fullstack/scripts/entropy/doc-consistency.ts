/**
 * Entropy check: Verify docs/MAP.md references match actual directory structure.
 * Flags directories that exist in code but are missing from MAP.md,
 * and MAP.md entries that reference directories that no longer exist.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { glob } from 'glob';

const ROOT = resolve(import.meta.dirname, '../..');

async function checkDocConsistency(): Promise<string[]> {
  const violations: string[] = [];
  const mapPath = join(ROOT, 'docs', 'MAP.md');

  if (!existsSync(mapPath)) {
    violations.push('MISSING: docs/MAP.md does not exist. Run create-harness to generate it.');
    return violations;
  }

  const mapContent = readFileSync(mapPath, 'utf-8');

  // Find all src/* directories that actually exist
  const actualDirs = await glob('src/*/', {
    cwd: ROOT,
    ignore: ['**/node_modules/**', '**/.next/**'],
  });

  for (const dir of actualDirs) {
    const dirName = dir.replace(/\/$/, '');
    if (!mapContent.includes(dirName)) {
      violations.push(`UNDOCUMENTED: Directory "${dirName}" exists but is not mentioned in docs/MAP.md`);
    }
  }

  // Check for stale references in MAP.md
  const dirRefs = mapContent.match(/`src\/[\w/-]+`/g) ?? [];
  for (const ref of dirRefs) {
    const dirPath = ref.replace(/`/g, '');
    if (!existsSync(join(ROOT, dirPath))) {
      violations.push(`STALE: docs/MAP.md references "${dirPath}" but it does not exist`);
    }
  }

  return violations;
}

const results = await checkDocConsistency();
if (results.length > 0) {
  console.error('\n❌ doc-consistency violations:\n');
  results.forEach((v) => console.error('  ' + v));
  process.exit(1);
} else {
  console.log('✅ doc-consistency: docs/MAP.md is up-to-date');
}
