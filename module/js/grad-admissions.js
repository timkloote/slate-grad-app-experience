import { applicationTransition } from './application-transition.js';
import { initConnectedSelector } from './connected-selector.js';
import { initCountPreview, initSelectorInspector } from './selector-inspector.js';
import { initCheatSheets } from './cheat-sheet.js';
import { initApplicationJourneys } from './application-journey.js';
import { initApplicantIds } from './applicant-id.js';
import { NO_PROGRAM, showNoProgram } from './program-label.js';

/**
 * Slate portal application — the single script loaded by Slate.
 * Sections: shared dependencies → navigation → application startup.
 * Add each future feature as an initFeature() function and register it in initApp().
 * Document its purpose, required markup, event handlers, and focus/state effects.
 * Keep feature state private and return early when its markup is absent.
 */
(() => {
  'use strict';

  // 1. SHARED DEPENDENCIES
  const dependencyUrls = [
    'https://global-packages.cdn.northeastern.edu/global-elements/dist/js/index.umd.js',
    'https://global-packages.cdn.northeastern.edu/kernl-ui/dist/js/index.umd.js',
  ];

  /** Load an existing Northeastern library once; report network failures to the caller. */
  function loadScript(url) {
    if (Array.from(document.scripts).some((script) => script.src === url)) {
      return Promise.resolve();
    }
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = url;
      script.async = false;
      script.addEventListener('load', resolve, { once: true });
      script.addEventListener('error', () => reject(new Error(`Could not load ${url}`)), { once: true });
      document.head.append(script);
    });
  }

  /** Preserve library order; a failed external library must not disable local navigation. */
  async function initGlobalLibraries() {
    for (const url of dependencyUrls) {
      try {
        await loadScript(url);
      } catch (error) {
        console.error('[Slate app]', error);
      }
    }
  }

  // 2. NAVIGATION
  /** Initialize the header once, only when its toggle, account menu, and Back control exist. */
  function initNavigation() {
    const toggle = document.querySelector('.nav-toggle');
    const navigation = document.getElementById('primary-navigation');
    if (!toggle || !navigation || navigation.dataset.appInitialized === 'true') return;

    const mobile = window.matchMedia('(max-width: 1024px)');

    const account = navigation.querySelector('.account-menu');
    const summary = account?.querySelector('summary');
    const back = account?.querySelector('.nav-back');
    if (!account || !summary || !back) return;
    const panel = navigation.closest('header[role="banner"]');
    if (!panel) return;
    navigation.dataset.appInitialized = 'true';
    let overlayState = null;

    /** Isolate the full-screen menu and preserve page scrolling and existing inert states. */
    function setOverlay(active) {
      panel.classList.toggle('mobile-menu-open', active);
      if (active && !overlayState) {
        overlayState = {
          overflow: [document.documentElement, document.body].map((element) => ({
            element, value: element.style.getPropertyValue('overflow'),
            priority: element.style.getPropertyPriority('overflow'),
          })),
          siblings: [],
        };
        for (let branch = panel; branch.parentElement; branch = branch.parentElement) {
          for (const sibling of branch.parentElement.children) {
            if (sibling !== branch) {
              overlayState.siblings.push({ element: sibling, inert: sibling.inert });
              sibling.inert = true;
            }
          }
          if (branch.parentElement === document.body) break;
        }
        overlayState.overflow.forEach(({ element }) => element.style.setProperty('overflow', 'hidden'));
        panel.setAttribute('role', 'dialog');
        panel.setAttribute('aria-modal', 'true');
        panel.setAttribute('aria-label', 'Navigation');
      } else if (!active && overlayState) {
        overlayState.siblings.forEach(({ element, inert }) => { element.inert = inert; });
        overlayState.overflow.forEach(({ element, value, priority }) => {
          if (value) element.style.setProperty('overflow', value, priority);
          else element.style.removeProperty('overflow');
        });
        panel.setAttribute('role', 'banner');
        panel.removeAttribute('aria-modal');
        panel.removeAttribute('aria-label');
        overlayState = null;
      }
    }

    /** Keep Tab inside the visible full-screen controls; Escape also works on the close button. */
    function handlePanelKeydown(event) {
      if (!overlayState || event.key !== 'Tab') return;
      const controls = Array.from(panel.querySelectorAll('a[href], button, summary, [tabindex="0"]'))
        .filter((element) => !element.disabled && element.getClientRects().length > 0);
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    /** Return to the top-level menu and close the account disclosure. */
    function resetSubmenu() {
      navigation.classList.remove('submenu-active');
      account.open = false;
    }

    /** Open the separate account view on mobile; retain native details on desktop. */
    function handleAccountClick(event) {
      if (!mobile.matches) return;
      event.preventDefault();
      account.open = true;
      navigation.classList.add('submenu-active');
      back.focus();
    }

    /** Back returns keyboard focus to the parent menu item. */
    function handleBackClick() {
      resetSubmenu();
      summary.focus();
    }

    /** Synchronize menu visibility, accessible state, and toggle label. */
    function setOpen(open) {
      if (!open) resetSubmenu();
      navigation.hidden = mobile.matches && !open;
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
      setOverlay(mobile.matches && open);
    }

    /** Reset menus at the breakpoint and move focus out of newly hidden controls. */
    function syncLayout() {
      const focused = document.activeElement;
      resetSubmenu();
      toggle.hidden = !mobile.matches;
      setOpen(!mobile.matches);
      if (mobile.matches && navigation.contains(focused)) toggle.focus();
      if (!mobile.matches && focused === toggle) navigation.querySelector('a').focus();
    }

    /** Toggle the mobile navigation without animation. */
    function handleToggleClick() {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    }

    /** Escape goes back one menu level and restores focus. */
    function handleKeydown(event) {
      if (event.key === 'Escape' && !mobile.matches && account.open) {
        event.preventDefault();
        resetSubmenu();
        summary.focus();
      } else if (event.key === 'Escape' && mobile.matches) {
        event.preventDefault();
        if (navigation.classList.contains('submenu-active')) {
          resetSubmenu();
          summary.focus();
        } else {
          setOpen(false);
          toggle.focus();
        }
      }
    }

    /** Close mobile navigation after a destination link is activated. */
    function handleNavigationClick(event) {
      if (mobile.matches && event.target.closest('a')) {
        setOpen(false);
        toggle.focus();
      }
    }

    /** Dismiss the desktop dropdown when clicking outside it. */
    function handleOutsideClick(event) {
      if (!mobile.matches && account.open && !account.contains(event.target)) {
        const restoreFocus = account.contains(document.activeElement);
        resetSubmenu();
        if (restoreFocus) summary.focus();
      }
    }

    // Register each navigation event once, after the required markup is found.
    summary.addEventListener('click', handleAccountClick);
    back.addEventListener('click', handleBackClick);
    toggle.addEventListener('click', handleToggleClick);
    panel.addEventListener('keydown', handleKeydown);
    panel.addEventListener('keydown', handlePanelKeydown);
    navigation.addEventListener('click', handleNavigationClick);
    document.addEventListener('click', handleOutsideClick);
    mobile.addEventListener('change', syncLayout);
    syncLayout();
  }

  // 3. PORTAL COLUMNS
  /** Group adjacent Slate column parts without cloning forms or replacing widget markup.
   * Requires .part_rows_container with direct .part.col-left/.col-right children.
   * Full-width and unassigned parts separate groups. Already grouped parts stay put.
   */
  function initPortalColumns() {
    for (const container of document.querySelectorAll('.part_rows_container')) {
      let group = null;
      for (const part of [...container.children]) {
        const side = part.matches('.part.col-left') ? 'left' : part.matches('.part.col-right') ? 'right' : null;
        if (!side || part.matches('.full-width')) {
          group = null;
          continue;
        }
        if (!group) {
          group = document.createElement('div');
          group.className = 'portal-columns';
          for (const name of ['left', 'right']) {
            const column = document.createElement('div');
            column.className = `portal-columns__${name}`;
            group.append(column);
          }
          part.before(group);
        }
        group.querySelector(`.portal-columns__${side}`).append(part);
      }
    }
  }

  // 4. APPLICATION SELECTOR
  // Slate owns navigation and eligibility. Paging only moves the visible cards.
  function initApplicationSelector(root = document.querySelector('.nu-selector'), original) {
    if (!root || root.dataset.initialized) return;
    // Older staging parts may retain only the Data trigger after editor cleanup.
    // Production markup has neither an inspector marker nor this trigger.
    const review = Boolean(root.dataset.inspect || root.querySelector('.apps-data-trigger'));
    if (review && root.dataset.inspect !== 'sample') root.dataset.inspect = 'staging';
    const remounted = Boolean(original);
    const lifecycle = new AbortController();
    if (review && !original) original = root.dataset.inspect === 'sample' ? root : root.cloneNode(true);
    root.dataset.initialized = 'true';
    const list = root.querySelector('#apps');
    const cards = Array.from(list.children);
    // Older Slate editor output splits the link around the program heading.
    // Rejoin only fragments pointing at the same application.
    for (const card of cards) {
      const links = [...card.querySelectorAll('a')];
      const first = links[0];
      if (links.length < 2 || !first.matches('.apps-link') ||
          !links.every(link => link.href === first.href)) continue;
      const contents = document.createDocumentFragment();
      for (const link of links) link.replaceWith(...link.childNodes);
      contents.append(...card.childNodes);
      first.append(contents);
      card.append(first);
    }
    const count = cards.length;
    root.querySelector('#apps-heading').textContent =
      count === 1 ? 'Your application' : `Your applications (${count})`;
    if (review) initSelectorInspector(root, cards);
    if (review) initCountPreview(root, original, next => {
      lifecycle.abort();
      initApplicationSelector(next, original);
    });
    if (!count) return;

    // Some Slate records return whitespace instead of an empty program.
    for (const heading of list.querySelectorAll('.apps-link .apps-program, .apps-link h3')) {
      if (!heading.textContent.trim()) showNoProgram(heading);
    }

    // Only match IDs against the cards Slate rendered. A URL selection alone
    // cannot verify which record a custom portal loaded for its other modules.
    const normalize = value => (value || '').trim().toLowerCase();
    const exported = normalize(root.dataset.current);
    const confirmed = exported && !exported.includes('{{') ? exported : '';
    const staging = root.dataset.selection === 'export';
    const requestedId = normalize(new URLSearchParams(location.search).get('id'));
    const findCard = id => id ? cards.find(card => normalize(card.dataset.guid) === id) : null;
    let requested = findCard(requestedId);
    // Only navigate from the staging portal itself, never the editor or /apply/.
    // If Slate strips the ID, keep the first card selected without retrying.
    if (staging && !remounted && root.dataset.inspect !== 'sample') {
      const firstCard = cards[0];
      const guid = normalize(firstCard.dataset.guid);
      const link = firstCard.querySelector('.apps-link[href]');
      const pendingKey = 'nu-selector:opening:' + location.pathname;
      if (requestedId || confirmed) {
        try { sessionStorage.removeItem(pendingKey); } catch { /* Storage is optional. */ }
      } else if (link && guid && !guid.includes('{{')) {
        const target = new URL(link.href);
        const path = location.pathname.replace(/\/$/, '');
        if (target.origin === location.origin && target.pathname === path &&
            path === '/portal/graduate_applicant_experience' &&
            normalize(target.searchParams.get('id')) === guid) {
          requested = firstCard;
          const url = new URL(location.href);
          url.searchParams.set('id', target.searchParams.get('id'));
          try {
            if (!sessionStorage.getItem(pendingKey)) {
              sessionStorage.setItem(pendingKey, '1');
              location.replace(url.href);
              return;
            }
          } catch { /* Restricted storage: preview locally instead of redirecting. */ }
        }
      }
    }
    let current = findCard(confirmed);
    if (!staging && !confirmed) current = requestedId ? requested : count === 1 ? cards[0] : null;

    if (staging) {
      const program = card => card?.querySelector('.apps-fallback') ? '' :
        card?.querySelector('.apps-program, h3')?.textContent.trim() || '';
      const heading = root.querySelector('.nu-application-placeholder h2') ||
        document.querySelector('.nu-application-placeholder h2');
      const page = heading?.textContent.trim();
      const comparable = name => name && name !== NO_PROGRAM && !name.includes('{{');
      const differs = card => comparable(page) && comparable(program(card)) &&
        normalize(page) !== normalize(program(card));
      // Compare the original Liquid value before showing a preview. A label cannot
      // distinguish applications for the same program in different terms.
      if (differs(current)) current = null;
      if (requested && requested !== current) {
        requested.classList.add('is-requested');
        requested.querySelector('.apps-action').textContent = 'Selected application';
        if (heading) heading.textContent = program(requested) || NO_PROGRAM;
      }
    }
    if (current) {
      current.classList.add('is-active');
      current.querySelector('.apps-link').setAttribute('aria-current', 'page');
      current.querySelector('.apps-action').textContent = 'Current application';
    }
    const connected = root.classList.contains('nu-connected');
    if (connected) initConnectedSelector(root, cards, lifecycle.signal);
    if (count === 1) return;

    const paging = root.querySelector('.apps-paging');
    const [previous, next] = paging.querySelectorAll('button');
    const range = paging.querySelector('span');
    // Use the same paired SVGs as the graduate site's arrow links.
    const arrow = '<svg viewBox="0 0 14 14" focusable="false"><path fill="currentColor" d="M8.08012 0.200012L14 6.74304L8.08012 13.2861L6.8546 12.2267L11.2789 7.49081H0V5.99527H11.2789L6.8546 1.25936L8.08012 0.200012Z"/></svg>';
    for (const button of [previous, next]) {
      button.innerHTML = `<span class="apps-arrow" aria-hidden="true">${arrow}${arrow}</span>`;
    }
    const capacity = () => Number(getComputedStyle(list).getPropertyValue('--visible')) || 1;
    const stride = () => cards[1].getBoundingClientRect().left - cards[0].getBoundingClientRect().left;
    const first = () => Math.max(0, Math.min(count - capacity(), Math.round(list.scrollLeft / stride()) || 0));

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let destination = null;
    let frame;

    // A range stays visible even on systems that hide native scrollbars.
    const rail = document.createElement('input');
    rail.type = 'range';
    rail.className = 'apps-rail';
    rail.min = '0';
    rail.step = 'any';
    rail.setAttribute('aria-label', 'Scroll applications');
    rail.setAttribute('aria-controls', list.id);
    if (connected) list.before(rail);
    else list.after(rail);

    // Keep edge controls outside the scrolling list and reuse the toolbar paging.
    const viewport = document.createElement('div');
    viewport.className = 'apps-viewport';
    list.before(viewport);
    viewport.append(list);
    function edgeButton(side, control) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'apps-edge apps-edge-' + side;
      button.tabIndex = -1; // Keyboard users already have the toolbar controls.
      button.setAttribute('aria-label', control.getAttribute('aria-label'));
      button.setAttribute('aria-controls', list.id);
      button.append(control.querySelector('.apps-arrow').cloneNode(true));
      button.addEventListener('click', () => control.click());
      viewport.append(button);
      return button;
    }
    const leftEdge = edgeButton('left', previous);
    const rightEdge = edgeButton('right', next);
    function hideEdges() {
      delete viewport.dataset.edge;
    }
    viewport.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || rail.hidden) return hideEdges();
      if (event.buttons) return;
      const bounds = viewport.getBoundingClientRect();
      const zone = Math.min(76, Math.max(54, bounds.width * .09));
      if (event.clientX < bounds.left + zone) viewport.dataset.edge = 'left';
      else if (event.clientX > bounds.right - zone) viewport.dataset.edge = 'right';
      else hideEdges();
    });
    viewport.addEventListener('pointerleave', hideEdges);
    viewport.addEventListener('pointercancel', hideEdges);
    list.addEventListener('pointerdown', hideEdges);
    list.addEventListener('keydown', hideEdges);

    function syncRail() {
      const size = capacity();
      const max = count - size;
      rail.hidden = max <= 0;
      list.classList.toggle('can-drag', !rail.hidden);
      if (rail.hidden) return;
      rail.max = String(max);
      rail.style.setProperty('--thumb', Math.max(28, rail.clientWidth * size / count) + 'px');
      rail.value = String(max * list.scrollLeft / (list.scrollWidth - list.clientWidth));
      rail.setAttribute('aria-valuetext', size === 1 ? `${first()+1} of ${count}` :
        `${first()+1}–${first()+size} of ${count}`);
    }

    function sync() {
      syncRail();
      const size = capacity();
      paging.hidden = count <= size;
      const start = destination ?? first();
      leftEdge.hidden = paging.hidden || start === 0;
      rightEdge.hidden = paging.hidden || start + size >= count;
      if (paging.hidden) return;
      const text = size === 1 ? `${start + 1} of ${count}` : `${start + 1}–${start + size} of ${count}`;
      if (range.textContent !== text) range.textContent = text;
      previous.disabled = start === 0;
      next.disabled = start + size >= count;
    }

    function stopSlide() {
      if (destination === null) return;
      cancelAnimationFrame(frame);
      destination = null;
      list.style.removeProperty('scroll-snap-type');
      sync();
    }

    function move(index, animate = false) {
      cancelAnimationFrame(frame);
      const from = list.scrollLeft;
      destination = Math.max(0, Math.min(index, count - capacity()));
      const limit = list.scrollWidth - list.clientWidth;
      const to = connected && destination === count - capacity() ? limit : Math.min(destination * stride(), limit);
      if (!animate || reducedMotion.matches || Math.abs(to - from) < 1) {
        list.scrollLeft = to;
        stopSlide();
        return;
      }

      // Snap only after the slide. Otherwise the browser snaps each frame to a card.
      list.style.scrollSnapType = 'none';
      sync();
      const start = performance.now();
      const duration = 460;
      function slide(now) {
        const t = Math.min(1, Math.max(0, (now - start) / duration));
        const eased = (1 - Math.cos(Math.PI * t)) / 2;
        list.scrollLeft = from + (to - from) * eased;
        if (t < 1) frame = requestAnimationFrame(slide);
        else stopSlide();
      }
      frame = requestAnimationFrame(slide);
    }

    rail.addEventListener('pointerdown', stopSlide);
    rail.addEventListener('input', () => {
      list.style.scrollSnapType = 'none';
      list.scrollLeft = rail.valueAsNumber / Number(rail.max) * (list.scrollWidth - list.clientWidth);
    });
    rail.addEventListener('change', () => move(first(), true));
    rail.addEventListener('pointercancel', () => move(first()));
    rail.addEventListener('keydown', event => {
      const start = destination ?? first();
      const targets = {
        ArrowLeft: start - 1, ArrowRight: start + 1, ArrowDown: start - 1, ArrowUp: start + 1,
        Home: 0, End: count - capacity(), PageDown: start - capacity(), PageUp: start + capacity(),
      };
      if (Object.hasOwn(targets, event.key)) {
        event.preventDefault();
        move(targets[event.key], true);
      }
    });

    // Preserve native touch panning and normal clicks. Only capture a mouse
    // gesture once it has crossed the horizontal drag threshold.
    let drag = null;
    let suppressClick = false;
    list.addEventListener('dragstart', event => {
      if (!rail.hidden) event.preventDefault();
    });
    list.addEventListener('pointerdown', event => {
      suppressClick = false;
      if (rail.hidden || event.pointerType !== 'mouse' || event.button !== 0) return;
      stopSlide();
      drag = { id: event.pointerId, x: event.clientX, left: list.scrollLeft };
    });
    list.addEventListener('pointermove', event => {
      if (!drag || drag.id !== event.pointerId) return;
      if (!(event.buttons & 1)) return finishDrag(event);
      const delta = drag.x - event.clientX;
      if (!suppressClick) {
        if (Math.abs(delta) < 6) return;
        suppressClick = true;
        list.setPointerCapture(event.pointerId);
        list.classList.add('dragging');
        list.style.scrollSnapType = 'none';
      }
      list.scrollLeft = drag.left + delta;
    });
    function finishDrag(event) {
      if (!drag || drag.id !== event.pointerId) return;
      drag = null;
      if (!suppressClick) return;
      list.classList.remove('dragging');
      move(first(), true);
    }
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      list.addEventListener(event, finishDrag);
    }
    list.addEventListener('click', event => {
      if (suppressClick && event.detail) {
        event.preventDefault();
        event.stopPropagation();
      }
    }, true);

    if (connected) {
      list.addEventListener('keydown', event => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        const i = cards.indexOf(event.target.closest('.application-card'));
        const targets = {ArrowRight:i+1, ArrowLeft:i-1, Home:0, End:count-1};
        if (i < 0 || !Object.hasOwn(targets,event.key)) return;
        event.preventDefault();
        const index = Math.max(0,Math.min(count-1,targets[event.key]));
        cards[index].querySelector('a').focus({preventScroll:true});
        move(index - Math.floor((capacity()-1)/2),true);
      });
    }

    // A second click advances from the requested page, even during a slide.
    previous.addEventListener('click', () => move((Math.ceil((destination ?? first()) / capacity()) - 1) * capacity(), true));
    next.addEventListener('click', () => move((Math.floor((destination ?? first()) / capacity()) + 1) * capacity(), true));
    for (const event of ['pointerdown', 'wheel', 'keydown']) {
      list.addEventListener(event, stopSlide, { passive: true });
    }
    list.addEventListener('scroll', () => {
      if (destination === null) sync();
      else syncRail();
    }, { passive: true });
    list.addEventListener('focusin', event => {
      stopSlide();
      const index = cards.indexOf(event.target.closest('.application-card'));
      if (index >= 0 && (index < first() || index >= first() + capacity())) move(index);
    });
    let lastWidth = list.clientWidth;
    const observer = new ResizeObserver(() => {
      // The initial observer callback must not interrupt the arrival animation.
      if (list.clientWidth === lastWidth) return;
      lastWidth = list.clientWidth;
      if (destination !== null) move(destination);
      else sync();
    });
    observer.observe(list);
    lifecycle.signal.addEventListener('abort', () => {
      observer.disconnect();
      stopSlide();
    });
    // Leave room for the next application after Slate reloads the selection.
    // move() clamps the first and last windows to the available cards.
    const visibleCard = staging && requested ? requested : current;
    const priorPosition = applicationTransition(root, cards, list, visibleCard, reducedMotion);
    if (priorPosition !== null) {
      list.style.scrollSnapType = 'none';
      list.scrollLeft = priorPosition * (list.scrollWidth - list.clientWidth);
    }
    move(visibleCard ? cards.indexOf(visibleCard) - Math.floor((capacity() - 1) / 2) : 0, priorPosition !== null);
  }

  // 5. APPLICATION STARTUP
  /** Register new feature initializers here; local UI does not wait for external libraries. */
  function initApp() {
    initPortalColumns();
    initApplicationSelector();
    initApplicationJourneys();
    initCheatSheets();
    initNavigation();
    initApplicantIds(document);
    void initGlobalLibraries();
  }

  // Supports both a deferred external script and inline code pasted before the markup.
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp, { once: true });
  } else {
    initApp();
  }
})();
