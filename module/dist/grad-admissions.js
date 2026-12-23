(() => {
  // js/application-transition.js
  var switching = false;
  window.addEventListener("pageswap", (event) => {
    event.viewTransition?.ready.catch(() => {
    });
    if (!switching || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      event.viewTransition?.skipTransition();
    }
  });
  window.addEventListener("pageshow", () => {
    switching = false;
  });
  function applicationTransition(root, cards, list, selected, reducedMotion) {
    const key = "nu-selector:motion:" + location.pathname;
    const activeIndex = cards.indexOf(selected);
    let previous;
    try {
      const saved = sessionStorage.getItem(key);
      sessionStorage.removeItem(key);
      if (saved) previous = JSON.parse(saved);
    } catch {
    }
    root.addEventListener("click", (event) => {
      const link = event.target.closest(".apps-link, .apps-directory a");
      if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || reducedMotion.matches) return;
      const url = new URL(link.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname) return;
      const target = cards.findIndex((card) => card.querySelector(".apps-link").href === link.href);
      if (target < 0 || target === activeIndex) return;
      const state = {
        time: Date.now(),
        count: cards.length,
        target,
        from: activeIndex,
        position: list.scrollLeft / Math.max(1, list.scrollWidth - list.clientWidth),
        top: root.getBoundingClientRect().top
      };
      try {
        sessionStorage.setItem(key, JSON.stringify(state));
      } catch {
        return;
      }
      switching = true;
      root.querySelector(".apps-directory[open]")?.close();
    });
    if (!previous || !Number.isFinite(previous.position) || !Number.isFinite(previous.top) || !Number.isFinite(previous.time) || reducedMotion.matches || activeIndex < 0 || previous.target !== activeIndex || previous.count !== cards.length || Date.now() - previous.time > 15e3 || performance.getEntriesByType("navigation")[0]?.type !== "navigate") return null;
    if (previous.top < innerHeight && previous.top + root.offsetHeight > 0 && !location.hash) {
      window.scrollBy({ top: root.getBoundingClientRect().top - previous.top, behavior: "instant" });
    }
    const direction = previous.from > activeIndex ? -1 : 1;
    const panel = root.querySelector(".nu-application-placeholder") || document.querySelector(".nu-application-placeholder");
    const options = { duration: 430, easing: "cubic-bezier(.22,.68,.25,1)" };
    panel?.animate?.([
      { opacity: 0.3, transform: "translateX(" + direction * 18 + "px)" },
      { opacity: 1, transform: "translateX(0)" }
    ], options);
    selected.querySelector(".apps-link").animate?.([
      { backgroundColor: "#f9d7dc", borderTopColor: "#e997a4" },
      {}
    ], options);
    return previous.position;
  }

  // js/program-label.js
  var NO_PROGRAM = "Program not selected";
  function showNoProgram(element) {
    const label = document.createElement("span");
    label.className = "apps-fallback";
    label.textContent = NO_PROGRAM;
    element.replaceChildren(label);
  }

  // js/connected-selector.js
  function initConnectedSelector(root, cards, signal) {
    const all = root.querySelector(".apps-all");
    if (cards.length > 3) {
      all.hidden = false;
      all.textContent = "View all " + cards.length;
      const dialog = document.createElement("dialog");
      dialog.className = "apps-data-dialog apps-directory";
      dialog.setAttribute("aria-labelledby", "directory-title");
      dialog.innerHTML = `<div class="apps-data-head"><h2 id="directory-title">All applications</h2>
      <button type="button" aria-label="Close application list">\xD7</button></div><ul></ul>`;
      const list = dialog.querySelector("ul");
      for (const card of cards) {
        const link = document.createElement("a");
        link.href = card.querySelector(".apps-link").href;
        if (card.classList.contains("is-active")) link.setAttribute("aria-current", "page");
        const read = (selector) => card.querySelector(selector)?.textContent.trim();
        const title = document.createElement("strong");
        title.textContent = read(".apps-program") || NO_PROGRAM;
        if (title.textContent === NO_PROGRAM) title.className = "apps-fallback";
        const meta = document.createElement("span");
        meta.textContent = [read(".apps-meta span"), read(".apps-meta span + span"), read(".apps-concentration")].filter(Boolean).join(" \xB7 ");
        const status = document.createElement("span");
        status.textContent = read(".application-status strong") || "\u2014";
        const action = document.createElement("span");
        action.textContent = link.hasAttribute("aria-current") ? "\u2713 Current" : "View \u2192";
        link.append(title, meta, status, action);
        const li = document.createElement("li");
        li.append(link);
        list.append(li);
      }
      root.append(dialog);
      all.addEventListener("click", () => dialog.showModal());
      dialog.querySelector("button").addEventListener("click", () => dialog.close());
    }
    function clearLoading() {
      root.querySelectorAll(".is-opening").forEach((link) => {
        link.classList.remove("is-opening");
        link.removeAttribute("aria-busy");
      });
    }
    window.addEventListener("pageshow", clearLoading, { signal });
    root.addEventListener("click", (event) => {
      const link = event.target.closest(".apps-link, .apps-directory a");
      if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      clearLoading();
      link.classList.add("is-opening");
      link.setAttribute("aria-busy", "true");
    });
  }

  // js/selector-inspector.js
  function initDevSwitch(root) {
    const key = "nu-selector:dev:" + root.dataset.inspect;
    if (!root.previousElementSibling?.matches(".apps-dev-header")) {
      const header = document.createElement("div");
      header.className = "apps-dev-header";
      header.innerHTML = '<p class="apps-dev-title"><span>Module</span> Application selector</p>';
      const toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "apps-dev-switch";
      toggle.setAttribute("role", "switch");
      toggle.setAttribute("aria-label", "Dev tools for application selector");
      toggle.innerHTML = 'Dev <span aria-hidden="true"></span>';
      let enabled = true;
      try {
        enabled = sessionStorage.getItem(key) !== "off";
      } catch {
      }
      toggle.setAttribute("aria-checked", String(enabled));
      toggle.addEventListener("click", () => {
        const on = toggle.getAttribute("aria-checked") !== "true";
        toggle.setAttribute("aria-checked", String(on));
        try {
          sessionStorage.setItem(key, on ? "on" : "off");
        } catch {
        }
      });
      header.append(toggle);
      root.before(header);
    }
  }
  function initSelectorInspector(root, cards) {
    const sample = root.dataset.inspect === "sample";
    const records = cards.map((card) => {
      const read = (selector) => card.querySelector(selector)?.textContent.trim() || "";
      return {
        program: card.querySelector(".apps-fallback") ? "" : read(".apps-program, h3"),
        college: read(".application-college"),
        concentration: read(".apps-concentration"),
        campus: read(".apps-meta span:first-child"),
        term: read(".apps-meta span:nth-child(2)"),
        status_label: read(".application-status strong"),
        status_detail: read(".application-status span"),
        guid: presence(card.dataset.guid)
      };
    });
    function presence(value) {
      if (!value?.trim()) return "";
      return value.includes("{{") ? "Unresolved markup" : "Present (masked)";
    }
    const trigger = root.querySelector(".apps-data-trigger") || document.createElement("button");
    trigger.disabled = false;
    trigger.type = "button";
    trigger.className = "apps-data-trigger";
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.setAttribute("aria-label", "View application selector data");
    trigger.innerHTML = '<span aria-hidden="true">{ }</span> Data';
    let tools = root.querySelector(".apps-dev-tools");
    if (!tools) {
      tools = document.createElement("div");
      tools.className = "apps-dev-tools";
      root.querySelector(".apps-toolbar").before(tools);
    }
    tools.querySelector(".apps-count-control")?.remove();
    tools.append(trigger, grayscaleControl(root));
    if (sample || root.dataset.inspect === "staging") initDevSwitch(root);
    const dialog = document.createElement("dialog");
    dialog.className = "apps-data-dialog is-movable";
    dialog.setAttribute("aria-labelledby", "apps-data-title");
    dialog.innerHTML = `
    <div class="apps-data-head">
      <div><small>${sample ? "Local sample" : "Slate staging"} / Application selector</small>
      <h2 id="apps-data-title">Application data</h2></div>
      <button type="button" aria-label="Close application data">\xD7</button>
    </div>
    <div class="apps-data-body">
      <label>Inspect application<select></select></label>
      <p class="apps-data-hint"></p>
      <div aria-live="polite" class="apps-data-summary"></div>
      <table><thead><tr><th scope="col">Liquid expression</th><th scope="col">Result</th><th scope="col">If blank</th></tr></thead><tbody></tbody></table>
      <p>Blank can mean an empty value or an unavailable export. Identifiers are masked.</p>
    </div>`;
    root.append(dialog);
    const select = dialog.querySelector("select");
    const tbody = dialog.querySelector("tbody");
    const close = dialog.querySelector("button");
    dialog.querySelector("label").hidden = !records.length;
    select.disabled = records.length < 2;
    dialog.querySelector(".apps-data-hint").textContent = records.length ? "Inspecting a row leaves the portal selection unchanged." : "No application rows returned. Check the apps export and eligibility filters.";
    records.forEach((record, i) => {
      const name = [record.program || record.college || "Untitled application", record.campus, record.term].filter(Boolean).join(" \xB7 ");
      select.add(new Option(`${i + 1}. ${name}`, String(i)));
    });
    const fallback = {
      "result.program": "Program not selected",
      "result.guid": "No application ID for the link",
      "current_application_guid": "Current application unconfirmed"
    };
    function addRow(key, value) {
      const row = tbody.insertRow();
      const th = document.createElement("th");
      th.scope = "row";
      const code = document.createElement("code");
      code.textContent = "{{" + key + "}}";
      th.append(code);
      row.append(th);
      const cell = row.insertCell();
      cell.textContent = !value ? "Blank" : value.includes("{{") ? "Unresolved markup" : value;
      const behavior = row.insertCell();
      behavior.textContent = fallback[key] || "";
      if (!value) {
        cell.className = "is-blank";
        if (fallback[key]) behavior.className = "is-used";
      }
    }
    function render() {
      const index = select.selectedIndex;
      const record = records[index];
      const summary = dialog.querySelector(".apps-data-summary");
      summary.textContent = record ? `Row ${index + 1} of ${records.length}${cards[index].classList.contains("is-active") ? " \xB7 Current application" : cards[index].classList.contains("is-requested") ? " \xB7 Requested application" : ""}` : "0 applications";
      tbody.replaceChildren();
      for (const [key, value] of Object.entries(record || {})) addRow("result." + key, value);
      addRow("current_application_guid", presence(root.dataset.current));
    }
    trigger.addEventListener("click", () => {
      if (records.length) select.selectedIndex = Math.max(0, cards.indexOf(root.querySelector(".is-requested") || root.querySelector(".is-active")));
      render();
      dialog.showModal();
      placeDialog(dialog);
      (records.length > 1 ? select : close).focus();
    });
    select.addEventListener("change", render);
    close.addEventListener("click", () => dialog.close());
    dialog.addEventListener("close", () => trigger.focus({ preventScroll: true }));
    dragDialog(dialog, dialog.querySelector(".apps-data-head"));
  }
  function grayscaleControl(root) {
    const key = "nu-selector:grayscale:" + root.dataset.inspect;
    const label = document.createElement("label");
    label.className = "apps-grayscale-control";
    const input = document.createElement("input");
    input.type = "checkbox";
    try {
      input.checked = sessionStorage.getItem(key) === "on";
    } catch {
    }
    root.classList.toggle("is-grayscale", input.checked);
    input.addEventListener("change", () => {
      root.classList.toggle("is-grayscale", input.checked);
      try {
        sessionStorage.setItem(key, input.checked ? "on" : "off");
      } catch {
      }
    });
    label.append(input, "Grayscale");
    return label;
  }
  function placeDialog(dialog) {
    const { width, height } = dialog.getBoundingClientRect();
    const left = dialog.style.left ? parseFloat(dialog.style.left) : (innerWidth - width) / 2;
    const top = dialog.style.top ? parseFloat(dialog.style.top) : (innerHeight - height) / 2;
    moveDialog(dialog, left, top);
  }
  function moveDialog(dialog, left, top) {
    const { width, height } = dialog.getBoundingClientRect();
    dialog.style.left = Math.round(Math.max(0, Math.min(left, innerWidth - width))) + "px";
    dialog.style.top = Math.round(Math.max(0, Math.min(top, innerHeight - height))) + "px";
  }
  function dragDialog(dialog, handle) {
    handle.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 || event.target.closest("button, select, input, a")) return;
      const rect = dialog.getBoundingClientRect();
      const offsetX = event.clientX - rect.left;
      const offsetY = event.clientY - rect.top;
      handle.setPointerCapture(event.pointerId);
      dialog.classList.add("is-dragging");
      const move = (e) => moveDialog(dialog, e.clientX - offsetX, e.clientY - offsetY);
      const end = () => {
        dialog.classList.remove("is-dragging");
        handle.removeEventListener("pointermove", move);
      };
      handle.addEventListener("pointermove", move);
      handle.addEventListener("lostpointercapture", end, { once: true });
      event.preventDefault();
    });
  }
  function initCountPreview(root, original, mount) {
    const sample = root.dataset.inspect === "sample";
    const total = original.querySelectorAll("#apps > .application-card").length;
    const count = root.querySelectorAll("#apps > .application-card").length;
    const label = document.createElement("label");
    label.className = "apps-count-control";
    label.textContent = "Applications";
    const select = document.createElement("select");
    select.setAttribute("aria-controls", "apps");
    if (!sample) select.add(new Option("All (" + total + ")", String(total)));
    const choices = sample ? [0, 1, 2, 3, 4, 5, 8, 14] : Array.from({ length: total }, (_, i) => i);
    for (const n of choices) select.add(new Option(String(n), String(n)));
    select.value = String(count);
    select.disabled = select.length < 2;
    label.append(select);
    root.querySelector(".apps-data-trigger").after(label);
    select.addEventListener("change", () => {
      if (sample) {
        location.search = "?count=" + select.value;
        return;
      }
      const size = Number(select.value);
      const next = original.cloneNode(true);
      const cards = [...next.querySelectorAll("#apps > .application-card")];
      const selected = root.querySelector("#apps .is-requested")?.dataset.guid || root.querySelector("#apps .is-active")?.dataset.guid || new URLSearchParams(location.search).get("id") || original.dataset.current;
      const index = selected ? cards.findIndex((card) => card.dataset.guid?.toLowerCase() === selected.toLowerCase()) : -1;
      const start = Math.max(0, index - size + 1);
      cards.forEach((card, i) => {
        if (i < start || i >= start + size) card.remove();
      });
      root.replaceWith(next);
      mount(next);
      next.querySelector(".apps-count-control select").focus({ preventScroll: true });
    });
  }

  // js/cheat-sheet.js
  function initCheatSheets() {
    for (const root of document.querySelectorAll(".nu-probe")) {
      if (root.dataset.probeReady) continue;
      root.dataset.probeReady = "true";
      for (const code of root.querySelectorAll("code[data-key]")) {
        code.textContent = "{{" + code.dataset.key + "}}";
      }
      const apps = [...root.querySelectorAll(".probe-app")];
      for (const cell of root.querySelectorAll(".probe-value")) {
        const text = cell.textContent.trim();
        const state = !text ? "blank" : /{{|{%/.test(text) ? "literal" : "value";
        const badge = document.createElement("span");
        badge.className = "probe-result";
        badge.textContent = state === "value" ? text : state === "blank" ? "Blank" : "Unresolved markup";
        cell.replaceChildren(badge);
        cell.dataset.state = state;
      }
      compareApplications(root, apps);
    }
  }
  function compareApplications(root, apps) {
    const panel = root.querySelector(".probe-check");
    if (!panel) return;
    const page = {};
    for (const row of root.querySelectorAll("tbody tr")) {
      const cell = row.querySelector(".probe-value");
      if (!cell) continue;
      const code = row.querySelector("code");
      const key = (code.dataset.key || code.textContent.replace(/[{}]/g, "")).replace(/^result\./, "");
      const record = row.closest(".probe-app") || page;
      if (record !== page) record.fields || (record.fields = {});
      const values = record === page ? page : record.fields;
      values[key] = cell.dataset.state === "value" ? cell.textContent.trim() : "";
    }
    page.term = page["enroll-term"] || page["start-term"];
    const describe = (data) => [data.program || "Program unavailable", data.college, data.campus, data.term].filter(Boolean).join(" \xB7 ");
    apps.forEach((app, i) => {
      app.querySelector("summary").textContent = "Application " + (i + 1) + " \u2014 " + describe(app.fields);
    });
    const cards = [...document.querySelectorAll(".nu-selector .application-card")];
    const requested = cards.find((card) => card.classList.contains("is-requested"));
    const active = requested || cards.find((card) => card.classList.contains("is-active"));
    const read = (selector) => active.querySelector(selector)?.textContent.trim() || "";
    const selected = panel.dataset.example ? apps[0]?.fields : active && {
      program: active.querySelector(".apps-fallback") ? "" : read(".apps-program, h3"),
      college: read(".application-college"),
      campus: read(".apps-meta span:first-child"),
      term: read(".apps-meta span:last-child"),
      concentration: read(".apps-concentration")
    };
    const fields = ["program", "college", "campus", "term", "concentration"];
    const differences = (data) => fields.filter((key) => data[key] && page[key] && data[key].toLowerCase() !== page[key].toLowerCase());
    const matches = (data) => page.program && data.program && !differences(data).length && ["college", "campus", "term"].some((key) => data[key] && page[key]);
    const candidates = apps.filter((app) => matches(app.fields));
    const [cardLine, pageLine, result] = panel.querySelectorAll("p");
    const number = panel.dataset.example || cards.indexOf(active) + 1;
    cardLine.textContent = selected ? (requested ? "Requested card #" : "Selected card #") + number + " \u2014 " + describe(selected) : "No active selector card detected.";
    pageLine.textContent = "Page \u2014 " + describe(page) + (candidates.length === 1 ? " (likely application #" + (apps.indexOf(candidates[0]) + 1) + ")" : " (no unique match)");
    const conflicts = selected ? differences(selected) : [];
    panel.classList.toggle("has-conflict", Boolean(conflicts.length));
    result.textContent = conflicts.length ? "Check the selected application. These fields differ \u2014 " + conflicts.join(", ") + "." : selected && matches(selected) ? "The available display fields agree." : "Too little information to compare the selection.";
    result.textContent += " This comparison uses display fields only.";
    panel.hidden = false;
  }

  // js/application-journey.js
  var journeys = {
    standard: ["Started", "Submitted", "Review", "Decision", "Enroll", "Registered"],
    redirected: ["Started", "Submitted", "Review", "Decision"],
    online: ["Started", "Submitted", "Courses", "Coursework", "Requirements met", "Admission"],
    certificate: ["Started", "Submitted", "Courses", "Coursework", "Complete", "Stack Track"]
  };
  var journeySelector = ".nu-journey, .nu-journey-preview";
  function renderJourney(root) {
    const path = (root.dataset.path || "").trim().toLowerCase();
    const step = Number(root.dataset.step);
    const labels = Object.hasOwn(journeys, path) && journeys[path];
    const valid = labels && Number.isInteger(step) && step >= 1 && step <= labels.length;
    const preview = root.matches('.nu-journey-preview, [data-preview="true"]');
    if (!valid && (!preview || path === "none")) {
      root.hidden = true;
      return;
    }
    let sample = root.querySelector(".journey-sample");
    if (preview && !valid && !sample) {
      sample = document.createElement("p");
      sample.className = "journey-sample";
      root.prepend(sample);
    }
    if (sample) {
      sample.hidden = Boolean(valid);
      if (!valid) sample.textContent = "Staging example only. Slate has not supplied a valid journey_path and journey_step.";
    }
    const milestones = valid ? labels : journeys.standard;
    const position = valid ? step : 3;
    const list = root.querySelector("ol");
    root.querySelector(".journey-count").textContent = `Step ${position} of ${milestones.length}`;
    list.replaceChildren(...milestones.map((label, index) => {
      const state = index + 1 === position ? "current" : index < position ? "complete" : "upcoming";
      const item = document.createElement("li");
      item.className = "fce-tracker__step is-" + state;
      if (state === "current") item.setAttribute("aria-current", "step");
      const node = document.createElement("span");
      node.className = "fce-tracker__node";
      node.setAttribute("aria-hidden", "true");
      const text = document.createElement("span");
      text.className = "fce-tracker__label";
      text.textContent = label;
      if (state !== "current") {
        const note = document.createElement("span");
        note.className = "visually-hidden";
        note.textContent = ", " + state;
        text.append(note);
      }
      item.append(node, text);
      return item;
    }));
    root.hidden = false;
  }
  function initApplicationJourneys() {
    document.querySelectorAll(journeySelector).forEach(renderJourney);
    const observer = new MutationObserver((records) => {
      const changed = /* @__PURE__ */ new Set();
      for (const record of records) {
        if (record.type === "attributes" && record.target.matches(journeySelector)) changed.add(record.target);
        for (const node of record.addedNodes) {
          if (node.nodeType !== 1) continue;
          if (node.matches(journeySelector)) changed.add(node);
          node.querySelectorAll(journeySelector).forEach((root) => changed.add(root));
        }
      }
      changed.forEach(renderJourney);
    });
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["data-path", "data-step"]
    });
  }

  // js/applicant-id.js
  function enhanceApplicantIds(root) {
    const visit = (node) => {
      if (node.nodeType === 1 && node.matches("script,style,textarea,input,select,button,a,.applicant-id,[hidden]")) return;
      if (node.nodeType === 3 && node.parentElement?.closest(".part")) {
        const pattern = /Applicant\s+ID:\s*(?:\{\{\s*per_id\s*\}\}|\d[\w-]*)/g;
        const text = node.textContent;
        const matches = [...text.matchAll(pattern)];
        if (!matches.length) return;
        const document2 = node.ownerDocument;
        const fragment = document2.createDocumentFragment();
        let offset = 0;
        for (const match of matches) {
          fragment.append(document2.createTextNode(text.slice(offset, match.index)));
          const badge = document2.createElement("span");
          badge.className = "applicant-id";
          badge.textContent = match[0];
          fragment.append(badge);
          offset = match.index + match[0].length;
        }
        fragment.append(document2.createTextNode(text.slice(offset)));
        node.replaceWith(fragment);
        return;
      }
      for (const child of [...node.childNodes]) visit(child);
    };
    visit(root);
  }
  function initApplicantIds(root = document) {
    enhanceApplicantIds(root);
    if (typeof MutationObserver === "undefined") return;
    const observer = new MutationObserver(() => enhanceApplicantIds(root));
    observer.observe(root, { childList: true, subtree: true });
    return observer;
  }

  // js/grad-admissions.js
  (() => {
    "use strict";
    const dependencyUrls = [
      "https://global-packages.cdn.northeastern.edu/global-elements/dist/js/index.umd.js",
      "https://global-packages.cdn.northeastern.edu/kernl-ui/dist/js/index.umd.js"
    ];
    function loadScript(url) {
      if (Array.from(document.scripts).some((script) => script.src === url)) {
        return Promise.resolve();
      }
      return new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = url;
        script.async = false;
        script.addEventListener("load", resolve, { once: true });
        script.addEventListener("error", () => reject(new Error(`Could not load ${url}`)), { once: true });
        document.head.append(script);
      });
    }
    async function initGlobalLibraries() {
      for (const url of dependencyUrls) {
        try {
          await loadScript(url);
        } catch (error) {
          console.error("[Slate app]", error);
        }
      }
    }
    function initNavigation() {
      const toggle = document.querySelector(".nav-toggle");
      const navigation = document.getElementById("primary-navigation");
      if (!toggle || !navigation || navigation.dataset.appInitialized === "true") return;
      const mobile = window.matchMedia("(max-width: 1024px)");
      const account = navigation.querySelector(".account-menu");
      const summary = account?.querySelector("summary");
      const back = account?.querySelector(".nav-back");
      if (!account || !summary || !back) return;
      const panel = navigation.closest('header[role="banner"]');
      if (!panel) return;
      navigation.dataset.appInitialized = "true";
      let overlayState = null;
      function setOverlay(active) {
        panel.classList.toggle("mobile-menu-open", active);
        if (active && !overlayState) {
          overlayState = {
            overflow: [document.documentElement, document.body].map((element) => ({
              element,
              value: element.style.getPropertyValue("overflow"),
              priority: element.style.getPropertyPriority("overflow")
            })),
            siblings: []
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
          overlayState.overflow.forEach(({ element }) => element.style.setProperty("overflow", "hidden"));
          panel.setAttribute("role", "dialog");
          panel.setAttribute("aria-modal", "true");
          panel.setAttribute("aria-label", "Navigation");
        } else if (!active && overlayState) {
          overlayState.siblings.forEach(({ element, inert }) => {
            element.inert = inert;
          });
          overlayState.overflow.forEach(({ element, value, priority }) => {
            if (value) element.style.setProperty("overflow", value, priority);
            else element.style.removeProperty("overflow");
          });
          panel.setAttribute("role", "banner");
          panel.removeAttribute("aria-modal");
          panel.removeAttribute("aria-label");
          overlayState = null;
        }
      }
      function handlePanelKeydown(event) {
        if (!overlayState || event.key !== "Tab") return;
        const controls = Array.from(panel.querySelectorAll('a[href], button, summary, [tabindex="0"]')).filter((element) => !element.disabled && element.getClientRects().length > 0);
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
      function resetSubmenu() {
        navigation.classList.remove("submenu-active");
        account.open = false;
      }
      function handleAccountClick(event) {
        if (!mobile.matches) return;
        event.preventDefault();
        account.open = true;
        navigation.classList.add("submenu-active");
        back.focus();
      }
      function handleBackClick() {
        resetSubmenu();
        summary.focus();
      }
      function setOpen(open) {
        if (!open) resetSubmenu();
        navigation.hidden = mobile.matches && !open;
        toggle.setAttribute("aria-expanded", String(open));
        toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
        setOverlay(mobile.matches && open);
      }
      function syncLayout() {
        const focused = document.activeElement;
        resetSubmenu();
        toggle.hidden = !mobile.matches;
        setOpen(!mobile.matches);
        if (mobile.matches && navigation.contains(focused)) toggle.focus();
        if (!mobile.matches && focused === toggle) navigation.querySelector("a").focus();
      }
      function handleToggleClick() {
        setOpen(toggle.getAttribute("aria-expanded") !== "true");
      }
      function handleKeydown(event) {
        if (event.key === "Escape" && !mobile.matches && account.open) {
          event.preventDefault();
          resetSubmenu();
          summary.focus();
        } else if (event.key === "Escape" && mobile.matches) {
          event.preventDefault();
          if (navigation.classList.contains("submenu-active")) {
            resetSubmenu();
            summary.focus();
          } else {
            setOpen(false);
            toggle.focus();
          }
        }
      }
      function handleNavigationClick(event) {
        if (mobile.matches && event.target.closest("a")) {
          setOpen(false);
          toggle.focus();
        }
      }
      function handleOutsideClick(event) {
        if (!mobile.matches && account.open && !account.contains(event.target)) {
          const restoreFocus = account.contains(document.activeElement);
          resetSubmenu();
          if (restoreFocus) summary.focus();
        }
      }
      summary.addEventListener("click", handleAccountClick);
      back.addEventListener("click", handleBackClick);
      toggle.addEventListener("click", handleToggleClick);
      panel.addEventListener("keydown", handleKeydown);
      panel.addEventListener("keydown", handlePanelKeydown);
      navigation.addEventListener("click", handleNavigationClick);
      document.addEventListener("click", handleOutsideClick);
      mobile.addEventListener("change", syncLayout);
      syncLayout();
    }
    function initPortalColumns() {
      for (const container of document.querySelectorAll(".part_rows_container")) {
        let group = null;
        for (const part of [...container.children]) {
          const side = part.matches(".part.col-left") ? "left" : part.matches(".part.col-right") ? "right" : null;
          if (!side || part.matches(".full-width")) {
            group = null;
            continue;
          }
          if (!group) {
            group = document.createElement("div");
            group.className = "portal-columns";
            for (const name of ["left", "right"]) {
              const column = document.createElement("div");
              column.className = `portal-columns__${name}`;
              group.append(column);
            }
            part.before(group);
          }
          group.querySelector(`.portal-columns__${side}`).append(part);
        }
      }
    }
    function initApplicationSelector(root = document.querySelector(".nu-selector"), original) {
      if (!root || root.dataset.initialized) return;
      const review = Boolean(root.dataset.inspect || root.querySelector(".apps-data-trigger"));
      if (review && root.dataset.inspect !== "sample") root.dataset.inspect = "staging";
      const remounted = Boolean(original);
      const lifecycle = new AbortController();
      if (review && !original) original = root.dataset.inspect === "sample" ? root : root.cloneNode(true);
      root.dataset.initialized = "true";
      const list = root.querySelector("#apps");
      const cards = Array.from(list.children);
      for (const card of cards) {
        const links = [...card.querySelectorAll("a")];
        const first2 = links[0];
        if (links.length < 2 || !first2.matches(".apps-link") || !links.every((link) => link.href === first2.href)) continue;
        const contents = document.createDocumentFragment();
        for (const link of links) link.replaceWith(...link.childNodes);
        contents.append(...card.childNodes);
        first2.append(contents);
        card.append(first2);
      }
      const count = cards.length;
      root.querySelector("#apps-heading").textContent = count === 1 ? "Your application" : `Your applications (${count})`;
      if (review) initSelectorInspector(root, cards);
      if (review) initCountPreview(root, original, (next2) => {
        lifecycle.abort();
        initApplicationSelector(next2, original);
      });
      if (!count) return;
      for (const heading of list.querySelectorAll(".apps-link .apps-program, .apps-link h3")) {
        if (!heading.textContent.trim()) showNoProgram(heading);
      }
      const normalize = (value) => (value || "").trim().toLowerCase();
      const exported = normalize(root.dataset.current);
      const confirmed = exported && !exported.includes("{{") ? exported : "";
      const staging = root.dataset.selection === "export";
      const requestedId = normalize(new URLSearchParams(location.search).get("id"));
      const findCard = (id) => id ? cards.find((card) => normalize(card.dataset.guid) === id) : null;
      let requested = findCard(requestedId);
      if (staging && !remounted && root.dataset.inspect !== "sample") {
        const firstCard = cards[0];
        const guid = normalize(firstCard.dataset.guid);
        const link = firstCard.querySelector(".apps-link[href]");
        const pendingKey = "nu-selector:opening:" + location.pathname;
        if (requestedId || confirmed) {
          try {
            sessionStorage.removeItem(pendingKey);
          } catch {
          }
        } else if (link && guid && !guid.includes("{{")) {
          const target = new URL(link.href);
          const path = location.pathname.replace(/\/$/, "");
          if (target.origin === location.origin && target.pathname === path && path === "/portal/graduate_applicant_experience" && normalize(target.searchParams.get("id")) === guid) {
            requested = firstCard;
            const url = new URL(location.href);
            url.searchParams.set("id", target.searchParams.get("id"));
            try {
              if (!sessionStorage.getItem(pendingKey)) {
                sessionStorage.setItem(pendingKey, "1");
                location.replace(url.href);
                return;
              }
            } catch {
            }
          }
        }
      }
      let current = findCard(confirmed);
      if (!staging && !confirmed) current = requestedId ? requested : count === 1 ? cards[0] : null;
      if (staging) {
        const program = (card) => card?.querySelector(".apps-fallback") ? "" : card?.querySelector(".apps-program, h3")?.textContent.trim() || "";
        const heading = root.querySelector(".nu-application-placeholder h2") || document.querySelector(".nu-application-placeholder h2");
        const page = heading?.textContent.trim();
        const comparable = (name) => name && name !== NO_PROGRAM && !name.includes("{{");
        const differs = (card) => comparable(page) && comparable(program(card)) && normalize(page) !== normalize(program(card));
        if (differs(current)) current = null;
        if (requested && requested !== current) {
          requested.classList.add("is-requested");
          requested.querySelector(".apps-action").textContent = "Selected application";
          if (heading) heading.textContent = program(requested) || NO_PROGRAM;
        }
      }
      if (current) {
        current.classList.add("is-active");
        current.querySelector(".apps-link").setAttribute("aria-current", "page");
        current.querySelector(".apps-action").textContent = "Current application";
      }
      const connected = root.classList.contains("nu-connected");
      if (connected) initConnectedSelector(root, cards, lifecycle.signal);
      if (count === 1) return;
      const paging = root.querySelector(".apps-paging");
      const [previous, next] = paging.querySelectorAll("button");
      const range = paging.querySelector("span");
      const arrow = '<svg viewBox="0 0 14 14" focusable="false"><path fill="currentColor" d="M8.08012 0.200012L14 6.74304L8.08012 13.2861L6.8546 12.2267L11.2789 7.49081H0V5.99527H11.2789L6.8546 1.25936L8.08012 0.200012Z"/></svg>';
      for (const button of [previous, next]) {
        button.innerHTML = `<span class="apps-arrow" aria-hidden="true">${arrow}${arrow}</span>`;
      }
      const capacity = () => Number(getComputedStyle(list).getPropertyValue("--visible")) || 1;
      const stride = () => cards[1].getBoundingClientRect().left - cards[0].getBoundingClientRect().left;
      const first = () => Math.max(0, Math.min(count - capacity(), Math.round(list.scrollLeft / stride()) || 0));
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
      let destination = null;
      let frame;
      const rail = document.createElement("input");
      rail.type = "range";
      rail.className = "apps-rail";
      rail.min = "0";
      rail.step = "any";
      rail.setAttribute("aria-label", "Scroll applications");
      rail.setAttribute("aria-controls", list.id);
      if (connected) list.before(rail);
      else list.after(rail);
      const viewport = document.createElement("div");
      viewport.className = "apps-viewport";
      list.before(viewport);
      viewport.append(list);
      function edgeButton(side, control) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "apps-edge apps-edge-" + side;
        button.tabIndex = -1;
        button.setAttribute("aria-label", control.getAttribute("aria-label"));
        button.setAttribute("aria-controls", list.id);
        button.append(control.querySelector(".apps-arrow").cloneNode(true));
        button.addEventListener("click", () => control.click());
        viewport.append(button);
        return button;
      }
      const leftEdge = edgeButton("left", previous);
      const rightEdge = edgeButton("right", next);
      function hideEdges() {
        delete viewport.dataset.edge;
      }
      viewport.addEventListener("pointermove", (event) => {
        if (event.pointerType !== "mouse" || rail.hidden) return hideEdges();
        if (event.buttons) return;
        const bounds = viewport.getBoundingClientRect();
        const zone = Math.min(76, Math.max(54, bounds.width * 0.09));
        if (event.clientX < bounds.left + zone) viewport.dataset.edge = "left";
        else if (event.clientX > bounds.right - zone) viewport.dataset.edge = "right";
        else hideEdges();
      });
      viewport.addEventListener("pointerleave", hideEdges);
      viewport.addEventListener("pointercancel", hideEdges);
      list.addEventListener("pointerdown", hideEdges);
      list.addEventListener("keydown", hideEdges);
      function syncRail() {
        const size = capacity();
        const max = count - size;
        rail.hidden = max <= 0;
        list.classList.toggle("can-drag", !rail.hidden);
        if (rail.hidden) return;
        rail.max = String(max);
        rail.style.setProperty("--thumb", Math.max(28, rail.clientWidth * size / count) + "px");
        rail.value = String(max * list.scrollLeft / (list.scrollWidth - list.clientWidth));
        rail.setAttribute("aria-valuetext", size === 1 ? `${first() + 1} of ${count}` : `${first() + 1}\u2013${first() + size} of ${count}`);
      }
      function sync() {
        syncRail();
        const size = capacity();
        paging.hidden = count <= size;
        const start = destination ?? first();
        leftEdge.hidden = paging.hidden || start === 0;
        rightEdge.hidden = paging.hidden || start + size >= count;
        if (paging.hidden) return;
        const text = size === 1 ? `${start + 1} of ${count}` : `${start + 1}\u2013${start + size} of ${count}`;
        if (range.textContent !== text) range.textContent = text;
        previous.disabled = start === 0;
        next.disabled = start + size >= count;
      }
      function stopSlide() {
        if (destination === null) return;
        cancelAnimationFrame(frame);
        destination = null;
        list.style.removeProperty("scroll-snap-type");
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
        list.style.scrollSnapType = "none";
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
      rail.addEventListener("pointerdown", stopSlide);
      rail.addEventListener("input", () => {
        list.style.scrollSnapType = "none";
        list.scrollLeft = rail.valueAsNumber / Number(rail.max) * (list.scrollWidth - list.clientWidth);
      });
      rail.addEventListener("change", () => move(first(), true));
      rail.addEventListener("pointercancel", () => move(first()));
      rail.addEventListener("keydown", (event) => {
        const start = destination ?? first();
        const targets = {
          ArrowLeft: start - 1,
          ArrowRight: start + 1,
          ArrowDown: start - 1,
          ArrowUp: start + 1,
          Home: 0,
          End: count - capacity(),
          PageDown: start - capacity(),
          PageUp: start + capacity()
        };
        if (Object.hasOwn(targets, event.key)) {
          event.preventDefault();
          move(targets[event.key], true);
        }
      });
      let drag = null;
      let suppressClick = false;
      list.addEventListener("dragstart", (event) => {
        if (!rail.hidden) event.preventDefault();
      });
      list.addEventListener("pointerdown", (event) => {
        suppressClick = false;
        if (rail.hidden || event.pointerType !== "mouse" || event.button !== 0) return;
        stopSlide();
        drag = { id: event.pointerId, x: event.clientX, left: list.scrollLeft };
      });
      list.addEventListener("pointermove", (event) => {
        if (!drag || drag.id !== event.pointerId) return;
        if (!(event.buttons & 1)) return finishDrag(event);
        const delta = drag.x - event.clientX;
        if (!suppressClick) {
          if (Math.abs(delta) < 6) return;
          suppressClick = true;
          list.setPointerCapture(event.pointerId);
          list.classList.add("dragging");
          list.style.scrollSnapType = "none";
        }
        list.scrollLeft = drag.left + delta;
      });
      function finishDrag(event) {
        if (!drag || drag.id !== event.pointerId) return;
        drag = null;
        if (!suppressClick) return;
        list.classList.remove("dragging");
        move(first(), true);
      }
      for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) {
        list.addEventListener(event, finishDrag);
      }
      list.addEventListener("click", (event) => {
        if (suppressClick && event.detail) {
          event.preventDefault();
          event.stopPropagation();
        }
      }, true);
      if (connected) {
        list.addEventListener("keydown", (event) => {
          if (event.altKey || event.ctrlKey || event.metaKey) return;
          const i = cards.indexOf(event.target.closest(".application-card"));
          const targets = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: count - 1 };
          if (i < 0 || !Object.hasOwn(targets, event.key)) return;
          event.preventDefault();
          const index = Math.max(0, Math.min(count - 1, targets[event.key]));
          cards[index].querySelector("a").focus({ preventScroll: true });
          move(index - Math.floor((capacity() - 1) / 2), true);
        });
      }
      previous.addEventListener("click", () => move((Math.ceil((destination ?? first()) / capacity()) - 1) * capacity(), true));
      next.addEventListener("click", () => move((Math.floor((destination ?? first()) / capacity()) + 1) * capacity(), true));
      for (const event of ["pointerdown", "wheel", "keydown"]) {
        list.addEventListener(event, stopSlide, { passive: true });
      }
      list.addEventListener("scroll", () => {
        if (destination === null) sync();
        else syncRail();
      }, { passive: true });
      list.addEventListener("focusin", (event) => {
        stopSlide();
        const index = cards.indexOf(event.target.closest(".application-card"));
        if (index >= 0 && (index < first() || index >= first() + capacity())) move(index);
      });
      let lastWidth = list.clientWidth;
      const observer = new ResizeObserver(() => {
        if (list.clientWidth === lastWidth) return;
        lastWidth = list.clientWidth;
        if (destination !== null) move(destination);
        else sync();
      });
      observer.observe(list);
      lifecycle.signal.addEventListener("abort", () => {
        observer.disconnect();
        stopSlide();
      });
      const visibleCard = staging && requested ? requested : current;
      const priorPosition = applicationTransition(root, cards, list, visibleCard, reducedMotion);
      if (priorPosition !== null) {
        list.style.scrollSnapType = "none";
        list.scrollLeft = priorPosition * (list.scrollWidth - list.clientWidth);
      }
      move(visibleCard ? cards.indexOf(visibleCard) - Math.floor((capacity() - 1) / 2) : 0, priorPosition !== null);
    }
    function initApp() {
      initPortalColumns();
      initApplicationSelector();
      initApplicationJourneys();
      initCheatSheets();
      initNavigation();
      initApplicantIds(document);
      void initGlobalLibraries();
    }
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initApp, { once: true });
    } else {
      initApp();
    }
  })();
})();
