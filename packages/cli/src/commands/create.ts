import chalk from 'chalk';

/**
 * Stub for the 'create' command (Phase 2+).
 * Full project scaffolding from templates will be implemented in Phase 2.
 */
export async function runCreate(_projectName?: string): Promise<void> {
  console.log(chalk.bold('\n🏗️  Harness Engineering — Create Mode\n'));
  console.log(
    chalk.yellow(
      '  Full project creation (templates) is coming in Phase 2.\n',
    ),
  );
  console.log('  For now, use --inject to add harness to an existing project:');
  console.log(chalk.cyan('\n    npx create-harness@latest --inject\n'));
}
