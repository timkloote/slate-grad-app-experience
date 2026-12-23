// Keep the switch outside the selector so count changes can replace the
// carousel without recreating the switch or losing the review preference.
function initDevSwitch(root) {
  const key = 'nu-selector:dev:' + root.dataset.inspect;
  if (!root.previousElementSibling?.matches('.apps-dev-header')) {
    const header = document.createElement('div');
    header.className = 'apps-dev-header';
    header.innerHTML = '<p class="apps-dev-title"><span>Module</span> Application selector</p>';
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'apps-dev-switch';
    toggle.setAttribute('role', 'switch');
    toggle.setAttribute('aria-label', 'Dev tools for application selector');
    toggle.innerHTML = 'Dev <span aria-hidden="true"></span>';
    let enabled = true;
    try { enabled = sessionStorage.getItem(key) !== 'off'; } catch { /* Optional preference. */ }
    toggle.setAttribute('aria-checked', String(enabled));
    toggle.addEventListener('click', () => {
      const on = toggle.getAttribute('aria-checked') !== 'true';
      toggle.setAttribute('aria-checked', String(on));
      try { sessionStorage.setItem(key, on ? 'on' : 'off'); } catch { /* Page only. */ }
    });
    header.append(toggle);
    root.before(header);
  }
}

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
  tools.querySelector('.apps-count-control')?.remove();
  tools.append(trigger, grayscaleControl(root));
  if (sample || root.dataset.inspect === 'staging') initDevSwitch(root);

  const dialog = document.createElement('dialog');
  dialog.className = 'apps-data-dialog is-movable';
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
    'result.program': 'Program not selected',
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
    placeDialog(dialog);
    (records.length > 1 ? select : close).focus();
  });
  select.addEventListener('change',render);
  close.addEventListener('click',() => dialog.close());
  dialog.addEventListener('close',() => trigger.focus({preventScroll:true}));
  dragDialog(dialog, dialog.querySelector('.apps-data-head'));
}

// Preview the module without color. The choice survives count changes and reloads.
function grayscaleControl(root) {
  const key = 'nu-selector:grayscale:' + root.dataset.inspect;
  const label = document.createElement('label');
  label.className = 'apps-grayscale-control';
  const input = document.createElement('input');
  input.type = 'checkbox';
  try { input.checked = sessionStorage.getItem(key) === 'on'; } catch { /* Optional preference. */ }
  root.classList.toggle('is-grayscale', input.checked);
  input.addEventListener('change', () => {
    root.classList.toggle('is-grayscale', input.checked);
    try { sessionStorage.setItem(key, input.checked ? 'on' : 'off'); } catch { /* Page only. */ }
  });
  label.append(input, 'Grayscale');
  return label;
}

// Center the dialog the first time, then reopen it where it was left. Pinning
// the top-left corner lets the resize handle track the pointer.
function placeDialog(dialog) {
  const { width, height } = dialog.getBoundingClientRect();
  const left = dialog.style.left ? parseFloat(dialog.style.left) : (innerWidth - width) / 2;
  const top = dialog.style.top ? parseFloat(dialog.style.top) : (innerHeight - height) / 2;
  moveDialog(dialog, left, top);
}

function moveDialog(dialog, left, top) {
  const { width, height } = dialog.getBoundingClientRect();
  dialog.style.left = Math.round(Math.max(0, Math.min(left, innerWidth - width))) + 'px';
  dialog.style.top = Math.round(Math.max(0, Math.min(top, innerHeight - height))) + 'px';
}

// Drag by the header. Buttons in the header still work as usual.
function dragDialog(dialog, handle) {
  handle.addEventListener('pointerdown', event => {
    if (event.button !== 0 || event.target.closest('button, select, input, a')) return;
    const rect = dialog.getBoundingClientRect();
    const offsetX = event.clientX - rect.left;
    const offsetY = event.clientY - rect.top;
    handle.setPointerCapture(event.pointerId);
    dialog.classList.add('is-dragging');
    const move = e => moveDialog(dialog, e.clientX - offsetX, e.clientY - offsetY);
    const end = () => {
      dialog.classList.remove('is-dragging');
      handle.removeEventListener('pointermove', move);
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('lostpointercapture', end, { once: true });
    event.preventDefault();
  });
}

// Keep the count experiment local to the review selector. Only the standalone
// fixtures can create new records. Slate previews use a subset of real rows.
export function initCountPreview(root, original, mount) {
  const sample = root.dataset.inspect === 'sample';
  const total = original.querySelectorAll('#apps > .application-card').length;
  const count = root.querySelectorAll('#apps > .application-card').length;
  const label = document.createElement('label');
  label.className = 'apps-count-control';
  label.textContent = 'Applications';
  const select = document.createElement('select');
  select.setAttribute('aria-controls', 'apps');
  if (!sample) select.add(new Option('All (' + total + ')', String(total)));
  const choices = sample ? [0,1,2,3,4,5,8,14] : Array.from({length: total}, (_, i) => i);
  for (const n of choices) select.add(new Option(String(n), String(n)));
  select.value = String(count);
  select.disabled = select.length < 2;
  label.append(select);
  root.querySelector('.apps-data-trigger').after(label);
  select.addEventListener('change', () => {
    if (sample) {
      location.search = '?count=' + select.value;
      return;
    }
    const size = Number(select.value);
    const next = original.cloneNode(true);
    const cards = [...next.querySelectorAll('#apps > .application-card')];
    const selected = root.querySelector('#apps .is-requested')?.dataset.guid ||
      root.querySelector('#apps .is-active')?.dataset.guid ||
      new URLSearchParams(location.search).get('id') || original.dataset.current;
    const index = selected ? cards.findIndex(card =>
      card.dataset.guid?.toLowerCase() === selected.toLowerCase()) : -1;
    const start = Math.max(0, index - size + 1);
    cards.forEach((card, i) => {
      if (i < start || i >= start + size) card.remove();
    });
    root.replaceWith(next);
    mount(next);
    next.querySelector('.apps-count-control select').focus({preventScroll:true});
  });
}
