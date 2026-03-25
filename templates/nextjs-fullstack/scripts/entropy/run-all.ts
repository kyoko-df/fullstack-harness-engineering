/**
 * Entropy Management — run all checks.
 * Usage: tsx scripts/entropy/run-all.ts
 */
import { execSync } from 'node:child_process';
import { resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '../..');
const SCRIPTS_DIR = resolve(import.meta.dirname);

const checks = [
  'doc-consistency.ts',
  'naming-convention.ts',
  'dead-code-scanner.ts',
];

let failed = 0;

for (const check of checks) {
  const script = resolve(SCRIPTS_DIR, check);
  process.stdout.write(`\nRunning ${check}…\n`);
  try {
    execSync(`tsx ${script}`, { cwd: ROOT, stdio: 'inherit' });
  } catch {
    failed++;
  }
}

console.log('\n' + '─'.repeat(50));
if (failed > 0) {
  console.error(`\n❌ ${failed}/${checks.length} entropy check(s) failed.\n`);
  process.exit(1);
} else {
  console.log(`\n✅ All ${checks.length} entropy checks passed.\n`);
}
