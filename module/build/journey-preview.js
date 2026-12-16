import { readFile, writeFile } from 'node:fs/promises';
import { journeys } from '../js/application-journey.js';

const dir = new URL('../application-journey/', import.meta.url);
const template = await readFile(new URL('journey.html', dir), 'utf8');
const body = template.split('<body>')[1].split('</body>')[0];
const preview = `<!doctype html>
<!-- Generated from journey.html and build/journey-preview.js -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Application journey preview</title>
<link rel="stylesheet" href="../dist/grad-admissions.css">
<style>
body { max-width: 1400px; margin: auto; padding: 1rem; background:#f6f6f4; color:#222; font: 16px/1.45 system-ui,sans-serif; }
header { padding: 1rem clamp(0px, 2vw, 2rem); }
h1 { font: 500 2rem/1.2 Georgia, serif; margin: 1rem 0; }
form { display:flex; flex-wrap:wrap; gap:1rem; }
label { display:grid; gap:.35rem; font-size:.875rem; font-weight:600; min-width:0; }
select { font:inherit; padding:.6rem; max-width:100%; background:white; color:#222; border:1px solid #aaa; }
a { color:#a31627; }
.placeholder { padding:1rem; border:1px dashed #bbb; }
</style>
<script defer src="../dist/grad-admissions.js"></script>
</head>
<body>
<header>
<a href="../../module-gallery.html#application-journey">← Module gallery</a>
<h1>Application journey preview</h1>
<p>Choose a sample pathway, milestone and Slate column. The selected application determines the journey in Slate.</p>
<form>
<label>Pathway<select name="path">
<option value="standard">Standard admission</option>
<option value="redirected">Alternate program</option>
<option value="online">Online Fast App</option>
<option value="certificate">Certificate Fast App</option>
<option value="none">No application</option>
</select></label>
<label>Current step<select name="step"></select></label>
<label>Layout<select name="layout">
<option value="full">Full row</option>
<option value="left">Left column</option>
<option value="right">Right column</option>
</select></label>
</form>
<p id="empty" hidden>With no selected application, Slate should hide the journey.</p>
</header>
<main class="part_rows_container">
<div class="part col-12 application-journey">${body}</div>
</main>
<script>
const paths = ${JSON.stringify(journeys)};
const params = new URLSearchParams(location.search);
const form = document.querySelector('form');
const {path, step, layout} = form.elements;
path.value = Array.from(path.options).some(o=>o.value===params.get('path')) ? params.get('path') : 'standard';
const labels = paths[path.value] || [];
labels.forEach((label,i)=>step.add(new Option(label,i+1)));
step.disabled = !labels.length;
step.value = labels[Number(params.get('step'))-1] ? params.get('step') : '3';
layout.value = ['left','right'].includes(params.get('layout')) ? params.get('layout') : 'full';
const part = document.querySelector('.application-journey');
const journey = part.querySelector('.nu-journey');
journey.dataset.path = path.value;
journey.dataset.step = step.value;
if (!labels.length) {
  part.remove();
  document.querySelector('#empty').hidden = false;
} else if (layout.value !== 'full') {
  part.classList.add('col-' + layout.value);
  const other = document.createElement('div');
  other.className = 'part placeholder col-' + (layout.value === 'left' ? 'right' : 'left');
  other.textContent = 'Adjacent column';
  part.after(other);
}
form.onchange = () => location.search = new URLSearchParams(new FormData(form));
</script>
</body>
</html>
`;
const file = new URL('preview.html', dir);
if (process.argv.includes('--check')) {
  if (preview !== await readFile(file, 'utf8')) throw new Error('Rebuild the journey preview');
} else {
  await writeFile(file, preview);
}
