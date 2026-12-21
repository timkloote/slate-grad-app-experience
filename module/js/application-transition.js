// The shared stylesheet also loads on pages without a selector. Suppress
// browser crossfades there and on unrelated navigation.
let switching = false;
window.addEventListener('pageswap', event => {
  // A destination may opt out. The carousel still animates independently.
  event.viewTransition?.ready.catch(() => {});
  if (!switching || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    event.viewTransition?.skipTransition();
  }
});
window.addEventListener('pageshow', () => { switching = false; });

// Keep real link navigation. Only transient layout information crosses the
// reload, never application identifiers, query strings or applicant data.
export function applicationTransition(root, cards, list, selected, reducedMotion) {
  const key = 'nu-selector:motion:' + location.pathname;
  const activeIndex = cards.indexOf(selected);
  let previous;
  try {
    const saved = sessionStorage.getItem(key);
    sessionStorage.removeItem(key);
    if (saved) previous = JSON.parse(saved);
  } catch { /* Storage may be disabled. Navigation still works. */ }

  root.addEventListener('click', event => {
    const link = event.target.closest('.apps-link, .apps-directory a');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.altKey || event.shiftKey || reducedMotion.matches) return;
    const url = new URL(link.href);
    if (url.origin !== location.origin || url.pathname !== location.pathname) return;
    const target = cards.findIndex(card => card.querySelector('.apps-link').href === link.href);
    if (target < 0 || target === activeIndex) return;
    const state = {
      time: Date.now(), count: cards.length, target, from: activeIndex,
      position: list.scrollLeft / Math.max(1, list.scrollWidth - list.clientWidth),
      top: root.getBoundingClientRect().top,
    };
    try { sessionStorage.setItem(key, JSON.stringify(state)); } catch { return; }
    switching = true;
    root.querySelector('.apps-directory[open]')?.close();
  });
  if (!previous || !Number.isFinite(previous.position) || !Number.isFinite(previous.top) ||
      !Number.isFinite(previous.time) || reducedMotion.matches || activeIndex < 0 ||
      previous.target !== activeIndex || previous.count !== cards.length ||
      Date.now() - previous.time > 15000 ||
      performance.getEntriesByType('navigation')[0]?.type !== 'navigate') return null;

  // Preserve the selector's vertical position on long portal pages.
  if (previous.top < innerHeight && previous.top + root.offsetHeight > 0 && !location.hash) {
    window.scrollBy({top: root.getBoundingClientRect().top - previous.top, behavior: 'instant'});
  }
  const direction = previous.from > activeIndex ? -1 : 1;
  const panel = root.querySelector('.nu-application-placeholder') ||
    document.querySelector('.nu-application-placeholder');
  const options = {duration: 430, easing: 'cubic-bezier(.22,.68,.25,1)'};
  panel?.animate?.([
    {opacity: .3, transform: 'translateX(' + direction * 18 + 'px)'},
    {opacity: 1, transform: 'translateX(0)'},
  ], options);
  selected.querySelector('.apps-link').animate?.([
    {backgroundColor: '#f9d7dc', borderTopColor: '#e997a4'}, {}
  ], options);
  return previous.position;
}
