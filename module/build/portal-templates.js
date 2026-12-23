import { reviewSelector } from './selector-review.js';
// Keep Slate Liquid intact. Only rewrite the explicitly declared application routes.
import { mkdir, readFile, writeFile } from 'node:fs/promises';

import { journeys } from '../js/application-journey.js';

// Provide real markup for the staging preview even before Slate has exports or JS.
function stagingJourney(source) {
  const example = journeys.standard.map((label, i) => {
    const state = i < 2 ? 'complete' : i === 2 ? 'current' : 'upcoming';
    return `<li class="fce-tracker__step is-${state}"${i === 2 ? ' aria-current="step"' : ''}><span class="fce-tracker__node" aria-hidden="true"></span><span class="fce-tracker__label">${label}</span></li>`;
  }).join('\n        ');
  // Earlier cached bundles hide .nu-journey whenever the exports are blank.
  return source.replace('class="nu-journey"', 'class="nu-journey-preview"')
    .replace('hidden="hidden"', 'data-preview="true"')
    .replace('<div class="journey-heading">', '<p class="journey-sample">Staging example only. Review is sample progress. Check the journey exports and shared script.</p>\n      <div class="journey-heading">')
    .replace('class="journey-count"></span>', 'class="journey-count">Step 3 of 6</span>')
    .replace('</ol>', '\n        ' + example + '\n      </ol>');
}

const environments = {
  staging: {
    status: '/portal/graduate_applicant_experience?id={{result.guid}}',
    start: '/apply/', // Application Management, the same as production.
    requireSelectionExport: true,
  },
  production: {
    status: '/apply/?id={{result.guid}}&amp;r=status',
    start: '/apply/',
    requireSelectionExport: false,
  },
};
const templates = {
  'application-placeholder': 'application-placeholder/placeholder.html',
  'application-journey': 'application-journey/journey.html',
  'application-selector': 'application-selector/selector.html',
  spacer: 'spacer/spacer.html',
};
// Review and demo parts with no production version.
const stagingOnly = new Set(['application-placeholder', 'spacer']);

function render(source, routes) {
  const html = source
    .replaceAll('href="' + environments.production.status + '"', 'href="' + routes.status + '"')
    .replace(/<a\b([^>]*)href="\/apply\/"([^>]*)>([^<]*)<\/a>/g, (link, before, after, text) =>
      routes.start ? `<a${before}href="${routes.start}"${after}>${text}</a>` :
        `<span class="apps-preview-note">${text.replace(/^\+ /, '')} (preview only)</span>`);
  // Start links may open Application Management. Card links must stay in the staging portal.
  if (routes.requireSelectionExport && /href="\/apply\/?\?/.test(html)) {
    throw new Error('Unmapped live application status link in staging template');
  }
  return routes.requireSelectionExport
    ? html.replace('data-current=', 'data-selection="export" data-current=')
    : html;
}

for (const [name, path] of Object.entries(templates)) {
  const source = await readFile(new URL('../' + path, import.meta.url), 'utf8');
  for (const [environment, routes] of Object.entries(environments)) {
    if (stagingOnly.has(name) && environment === 'production') continue;
    let html = environment === 'staging' && name === 'application-journey'
      ? stagingJourney(source) : render(source, routes);
    if (name === 'application-selector' && environment === 'staging') {
      html = reviewSelector(html, 'staging');
    }
    if (name === 'application-selector' && !html.includes('href="' + routes.status + '"')) {
      throw new Error('Missing selector link for ' + environment);
    }
    const dir = new URL('../dist/' + environment + '/', import.meta.url);
    const output = new URL(name + '.html', dir);
    if (process.argv.includes('--check')) {
      if (html !== await readFile(output, 'utf8')) throw new Error('Rebuild ' + output.pathname);
    } else {
      await mkdir(dir, { recursive: true });
      await writeFile(output, html);
    }
  }
}

// Show the placeholder with a sample page-level program, without loading Slate.
const placeholder = await readFile(new URL('../' + templates['application-placeholder'], import.meta.url), 'utf8');
const preview = placeholder.replace('<head>', '<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><link rel="stylesheet" href="../dist/grad-admissions.css" />')
  .replace(/<h2>.*<\/h2>/, '<h2>Cybersecurity – ALIGN</h2>');
const previewFile = new URL('../application-placeholder/preview.html', import.meta.url);
if (process.argv.includes('--check')) {
  if (preview !== await readFile(previewFile, 'utf8')) throw new Error('Rebuild application placeholder preview');
} else {
  await writeFile(previewFile, preview);
}

// Reuse the generated staging routes and card loop. Never publish this concept to production.
const stage = new URL('../dist/staging/', import.meta.url);
const original = await readFile(new URL('application-selector.html',stage),'utf8');
const panel = placeholder.split('<body>')[1].split('</body>')[0].trim();
const connected = original.replace('class="nu-selector"', 'class="nu-selector nu-connected"')
  .replace('</ul>', '</ul>\n      ' + panel)
  .replace('<div class="apps-paging"', '<button type="button" class="apps-all" aria-haspopup="dialog" hidden="hidden">View all</button>\n        <div class="apps-paging"')
  .replace(/        <a class="apps-start"[^>]*>.*?<\/a>/, '');
const [start,item,end] = connected.split('<body>')[1].split('</body>')[0].split(/{% for result in {{apps}} %}|{% endfor %}/);
const local = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Connected tabs | Application selector</title>
<link rel="stylesheet" href="../dist/grad-admissions.css">
<link rel="stylesheet" href="connected-preview.css">
<script defer src="connected-preview.js"></script>
<script defer src="../dist/grad-admissions.js"></script>
</head>
<body>
<header><a href="preview.html">← Original selector</a><strong>Connected tabs / Sample data</strong></header>
<main class="part full-width application-selector">
${start.replace('data-inspect="staging"', 'data-inspect="sample"').replace('{{current_application_guid}}','')}
${end.replace(/<h2>.*<\/h2>/,'<h2></h2>')}
</main>
<template>${item.replace(/<span class="apps-fallback">.*?<\/span>/,'').replace(/{%.*?%}/g,'').replace(/href="[^"]+"/,'href="#"').replace(/{{.*?}}/g,'')}</template>
</body>
</html>`;
for (const [file,html] of [[new URL('application-selector-connected.html',stage),connected],
  [new URL('../application-selector/connected.html',import.meta.url),local]]) {
  if (process.argv.includes('--check')) {
    if (html !== await readFile(file,'utf8')) throw new Error('Rebuild ' + file.pathname);
  } else await writeFile(file,html);
}
