(() => {
  const launcher = document.querySelector('.ask-ai-launcher');
  const panel = document.querySelector('.ask-ai-panel');
  const close = panel.querySelector('button');
  const footer = document.querySelector('footer');

  function show(open) {
    panel.hidden = !open;
    launcher.setAttribute('aria-expanded', String(open));
    (open ? close : launcher).focus();
  }

  function position() {
    const edge = Math.min(innerHeight - 20, footer.getBoundingClientRect().top - 12);
    const bottom = Math.max(20, innerHeight - Math.max(64, edge));
    launcher.style.bottom = bottom + 'px';
    panel.style.bottom = (bottom + 64) + 'px';
    panel.style.maxHeight = Math.max(80, innerHeight - bottom - 76) + 'px';
  }

  launcher.addEventListener('click', () => show(panel.hidden));
  close.addEventListener('click', () => show(false));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) show(false);
  });
  addEventListener('scroll', position, { passive: true });
  addEventListener('resize', position);
  new ResizeObserver(position).observe(document.body);
  position();
})();
