import { createRequire } from 'node:module';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { expandPortalPartSelectors } from './portal-part-selectors.js';

// Use the local install first, or reuse the adjacent slate-modules checkout.
const require = createRequire(import.meta.url);
const sass = require(require.resolve('sass', { paths: [
  fileURLToPath(new URL('../', import.meta.url)),
  fileURLToPath(new URL('../../../slate-modules/', import.meta.url)),
] }));
const { aliases } = JSON.parse(await readFile(new URL('./module-review-aliases.json', import.meta.url), 'utf8'));
const source = fileURLToPath(new URL('../scss/grad-admissions.scss', import.meta.url));
const output = new URL('../css/grad-admissions.css', import.meta.url);
const css = expandPortalPartSelectors(sass.compile(source, { style: 'expanded' }).css, aliases);
if (process.argv.includes('--check')) {
  if (css !== await readFile(output, 'utf8')) throw new Error('CSS is stale. Run npm run build in module/.');
  console.log('Compiled CSS matches the editable sources.');
} else {
  await writeFile(output, css);
}
