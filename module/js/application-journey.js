// Slate supplies the selected application's path and one-based step.
// A missing or incompatible value must never imply a decision or admission.
export const journeys = {
  standard: ['Started', 'Submitted', 'Review', 'Decision', 'Enroll', 'Registered'],
  redirected: ['Started', 'Submitted', 'Review', 'Decision'],
  online: ['Started', 'Submitted', 'Courses', 'Coursework', 'Requirements met', 'Admission'],
  certificate: ['Started', 'Submitted', 'Courses', 'Coursework', 'Complete', 'Stack Track'],
};

const journeySelector = '.nu-journey, .nu-journey-preview';

function renderJourney(root) {
  const path = (root.dataset.path || '').trim().toLowerCase();
  const step = Number(root.dataset.step);
  const labels = Object.hasOwn(journeys, path) && journeys[path];
  const valid = labels && Number.isInteger(step) && step >= 1 && step <= labels.length;
  const preview = root.matches('.nu-journey-preview, [data-preview="true"]');
  if (!valid && (!preview || path === 'none')) {
    root.hidden = true;
    return;
  }
  let sample = root.querySelector('.journey-sample');
  if (preview && !valid && !sample) {
    sample = document.createElement('p');
    sample.className = 'journey-sample';
    root.prepend(sample);
  }
  if (sample) {
    sample.hidden = Boolean(valid);
    if (!valid) sample.textContent = 'Staging example only. Slate has not supplied a valid journey_path and journey_step.';
  }
  const milestones = valid ? labels : journeys.standard;
  const position = valid ? step : 3;
  const list = root.querySelector('ol');
  root.querySelector('.journey-count').textContent = `Step ${position} of ${milestones.length}`;
  list.replaceChildren(...milestones.map((label, index) => {
    const state = index + 1 === position ? 'current' : index < position ? 'complete' : 'upcoming';
    const item = document.createElement('li');
    item.className = 'fce-tracker__step is-' + state;
    if (state === 'current') item.setAttribute('aria-current', 'step');
    const node = document.createElement('span');
    node.className = 'fce-tracker__node';
    node.setAttribute('aria-hidden', 'true');
    const text = document.createElement('span');
    text.className = 'fce-tracker__label';
    text.textContent = label;
    if (state !== 'current') {
      const note = document.createElement('span');
      note.className = 'visually-hidden';
      note.textContent = ', ' + state;
      text.append(note);
    }
    item.append(node, text);
    return item;
  }));
  root.hidden = false;
}

export function initApplicationJourneys() {
  document.querySelectorAll(journeySelector).forEach(renderJourney);
  // Portal views can insert or update the part after the initial page load.
  const observer = new MutationObserver(records => {
    const changed = new Set();
    for (const record of records) {
      if (record.type === 'attributes' && record.target.matches(journeySelector)) changed.add(record.target);
      for (const node of record.addedNodes) {
        if (node.nodeType !== 1) continue;
        if (node.matches(journeySelector)) changed.add(node);
        node.querySelectorAll(journeySelector).forEach(root => changed.add(root));
      }
    }
    changed.forEach(renderJourney);
  });
  observer.observe(document.body, {
    subtree: true, childList: true, attributes: true, attributeFilter: ['data-path', 'data-step'],
  });
}
