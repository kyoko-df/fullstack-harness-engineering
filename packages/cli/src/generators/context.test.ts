import { describe, expect, it } from 'vitest';
import type { HarnessConfig } from '@harness/core';
import { buildTemplateContext } from './context.js';

const baseConfig: HarnessConfig = {
  projectName: 'my-frontend',
  projectPath: '/tmp/my-frontend',
  role: 'frontend',
  techStack: { framework: 'nextjs', language: 'typescript', packageManager: 'pnpm' },
  layers: {
    types: 'src/types',
    config: 'src/config',
    service: 'src/services',
    ui: 'src/components',
    hooks: 'src/hooks',
  },
  contracts: [],
  peers: [],
  pillars: { contextEngineering: true, architecturalConstraints: true, entropyManagement: false },
  agent: 'claude',
  ci: 'github-actions',
  isNewProject: true,
};

describe('buildTemplateContext', () => {
  it('builds correct role label for frontend', () => {
    const ctx = buildTemplateContext(baseConfig);
    expect(ctx.roleLabel).toBe('Frontend Application');
  });

  it('builds correct techStackLabel for Next.js + TypeScript', () => {
    const ctx = buildTemplateContext(baseConfig);
    expect(ctx.techStackLabel).toBe('Next.js + TypeScript');
  });

  it('builds layerRows for all configured layers', () => {
    const ctx = buildTemplateContext(baseConfig);
    const layerNames = ctx.layerRows.map((r) => r.layer);
    expect(layerNames).toContain('types');
    expect(layerNames).toContain('service');
    expect(layerNames).toContain('ui');
  });

  it('isMultiRepo is false when no contracts or peers', () => {
    const ctx = buildTemplateContext(baseConfig);
    expect(ctx.isMultiRepo).toBe(false);
  });

  it('isMultiRepo is true when contracts are provided', () => {
    const ctx = buildTemplateContext({
      ...baseConfig,
      contracts: [{ name: 'main-api', type: 'openapi', source: 'https://api.example.com/openapi.json', owner: false }],
    });
    expect(ctx.isMultiRepo).toBe(true);
    expect(ctx.isContractConsumer).toBe(true);
    expect(ctx.isContractOwner).toBe(false);
  });

  it('test command uses pnpm for pnpm projects', () => {
    const ctx = buildTemplateContext(baseConfig);
    expect(ctx.testCommand).toBe('pnpm test');
  });

  it('backend config builds repository and runtime layers', () => {
    const backendConfig: HarnessConfig = {
      ...baseConfig,
      role: 'backend',
      techStack: { framework: 'express', language: 'typescript', packageManager: 'npm' },
      layers: {
        types: 'src/types',
        config: 'src/config',
        repository: 'src/repositories',
        service: 'src/services',
        runtime: 'src/routes',
      },
    };
    const ctx = buildTemplateContext(backendConfig);
    expect(ctx.roleLabel).toBe('Backend Service');
    const layerNames = ctx.layerRows.map((r) => r.layer);
    expect(layerNames).toContain('repository');
    expect(layerNames).toContain('runtime');
  });
});
