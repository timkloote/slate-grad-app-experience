// Slate supplies the selected application's path and one-based step.
// A missing or incompatible value must never imply a decision or admission.
export const journeys = {
  standard: ['Started', 'Submitted', 'Review', 'Decision', 'Enroll', 'Registered'],
  redirected: ['Started', 'Submitted', 'Review', 'Decision'],
  online: ['Started', 'Submitted', 'Courses', 'Coursework', 'Requirements met', 'Admission'],
  certificate: ['Started', 'Submitted', 'Courses', 'Coursework', 'Complete', 'Stack Track'],
};

export function initApplicationJourneys() {
  for (const root of document.querySelectorAll('.nu-journey')) {
    const path = root.dataset.path.trim();
    const step = Number(root.dataset.step);
    const labels = Object.hasOwn(journeys, path) && journeys[path];
    if (!labels || !Number.isInteger(step) || step < 1 || step > labels.length) {
      root.hidden = true;
      continue;
    }
    const list = root.querySelector('ol');
    root.querySelector('.journey-count').textContent = `Step ${step} of ${labels.length}`;
    list.replaceChildren(...labels.map((label, index) => {
      const state = index + 1 === step ? 'current' : index < step ? 'complete' : 'upcoming';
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
}
