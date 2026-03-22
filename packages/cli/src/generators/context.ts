import {
  layerDescription,
  layerMayImportFrom,
  layerMustNotImportFrom,
  renderTemplate,
  defaultLintCommand,
  defaultTestCommand,
} from '@harness/core';
import type { ContractConfig, HarnessConfig, HarnessRole } from '@harness/core';
import { ensureDirSync, writeFileSync } from 'fs-extra';
import { join } from 'node:path';

/** One row in the layer table for template rendering */
interface LayerRow {
  layer: string;
  path: string;
  description: string;
  mayImportFrom: string;
  mustNotImportFrom: string;
}

/** Full context object passed to all Handlebars templates */
interface TemplateContext {
  projectName: string;
  roleLabel: string;
  techStackLabel: string;
  framework: string;
  languageLabel: string;
  packageManager: string;
  testExtension: string;
  sourceExtension: string;
  layerRows: LayerRow[];
  layerDiagram: string;
  layerRule: string;
  testCommand: string;
  lintCommand: string;
  buildCommand: string;
  isMultiRepo: boolean;
  isContractOwner: boolean;
  isContractConsumer: boolean;
  contractPath: string;
  contractSource: string;
  contractTestCommand: string;
  contractValidateCommand: string;
  contractGenerateCommand: string;
  contractFetchCommand: string;
  generatedClientPath: string;
  contractLabel: string;
  contracts: ContractConfig[];
  peers: HarnessConfig['peers'];
  constraints: string[];
  generatedDirs: string;
  updatedAt: string;
  testFramework: string;
}

function roleLabelOf(role: HarnessRole): string {
  const labels: Record<HarnessRole, string> = {
    frontend: 'Frontend Application',
    backend: 'Backend Service',
    contract: 'Shared Contract Repository',
    fullstack: 'Fullstack Application',
  };
  return labels[role];
}

function techStackLabelOf(config: HarnessConfig): string {
  const { framework, language } = config.techStack;
  const frameworkName: Record<string, string> = {
    nextjs: 'Next.js',
    'react-vite': 'React (Vite)',
    'react-cra': 'React (CRA)',
    'spring-boot': 'Spring Boot',
    express: 'Express',
    fastify: 'Fastify',
    hono: 'Hono',
    'node-generic': 'Node.js',
    unknown: 'Unknown',
  };
  const langName = language === 'typescript' ? 'TypeScript'
    : language === 'java' ? 'Java'
    : language === 'javascript' ? 'JavaScript'
    : 'Unknown';

  return `${frameworkName[framework] ?? framework} + ${langName}`;
}

function buildLayerRows(config: HarnessConfig): LayerRow[] {
  const allLayers = Object.keys(config.layers);
  return allLayers
    .filter((layer) => config.layers[layer] != null)
    .map((layer) => {
      const path = config.layers[layer];
      const pathStr = Array.isArray(path) ? path[0] : (path ?? layer);
      return {
        layer,
        path: pathStr,
        description: layerDescription(layer),
        mayImportFrom: layerMayImportFrom(layer, allLayers),
        mustNotImportFrom: layerMustNotImportFrom(layer, allLayers),
      };
    });
}

function buildLayerDiagram(config: HarnessConfig): string {
  const layerOrder = ['types', 'config', 'repository', 'service', 'runtime', 'ui', 'hooks'];
  const present = layerOrder.filter((l) => config.layers[l] != null);
  return present.join(' → ');
}

function buildDefaultConstraints(config: HarnessConfig): string[] {
  const layers = Object.keys(config.layers);
  return [
    `NEVER import from a higher layer into a lower layer (rule: ${buildLayerDiagram(config)})`,
    'Every new public function must have at least one co-located test',
    `All public module APIs must be exported through barrel \`index.${config.techStack.language === 'java' ? 'java' : 'ts'}\``,
    ...(config.contracts.some((c) => c.generatedClient)
      ? [`NEVER manually edit auto-generated files`]
      : []),
    ...(layers.includes('types')
      ? ['The \`types\` layer must have zero runtime dependencies']
      : []),
  ];
}

function buildBuildCommand(config: HarnessConfig): string {
  const { framework, packageManager } = config.techStack;
  if (framework === 'spring-boot') {
    return packageManager === 'maven' ? 'mvn package' : './gradlew build';
  }
  const pm = packageManager ?? 'npm';
  return pm === 'pnpm' ? 'pnpm build' : pm === 'yarn' ? 'yarn build' : 'npm run build';
}

/** Builds the full template context from user-provided HarnessConfig */
export function buildTemplateContext(config: HarnessConfig): TemplateContext {
  const { techStack, contracts, peers, role } = config;
  const isJava = techStack.language === 'java';
  const ownerContract = contracts.find((c) => c.owner);
  const consumerContract = contracts.find((c) => !c.owner);
  const contractSource = consumerContract?.source ?? ownerContract?.source ?? '';
  const generatedClientPath = consumerContract?.generatedClient ?? 'src/services/api-client.generated.ts';
  const layerRows = buildLayerRows(config);
  const allLayers = Object.keys(config.layers);

  const contractValidateCmd =
    consumerContract?.type === 'openapi'
      ? (techStack.packageManager === 'pnpm' ? 'pnpm' : 'npm run') + ' contract:validate'
      : '';

  const contractTestCmd =
    ownerContract
      ? isJava
        ? './gradlew contractTest'
        : (techStack.packageManager === 'pnpm' ? 'pnpm' : 'npm run') + ' contract:test'
      : '';

  return {
    projectName: config.projectName,
    roleLabel: roleLabelOf(role),
    techStackLabel: techStackLabelOf(config),
    framework: techStack.framework,
    languageLabel: isJava ? 'Java' : techStack.language === 'typescript' ? 'TypeScript' : 'JavaScript',
    packageManager: techStack.packageManager ?? 'npm',
    testExtension: isJava ? 'java' : 'ts',
    sourceExtension: isJava ? 'java' : 'ts',
    layerRows,
    layerDiagram: buildLayerDiagram(config),
    layerRule: buildLayerDiagram(config),
    testCommand: defaultTestCommand(techStack.framework, techStack.packageManager),
    lintCommand: defaultLintCommand(techStack.framework, techStack.packageManager),
    buildCommand: buildBuildCommand(config),
    isMultiRepo: contracts.length > 0 || peers.length > 0,
    isContractOwner: !!ownerContract,
    isContractConsumer: !!consumerContract,
    contractPath: ownerContract?.source ?? '',
    contractSource,
    contractTestCommand: contractTestCmd,
    contractValidateCommand: contractValidateCmd,
    contractGenerateCommand: (techStack.packageManager === 'pnpm' ? 'pnpm' : 'npm run') + ' contract:generate',
    contractFetchCommand: (techStack.packageManager === 'pnpm' ? 'pnpm' : 'npm run') + ' contract:fetch',
    generatedClientPath,
    contractLabel: contracts[0]?.type === 'openapi' ? 'OpenAPI spec' : contracts[0]?.type ?? 'contract',
    contracts,
    peers,
    constraints: buildDefaultConstraints(config),
    generatedDirs: consumerContract?.generatedClient
      ? consumerContract.generatedClient.split('/').slice(0, -1).join('/')
      : '',
    updatedAt: new Date().toISOString().split('T')[0],
    testFramework: isJava ? 'JUnit 5' : 'Vitest',
    // compatibility aliases
    ...{ layerDescriptions: layerRows, allLayers },
  };
}

/** Generates all Context Engineering files for the given config */
export function generateContextFiles(config: HarnessConfig): void {
  const ctx = buildTemplateContext(config) as unknown as Record<string, unknown>;
  const { projectPath, agent, pillars } = config;

  if (!pillars.contextEngineering) return;

  const docsDir = join(projectPath, 'docs');
  const docsArchDir = join(docsDir, 'architecture', 'decisions');
  const docsApiDir = join(docsDir, 'api-requests');
  const harnessDir = join(projectPath, '.harness');

  ensureDirSync(docsDir);
  ensureDirSync(docsArchDir);
  ensureDirSync(harnessDir);

  if (config.contracts.some((c) => !c.owner)) {
    ensureDirSync(docsApiDir);
  }

  // Agent configuration files
  if (agent === 'claude' || agent === 'both') {
    writeFileSync(
      join(projectPath, 'CLAUDE.md'),
      renderTemplate('agent-configs/claude.md.hbs', ctx),
      'utf-8',
    );
  }

  if (agent === 'codex' || agent === 'both') {
    writeFileSync(
      join(projectPath, 'AGENTS.md'),
      renderTemplate('agent-configs/agents.md.hbs', ctx),
      'utf-8',
    );
  }

  // Documentation structure
  writeFileSync(
    join(docsDir, 'MAP.md'),
    renderTemplate('docs/MAP.md.hbs', ctx),
    'utf-8',
  );

  writeFileSync(
    join(docsDir, 'architecture', 'overview.md'),
    renderTemplate('docs/architecture/overview.md.hbs', ctx),
    'utf-8',
  );

  // ADR template
  writeFileSync(
    join(docsArchDir, '001-initial-architecture.md'),
    `# ADR 001: Initial Architecture Setup\n\n` +
    `**Date**: ${new Date().toISOString().split('T')[0]}\n` +
    `**Status**: Accepted\n\n` +
    `## Context\n\nInitial project setup using Harness Engineering scaffold.\n\n` +
    `## Decision\n\nAdopted the ${ctx['layerDiagram']} layering model.\n\n` +
    `## Consequences\n\n- Dependency direction is enforced by linters and structural tests.\n`,
    'utf-8',
  );
}
