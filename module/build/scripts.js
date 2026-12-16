import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const output = new URL('../dist/grad-admissions.js', import.meta.url);
const result = await build({
  absWorkingDir: fileURLToPath(new URL('../', import.meta.url)),
  entryPoints: ['js/grad-admissions.js'],
  bundle: true,
  format: 'iife',
  target: 'es2020',
  write: false,
});
if (result.outputFiles.length !== 1) throw new Error('Expected one Slate script.');
const script = result.outputFiles[0].text;
if (process.argv.includes('--check')) {
  if (script !== await readFile(output, 'utf8')) throw new Error('Rebuild the Slate script.');
  console.log('Bundled JavaScript matches the editable sources.');
} else {
  await writeFile(output, script);
}
