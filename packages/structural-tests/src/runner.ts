import type { ArchTest, ArchTestConfig, ArchTestResult } from './types.js';
import { runLayerDependencyTest } from './layer-dependency.js';
import { runImportRestrictionTest } from './import-restriction.js';
import { runBarrelExportTest } from './barrel-export.js';
import { runContractSyncTest } from './contract-sync.js';
import { runNoCircularTest } from './no-circular.js';

const registry: ArchTest[] = [];

/**
 * Register a named architectural test.
 * Tests are accumulated in the registry and executed by `runArchTests()`.
 *
 * @example
 * // arch.test.ts
 * import { defineArchTest, runArchTests } from '@harness/structural-tests';
 *
 * defineArchTest('no-layer-violations', {
 *   rule: 'Service layer must not import from UI layer',
 *   type: 'layer-dependency',
 *   layers: {
 *     types:   'src/types',
 *     config:  'src/config',
 *     service: 'src/services',
 *     ui:      ['src/components', 'src/pages'],
 *   },
 * });
 *
 * runArchTests();
 */
export function defineArchTest(name: string, config: ArchTestConfig): void {
  registry.push({ name, config });
}

/** Clear all registered tests. Useful in test environments. */
export function clearArchTests(): void {
  registry.length = 0;
}

/** Returns all currently registered tests (read-only copy). */
export function getRegisteredTests(): readonly ArchTest[] {
  return [...registry];
}

/**
 * Run a single architectural test by config.
 */
export async function runSingleTest(
  name: string,
  config: ArchTestConfig,
): Promise<ArchTestResult> {
  switch (config.type) {
    case 'layer-dependency':
      return runLayerDependencyTest(name, config);
    case 'import-restriction':
      return runImportRestrictionTest(name, config);
    case 'barrel-export':
      return runBarrelExportTest(name, config);
    case 'contract-sync':
      return runContractSyncTest(name, config);
    case 'no-circular':
      return runNoCircularTest(name, config);
    default: {
      const exhaustive: never = config.type;
      return { name, passed: true, violations: [] };
      void exhaustive;
    }
  }
}

/**
 * Execute all registered architectural tests.
 * Returns results for all tests. Throws if any test fails and `throwOnFail` is true (default).
 */
export async function runArchTests(options?: {
  throwOnFail?: boolean;
  rootDir?: string;
}): Promise<ArchTestResult[]> {
  const { throwOnFail = true, rootDir } = options ?? {};

  const results = await Promise.all(
    registry.map((t) =>
      runSingleTest(t.name, { ...t.config, rootDir: rootDir ?? t.config.rootDir }),
    ),
  );

  const failed = results.filter((r) => !r.passed);

  if (throwOnFail && failed.length > 0) {
    const messages = failed
      .flatMap((r) =>
        r.violations.map((v) => `  [${r.name}] ${v.file}: ${v.message}`),
      )
      .join('\n');
    throw new Error(`\n${failed.length} architectural test(s) failed:\n${messages}\n`);
  }

  return results;
}
