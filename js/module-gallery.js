(() => {
  const ids = Object.keys(applicantModules);
  const publicExamples = new Set(['university-header', 'admissions-header', 'account-access', 'entry-photo', 'before-you-apply', 'footer', 'ask-ai']);
  // Each state points to an existing wireframe scenario. Optional numbers select
  // an application fixture and, for illustrative journey states, a milestone.
  const states = {
    'admissions-header': [
      ['Public entry', 'index'],
      ['Signed in', 'no-applications'],
    ],
    welcome: [
      ['Public entry', 'index'],
      ['Signed in · No applications', 'no-applications'],
      ['Signed in · One application', 'application-in-progress'],
      ['Signed in · Multiple applications', 'multiple-applications'],
    ],
    'entry-photo': [
      ['Public entry', 'index'],
      ['Signed in · No applications', 'no-applications'],
    ],
    applications: [
      ['One application', 'application-in-progress'],
      ['Three applications', 'multiple-applications'],
      ['Five applications · Overflow example', 'application-overflow'],
      ['Five applications · All visible', 'signed-in-all-modules'],
    ],
    'application-details': [
      ['Boston · Computer Science Align', 'application-in-progress'],
      ['Toronto · Information Systems', 'application-overflow', 1],
      ['Boston · MBA offer', 'admission-offer'],
    ],
    'account-access': [
      ['Standard application', 'index'],
      ['Online pathway choice', 'index', undefined, undefined, 42],
      ['Certificate Fast App', 'index', undefined, undefined, 70],
    ],
    destination: [
      ['My application', 'application-in-progress'],
      ['Upload Materials', 'application-in-progress'],
      ['Costs & funding', 'application-in-progress', 0, undefined, 13],
      ['My enrollment', 'application-in-progress', 0, undefined, 45],
      ['International requirements', 'multiple-applications', 0, undefined, 24],
      ['Community & resources', 'application-in-progress'],
      ['Admitted student resources', 'admission-offer'],
      ['Submit a Request', 'application-in-progress'],
    ],
    'application-journey': [
      ['Online Fast App · Requirements met', 'application-in-progress', 0, undefined, 47],
      ['Certificate · Stack Track', 'application-in-progress', 0, undefined, 77],
      ['Started', 'application-overflow', 3],
      ['Submitted', 'application-in-progress'],
      ['Under review', 'application-overflow', 1],
      ['Decision · Admission offer', 'admission-offer'],
      ['Decision · Alternate program', 'alternate-program'],
      ['Enrolled · Illustrative', 'admission-offer', 0, 4],
      ['Registered · Illustrative', 'admission-offer', 0, 5],
      ['No application · Hidden module', 'no-applications'],
    ],
    'application-navigation': [
      ['International · No evaluation', 'multiple-applications', 1, undefined, 24],
      ['No applications', 'no-applications'],
      ['Application in progress', 'application-in-progress'],
      ['Credential evaluation', 'application-overflow', 1],
      ['Admission offer', 'admission-offer'],
      ['Alternate program', 'alternate-program'],
    ],
    support: [
      ['Public entry', 'index'],
      ['Signed in · No applications', 'no-applications'],
      ['Application-specific contact', 'application-in-progress'],
    ],
    'conditional-admission': [
      ['MBA conditional offer', 'multiple-applications'],
      ['MBA conditional offer · Overflow example', 'application-overflow', 2],
    ],
    'admission-decision': [
      ['Waitlisted', 'application-in-progress', 0, undefined, 11],
      ['Not admitted', 'application-in-progress', 0, undefined, 12],
      ['Decision letter available', 'application-overflow', 4],
      ['Decision with alternate program', 'alternate-program'],
    ],
    checklist: [
      ['Online · Pathway requirements outstanding', 'application-in-progress', 0, undefined, 49],
      ['Certificate · Transcripts due', 'application-in-progress', 0, undefined, 74],
      ['Enrollment deposit', 'application-in-progress', 0, undefined, 17],
      ['Before applying', 'no-applications'],
      ['Materials pending', 'application-in-progress'],
      ['Credential evaluation', 'application-overflow', 1],
      ['Admitted', 'admission-offer'],
      ['Alternate program', 'alternate-program'],
    ],
    community: [
      ['General university community', 'no-applications'],
      ['Program and campus community', 'application-in-progress'],
      ['Admitted student community', 'admission-offer'],
    ],
    'welcome-video': [
      ['General welcome', 'no-applications'],
      ['Program welcome', 'application-in-progress'],
      ['Admitted student welcome', 'admission-offer'],
    ],
    events: [
      ['General admissions events', 'no-applications'],
      ['Program events', 'application-in-progress'],
      ['Admitted student events', 'admission-offer'],
    ],
  };
  const statePicker = document.getElementById('gallery-state');
  let selected;
  let availableStates;
  const list = document.getElementById('gallery-modules');
  const preview = document.getElementById('gallery-preview');
  let previewObserver;

  for (const id of ids) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = '#' + id;
    link.textContent = applicantModules[id][0];
    item.append(link);
    list.append(item);
  }

  function showModule() {
    const hash = location.hash.slice(1);
    selected = ids.includes(hash) ? hash : ids[0];
    const [title] = applicantModules[selected];
    const review = moduleEvaluations[selected];
    list.querySelector('[aria-current]')?.removeAttribute('aria-current');
    list.querySelector(`[href="#${selected}"]`).setAttribute('aria-current', 'true');
    document.getElementById('gallery-title').textContent = title;
    document.getElementById('gallery-visibility').textContent = review.show;
    document.getElementById('gallery-data').textContent = review.data;
    const question = document.getElementById('gallery-question');
    question.hidden = !review.question;
    question.querySelector('dd').textContent = review.question || '';
    document.getElementById('gallery-evaluation').href = 'module-evaluation.html#' + selected;
    const defaultSource = publicExamples.has(selected) ? 'index' : 'signed-in-all-modules';
    availableStates = states[selected] || [['Default', defaultSource]];
    statePicker.replaceChildren(...availableStates.map(([label], index) => new Option(label, index)));
    statePicker.parentElement.hidden = availableStates.length === 1;
    showState();
  }

  function showState() {
    const [label, source, application, milestone, scenario] = availableStates[Number(statePicker.value)];
    const params = new URLSearchParams({ 'module-preview': selected });
    if (scenario !== undefined) params.set('scenario', scenario);
    if (selected === 'destination') params.set('destination', label);
    if (application !== undefined) params.set('preview-application', application);
    if (milestone !== undefined) params.set('preview-milestone', milestone);
    preview.title = applicantModules[selected][0] + ' · ' + label;
    preview.src = source + '.html?' + params;
  }

  statePicker.addEventListener('change', showState);

  preview.addEventListener('load', () => {
    previewObserver?.disconnect();
    const sample = preview.contentDocument?.querySelector('.module-isolate');
    if (!sample) {
      // Local file previews can have an opaque origin in the browser.
      preview.style.height = '460px';
      return;
    }
    const resize = () => {
      preview.style.height = Math.ceil(sample.getBoundingClientRect().height) + 2 + 'px';
    };
    previewObserver = new ResizeObserver(resize);
    previewObserver.observe(sample);
    resize();
  });
  addEventListener('hashchange', showModule);

  showModule();
})();
