import {
  configToManifest,
  detectProject,
  readManifest,
  writeManifest,
} from '@harness/core';
import type { HarnessConfig, LayerMapping } from '@harness/core';
import chalk from 'chalk';
import ora from 'ora';
import { basename, resolve } from 'node:path';
import {
  promptAgent,
  promptCI,
  promptConfirmLayerMapping,
  promptContracts,
  promptLayersManually,
  promptPillars,
  promptProjectName,
  promptRole,
} from '../prompts/index.js';
import { generateContextFiles } from '../generators/context.js';
import { generateCIFiles } from '../generators/ci.js';

export interface InjectOptions {
  only?: 'context' | 'constraints' | 'entropy';
}

export async function runInject(targetPath?: string, options?: InjectOptions): Promise<void> {
  const projectPath = resolve(targetPath ?? process.cwd());

  console.log(chalk.bold('\n🔧 Harness Engineering — Inject Mode\n'));
  console.log(`  Target: ${chalk.cyan(projectPath)}\n`);

  // Check if harness already exists
  const existing = readManifest(projectPath);
  if (existing) {
    console.log(
      chalk.yellow('  ⚠️  A harness manifest already exists (.harness/manifest.json)'),
    );
    console.log(chalk.yellow('     Re-running will overwrite generated files.\n'));
  }

  // Detect existing project
  const spinner = ora('Detecting project structure…').start();
  const detection = detectProject(projectPath);
  spinner.succeed(
    `Detected: ${chalk.green(detection.framework)} / ${chalk.green(detection.language)} ` +
    `(${detection.confidence} confidence)`,
  );

  // Collect user answers
  const projectName = await promptProjectName(basename(projectPath));
  const role = await promptRole();
  const contracts = await promptContracts(role);
  const agent = await promptAgent();
  let pillars = await promptPillars();

  // --only flag overrides pillar selection
  if (options?.only) {
    pillars = {
      contextEngineering: options.only === 'context',
      architecturalConstraints: options.only === 'constraints',
      entropyManagement: options.only === 'entropy',
    };
    console.log(chalk.cyan(`  → --only ${options.only}: generating ${options.only} pillar only\n`));
  }
  const ci = await promptCI();

  // Layer mapping
  let layers: LayerMapping = {};
  const detectedHasLayers = Object.keys(detection.suggestedLayers).length > 0;

  if (detectedHasLayers) {
    const useDetected = await promptConfirmLayerMapping(
      detection.suggestedLayers,
      detection.framework,
    );
    layers = useDetected ? detection.suggestedLayers : await promptLayersManually(role);
  } else {
    console.log(
      chalk.yellow('\n  ℹ️  Could not auto-detect layer structure. Please configure manually.\n'),
    );
    layers = await promptLayersManually(role);
  }

  // Build final config
  const config: HarnessConfig = {
    projectName,
    projectPath,
    role,
    techStack: {
      framework: detection.framework,
      language: detection.language,
      packageManager: detection.packageManager,
    },
    layers,
    contracts,
    peers: [],
    pillars,
    agent,
    ci,
    isNewProject: false,
  };

  // Generate files
  const genSpinner = ora('Generating harness files…').start();

  try {
    generateContextFiles(config);
    generateCIFiles(config);
    writeManifest(projectPath, configToManifest(config));
    genSpinner.succeed('Harness files generated successfully!');
  } catch (err) {
    genSpinner.fail('Failed to generate harness files');
    throw err;
  }

  // Summary
  console.log('\n' + chalk.bold('✅ Harness injected successfully!\n'));
  console.log('  Generated files:');

  if (pillars.contextEngineering) {
    if (agent === 'claude' || agent === 'both') {
      console.log(chalk.green('    CLAUDE.md'));
    }
    if (agent === 'codex' || agent === 'both') {
      console.log(chalk.green('    AGENTS.md'));
    }
    console.log(chalk.green('    docs/MAP.md'));
    console.log(chalk.green('    docs/architecture/overview.md'));
    console.log(chalk.green('    docs/architecture/decisions/001-initial-architecture.md'));
    console.log(chalk.green('    .harness/manifest.json'));
  }

  if (ci === 'github-actions') {
    console.log(chalk.green('    .github/workflows/harness-checks.yml'));
  } else if (ci === 'gitlab-ci') {
    console.log(chalk.green('    .gitlab-ci-harness.yml'));
  }

  console.log('\n' + chalk.bold('Next steps:'));
  console.log('  1. Review and customize the generated files for your project');
  console.log('  2. Update docs/MAP.md as the project evolves');
  if (pillars.architecturalConstraints) {
    console.log('  3. Add linting rules: see https://github.com/your-org/create-harness/docs');
  }
  console.log();
}
