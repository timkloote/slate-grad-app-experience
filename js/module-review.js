(() => {
  const views = {
    index: 'Public entry',
    'signed-in-all-modules': 'All signed-in modules',
    'no-applications': 'No applications',
    'application-in-progress': 'Application in progress',
    'multiple-applications': 'Multiple applications',
    'application-overflow': 'Application overflow',
    'admission-offer': 'Admission offer',
    'alternate-program': 'Alternate program',
  };

  const modules = applicantModules;
  const view = document.body.dataset.view;
  const storagePrefix = 'graduate-applicant-experience:review:';
  // Add team notes here under the applicant view and module ID.
  const teamNotes = {};

  const selector = '[data-review-module]';
  const previewId = new URLSearchParams(location.search).get('module-preview');
  if (Object.hasOwn(modules, previewId)) {
    labelModules();
    const preview = document.createElement('main');
    preview.className = 'module-isolate';
    preview.dataset.module = previewId;
    const stylesheet = document.createElement('link');
    stylesheet.rel = 'stylesheet';
    stylesheet.href = 'css/module-gallery.css';
    document.head.append(stylesheet);
    for (const element of document.querySelectorAll(selector)) {
      if (element.dataset.reviewModule !== previewId) continue;
      const sample = element.cloneNode(true);
      sample.hidden = false;
      sample.inert = true;
      sample.removeAttribute('style');
      preview.append(sample);
    }
    if (!preview.childElementCount) {
      const message = document.createElement('p');
      message.textContent = 'This module is hidden in the selected state.';
      preview.append(message);
    }
    document.body.replaceChildren(preview);
    return;
  }

  const reviewHash = '#module-review';
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'review-toggle';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', 'review-drawer');
  toggle.textContent = 'Module Review';

  const tools = document.createElement('aside');
  tools.id = 'review-drawer';
  tools.inert = true;
  tools.className = 'module-review';
  tools.setAttribute('aria-labelledby', 'review-heading');
  tools.innerHTML = `
    <h2 id="review-heading">Module Review</h2>
    <a class="review-evaluation-link" href="module-gallery.html">Module gallery</a>
    <a class="review-evaluation-link" href="module-evaluation.html">Module evaluation</a>
    <a class="review-evaluation-link" href="team-questions.html">Team questions</a>
    <div class="review-controls">
      <nav class="review-views" aria-labelledby="review-views-heading">
        <h3 id="review-views-heading">Prototype scenarios</h3>
        <ul class="review-public-entry"></ul>
        <ul class="review-composite"></ul>
        <h4>Signed-in applicant</h4>
        <ul class="review-signed-in"></ul>
      </nav>
      <div>
        <label for="review-module">Module</label>
        <select id="review-module"></select>
      </div>
    </div>
    <button type="button" class="review-inventory-toggle" aria-expanded="false" aria-controls="review-inventory">View modules</button>
    <section id="review-inventory" aria-label="Modules in this scenario" hidden>
      <ul></ul>
    </section>
    <template id="review-inventory-item">
      <li>
        <h3><button type="button"></button></h3>
        <code></code>
        <p></p>
        <p class="review-inventory-note" hidden><strong>Team note</strong><span></span></p>
      </li>
    </template>
    <div class="review-details" hidden>
      <h3></h3>
      <code></code>
      <p class="review-description"></p>
      <div class="review-note" hidden>
        <h4>Team note</h4>
        <p></p>
      </div>
    </div>
    <button type="button" class="review-download" hidden>Download notes</button>`;
  document.body.classList.add('has-module-review');
  document.body.append(toggle, tools);

  const publicEntry = tools.querySelector('.review-public-entry');
  const composite = tools.querySelector('.review-composite');
  const signedIn = tools.querySelector('.review-signed-in');
  const moduleSelect = tools.querySelector('#review-module');
  const inventory = tools.querySelector('#review-inventory');
  const inventoryToggle = tools.querySelector('.review-inventory-toggle');
  const inventoryList = inventory.querySelector('ul');
  const inventoryItem = tools.querySelector('#review-inventory-item');
  const details = tools.querySelector('.review-details');
  const note = tools.querySelector('.review-note');
  const download = tools.querySelector('.review-download');
  let highlighted;
  let selected = '';

  function readNote(viewId, moduleId) {
    const shared = teamNotes[viewId]?.[moduleId];
    if (shared !== undefined) return shared;
    try {
      return localStorage.getItem(storagePrefix + viewId + ':' + moduleId) || '';
    } catch {
      return '';
    }
  }

  function labelModules() {
    for (const [id, [, , target]] of Object.entries(modules)) {
      if (!target) continue;
      document.querySelectorAll(target).forEach(element => {
        element.dataset.reviewModule = id;
      });
    }
  }

  function identifyModules() {
    labelModules();
    const ids = new Set([...document.querySelectorAll(selector)].map(element => element.dataset.reviewModule));
    moduleSelect.replaceChildren(new Option('Hover over a section or choose a module', ''));
    for (const id of ids) moduleSelect.add(new Option(modules[id][0], id));
    renderInventory(ids);
    if (ids.has(selected)) {
      showModule(document.querySelector(`[data-review-module="${selected}"]`));
    } else {
      showModule(null);
    }
  }

  function renderInventory(ids) {
    inventoryList.replaceChildren();
    for (const id of ids) {
      const [title, description] = modules[id];
      const item = inventoryItem.content.cloneNode(true);
      const button = item.querySelector('button');
      button.textContent = title;
      button.dataset.locateModule = id;
      button.setAttribute('aria-label', 'Locate ' + title + ' on the page');
      item.querySelector('code').textContent = id;
      item.querySelector('p').textContent = description;
      const text = readNote(view, id);
      if (text) {
        item.querySelector('.review-inventory-note').hidden = false;
        item.querySelector('.review-inventory-note span').textContent = text;
      }
      inventoryList.append(item);
    }
  }

  function locateModule(id) {
    const element = document.querySelector(`[data-review-module="${id}"]:not([hidden])`);
    showModule(element);
    element?.scrollIntoView({ block: 'center' });
  }

  function showModule(element) {
    highlighted?.classList.remove('review-highlight');
    highlighted = element;
    selected = element?.dataset.reviewModule || '';
    moduleSelect.value = selected;
    const previous = inventoryList.querySelector('[aria-current]');
    previous?.removeAttribute('aria-current');
    inventoryList.querySelector(`[data-locate-module="${selected}"]`)?.setAttribute('aria-current', 'true');
    details.hidden = !selected;
    if (!selected) return;

    highlighted.classList.add('review-highlight');
    const [title, description] = modules[selected];
    details.querySelector('h3').textContent = title;
    details.querySelector('code').textContent = selected;
    details.querySelector('.review-description').textContent = description;
    const text = readNote(view, selected);
    note.querySelector('p').textContent = text;
    note.hidden = !text;
  }

  for (const [id, label] of Object.entries(views)) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = id + '.html' + reviewHash;
    link.textContent = label;
    if (id === view) link.setAttribute('aria-current', 'page');
    item.append(link);
    const group = {
      index: publicEntry,
      'signed-in-all-modules': composite,
    }[id] || signedIn;
    group.append(item);
  }

  function setOpen(open) {
    document.body.classList.toggle('review-open', open);
    tools.inert = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Close review' : 'Module Review';
    if (open) {
      identifyModules();
    } else {
      showModule(null);
      if (location.hash === reviewHash) history.replaceState(history.state, '', location.pathname + location.search);
    }
  }

  toggle.addEventListener('click', () => setOpen(tools.inert));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !tools.inert && document.querySelector('.ask-ai-panel').hidden) {
      setOpen(false);
      toggle.focus();
    }
  }, { capture: true });

  document.addEventListener('pointerover', event => {
    if (tools.inert || event.pointerType === 'touch') return;
    const element = event.target.closest(selector);
    if (element && element !== highlighted) showModule(element);
  });

  moduleSelect.addEventListener('change', () => {
    if (moduleSelect.value) locateModule(moduleSelect.value);
    else showModule(null);
  });

  inventoryToggle.addEventListener('click', () => {
    inventory.hidden = !inventory.hidden;
    inventoryToggle.setAttribute('aria-expanded', String(!inventory.hidden));
    inventoryToggle.textContent = inventory.hidden ? 'View modules' : 'Hide modules';
  });

  inventoryList.addEventListener('click', event => {
    const button = event.target.closest('[data-locate-module]');
    if (button) locateModule(button.dataset.locateModule);
  });

  document.addEventListener('applicant:render', () => {
    if (!tools.inert) identifyModules();
  });
  if (location.hash === reviewHash) setOpen(true);

  const hasNotes = Object.keys(views).some(viewId => Object.keys(modules).some(id => readNote(viewId, id)));
  download.hidden = !hasNotes;
  download.addEventListener('click', () => {
    const report = ['# Graduate Applicant Experience review'];
    for (const [id, label] of Object.entries(views)) {
      const entries = Object.entries(modules).flatMap(([moduleId, [title]]) => {
        const text = readNote(id, moduleId);
        return text ? [`### ${title} (\`${moduleId}\`)\n\n${text}`] : [];
      });
      if (entries.length) report.push('## ' + label, ...entries);
    }
    if (report.length === 1) return;
    const url = URL.createObjectURL(new Blob([report.join('\n\n') + '\n'], { type: 'text/markdown' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'graduate-applicant-review.md';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

})();
