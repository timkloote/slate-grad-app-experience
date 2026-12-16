// Keep Slate Liquid intact. Only rewrite the explicitly declared application routes.
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const environments = {
  staging: {
    status: '/portal/graduate_applicant_experience?id={{result.guid}}',
    start: null, // No staging application creation route supplied.
    requireSelectionExport: true,
  },
  production: {
    status: '/apply/?id={{result.guid}}&amp;r=status',
    start: '/apply/',
    requireSelectionExport: false,
  },
};
const templates = {
  'application-journey': 'application-journey/journey.html',
  'application-selector': 'application-selector/selector.html',
};

function render(source, routes) {
  const html = source
    .replaceAll('href="' + environments.production.status + '"', 'href="' + routes.status + '"')
    .replace(/<a\b([^>]*)href="\/apply\/"([^>]*)>([^<]*)<\/a>/g, (link, before, after, text) =>
      routes.start ? `<a${before}href="${routes.start}"${after}>${text}</a>` :
        `<span class="apps-preview-note">${text.replace(/^\+ /, '')} (preview only)</span>`);
  if (routes.requireSelectionExport && /href="\/apply(?:[/?"])/.test(html)) {
    throw new Error('Unmapped live application link in staging template');
  }
  return routes.requireSelectionExport
    ? html.replace('data-current=', 'data-selection="export" data-current=')
    : html;
}

for (const [name, path] of Object.entries(templates)) {
  const source = await readFile(new URL('../' + path, import.meta.url), 'utf8');
  for (const [environment, routes] of Object.entries(environments)) {
    const html = render(source, routes);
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
