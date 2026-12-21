// Visible even when Slate has cached a bundle without the inspector.
export function reviewSelector(html, mode) {
  const trigger = '<button type="button" class="apps-data-trigger" aria-haspopup="dialog" disabled="disabled">Data unavailable — check grad-admissions.js</button>';
  return html.replace('class="nu-selector"', `class="nu-selector" data-inspect="${mode}"`)
    .replace('</h2>', '</h2>\n        ' + trigger);
}
