import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import type { DetectionResult, Framework, Language, PackageManager } from './schema.js';
import { suggestLayersFromPaths } from './layer-mapper.js';

function readJson(filePath: string): Record<string, unknown> {
  try {
    return JSON.parse(readFileSync(filePath, 'utf-8')) as Record<string, unknown>;
  } catch {
    return {};
  }
}

function detectFramework(projectPath: string): Framework {
  const pkgPath = join(projectPath, 'package.json');

  if (existsSync(pkgPath)) {
    const pkg = readJson(pkgPath);
    const deps = {
      ...((pkg['dependencies'] as Record<string, string>) ?? {}),
      ...((pkg['devDependencies'] as Record<string, string>) ?? {}),
    };

    if ('next' in deps) return 'nextjs';
    if (('@vitejs/plugin-react' in deps || 'vite' in deps) && 'react' in deps) return 'react-vite';
    if ('react-scripts' in deps) return 'react-cra';
    if ('fastify' in deps) return 'fastify';
    if ('hono' in deps) return 'hono';
    if ('express' in deps) return 'express';
    if ('react' in deps) return 'react-vite';
    return 'node-generic';
  }

  if (existsSync(join(projectPath, 'build.gradle')) ||
      existsSync(join(projectPath, 'build.gradle.kts'))) {
    return 'spring-boot';
  }

  if (existsSync(join(projectPath, 'pom.xml'))) {
    return 'spring-boot';
  }

  return 'unknown';
}

function detectLanguage(projectPath: string, framework: Framework): Language {
  if (framework === 'spring-boot') return 'java';
  if (existsSync(join(projectPath, 'tsconfig.json'))) return 'typescript';
  if (existsSync(join(projectPath, 'package.json'))) return 'javascript';
  return 'unknown';
}

function detectPackageManager(projectPath: string, framework: Framework): PackageManager | undefined {
  if (framework === 'spring-boot') {
    if (existsSync(join(projectPath, 'build.gradle')) ||
        existsSync(join(projectPath, 'build.gradle.kts'))) return 'gradle';
    if (existsSync(join(projectPath, 'pom.xml'))) return 'maven';
    return undefined;
  }
  if (existsSync(join(projectPath, 'pnpm-lock.yaml'))) return 'pnpm';
  if (existsSync(join(projectPath, 'yarn.lock'))) return 'yarn';
  if (existsSync(join(projectPath, 'package-lock.json'))) return 'npm';
  if (existsSync(join(projectPath, 'package.json'))) return 'npm';
  return undefined;
}

const IGNORED_DIRS = new Set([
  'node_modules', 'dist', 'build', '.git', '.turbo', 'coverage',
  '.next', '.nuxt', 'out', 'target', '.gradle', '__pycache__',
  '.cache', '.vite', 'vendor',
]);

function collectDirs(projectPath: string, maxDepth = 3): string[] {
  const result: string[] = [];

  function scan(dir: string, depth: number, prefix: string): void {
    if (depth > maxDepth) return;
    try {
      const entries = readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        if (!entry.isDirectory()) continue;
        const name = String(entry.name);
        if (name.startsWith('.') || IGNORED_DIRS.has(name)) continue;
        const relative = prefix ? `${prefix}/${name}` : name;
        result.push(relative);
        scan(join(dir, name), depth + 1, relative);
      }
    } catch {
      return;
    }
  }

  scan(projectPath, 0, '');
  return result;
}

/**
 * Auto-detects the project at the given path: framework, language, package manager,
 * and suggests a harness layer mapping based on the existing directory structure.
 */
export function detectProject(projectPath: string): DetectionResult {
  const framework = detectFramework(projectPath);
  const language = detectLanguage(projectPath, framework);
  const packageManager = detectPackageManager(projectPath, framework);
  const detectedDirs = collectDirs(projectPath);

  const isFrontend = ['nextjs', 'react-vite', 'react-cra'].includes(framework);
  const layerRole: 'frontend' | 'backend' = isFrontend ? 'frontend' : 'backend';

  const suggestedLayers = suggestLayersFromPaths(detectedDirs, layerRole);

  const confidence: DetectionResult['confidence'] =
    framework !== 'unknown' ? 'high' :
    detectedDirs.length > 0 ? 'medium' : 'low';

  return {
    framework,
    language,
    packageManager,
    suggestedLayers,
    confidence,
    detectedDirs,
  };
}

/** Returns the default test command for a given framework/package manager */
export function defaultTestCommand(
  framework: Framework,
  packageManager?: PackageManager,
): string {
  if (framework === 'spring-boot') {
    return packageManager === 'maven' ? 'mvn test' : './gradlew test';
  }
  const pm = packageManager ?? 'npm';
  const runner = pm === 'pnpm' ? 'pnpm' : pm === 'yarn' ? 'yarn' : 'npm run';
  return `${runner} test`;
}

/** Returns the default lint command for a given framework/package manager */
export function defaultLintCommand(
  framework: Framework,
  packageManager?: PackageManager,
): string {
  if (framework === 'spring-boot') {
    return packageManager === 'maven' ? 'mvn checkstyle:check' : './gradlew check';
  }
  const pm = packageManager ?? 'npm';
  const runner = pm === 'pnpm' ? 'pnpm' : pm === 'yarn' ? 'yarn' : 'npm run';
  return `${runner} lint`;
}
