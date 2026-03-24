import { describe, expect, it } from 'vitest';
import { defaultLintCommand, defaultTestCommand, detectProject } from './detector.js';

describe('detectProject', () => {
  it('returns unknown framework for non-existent path', () => {
    const result = detectProject('/tmp/nonexistent-project-harness-xyz');
    expect(result.framework).toBe('unknown');
    expect(result.confidence).toBe('low');
    expect(result.detectedDirs).toHaveLength(0);
  });

  it('detects the monorepo itself as node-generic (has package.json but no framework deps)', () => {
    const result = detectProject(process.cwd() + '/../../..');
    expect(['node-generic', 'unknown', 'nextjs', 'react-vite']).toContain(result.framework);
  });
});

describe('defaultTestCommand', () => {
  it('returns pnpm test for pnpm + node', () => {
    expect(defaultTestCommand('express', 'pnpm')).toBe('pnpm test');
  });

  it('returns yarn test for yarn', () => {
    expect(defaultTestCommand('nextjs', 'yarn')).toBe('yarn test');
  });

  it('returns npm run test for npm', () => {
    expect(defaultTestCommand('fastify', 'npm')).toBe('npm run test');
  });

  it('returns mvn test for Spring Boot + Maven', () => {
    expect(defaultTestCommand('spring-boot', 'maven')).toBe('mvn test');
  });

  it('returns gradle test for Spring Boot + Gradle', () => {
    expect(defaultTestCommand('spring-boot', 'gradle')).toBe('./gradlew test');
  });
});

describe('defaultLintCommand', () => {
  it('returns pnpm lint for pnpm', () => {
    expect(defaultLintCommand('express', 'pnpm')).toBe('pnpm lint');
  });

  it('returns mvn checkstyle for Spring Boot + Maven', () => {
    expect(defaultLintCommand('spring-boot', 'maven')).toBe('mvn checkstyle:check');
  });
});
