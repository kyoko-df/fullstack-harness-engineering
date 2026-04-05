import { describe, expect, it, beforeEach } from 'vitest';
import { clearArchTests, defineArchTest, getRegisteredTests, runSingleTest } from './runner.js';

describe('defineArchTest / registry', () => {
  beforeEach(() => clearArchTests());

  it('registers a test', () => {
    defineArchTest('my-test', { rule: 'test rule', type: 'layer-dependency' });
    expect(getRegisteredTests()).toHaveLength(1);
    expect(getRegisteredTests()[0].name).toBe('my-test');
  });

  it('accumulates multiple tests', () => {
    defineArchTest('test-a', { rule: 'a', type: 'layer-dependency' });
    defineArchTest('test-b', { rule: 'b', type: 'import-restriction' });
    expect(getRegisteredTests()).toHaveLength(2);
  });

  it('clearArchTests resets the registry', () => {
    defineArchTest('x', { rule: 'x', type: 'layer-dependency' });
    clearArchTests();
    expect(getRegisteredTests()).toHaveLength(0);
  });
});

describe('runSingleTest — layer-dependency', () => {
  it('passes when there are no violations', async () => {
    const result = await runSingleTest('no-violations', {
      rule: 'no layer violations',
      type: 'layer-dependency',
      layers: { types: 'src/types', service: 'src/services' },
      rootDir: '/tmp/nonexistent-project',
    });
    expect(result.passed).toBe(true);
    expect(result.violations).toHaveLength(0);
  });
});

describe('runSingleTest — contract-sync', () => {
  it('fails when generatedClient config is missing', async () => {
    const result = await runSingleTest('contract-sync-test', {
      rule: 'contract must match spec',
      type: 'contract-sync',
    });
    expect(result.passed).toBe(false);
    expect(result.violations).toHaveLength(1);
    expect(result.violations[0].message).toContain('generatedClient');
  });

  it('fails when generated client file does not exist', async () => {
    const result = await runSingleTest('contract-sync-test', {
      rule: 'contract must match spec',
      type: 'contract-sync',
      generatedClient: 'src/generated/api-client.ts',
      rootDir: '/tmp/nonexistent-project',
    });
    expect(result.passed).toBe(false);
    expect(result.violations[0].message).toContain('does not exist');
  });
});

describe('runSingleTest — no-circular', () => {
  it('passes when scanning a nonexistent directory', async () => {
    const result = await runSingleTest('no-circular-test', {
      rule: 'no circular imports',
      type: 'no-circular',
      rootDir: '/tmp/nonexistent-project',
    });
    expect(result.passed).toBe(true);
    expect(result.violations).toHaveLength(0);
  });
});
