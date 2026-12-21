import { NO_PROGRAM } from './program-label.js';

// These are navigation links. Only a confirmed Slate response can change the panel.
export function initConnectedSelector(root, cards, signal) {
  const all = root.querySelector('.apps-all');
  if (cards.length > 3) {
    all.hidden = false;
    all.textContent = 'View all ' + cards.length;
    const dialog = document.createElement('dialog');
    dialog.className = 'apps-data-dialog apps-directory';
    dialog.setAttribute('aria-labelledby','directory-title');
    dialog.innerHTML = `<div class="apps-data-head"><h2 id="directory-title">All applications</h2>
      <button type="button" aria-label="Close application list">×</button></div><ul></ul>`;
    const list = dialog.querySelector('ul');
    for (const card of cards) {
      const link = document.createElement('a');
      link.href = card.querySelector('.apps-link').href;
      if (card.classList.contains('is-active')) link.setAttribute('aria-current','page');
      const read = selector => card.querySelector(selector)?.textContent.trim();
      const title = document.createElement('strong');
      title.textContent = read('.apps-program') || NO_PROGRAM;
      if (title.textContent === NO_PROGRAM) title.className = 'apps-fallback';
      const meta = document.createElement('span');
      meta.textContent = [read('.apps-meta span'),read('.apps-meta span + span'),read('.apps-concentration')].filter(Boolean).join(' · ');
      const status = document.createElement('span');
      status.textContent = read('.application-status strong') || '—';
      const action = document.createElement('span');
      action.textContent = link.hasAttribute('aria-current') ? '✓ Current' : 'View →';
      link.append(title,meta,status,action);
      const li = document.createElement('li');
      li.append(link);
      list.append(li);
    }
    root.append(dialog);
    all.addEventListener('click', () => dialog.showModal());
    dialog.querySelector('button').addEventListener('click', () => dialog.close());
  }
  function clearLoading() {
    root.querySelectorAll('.is-opening').forEach(link => {
      link.classList.remove('is-opening');
      link.removeAttribute('aria-busy');
    });
  }
  window.addEventListener('pageshow',clearLoading, {signal});
  root.addEventListener('click', event => {
    const link = event.target.closest('.apps-link, .apps-directory a');
    if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    clearLoading();
    link.classList.add('is-opening');
    link.setAttribute('aria-busy','true');
  });
}
