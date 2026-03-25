import chalk from 'chalk';
import ora from 'ora';
import { resolve, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { copySync, pathExistsSync } from 'fs-extra';
import { select, input } from '@inquirer/prompts';

const TEMPLATES_DIR = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '../../../../templates',
);

const TEMPLATE_CHOICES = [
  {
    value: 'nextjs-fullstack',
    name: 'Next.js Fullstack  (App Router + TypeScript + Prisma + PostgreSQL)',
  },
  {
    value: 'react-node',
    name: 'React + Node.js    (React/Vite frontend + Express backend monorepo)',
  },
] as const;

type TemplateName = (typeof TEMPLATE_CHOICES)[number]['value'];

export async function runCreate(projectName?: string): Promise<void> {
  console.log(chalk.bold('\n🏗️  Harness Engineering — Create New Project\n'));

  const name =
    projectName ??
    (await input({
      message: 'Project name:',
      default: 'my-harness-app',
      validate: (v) =>
        /^[a-z0-9-]+$/.test(v) || 'Use lowercase letters, numbers, and hyphens only',
    }));

  const template = await select<TemplateName>({
    message: 'Select a template:',
    choices: TEMPLATE_CHOICES,
  });

  const targetPath = resolve(process.cwd(), name);

  if (pathExistsSync(targetPath)) {
    console.error(chalk.red(`\n  Error: Directory "${name}" already exists.\n`));
    process.exit(1);
  }

  const templatePath = join(TEMPLATES_DIR, template);
  if (!pathExistsSync(templatePath)) {
    console.error(
      chalk.red(`\n  Error: Template "${template}" not found at ${templatePath}\n`),
    );
    process.exit(1);
  }

  const spinner = ora(`Creating ${name} from ${template} template…`).start();

  try {
    copySync(templatePath, targetPath, {
      filter: (src) =>
        !src.includes('node_modules') &&
        !src.includes('.next') &&
        !src.includes('dist'),
    });
    spinner.succeed('Project created!');
  } catch (err) {
    spinner.fail('Failed to copy template');
    throw err;
  }

  console.log('\n' + chalk.bold('✅ Project ready!\n'));
  console.log('  Next steps:\n');
  console.log(chalk.cyan(`    cd ${name}`));

  if (template === 'nextjs-fullstack') {
    console.log(chalk.cyan('    pnpm install'));
    console.log(chalk.cyan('    cp .env.example .env   # set DATABASE_URL'));
    console.log(chalk.cyan('    pnpm db:generate'));
    console.log(chalk.cyan('    pnpm dev'));
  } else {
    console.log(chalk.cyan('    pnpm install'));
    console.log(chalk.cyan('    pnpm dev'));
  }

  console.log('\n  Review CLAUDE.md and docs/MAP.md before you start coding.\n');
}
