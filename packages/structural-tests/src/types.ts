/** The result of a single architectural test assertion */
export interface ArchTestResult {
  name: string;
  passed: boolean;
  violations: ArchViolation[];
}

/** A single rule violation found during structural analysis */
export interface ArchViolation {
  file: string;
  importPath: string;
  message: string;
}

/** Configuration for a single architectural test */
export interface ArchTestConfig {
  /** Human-readable description of the rule */
  rule: string;
  /** Type of test to run */
  type: ArchTestType;
  /** Layer mapping: layer name → path(s) within the project */
  layers?: Record<string, string | string[]>;
  /** Root directory to scan (defaults to process.cwd()) */
  rootDir?: string;
  /** Glob patterns to exclude from analysis */
  exclude?: string[];
  /** Path to the generated client file (contract-sync) */
  generatedClient?: string;
  /** Path or URL to the contract spec source (contract-sync) */
  contractSource?: string;
  /** Glob patterns for entry points to scan (no-circular) */
  entryPatterns?: string[];
}

export type ArchTestType =
  | 'layer-dependency'
  | 'import-restriction'
  | 'contract-sync'
  | 'no-circular'
  | 'barrel-export';

/** A registered architectural test (name + config, ready to run) */
export interface ArchTest {
  name: string;
  config: ArchTestConfig;
}
