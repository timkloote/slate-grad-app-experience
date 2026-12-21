// Visible even when Slate has cached a bundle without the inspector.
export function reviewSelector(html, mode) {
  const trigger = '<button type="button" class="apps-data-trigger" aria-haspopup="dialog" disabled="disabled">Data unavailable — check grad-admissions.js</button>';
  const counter = '<label class="apps-count-control">Applications <select disabled="disabled"><option>Update grad-admissions.js</option></select></label>';
  return html.replace('class="nu-selector"', `class="nu-selector" data-inspect="${mode}"`)
    .replace('<div class="apps-toolbar">', `<div class="apps-dev-tools">${trigger}${counter}</div>\n      <div class="apps-toolbar">`);
}
