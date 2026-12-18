(() => {
  const views = {
    index: ['Public entry', 'Explore programs, sign in, or create an account.'],
    'signed-in-all-modules': ['All signed-in modules', 'Compare conditional modules and pathway examples.'],
    'no-applications': ['No applications', 'Start a first application after signing in.'],
    'application-in-progress': ['In progress', 'Resume an application and see what’s next.'],
    'multiple-applications': ['Multiple applications', 'Switch between applications on the overview.'],
    'application-overflow': ['Application overflow', 'Use the arrows to browse all five applications.'],
    'admission-offer': ['Offer received', 'Review an admission offer and enrollment steps.'],
    'alternate-program': ['Alternate program', 'Review a decision and explore a recommended program.'],
  };

  const view = document.body.dataset.view;
  const modules = view ? { ...applicantModules } : {};
  const workflowPanel = view ? document.getElementById('panel') : null;
  const storagePrefix = 'graduate-applicant-experience:review:';
  // Add team notes here under the applicant view and module ID.
  const teamNotes = {};

  const selector = '[data-review-module]';
  const params = new URLSearchParams(location.search);
  const previewId = params.get('module-preview');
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

  if (workflowPanel) {
    for (const [, description, data, , sources] of Object.values(recommendedWorkflows)) {
      for (const [view, order, name, , partId, part] of sources) {
        modules[partId] = [`${view} · ${order}. ${name}`, description, null, data, part.classes];
      }
    }
  }

  // Use ?gallery=hide to hide gallery links in this tab and ?gallery=show to restore them.
  const gallerySettingKey = storagePrefix + 'gallery-navigation';
  const galleryOverride = params.get('gallery');
  let showGallery = galleryOverride !== 'hide';
  try {
    if (galleryOverride === 'hide' || galleryOverride === 'show') {
      sessionStorage.setItem(gallerySettingKey, galleryOverride);
    } else {
      showGallery = sessionStorage.getItem(gallerySettingKey) !== 'hide';
    }
  } catch {
    // The URL override still applies when storage is unavailable.
  }

  const review = document.createElement('div');
  review.className = 'review-shell';
  const header = document.createElement('header');
  header.className = 'review-header';
  header.innerHTML = '<h2 id="review-heading">Module Review</h2>';

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'review-toggle';
  toggle.setAttribute('aria-controls', 'review-drawer');
  header.append(toggle);

  const tools = document.createElement('aside');
  tools.id = 'review-drawer';
  tools.className = 'module-review';
  tools.setAttribute('aria-labelledby', 'review-heading');
  tools.innerHTML = `
    <nav class="review-resources" aria-label="Review resources">
      <a href="project-plan.html">
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="17" rx="2"/><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M8 11h8M8 15h8"/></svg>
        Project plan
      </a>
      <a href="project-stats.html">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3v18h18M8 17v-5m5 5V5m5 12V9"/></svg>
        Project stats
      </a>
      <a href="launch-adoption.html">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 21V3m0 1c6-4 10 4 16 0v11c-6 4-10-4-16 0"/></svg>
        Launch &amp; adoption
      </a>
      <a href="journeys.html">
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="1"/><path d="M3 10h18M3 15h18M10 4v16"/></svg>
        Personas &amp; journeys
      </a>
      <a href="slate-data-requirements.html">
        <svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/></svg>
        Slate data requirements
      </a>
      <a href="slate-cheat-sheet.html">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18"/></svg>
        Slate cheat sheet
      </a>
      <a href="team-questions.html">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v12H9l-5 4zM10 8a2 2 0 1 1 3 1.7c-.6.4-1 .7-1 1.3m0 2h.01"/></svg>
        Team questions
      </a>
      <a href="sandbox-personas.html">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2m1-15a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 4v2"/></svg>
        Sandbox test cases
      </a>
      <a href="module-evaluation.html">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 6 2 2 4-4m-6 9 2 2 4-4m3-4h9m-9 7h9m-9 6h9"/></svg>
        Module evaluation
      </a>
      ${showGallery ? `<a href="module-gallery.html">
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
        Module gallery
      </a>` : ''}
    </nav>
    <div class="review-controls">
      <details class="review-views" open>
        <summary id="review-views-heading">Prototype views</summary>
        <nav aria-labelledby="review-views-heading">
          <ul class="review-public-view"></ul>
          <h4>Signed-in view</h4>
          <ul class="review-signed-in-view"></ul>
        </nav>
      </details>
      <div class="review-workflow-setting">
        <label><input type="checkbox" class="review-workflow-toggle"${workflowPanel ? ' aria-controls="panel"' : ''}> Show 2026 Sandbox modules</label>
        <p>${workflowPanel ? 'See where existing Slate modules could fit in this wireframe.' : 'See where existing Slate modules could fit in signed-in application views.'}</p>
      </div>
      ${view ? `<div>
        <label for="review-module">Module</label>
        <select id="review-module"></select>
      </div>` : ''}
    </div>
    ${view ? `<button type="button" class="review-inventory-toggle" aria-expanded="false" aria-controls="review-inventory">View modules</button>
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
    <div class="review-details" role="tooltip" hidden>
      <div class="review-details-content">
        <h3></h3>
        <code></code>
        <p class="review-description"></p>
        <p class="review-workflow-data" hidden></p>
        <div class="review-note" hidden>
          <h4>Team note</h4>
          <p></p>
        </div>
      </div>
    </div>
    <button type="button" class="review-download" hidden>Download notes</button>` : ''}`;
  document.body.classList.add('has-module-review');
  review.append(header, tools);
  document.body.prepend(review);

  if (!showGallery) {
    for (const link of document.querySelectorAll('a[data-gallery-link]')) {
      link.hidden = true;
    }
  }

  const publicView = tools.querySelector('.review-public-view');
  const signedInView = tools.querySelector('.review-signed-in-view');
  for (const link of tools.querySelectorAll('.review-resources a')) {
    if (new URL(link.href).pathname === location.pathname) {
      link.setAttribute('aria-current', 'page');
    }
  }

  for (const [id, [label, description]] of Object.entries(views)) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = id + '.html';
    const title = document.createElement('span');
    title.id = 'review-view-title-' + id;
    title.textContent = label;
    const summary = document.createElement('span');
    summary.id = 'review-view-description-' + id;
    summary.className = 'review-view-description';
    summary.textContent = description;
    link.setAttribute('aria-labelledby', title.id);
    link.setAttribute('aria-describedby', summary.id);
    link.append(title, summary);
    if (id === view) link.setAttribute('aria-current', 'page');
    item.append(link);
    const group = id === 'index' ? publicView : signedInView;
    group.append(item);
  }

  function setOpen(open) {
    document.body.classList.toggle('review-open', open);
    tools.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Close review' : 'Open review';
    if (!view) return;
    if (open) identifyModules();
    else showModule(null);
  }

  toggle.addEventListener('click', () => setOpen(tools.hidden));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !tools.hidden && !document.querySelector('.ask-ai-panel:not([hidden])')) {
      if (view && !details.hidden) {
        showModule(null);
        return;
      }
      setOpen(false);
      toggle.focus();
    }
  }, { capture: true });

  const workflowToggle = tools.querySelector('.review-workflow-toggle');
  const settingKey = storagePrefix + 'show-proposed-workflows';

  function updateWorkflowVisibility() {
    workflowPanel?.classList.toggle('show-workflow-placeholders', workflowToggle.checked);
  }

  function restoreWorkflowSetting() {
    try {
      workflowToggle.checked = sessionStorage.getItem(settingKey) === 'true';
    } catch {
      // Keep the current selection when storage is unavailable.
    }
    updateWorkflowVisibility();
  }

  restoreWorkflowSetting();
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    restoreWorkflowSetting();
    if (workflowPanel && !tools.hidden) identifyModules();
  });
  workflowToggle.addEventListener('change', () => {
    updateWorkflowVisibility();
    if (workflowPanel && !tools.hidden) identifyModules();
    try {
      sessionStorage.setItem(settingKey, String(workflowToggle.checked));
    } catch {
      // Keep the setting for the current page.
    }
  });

  if (!view) {
    setOpen(true);
    return;
  }

  const moduleSelect = tools.querySelector('#review-module');
  const inventory = tools.querySelector('#review-inventory');
  const inventoryToggle = tools.querySelector('.review-inventory-toggle');
  const inventoryList = inventory.querySelector('ul');
  const inventoryItem = tools.querySelector('#review-inventory-item');
  const details = tools.querySelector('.review-details');
  const note = details.querySelector('.review-note');
  review.append(details);
  const download = tools.querySelector('.review-download');
  let highlighted;
  let selected = '';
  let hoverTimeout;
  let enterTimeout;
  let hoverPreview = false;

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
    const ids = new Set([...document.querySelectorAll(selector)]
      .filter(element => !element.classList.contains('workflow-placeholder') || workflowToggle.checked)
      .map(element => element.dataset.reviewModule));
    moduleSelect.replaceChildren(new Option('Hover over a section or choose a module', ''));
    for (const id of ids) moduleSelect.add(new Option(modules[id][0], id));
    renderInventory(ids);
    if (ids.has(selected)) {
      showModule(document.querySelector(`[data-review-module="${selected}"]`), hoverPreview);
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
    element?.scrollIntoView({ block: 'center' });
    showModule(element);
  }

  function showModule(element, fromHover = false) {
    clearTimeout(hoverTimeout);
    clearTimeout(enterTimeout);
    const changed = element !== highlighted || details.hidden;
    hoverPreview = fromHover;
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
    const [title, description, , data, classes] = modules[selected];
    details.querySelector('h3').textContent = title;
    details.querySelector('code').textContent = selected;
    details.querySelector('.review-description').textContent = description;
    const workflowData = details.querySelector('.review-workflow-data');
    workflowData.hidden = !data;
    workflowData.textContent = classes ? `${classes}. ${data}` : data || '';
    const text = readNote(view, selected);
    note.querySelector('p').textContent = text;
    note.hidden = !text;
    positionDetails();
    if (changed && !details.hidden && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      details.getAnimations().forEach(animation => animation.cancel());
      details.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 170, easing: 'ease-out' });
    }
  }

  function positionDetails() {
    if (!highlighted?.isConnected) {
      details.hidden = true;
      return;
    }

    const edge = 8;
    const gap = 10;
    const width = document.documentElement.clientWidth;
    const height = document.documentElement.clientHeight;
    const rect = highlighted.getBoundingClientRect();
    if (!rect.width || !rect.height || rect.bottom <= 0 || rect.top >= height || rect.right <= 0 || rect.left >= width) {
      details.hidden = true;
      return;
    }

    const top = Math.max(0, rect.top);
    const bottom = Math.min(height, rect.bottom);
    const left = Math.max(0, rect.left);
    const right = Math.min(width, rect.right);
    const maxWidth = Math.min(340, width - edge * 2);
    const maxHeight = height - edge * 2;
    const spaces = [
      { side: 'above', width: maxWidth, height: top - gap - edge },
      { side: 'below', width: maxWidth, height: height - bottom - gap - edge },
      { side: 'right', width: Math.min(maxWidth, width - right - gap - edge), height: maxHeight },
      { side: 'left', width: Math.min(maxWidth, left - gap - edge), height: maxHeight },
    ];

    details.hidden = false;
    details.style.width = maxWidth + 'px';
    details.style.removeProperty('--review-popup-height');
    const fullHeight = details.offsetHeight;
    const placement = spaces.find(space => space.width === maxWidth && space.height >= fullHeight)
      || spaces.filter(space => space.width >= 140 && space.height >= 72)
        .sort((a, b) => b.width * Math.min(b.height, fullHeight) - a.width * Math.min(a.height, fullHeight))[0];

    if (!placement) {
      details.hidden = true;
      return;
    }

    details.style.width = placement.width + 'px';
    details.style.setProperty('--review-popup-height', (placement.height - 2) + 'px');
    const cardHeight = details.offsetHeight;
    const centeredX = Math.max(edge, Math.min((left + right - placement.width) / 2, width - placement.width - edge));
    const centeredY = Math.max(edge, Math.min((top + bottom - cardHeight) / 2, height - cardHeight - edge));
    const x = { above: centeredX, below: centeredX, right: right + gap, left: left - gap - placement.width };
    const y = { above: top - gap - cardHeight, below: bottom + gap, right: centeredY, left: centeredY };
    const popupX = x[placement.side];
    const popupY = y[placement.side];
    const verticalPlacement = placement.side === 'above' || placement.side === 'below';
    const tipOffset = verticalPlacement ? (left + right) / 2 - popupX : (top + bottom) / 2 - popupY;
    const tipLength = verticalPlacement ? placement.width : cardHeight;
    details.dataset.side = placement.side;
    details.style.setProperty('--review-tip-offset', Math.max(14, Math.min(tipOffset, tipLength - 14)) + 'px');
    details.style.left = popupX + 'px';
    details.style.top = popupY + 'px';
  }

  window.addEventListener('resize', positionDetails);
  window.addEventListener('scroll', positionDetails, { passive: true });

  document.addEventListener('pointerover', event => {
    if (tools.hidden || event.pointerType === 'touch') return;
    const element = event.target.closest(selector);
    clearTimeout(enterTimeout);
    if (element && element !== highlighted) {
      clearTimeout(hoverTimeout);
      enterTimeout = setTimeout(() => showModule(element, true), 110);
    } else if (element === highlighted || details.contains(event.target)) {
      clearTimeout(hoverTimeout);
    }
  });

  document.addEventListener('pointerout', event => {
    if (event.pointerType === 'touch') return;
    const leaving = event.target.closest(selector);
    if (leaving && !leaving.contains(event.relatedTarget)) clearTimeout(enterTimeout);
    if (!hoverPreview) return;
    const leavesPreview = highlighted?.contains(event.target) || details.contains(event.target);
    const entersPreview = highlighted?.contains(event.relatedTarget) || details.contains(event.relatedTarget);
    if (leavesPreview && !entersPreview) {
      clearTimeout(hoverTimeout);
      hoverTimeout = setTimeout(() => showModule(null), 200);
    }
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
    if (!tools.hidden) identifyModules();
  });
  setOpen(true);

  const hasNotes = Object.keys(views).some(viewId => Object.keys(modules).some(id => readNote(viewId, id)));
  download.hidden = !hasNotes;
  download.addEventListener('click', () => {
    const report = ['# Graduate Applicant Experience review'];
    for (const [id, [label]] of Object.entries(views)) {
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
