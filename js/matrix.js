(() => {
  const form = document.querySelector('form');
  const filters = form.elements;
  personas.forEach((name, i) => filters.person.add(new Option(name, i)));

  // International and Online Standard repeat the standard sequence without the two selector examples.
  const standard = [
    ['Account access', 'Check new account and returning applicant routes.'],
    ['Application journey', 'Resume the selected draft before submission.'],
    ['Checklist', 'Match missing materials to eligible uploads.'],
    ['Application selector', 'Switch programs and verify tasks and decisions change together.'],
    ['Application selector', 'Reach all five records and preserve selection.'],
    ['Admission offer', 'Confirm letter release and reply eligibility.'],
    ['Alternate program', 'End at Decision and verify the new application route.'],
    ['Checklist', 'Distinguish a complete file from active review.'],
    ['Application journey', 'Verify review start and suppress unreleased results.'],
    ['Admission decision', 'Compare unread and opened letters.'],
    ['Conditional admission', 'Verify conditions and when they clear.'],
    ['Admission decision', 'Replace waitlist messaging after a new decision.'],
    ['Admission decision', 'Suppress enrollment and unrelated offers.'],
    ['Costs & funding', 'Compare no award, initial and revised letters.'],
    ['Offer reply', 'Check accept and decline actions before the deadline.'],
    ['My enrollment', 'Confirm acceptance removes the reply action.'],
    ['Offer reply', 'Hide deposit and enrollment prompts after decline.'],
    ['My enrollment', 'Compare due, paid and waived deposits.'],
    ['My enrollment', 'Distinguish pending, open and registered.'],
    ['Application journey', 'Verify the new term and which requirements carry forward.'],
    ['Application journey', 'End active tasks and check the withdrawal date.'],
    ['Admission offer', 'Check expiration timing and disable replies.'],
  ];
  const online = [
    ['Pathway selection', 'Verify program eligibility for both routes.'],
    ['Fast App', 'Resume the performance-based application.'],
    ['Account setup', 'Verify the provisioning trigger after submission.'],
    ['Course enrollment', 'Confirm course limits and deposit destination.'],
    ['Coursework', 'Identify the system providing grades and transcript status.'],
    ['Qualification', 'Check the academic threshold and transcript clearance.'],
    ['Degree admission', 'Confirm matriculation and registration handoff.'],
    ['Qualification', 'Explain missing requirements and prevent premature admission.'],
  ];
  const certificate = [
    ['Account access', 'Verify eligibility for direct enrollment.'],
    ['Fast App', 'Resume without traditional admission requirements.'],
    ['Enrollment access', 'Verify access without a decision letter.'],
    ['Course enrollment', 'Confirm selection and deposit requirements.'],
    ['Official transcripts', 'Validate the proposed 30 days from enrollment and overdue handling.'],
    ['Coursework', 'Verify academic standing and credit source.'],
    ['Completion', 'Confirm credential conferral and completion date.'],
    ['Stack Track', 'Confirm optional degree eligibility and credit transfer.'],
  ];
  // The two other standard journeys put review before offers and omit selector demos.
  const sharedSteps = [0,1,2,7,8,9,5,10,6,11,12,13,14,15,16,17,18,19,20,21];
  const rows = scenarios.map(({ person, name }, id) => {
    const path = pathway(id);
    const local = id - [0, 22, 50, 70][person];
    const step = path === 'Standard' ? (person ? sharedSteps[local] : local) : id;
    let module, check;
    if (path === 'Standard') {
      [module, check] = standard[step];
      if (person === 1 && step) {
        check += ' Verify international requirements per application.';
      }
    } else {
      [module, check] = person === 3 ? certificate[local] : online[id - 42];
    }
    return { person, name, id, path, module, check, step };
  });
  for (const key of ['path']) {
    for (const value of new Set(rows.map(row => row[key]))) filters[key].add(new Option(value, value));
  }
  const params = new URLSearchParams(location.search);
  for (const key of ['person','path','q']) {
    if (params.has(key)) filters[key].value = params.get(key);
  }
  const list = document.querySelector('#details-list');
  const buttons = document.querySelectorAll('.matrix-switch button');
  const flow = document.querySelector('#flow');
  const analysis = document.querySelector('#analysis-views');
  const icons = [
    'M2 9l10-5 10 5-10 5z M6 11v6q6 5 12 0v-6 M22 9v8',
    'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M2 12h20 M12 2q-9 10 0 20 9-10 0-20',
    'M4 16V5h16v11z M4 16l-2 3h20l-2-3 M10 19h4',
    'M10 18H3V4h18v9 M7 8h10 M7 12h3 M19 15a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M14 18v4l2-1 2 1v-4',
  ];
  const summaries = ['Standard admission', 'Standard admission with international requirements', 'Choose between two routes', 'Direct enrollment'];
  function drawFlow(person) {
    const records = rows.filter(row => row.person === person);
    const link = row => `<a class="step" href="${scenarioUrl(row.id)}">${row.name.replace(/^Standard( Application)? [|] /, '')}</a>`;
    const sequence = items => `<ol class="route">${items.map(row => `<li>${link(row)}</li>`).join('')}</ol>`;
    const branch = (label, items) => `<div class="branch"><h4>${label}</h4>${items.map(link).join('')}</div>`;
    const byId = (...ids) => ids.map(id => rows[id]);
    const standardRows = records.filter(row => row.path === 'Standard');
    const byStep = (...steps) => steps.map(step => standardRows.find(row => row.step === step));
    let body = '';
    if (person === 2) {
      body += `${link(rows[42])}<h3>Route A · Fast App</h3>
        ${sequence(byId(43,44,45,46))}
        ${branch('If requirements remain', byId(49))}
        ${sequence(byId(47,48))}<h3>Route B · Standard</h3>`;
    }
    if (person === 3) {
      body += `<h3>Certificate Fast App</h3>${sequence(byId(70,71,72,73))}
        ${branch('If documents are missing', byId(74))}
        ${sequence(byId(75,76))}${branch('Optional next step', byId(77))}`;
    } else {
      if (person !== 2) body += '<h3>Apply and review</h3>';
      body += `${sequence(byStep(0,1,2,7,8,9))}
        <h3>Admission decision</h3>${link(byStep(5)[0])}
        ${branch('Other outcomes', byStep(10,6,11,12))}
        <h3>Offer and enrollment</h3>
        ${branch('If awarded', byStep(13))}
        ${sequence(byStep(14,15,17,18))}
        ${branch('Other offer outcomes', byStep(19,16,21))}
        ${branch('During the application', byStep(20))}`;
      if (person === 0) body += branch('Multiple applications', byStep(3,4));
    }
    return `<article class="lane lane-${person}" aria-label="${personas[person]}">
      <header><svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[person]}"/></svg>
        <h2>${personas[person]}</h2><p>${summaries[person]}</p>
        <a href="?person=${person}#matrix">${records.length} scenarios</a> · <a href="journey-map-${person}.html">Full map</a>
        <a class="test-link" href="sandbox-personas.html#persona-${person}">Sandbox checks</a>
      </header>${body}</article>`;
  }
  document.querySelector('#personas').innerHTML = personas.map((_, i) => drawFlow(i)).join('');

  function showView(id) {
    flow.hidden = id !== flow.id;
    analysis.hidden = !flow.hidden;
    list.hidden = id !== list.id;
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.getAttribute('aria-controls') === id)));
  }
  buttons.forEach(button => button.onclick = () => showView(button.getAttribute('aria-controls')));
  function initialView() {
    showView(location.hash === '#matrix' || ['person','path','q'].some(key => params.has(key)) ? list.id : flow.id);
  }
  initialView();
  window.addEventListener('hashchange', initialView);
  function render() {
    const selected = rows.filter(row =>
      ['person','path'].every(key => !filters[key].value || String(row[key]) === filters[key].value) &&
      [row.name, personas[row.person], row.module, row.check, row.path].join(' ').toLowerCase().includes(filters.q.value.trim().toLowerCase()));
    document.querySelector('#count').textContent = selected.length ? selected.length + ' of 78 scenarios' : 'No matching scenarios. Clear filters to see all 78.';
    list.querySelector('tbody').innerHTML = selected.map(row => `<tr>
      <td><a href="${scenarioUrl(row.id)}">${row.name}</a></td>
      <td>${personas[row.person]}<small>${row.path}</small></td>
      <td><strong>${row.module}</strong>${row.check}</td></tr>`).join('');
  }
  form.oninput = render;
  window.addEventListener('pageshow', render);
  form.onsubmit = event => event.preventDefault();
  form.onreset = () => requestAnimationFrame(render);
  render();
})();
