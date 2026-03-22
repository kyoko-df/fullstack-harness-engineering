/**
 * Harness Engineering — Core Schema
 * Single source of truth for all configuration types.
 */

/** A repo's role in a multi-repo system */
export type HarnessRole = 'frontend' | 'backend' | 'contract' | 'fullstack';

/** Supported frontend/backend frameworks */
export type Framework =
  | 'nextjs'
  | 'react-vite'
  | 'react-cra'
  | 'spring-boot'
  | 'express'
  | 'fastify'
  | 'hono'
  | 'node-generic'
  | 'unknown';

/** Programming language */
export type Language = 'typescript' | 'javascript' | 'java' | 'unknown';

/** Package manager / build tool */
export type PackageManager = 'npm' | 'pnpm' | 'yarn' | 'gradle' | 'maven';

/** API contract format */
export type ContractType = 'openapi' | 'graphql' | 'npm-package' | 'maven-artifact' | 'none';

/** Which AI agents to generate config for */
export type AgentTarget = 'claude' | 'codex' | 'both';

/** CI/CD platform */
export type CIPlatform = 'github-actions' | 'gitlab-ci' | 'none';

/** Which harness pillars to enable */
export interface HarnessPillars {
  contextEngineering: boolean;
  architecturalConstraints: boolean;
  entropyManagement: boolean;
}

/** Maps harness layer names to one or more filesystem paths */
export interface LayerMapping {
  types?: string | string[];
  config?: string | string[];
  repository?: string | string[];
  service?: string | string[];
  runtime?: string | string[];
  ui?: string | string[];
  hooks?: string | string[];
  [key: string]: string | string[] | undefined;
}

/** An API contract connecting this repo to a peer */
export interface ContractConfig {
  name: string;
  type: ContractType;
  /** URL, file path, or npm/maven package identifier */
  source: string;
  /** If true, this repo owns and publishes the contract */
  owner?: boolean;
  /** Path to the generated client (frontend repos consuming the contract) */
  generatedClient?: string;
}

/** A peer repository in the distributed system */
export interface PeerConfig {
  name: string;
  url?: string;
  role: HarnessRole;
}

/** Detected tech stack information */
export interface TechStack {
  framework: Framework;
  language: Language;
  packageManager?: PackageManager;
  buildTool?: string;
}

/** The harness manifest persisted to `.harness/manifest.json` */
export interface HarnessManifest {
  /** Schema version */
  harness: string;
  role: HarnessRole;
  techStack: TechStack;
  layers: LayerMapping;
  contracts?: ContractConfig[];
  peers?: PeerConfig[];
  pillars: HarnessPillars;
  agent: AgentTarget;
  ci: CIPlatform;
  createdAt: string;
  updatedAt: string;
}

/** All user-provided answers collected by the CLI */
export interface HarnessConfig {
  projectName: string;
  projectPath: string;
  role: HarnessRole;
  techStack: TechStack;
  layers: LayerMapping;
  contracts: ContractConfig[];
  peers: PeerConfig[];
  pillars: HarnessPillars;
  agent: AgentTarget;
  ci: CIPlatform;
  isNewProject: boolean;
}

/** Result of automatic project structure detection */
export interface DetectionResult {
  framework: Framework;
  language: Language;
  packageManager?: PackageManager;
  suggestedLayers: LayerMapping;
  /** Confidence level of the detection */
  confidence: 'high' | 'medium' | 'low';
  /** All directory paths found in the project */
  detectedDirs: string[];
}
