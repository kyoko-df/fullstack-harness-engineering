#!/usr/bin/env node
import { Command } from 'commander';
import { runCreate } from './commands/create.js';
import { runInject } from './commands/inject.js';

const program = new Command();

program
  .name('create-harness')
  .description('Bootstrap Harness Engineering for fullstack projects')
  .version('0.0.1');

program
  .command('inject', { isDefault: false })
  .description('Inject harness configuration into an existing project')
  .argument('[path]', 'Path to the project (defaults to current directory)')
  .option('--role <role>', 'Project role: frontend | backend | contract | fullstack')
  .option('--contract <type>', 'Contract type: openapi | graphql | npm-package | none')
  .option('--contract-source <source>', 'Contract source URL, file path, or package name')
  .action(async (path: string | undefined) => {
    await runInject(path);
  });

program
  .command('create')
  .description('Create a new project with harness engineering from scratch')
  .argument('[name]', 'Project name')
  .action(async (name: string | undefined) => {
    await runCreate(name);
  });

// Default: if no subcommand, run inject interactively
program
  .argument('[path]', 'Path to project (inject mode, defaults to current directory)')
  .option('--inject', 'Inject harness into an existing project')
  .option('--only <pillar>', 'Only generate a specific pillar: context | constraints | entropy')
  .action(async (path: string | undefined, options: { inject?: boolean }) => {
    if (options.inject || path) {
      await runInject(path);
    } else {
      program.help();
    }
  });

program.parseAsync(process.argv).catch((err: unknown) => {
  console.error('Error:', err instanceof Error ? err.message : String(err));
  process.exit(1);
});
