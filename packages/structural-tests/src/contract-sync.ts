import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve, join } from 'node:path';
import type { ArchTestConfig, ArchTestResult, ArchViolation } from './types.js';

/**
 * Checks that a generated API client file exists and is not stale
 * relative to the contract source (if the source is a local file).
 *
 * For remote contract sources (URLs), it only verifies the generated
 * client file exists — staleness must be checked by a CI fetch step.
 */
export async function runContractSyncTest(
  name: string,
  config: ArchTestConfig,
): Promise<ArchTestResult> {
  const rootDir = resolve(config.rootDir ?? process.cwd());
  const violations: ArchViolation[] = [];

  const generatedClient = config.generatedClient;
  const contractSource = config.contractSource;

  if (!generatedClient) {
    violations.push({
      file: '',
      importPath: '',
      message:
        'contract-sync test requires "generatedClient" config — ' +
        'the path to the generated API client file.',
    });
    return { name, passed: false, violations };
  }

  const clientPath = resolve(rootDir, generatedClient);

  // Check generated client exists
  if (!existsSync(clientPath)) {
    violations.push({
      file: generatedClient,
      importPath: '',
      message:
        `Generated client file "${generatedClient}" does not exist. ` +
        `Run the contract generation command first.`,
    });
    return { name, passed: false, violations };
  }

  // If contract source is a local file, check staleness
  if (contractSource && !contractSource.startsWith('http')) {
    const sourcePath = resolve(rootDir, contractSource);
    if (existsSync(sourcePath)) {
      const sourceStat = statSync(sourcePath);
      const clientStat = statSync(clientPath);

      if (sourceStat.mtimeMs > clientStat.mtimeMs) {
        violations.push({
          file: generatedClient,
          importPath: contractSource,
          message:
            `Generated client "${generatedClient}" is older than contract source ` +
            `"${contractSource}". Re-run the code generation command to sync.`,
        });
      }
    } else {
      violations.push({
        file: contractSource,
        importPath: '',
        message: `Contract source file "${contractSource}" not found.`,
      });
    }
  }

  // Check that no raw fetch/axios calls exist outside the generated client
  if (existsSync(join(rootDir, 'src'))) {
    const { glob } = await import('glob');
    const excludePatterns = config.exclude ?? ['**/node_modules/**', '**/dist/**'];

    const files = await glob('src/**/*.{ts,tsx,js,jsx}', {
      cwd: rootDir,
      ignore: excludePatterns,
      absolute: true,
    });

    const FETCH_TO_API_RE = /\bfetch\s*\(\s*['"`](?:https?:\/\/|\/api\/)/;

    for (const file of files) {
      // Skip the generated client itself
      const normalizedFile = file.replace(/\\/g, '/');
      const normalizedClient = clientPath.replace(/\\/g, '/');
      if (normalizedFile === normalizedClient) continue;

      let source: string;
      try {
        source = readFileSync(file, 'utf-8');
      } catch {
        continue;
      }

      const lines = source.split('\n');
      lines.forEach((line, idx) => {
        if (FETCH_TO_API_RE.test(line)) {
          violations.push({
            file: file.replace(rootDir, '').replace(/^\//, ''),
            importPath: '',
            message:
              `Line ${idx + 1}: Raw API call detected — use the generated client ` +
              `at "${generatedClient}" instead. Content: "${line.trim()}"`,
          });
        }
      });
    }
  }

  return { name, passed: violations.length === 0, violations };
}
