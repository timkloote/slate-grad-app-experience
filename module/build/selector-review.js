// Mark review markup only. grad-admissions.js builds the dev tools, so none of
// their markup is part of the module's HTML.
export function reviewSelector(html, mode) {
  return html.replace('class="nu-selector"', `class="nu-selector" data-inspect="${mode}"`);
}
