import { describe, expect, it } from 'vitest';
import { layerDescription, layerMayImportFrom, layerMustNotImportFrom, suggestLayersFromPaths } from './layer-mapper.js';

describe('suggestLayersFromPaths', () => {
  it('detects frontend layers from existing paths', () => {
    const dirs = ['src', 'src/types', 'src/config', 'src/services', 'src/components', 'src/hooks'];
    const result = suggestLayersFromPaths(dirs, 'frontend');
    expect(result['types']).toBe('src/types');
    expect(result['config']).toBe('src/config');
    expect(result['service']).toBe('src/services');
    expect(result['ui']).toBe('src/components');
    expect(result['hooks']).toBe('src/hooks');
  });

  it('detects backend layers from existing paths', () => {
    const dirs = ['src', 'src/types', 'src/config', 'src/repositories', 'src/services', 'src/routes'];
    const result = suggestLayersFromPaths(dirs, 'backend');
    expect(result['types']).toBe('src/types');
    expect(result['repository']).toBe('src/repositories');
    expect(result['service']).toBe('src/services');
    expect(result['runtime']).toBe('src/routes');
  });

  it('returns empty object when no dirs match', () => {
    const result = suggestLayersFromPaths(['src', 'assets', 'public'], 'frontend');
    expect(Object.keys(result)).toHaveLength(0);
  });
});

describe('layerDescription', () => {
  it('returns known descriptions', () => {
    expect(layerDescription('types')).toContain('zero runtime');
    expect(layerDescription('service')).toContain('Business logic');
    expect(layerDescription('repository')).toContain('Data access');
  });

  it('returns the layer name for unknown layers', () => {
    expect(layerDescription('custom')).toBe('custom');
  });
});

describe('layerMayImportFrom / layerMustNotImportFrom', () => {
  const allLayers = ['types', 'config', 'service', 'runtime'];

  it('types layer may import from nothing', () => {
    expect(layerMayImportFrom('types', allLayers)).toBe('nothing');
  });

  it('service layer may import from types and config', () => {
    const result = layerMayImportFrom('service', allLayers);
    expect(result).toContain('`types`');
    expect(result).toContain('`config`');
  });

  it('config layer must not import from service or runtime', () => {
    const result = layerMustNotImportFrom('config', allLayers);
    expect(result).toContain('`service`');
    expect(result).toContain('`runtime`');
  });
});
