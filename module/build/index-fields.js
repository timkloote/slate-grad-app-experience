// Optional refresh from the sibling repository. Store names and view folders only.
import { readdir, readFile, writeFile } from 'node:fs/promises';
const base = new URL('../../../slate-modules/src/modules/', import.meta.url);
const names = new Map();
for (const file of (await readdir(base, {recursive:true})).sort()) {
  if (!file.endsWith('.html')) continue;
  const html = await readFile(new URL(file, base), 'utf8');
  for (const [,key] of html.matchAll(/{{\s*([\w.-]+)\s*}}/g)) {
    if (!names.has(key)) names.set(key,new Set());
    names.get(key).add(file.split('/')[0]);
  }
}
const index = [...names.keys()].sort().map(key => [key,[...names.get(key)].join(', ')]);
await writeFile(new URL('field-index.json',import.meta.url),JSON.stringify(index,null,2)+'\n');
console.log(index.length);
