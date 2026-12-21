// Snapshot the selector's own display fields before JS supplies fallback text.
// Never duplicate application IDs or read the page-wide cheat sheet.
export function initSelectorInspector(root, cards) {
  const sample = root.dataset.inspect === 'sample';
  const records = cards.map(card => {
    const read = selector => card.querySelector(selector)?.textContent.trim() || '';
    return {
      program: card.querySelector('.apps-fallback') ? '' : read('.apps-program, h3'),
      college: read('.application-college'),
      concentration: read('.apps-concentration'),
      campus: read('.apps-meta span:first-child'),
      term: read('.apps-meta span:nth-child(2)'),
      status_label: read('.application-status strong'),
      status_detail: read('.application-status span'),
      guid: presence(card.dataset.guid),
    };
  });
  function presence(value) {
    if (!value?.trim()) return '';
    return value.includes('{{') ? 'Unresolved markup' : 'Present (masked)';
  }

  const trigger = root.querySelector('.apps-data-trigger') || document.createElement('button');
  trigger.disabled = false;
  trigger.type = 'button';
  trigger.className = 'apps-data-trigger';
  trigger.setAttribute('aria-haspopup','dialog');
  trigger.setAttribute('aria-label','View application selector data');
  trigger.innerHTML = '<span aria-hidden="true">{ }</span> Data';
  // Also move the trigger in previously pasted staging markup.
  let tools = root.querySelector('.apps-dev-tools');
  if (!tools) {
    tools = document.createElement('div');
    tools.className = 'apps-dev-tools';
    root.querySelector('.apps-toolbar').before(tools);
  }
  tools.append(trigger);

  const dialog = document.createElement('dialog');
  dialog.className = 'apps-data-dialog';
  dialog.setAttribute('aria-labelledby','apps-data-title');
  dialog.innerHTML = `
    <div class="apps-data-head">
      <div><small>${sample ? 'Local sample' : 'Slate staging'} / Application selector</small>
      <h2 id="apps-data-title">Application data</h2></div>
      <button type="button" aria-label="Close application data">×</button>
    </div>
    <div class="apps-data-body">
      <label>Inspect application<select></select></label>
      <p class="apps-data-hint"></p>
      <div aria-live="polite" class="apps-data-summary"></div>
      <table><thead><tr><th scope="col">Liquid expression</th><th scope="col">Result</th><th scope="col">If blank</th></tr></thead><tbody></tbody></table>
      <p>Blank can mean an empty value or an unavailable export. Identifiers are masked.</p>
    </div>`;
  root.append(dialog);
  const select = dialog.querySelector('select');
  const tbody = dialog.querySelector('tbody');
  const close = dialog.querySelector('button');
  dialog.querySelector('label').hidden = !records.length;
  select.disabled = records.length < 2;
  dialog.querySelector('.apps-data-hint').textContent = records.length
    ? 'Inspecting a row leaves the portal selection unchanged.'
    : 'No application rows returned. Check the apps export and eligibility filters.';
  records.forEach((record, i) => {
    const name = [record.program || record.college || 'Untitled application', record.campus, record.term]
      .filter(Boolean).join(' · ');
    select.add(new Option(`${i+1}. ${name}`, String(i)));
  });
  const fallback = {
    'result.program': 'Graduate application',
    'result.guid': 'No application ID for the link',
    'current_application_guid': 'Current application unconfirmed',
  };
  function addRow(key,value) {
    const row = tbody.insertRow();
    const th = document.createElement('th');
    th.scope = 'row';
    const code = document.createElement('code');
    code.textContent = '{{' + key + '}}';
    th.append(code);
    row.append(th);
    const cell = row.insertCell();
    cell.textContent = !value ? 'Blank' : value.includes('{{') ? 'Unresolved markup' : value;
    const behavior = row.insertCell();
    behavior.textContent = fallback[key] || '';
    if (!value) {
      cell.className = 'is-blank';
      if (fallback[key]) behavior.className = 'is-used';
    }
  }
  function render() {
    const index = select.selectedIndex;
    const record = records[index];
    const summary = dialog.querySelector('.apps-data-summary');
    summary.textContent = record
      ? `Row ${index+1} of ${records.length}${cards[index].classList.contains('is-active') ? ' · Current application' : cards[index].classList.contains('is-requested') ? ' · Requested application' : ''}`
      : '0 applications';
    tbody.replaceChildren();
    for (const [key,value] of Object.entries(record || {})) addRow('result.' + key,value);
    addRow('current_application_guid',presence(root.dataset.current));
  }
  trigger.addEventListener('click', () => {
    if (records.length) select.selectedIndex = Math.max(0,cards.indexOf(root.querySelector('.is-requested') || root.querySelector('.is-active')));
    render();
    dialog.showModal();
    (records.length > 1 ? select : close).focus();
  });
  select.addEventListener('change',render);
  close.addEventListener('click',() => dialog.close());
  dialog.addEventListener('close',() => trigger.focus({preventScroll:true}));
}
