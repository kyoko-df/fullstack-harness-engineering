import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { HarnessConfig, HarnessManifest } from './schema.js';

const HARNESS_DIR = '.harness';
const MANIFEST_FILENAME = 'manifest.json';

/** Returns the path to `.harness/manifest.json` for the given project */
export function manifestPath(projectPath: string): string {
  return join(projectPath, HARNESS_DIR, MANIFEST_FILENAME);
}

/** Reads the harness manifest from `.harness/manifest.json`, returns null if not found */
export function readManifest(projectPath: string): HarnessManifest | null {
  const mp = manifestPath(projectPath);
  if (!existsSync(mp)) return null;
  return JSON.parse(readFileSync(mp, 'utf-8')) as HarnessManifest;
}

/** Writes the harness manifest to `.harness/manifest.json`, creating the directory if needed */
export function writeManifest(projectPath: string, manifest: HarnessManifest): void {
  const harnessDir = join(projectPath, HARNESS_DIR);
  if (!existsSync(harnessDir)) {
    mkdirSync(harnessDir, { recursive: true });
  }
  const mp = manifestPath(projectPath);
  writeFileSync(mp, JSON.stringify(manifest, null, 2) + '\n', 'utf-8');
}

/** Converts a HarnessConfig (from CLI answers) to a HarnessManifest (for disk storage) */
export function configToManifest(config: HarnessConfig): HarnessManifest {
  const now = new Date().toISOString();
  return {
    harness: '1.0',
    role: config.role,
    techStack: config.techStack,
    layers: config.layers,
    contracts: config.contracts.length > 0 ? config.contracts : undefined,
    peers: config.peers.length > 0 ? config.peers : undefined,
    pillars: config.pillars,
    agent: config.agent,
    ci: config.ci,
    createdAt: now,
    updatedAt: now,
  };
}

/** Updates the `updatedAt` timestamp on an existing manifest and writes it back */
export function touchManifest(projectPath: string): void {
  const manifest = readManifest(projectPath);
  if (!manifest) return;
  manifest.updatedAt = new Date().toISOString();
  writeManifest(projectPath, manifest);
}
