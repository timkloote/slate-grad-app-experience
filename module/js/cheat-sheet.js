// Inspect only the inline results of the review part. No network or storage.
export function initCheatSheets() {
  for (const root of document.querySelectorAll('.nu-probe')) {
    const tools = root.querySelector('.probe-tools');
    if (!tools || tools.dataset.ready) continue;
    tools.dataset.ready = 'true';
    const search = tools.querySelector('input');
    const filter = tools.querySelector('select');
    const groups = [...root.querySelectorAll('.probe-group')];
    const apps = root.querySelectorAll('.probe-app');
    apps.forEach((app,i) => {
      const program = app.querySelector('.probe-value').textContent.trim();
      app.querySelector('h4').textContent = 'Application ' + (i+1) +
        (program && !program.includes('{{') ? ' — ' + program : '');
    });
    const rows = Array.from(root.querySelectorAll('.probe-value'), cell => {
      const text = cell.textContent.trim();
      const state = !text ? 'blank' : /{{|{%/.test(text) ? 'literal' : 'value';
      const badge = document.createElement('span');
      badge.className = 'probe-result';
      badge.textContent = state === 'value' ? text : state === 'blank' ? 'Blank' : 'Unresolved markup';
      cell.replaceChildren(badge);
      cell.dataset.state = state;
      return { row: cell.closest('tr'), state, key: cell.closest('tr').querySelector('code').textContent };
    });
    function update() {
      const term = search.value.trim().toLowerCase();
      let count = 0;
      for (const {row,state,key} of rows) {
        row.hidden = !key.toLowerCase().includes(term) || Boolean(filter.value && filter.value !== state);
        if (!row.hidden) count++;
      }
      for (const group of groups) group.hidden = !group.querySelector('tbody tr:not([hidden])');
      root.querySelector('.probe-collection').hidden = apps.length ? !root.querySelector('.probe-app:not([hidden])') : Boolean(term || filter.value);
      tools.querySelector('[role="status"]').textContent = `${count} of ${rows.length} rows`;
    }
    tools.hidden = false;
    search.addEventListener('input',update);
    filter.addEventListener('change',update);
    update();
  }
}
