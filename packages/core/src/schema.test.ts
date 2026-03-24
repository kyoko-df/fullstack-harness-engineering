import { describe, expect, it } from 'vitest';
import type { HarnessConfig, HarnessManifest } from './schema.js';

describe('schema types', () => {
  it('HarnessConfig is structurally valid', () => {
    const config: HarnessConfig = {
      projectName: 'my-app',
      projectPath: '/tmp/my-app',
      role: 'frontend',
      techStack: { framework: 'nextjs', language: 'typescript', packageManager: 'pnpm' },
      layers: { types: 'src/types', config: 'src/config', service: 'src/services', ui: 'src/components' },
      contracts: [],
      peers: [],
      pillars: { contextEngineering: true, architecturalConstraints: true, entropyManagement: false },
      agent: 'claude',
      ci: 'github-actions',
      isNewProject: true,
    };
    expect(config.projectName).toBe('my-app');
    expect(config.role).toBe('frontend');
  });

  it('HarnessManifest schema version is 1.0', () => {
    const manifest: HarnessManifest = {
      harness: '1.0',
      role: 'backend',
      techStack: { framework: 'express', language: 'typescript', packageManager: 'npm' },
      layers: { types: 'src/types', service: 'src/services', runtime: 'src/routes' },
      pillars: { contextEngineering: true, architecturalConstraints: false, entropyManagement: false },
      agent: 'codex',
      ci: 'none',
      createdAt: '2026-03-22T00:00:00.000Z',
      updatedAt: '2026-03-22T00:00:00.000Z',
    };
    expect(manifest.harness).toBe('1.0');
    expect(manifest.contracts).toBeUndefined();
  });
});
