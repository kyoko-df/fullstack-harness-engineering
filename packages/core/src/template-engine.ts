import Handlebars from 'handlebars';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Resolved path to the templates directory.
 * From `dist/template-engine.js`, templates are at `../templates/`.
 */
const TEMPLATES_DIR = resolve(__dirname, '..', 'templates');

/** Register custom Handlebars helpers */
Handlebars.registerHelper('or', (a: unknown, b: unknown) => a ?? b);

Handlebars.registerHelper('join', (arr: unknown, sep: string) =>
  Array.isArray(arr) ? arr.join(sep) : String(arr),
);

Handlebars.registerHelper('isArray', (val: unknown) => Array.isArray(val));

Handlebars.registerHelper('ifEqual', function (
  this: unknown,
  a: unknown,
  b: unknown,
  options: Handlebars.HelperOptions,
) {
  return a === b ? options.fn(this) : options.inverse(this);
});

Handlebars.registerHelper('pathToStr', (val: string | string[]): string =>
  Array.isArray(val) ? val.join(', ') : val,
);

/**
 * Render a `.hbs` template file with the given context object.
 * @param templateRelPath - Path relative to `packages/core/templates/`
 * @param context - Data passed to the Handlebars template
 */
export function renderTemplate(
  templateRelPath: string,
  context: Record<string, unknown>,
): string {
  const fullPath = resolve(TEMPLATES_DIR, templateRelPath);
  const source = readFileSync(fullPath, 'utf-8');
  const compiled = Handlebars.compile(source, { noEscape: true });
  return compiled(context);
}

/** Returns the absolute path to a template file */
export function getTemplatePath(templateRelPath: string): string {
  return resolve(TEMPLATES_DIR, templateRelPath);
}
