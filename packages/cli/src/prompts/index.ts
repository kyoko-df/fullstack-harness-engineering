import { checkbox, confirm, input, select } from '@inquirer/prompts';
import type {
  AgentTarget,
  CIPlatform,
  ContractConfig,
  ContractType,
  Framework,
  HarnessPillars,
  HarnessRole,
  LayerMapping,
} from '@harness/core';

export async function promptProjectName(defaultName: string): Promise<string> {
  return input({
    message: 'Project name:',
    default: defaultName,
    validate: (v) => v.trim().length > 0 || 'Project name cannot be empty',
  });
}

export async function promptRole(): Promise<HarnessRole> {
  return select<HarnessRole>({
    message: "What is this repo's role in the system?",
    choices: [
      { value: 'frontend', name: 'Frontend — UI application consuming APIs' },
      { value: 'backend', name: 'Backend — API server providing endpoints' },
      { value: 'fullstack', name: 'Fullstack — Frontend + Backend in one repo' },
      { value: 'contract', name: 'Contract — Shared types, schemas, and API definitions' },
    ],
  });
}

export async function promptContractType(): Promise<ContractType> {
  return select<ContractType>({
    message: 'How does this repo connect to other services?',
    choices: [
      { value: 'openapi', name: 'OpenAPI / Swagger spec (URL or file path)' },
      { value: 'graphql', name: 'GraphQL schema' },
      { value: 'npm-package', name: 'Shared npm package (e.g. @company/api-types)' },
      { value: 'maven-artifact', name: 'Shared Maven / Gradle artifact' },
      { value: 'none', name: 'No cross-repo contract (standalone)' },
    ],
  });
}

export async function promptContractSource(contractType: ContractType): Promise<string> {
  const placeholder =
    contractType === 'openapi' ? 'https://api.example.com/openapi.json'
    : contractType === 'npm-package' ? '@company/api-types'
    : contractType === 'maven-artifact' ? 'com.example:api-contracts:1.0.0'
    : contractType === 'graphql' ? '../backend-repo/schema.graphql'
    : '';

  return input({
    message: 'Contract source (URL, file path, or package identifier):',
    default: placeholder,
    validate: (v) => v.trim().length > 0 || 'Contract source is required',
  });
}

export async function promptContractOwner(): Promise<boolean> {
  return confirm({
    message: 'Does this repo OWN and publish this contract? (vs. consuming it)',
    default: false,
  });
}

export async function promptGeneratedClientPath(): Promise<string> {
  return input({
    message: 'Path to the generated API client file:',
    default: 'src/services/api-client.generated.ts',
  });
}

export async function promptContracts(role: HarnessRole): Promise<ContractConfig[]> {
  if (role === 'contract') return [];

  const contractType = await promptContractType();
  if (contractType === 'none') return [];

  const source = await promptContractSource(contractType);
  const owner = await promptContractOwner();
  const generatedClient =
    !owner && (role === 'frontend' || role === 'fullstack')
      ? await promptGeneratedClientPath()
      : undefined;

  return [{ name: 'main-api', type: contractType, source, owner, generatedClient }];
}

export async function promptAgent(): Promise<AgentTarget> {
  return select<AgentTarget>({
    message: 'Which AI agent platform?',
    choices: [
      { value: 'claude', name: 'Claude Code — generates CLAUDE.md' },
      { value: 'codex', name: 'Codex — generates AGENTS.md' },
      { value: 'both', name: 'Both (CLAUDE.md + AGENTS.md)' },
    ],
  });
}

export async function promptPillars(): Promise<HarnessPillars> {
  const selected = await checkbox<keyof HarnessPillars>({
    message: 'Which Harness pillars to enable? (space to toggle, enter to confirm)',
    choices: [
      {
        value: 'contextEngineering',
        name: 'Context Engineering — CLAUDE.md / AGENTS.md + docs/ structure',
        checked: true,
      },
      {
        value: 'architecturalConstraints',
        name: 'Architectural Constraints — custom linters + structural tests + CI',
        checked: true,
      },
      {
        value: 'entropyManagement',
        name: 'Entropy Management — cleanup scripts + consistency checks',
        checked: false,
      },
    ],
  });

  return {
    contextEngineering: selected.includes('contextEngineering'),
    architecturalConstraints: selected.includes('architecturalConstraints'),
    entropyManagement: selected.includes('entropyManagement'),
  };
}

export async function promptCI(): Promise<CIPlatform> {
  return select<CIPlatform>({
    message: 'CI/CD platform:',
    choices: [
      { value: 'github-actions', name: 'GitHub Actions' },
      { value: 'gitlab-ci', name: 'GitLab CI' },
      { value: 'none', name: 'Skip CI configuration for now' },
    ],
  });
}

export async function promptConfirmLayerMapping(
  detected: LayerMapping,
  framework: Framework,
): Promise<boolean> {
  const layerList = Object.entries(detected)
    .map(([k, v]) => `  ${k}: ${Array.isArray(v) ? v.join(', ') : v}`)
    .join('\n');

  if (layerList.length === 0) {
    return false;
  }

  console.log(`\nDetected layer mapping for ${framework}:\n${layerList}\n`);

  return confirm({
    message: 'Use detected layer mapping? (No to configure manually)',
    default: true,
  });
}

export async function promptLayerPath(layer: string): Promise<string | undefined> {
  const value = await input({
    message: `  ${layer} layer path (Enter to skip):`,
  });
  return value.trim() || undefined;
}

export async function promptLayersManually(
  role: HarnessRole,
): Promise<LayerMapping> {
  console.log('\nPlease map your existing directories to harness layers.');
  console.log('Press Enter to skip a layer.\n');

  const layersForRole =
    role === 'frontend' || role === 'fullstack'
      ? ['types', 'config', 'service', 'ui', 'hooks']
      : role === 'backend'
      ? ['types', 'config', 'repository', 'service', 'runtime']
      : ['types', 'config'];

  const result: LayerMapping = {};
  for (const layer of layersForRole) {
    const path = await promptLayerPath(layer);
    if (path) result[layer] = path;
  }
  return result;
}
