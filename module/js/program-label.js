// Shown when Slate returns no program. Cards mark it with .apps-fallback so it
// is styled as a missing value and never compared as a real program name.
export const NO_PROGRAM = 'Program not selected';

export function showNoProgram(element) {
  const label = document.createElement('span');
  label.className = 'apps-fallback';
  label.textContent = NO_PROGRAM;
  element.replaceChildren(label);
}
