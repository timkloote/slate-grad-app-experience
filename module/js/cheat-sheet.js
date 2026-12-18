// Inspect only the inline results of the review part. No network or storage.
export function initCheatSheets() {
  for (const root of document.querySelectorAll('.nu-probe')) {
    const tools = root.querySelector('.probe-tools');
    if (!tools || tools.dataset.ready) continue;
    tools.dataset.ready = 'true';
    // Restore the literal expression if a Slate editor normalized the entities.
    for (const code of root.querySelectorAll('code[data-key]')) {
      code.textContent = '{{' + code.dataset.key + '}}';
    }
    const search = tools.querySelector('input');
    const filter = tools.querySelector('select');
    const groups = [...root.querySelectorAll('.probe-group:not(.probe-index):not(.probe-check)')];
    const apps = [...root.querySelectorAll('.probe-app')];
    apps.forEach((app,i) => {
      if (!app.querySelector('h4')) return;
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
      return { row: cell.closest('tr'), state, key: cell.closest('tr').querySelector('code').textContent + ' ' + badge.textContent };
    });
    compareApplications(root, apps);
    const index = root.querySelector('.probe-index');
    index?.querySelector('input').addEventListener('input',event => {
      const term = event.target.value.trim().toLowerCase();
      for (const row of index.querySelectorAll('tbody tr')) row.hidden = !row.textContent.toLowerCase().includes(term);
    });
    let saved;
    function update() {
      const term = search.value.trim().toLowerCase();
      let count = 0;
      for (const {row,state,key} of rows) {
        row.hidden = !key.toLowerCase().includes(term) || Boolean(filter.value && filter.value !== state);
        if (!row.hidden) count++;
      }
      for (const group of groups) group.hidden = !group.querySelector('tbody tr:not([hidden])');
      if (term || filter.value) {
        saved ||= apps.map(app => app.open);
        apps.forEach(app => app.open = !app.hidden);
      } else if (saved) {
        apps.forEach((app,i) => app.open = saved[i]);
        saved = null;
      }
      root.querySelector('.probe-collection').hidden = apps.length ? !root.querySelector('.probe-app:not([hidden])') : Boolean(term || filter.value);
      tools.querySelector('[role="status"]').textContent = `${count} of ${rows.length} rows`;
    }
    tools.hidden = false;
    search.addEventListener('input',update);
    filter.addEventListener('change',update);
    update();
  }
}

// Compare display fields without copying identifiers into the diagnostic part.
function compareApplications(root, apps) {
  const panel = root.querySelector('.probe-check');
  if (!panel) return;
  const page = {};
  for (const row of root.querySelectorAll('tbody tr')) {
    const cell = row.querySelector('.probe-value');
    if (!cell) continue;
    const code = row.querySelector('code');
    const key = (code.dataset.key || code.textContent.replace(/[{}]/g, '')).split('.').pop();
    const record = row.closest('.probe-app') || page;
    if (record !== page) record.fields ||= {};
    const values = record === page ? page : record.fields;
    values[key] = cell.dataset.state === 'value' ? cell.textContent.trim() : '';
  }
  page.term = page['enroll-term'] || page['start-term'];
  const describe = data => [data.program || 'Program unavailable',data.college,data.campus,data.term].filter(Boolean).join(' · ');
  apps.forEach((app,i) => {
    app.querySelector('summary').textContent = 'Application ' + (i+1) + ' — ' + describe(app.fields);
  });
  const cards = [...document.querySelectorAll('.nu-selector .application-card')];
  const active = cards.find(card => card.classList.contains('is-active'));
  const read = selector => active.querySelector(selector)?.textContent.trim() || '';
  const selected = panel.dataset.example ? apps[0]?.fields : active && {
    program: read('h3') === 'Graduate application' ? '' : read('h3'),
    college: read('.application-college'), campus: read('.apps-meta span:first-child'),
    term: read('.apps-meta span:last-child'), concentration: read('.apps-concentration')
  };
  const fields = ['program','college','campus','term','concentration'];
  const differences = data => fields.filter(key => data[key] && page[key] &&
    data[key].toLowerCase() !== page[key].toLowerCase());
  const matches = data => page.program && data.program && !differences(data).length &&
    ['college','campus','term'].some(key => data[key] && page[key]);
  const candidates = apps.filter(app => matches(app.fields));
  const [cardLine,pageLine,result] = panel.querySelectorAll('p');
  const number = panel.dataset.example || cards.indexOf(active)+1;
  cardLine.textContent = selected ? 'Selected card #' + number + ' — ' + describe(selected) : 'No active selector card detected.';
  pageLine.textContent = 'Page — ' + describe(page) + (candidates.length === 1 ?
    ' (likely application #' + (apps.indexOf(candidates[0])+1) + ')' : ' (no unique match)');
  const conflicts = selected ? differences(selected) : [];
  panel.classList.toggle('has-conflict', Boolean(conflicts.length));
  result.textContent = conflicts.length ? 'Check the selected application. These fields differ — ' + conflicts.join(', ') + '.' :
    selected && matches(selected) ? 'The available display fields agree.' : 'Too little information to compare the selection.';
  result.textContent += ' This comparison uses display fields only.';
  panel.hidden = false;
}
