import * as sass from 'sass';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { expandPortalPartSelectors } from './portal-part-selectors.js';

const { aliases } = JSON.parse(await readFile(new URL('./module-review-aliases.json', import.meta.url), 'utf8'));
const source = fileURLToPath(new URL('../scss/grad-admissions.scss', import.meta.url));
const output = new URL('../dist/grad-admissions.css', import.meta.url);
const css = expandPortalPartSelectors(sass.compile(source, { style: 'expanded' }).css, aliases);
if (process.argv.includes('--check')) {
  if (css !== await readFile(output, 'utf8')) throw new Error('CSS is stale. Run npm run build in module/.');
  console.log('Compiled CSS matches the editable sources.');
} else {
  await mkdir(new URL('../dist/', import.meta.url), { recursive: true });
  await writeFile(output, css);
}
