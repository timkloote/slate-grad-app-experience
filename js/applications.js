(() => {
  const showAllModules = document.body.dataset.view === 'signed-in-all-modules';
  const apps = applicantViews[showAllModules ? 'application-overflow' : document.body.dataset.view];
  const decisionExamples = showAllModules ? [
    applicantViews['multiple-applications'].find(app => app.decision).decision,
    applicantViews['admission-offer'][0].decision,
    applicantViews['alternate-program'][0].decision,
  ].join('') : '';
  const tabs = document.getElementById('tabs');
  const panel = document.getElementById('panel');
  const prev = document.getElementById('prev-app');
  const next = document.getElementById('next-app');
  const completedTasks = new Set();
  const applicationIndices = apps.map((_, index) => index);
  const visibleAlternatives = 2;

  const params = new URLSearchParams(location.search);
  const previewApplication = params.has('module-preview') ? params.get('preview-application') : null;
  const previewMilestone = params.get('module-preview') === 'application-journey' ? Number(params.get('preview-milestone')) : null;
  let active = Number(tabs.querySelector('[aria-selected="true"]')?.dataset.app ?? 0);
  if (previewApplication !== null && applicationIndices.includes(Number(previewApplication))) {
    active = Number(previewApplication);
  }
  let offset = prev && !params.has('scenario') && previewApplication === null ? otherApplications().indexOf(Number(tabs.querySelector('[aria-selected="false"]').dataset.app)) : 0;
  const maxOffset = apps.length - 1 - visibleAlternatives;

  function otherApplications() {
    return applicationIndices.filter(index => index !== active);
  }

  function visibleApplications() {
    if (!prev) return applicationIndices;
    const alternatives = otherApplications().slice(offset, offset + visibleAlternatives);
    return [active, ...alternatives].sort((a, b) => a - b);
  }

  function taskKey(index) {
    return apps[active].id + '-' + index;
  }

  function circle(complete, pending = false) {
    let icon = '';
    if (complete) {
      icon = '<path d="M7.5 12 L10.5 15 L16.5 9" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>';
    } else if (pending) {
      icon = '<path d="M12 7 L12 12 L15 14" stroke="#555" stroke-width="1.5" stroke-linecap="round" fill="none"/>';
    }
    return `<svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="#555" stroke-width="1.5" fill="${complete ? '#555' : 'none'}"/>
      ${icon}
    </svg>`;
  }

  function tracker(labels, step, compact = false) {
    const width = compact ? 260 : 620;
    const left = compact ? 23 : 42;
    const y = 18;
    const gap = (width - 2 * left) / (labels.length - 1);
    const markers = labels.map((label, index) => {
      const x = left + index * gap;
      const check = index < step
        ? `<path d="M${x - 3} 18 l2 2 l4 -4" stroke="white" stroke-width="1.2" fill="none"/>`
        : '';
      return `<circle cx="${x}" cy="${y}" r="${index === step ? 7 : 5}" fill="${index <= step ? '#333' : '#b8b7b3'}"/>
        ${check}
        <text x="${x}" y="40" text-anchor="middle" font-size="${compact ? 9 : 11}" font-weight="${index === step ? 'bold' : 'normal'}" fill="#333">${label}</text>`;
    });
    return `<svg class="tracker" viewBox="0 0 ${width} 54" role="img" aria-label="Progress: ${labels[step]}">
      <path d="M${left} ${y} H${width - left}" stroke="#b8b7b3" stroke-width="2"/>
      <path d="M${left} ${y} H${left + step * gap}" stroke="#333" stroke-width="2"/>
      ${markers.join('')}
    </svg>`;
  }

  function media(type) {
    const photo = type === 'PHOTO';
    const icon = photo
      ? '<rect x="3" y="3" width="18" height="18"/><circle cx="8" cy="8" r="2"/><path d="m3 17 6-6 4 4 3-3 5 5"/>'
      : '<circle cx="12" cy="12" r="10"/><path d="m10 7 7 5-7 5z"/>';
    return `<div class="media ${photo ? 'photo' : 'video'}">
      <svg viewBox="0 0 24 24" fill="none" stroke="#777" stroke-width="1.5">${icon}</svg>
      <span class="small">${type}</span>
    </div>`;
  }

  function applicationTabs() {
    return visibleApplications().map(index => {
      const app = apps[index];
      const link = index === active ? '' : '<div class="view"><span>View application</span><span>→</span></div>';
      return `<button class="tab" id="tab${index}" role="tab" aria-controls="panel"
        aria-selected="${index === active}" data-app="${index}">
        <span class="eyebrow">${app.college}</span>
        <h3>${app.program}</h3>
        <div class="status">
          <span class="statusicon" aria-hidden="true">${app.icon}</span>
          <div><strong>${app.status}</strong><span class="small">${app.detail}</span></div>
        </div>
        ${link}
      </button>`;
    }).join('');
  }

  function checklist(app) {
    const tasks = app.tasks.map((task, index) => {
      const checked = completedTasks.has(taskKey(index));
      return `<div class="task">
        <button class="circle" role="checkbox" aria-checked="${checked}" aria-label="${task}" data-task="${index}">${circle(checked)}</button>
        <span class="copy">${task}</span><span aria-hidden="true">→</span>
      </div>`;
    });
    const statuses = app.statuses.map(([label, status, received]) => `<div class="task">
      <span class="circle">${circle(received, !received)}</span>
      <span class="copy">${label}</span><span class="state">${status}</span>
    </div>`);

    return `<section class="checklist">
      <h2>What's next</h2>
      <div class="eyebrow">UPDATED BY YOU</div>
      ${tasks.join('')}
      <div class="eyebrow checklist-status-label">UPDATED BY NORTHEASTERN</div>
      ${statuses.join('')}
    </section>`;
  }

  function community(app) {
    const events = app.events.map(([day, title, location]) => `<div class="event">
      <div class="date"><small>JAN</small><b>${day}</b></div>
      <div><strong>${title}</strong><div class="small">${location}</div></div>
    </div>`);
    return `<section class="community">
      ${media('PHOTO')}
      <div class="content">
        <h2>Get to know your community.</h2>
        <p>${app.community}</p>
        <div class="linkline"><span>Explore your community</span><span>→</span></div>
      </div>
    </section>
    <div class="lower">
      <section class="welcomevideo">
        ${media('VIDEO')}
        <div class="content">
          <h3>A personal welcome.</h3>
          <p>${app.welcome}</p>
          <div class="linkline"><span>Watch the video</span><span>→</span></div>
        </div>
      </section>
      <section class="events">
        <h3>Upcoming events</h3>
        ${events.join('')}
        <div class="linkline"><span>View all events</span><span>→</span></div>
      </section>
    </div>`;
  }

  function workflowPlacements(...ids) {
    return ids.filter(Boolean).flatMap(id => {
      const [workflow, description, data, verify, sources] = recommendedWorkflows[id];
      return sources.map(([view, order, name, type, partId, part]) => `
        <section class="workflow-placeholder" data-review-module="${partId}">
          <p class="eyebrow">2026 Sandbox module placement</p>
          <h3>${view} · ${order}. ${name}</h3>
          <p class="workflow-class-names">
            <code>${partId}</code>
            ${part.classes ? `<code>${part.classes}</code>` : ''}
          </p>
          <details class="workflow-evidence">
            <summary>Inspect this Slate module</summary>
            <dl>
              <dt>Slate class names</dt><dd>${part.classes ? `<code>${part.classes}</code>` : 'None recorded'}</dd>
              <dt>Original classes</dt><dd>${part.originalClasses ? `<code>${part.originalClasses}</code>` : 'None recorded'}</dd>
              <dt>Module type</dt><dd>${type}</dd>
              ${part.cloneId ? `<dt>Sandbox clone ID</dt><dd><code>${part.cloneId}</code></dd>` : ''}
              <dt>Export in slate-modules</dt><dd><code>${part.source}</code></dd>
              <dt>Workflow</dt><dd>${workflow}</dd>
              <dt>Carry forward</dt><dd>${description}</dd>
              <dt>Workflow data needed</dt><dd>${data}</dd>
              <dt>Verify in Slate</dt><dd>${verify}</dd>
            </dl>
          </details>
        </section>`);
    }).join('');
  }

  let destination = params.get('module-preview') === 'destination' ? params.get('destination') : 'Overview';

  function destinationContent(app, evaluation) {
    const statuses = pattern => app.statuses.filter(([key]) => pattern.test(key))
      .map(([key, value]) => `<div class="linkline"><strong>${key}</strong><span>${value}</span></div>`).join('');
    const materials = statuses(/transcript|résumé|recommendation|document|credential|material/i);
    const financial = statuses(/deposit|fee|award|payment|funding/i);
    const enrollment = statuses(/enroll|registration|deposit|course|grade|credit|degree|certificate|pathway/i);
    const contents = {
      'My application': `<h3>${app.status}</h3><p>${app.detail}</p>${statuses(/./)}`,
      'Upload Materials': `<p>Review outstanding items before sending documents. Official records may need to come directly from your institution.</p>
        ${materials || '<p>No materials listed for this application.</p>'}
        ${materials ? '<div><button class="cta" disabled>Choose document · Preview only</button></div>' : ''}`,
      'Costs & funding': `<h3>Tuition and fees</h3><p>Review the cost of attendance for ${app.program} and any applicable deposits.</p>
        ${financial || '<p>No payment or award listed in this example.</p>'}
        <h3>Financial support</h3><p>Check your latest award letter for funding amounts, eligibility and renewal terms.</p>`,
      'My enrollment': `<p>${app.detail}</p>${enrollment || '<p>No enrollment steps listed yet.</p>'}
        ${app.admit || app.pathway?.includes('Fast App') ? checklist(app) : ''}`,
      'Community & resources': community(app),
      'Admitted student resources': `<h3>Prepare for your first term</h3><p>Review your offer conditions, verify final documents and check registration access for ${app.campus}.</p>${checklist(app)}`,
      'International requirements': `<h3>Academic credentials</h3>${materials || '<p>Review your program’s document requirements.</p>'}
        ${evaluation ? '<p>Foreign Credential Evaluation · Review progress on the overview.</p>' : ''}
        <h3>Immigration and financial documentation</h3>
        <p>${app.campus === 'Toronto' ? 'Check whether a Provincial Attestation Letter (PAL) is required for your Canadian study permit.' : 'If you need an I-20, review visa requirements and prepare supporting financial documents.'}</p>`,
      'Submit a Request': `<label>Topic<select><option>Application status</option><option>Documents</option><option>Enrollment</option><option>Other</option></select></label>
        <label>Question<textarea rows="4" placeholder="Sample text only. Do not enter personal information."></textarea></label>
        <div><button class="cta" disabled>Send request · Preview only</button></div>`,
    };
    return `<section class="destination" data-review-module="destination">
      <h2 tabindex="-1">${destination}</h2><p class="small">${app.program} · ${app.campus} · ID ${app.id}</p>
      ${contents[destination]}<p class="small">Prototype only. No information is saved or submitted.</p></section>`;
  }

  function render() {
    const app = apps[active];
    const milestones = ['Started', 'Submitted', 'Review', 'Decision'];
    const fast = app.pathway?.includes('Fast App');
    const navigation = ['Overview', 'My application'];
    const international = showAllModules || app.international;
    const showEvaluation = showAllModules || (international && app.evaluationEligible !== false);
    const showOfferWorkflows = showAllModules || app.admit;
    const showApplicationTasks = showAllModules || (!app.decision && !app.redirect && app.stage < 4);
    if (showAllModules || !app.redirect) {
      if (fast) {
        milestones.splice(2, 2, 'Courses', 'Coursework', ...(app.pathway === 'Online Fast App'
          ? ['Requirements met', 'Admission'] : ['Complete', 'Stack Track']));
      } else {
        milestones.push('Enroll', 'Registered');
      }
      navigation.push('Upload Materials', 'Costs & funding', 'My enrollment');
    }
    if (international) navigation.push('International requirements');
    navigation.push('Community & resources');
    if (showAllModules || app.admit) navigation.push('Admitted student resources');
    navigation.push('Submit a Request');

    if (!navigation.includes(destination)) destination = 'Overview';
    if (prev) {
      prev.disabled = offset === 0;
      next.disabled = offset >= maxOffset;
    }
    tabs.innerHTML = applicationTabs();
    panel.setAttribute('aria-labelledby', 'tab' + active);
    const stage = [4, 5].includes(previewMilestone) && previewMilestone < milestones.length ? previewMilestone : app.stage;
    panel.innerHTML = `<div class="columns top">
      <div class="details">
        <div class="eyebrow">APPLICATION DETAILS</div>
        ${app.campus}<br>Spring 2027<br>${app.campus === 'Online' ? 'Online · ' + app.pathway : 'On campus · Full-time'}<br><span class="small">ID: ${app.id}</span>
      </div>
      <div>
        <h2 class="tracktitle">Your application journey</h2>
        ${tracker(milestones, stage)}
      </div>
    </div>
    <div class="columns"><hr class="rule"><hr class="rule"></div>
    <div class="columns">
      <aside>
        <nav class="nav" aria-label="Application navigation">
          ${navigation.map(label => `<button type="button" data-destination="${label}" ${destination === label ? 'class="selected" aria-current="page"' : ''}>${label}</button>`).join('')}
        </nav>
        ${workflowPlacements('manage')}
        <hr class="rule">
        <section class="support">
          <div class="eyebrow">CONNECT WITH US</div>
          <h3>Got questions? We're here to help.</h3>
          <p>Connect with our team for guidance and support throughout your Northeastern journey.</p>
          <div class="linkline"><span>Contact us</span><span>→</span></div>
          <p class="small support-contact">${app.college} admissions contact</p>
          <div class="linkline"><span>Grad Support Center</span><span>→</span></div>
        </section>
      </aside>
      <div>
        ${destination !== 'Overview' ? destinationContent(app, showEvaluation) : `
        ${showAllModules ? `<div aria-labelledby="decision-examples-heading">
          <h2 class="tracktitle" id="decision-examples-heading">Decision and offer examples</h2>
          ${decisionExamples}
        </div>` : app.decision || ''}
        ${workflowPlacements(
          showOfferWorkflows && 'postAdmitMessage',
          showOfferWorkflows && 'reply',
          (showAllModules || app.decision) && 'decisionChange',
        )}
        <div class="work${showEvaluation ? ' international' : ''}">
          ${checklist(app)}
          ${showEvaluation ? `<section class="fce">
            <h3>Foreign Credential Evaluation</h3>
            <p class="small">Evaluation status</p>
            ${tracker(['Step 1', 'Step 2', 'Step 3', 'Step 4', 'End'], 1, true)}
            <p class="small"><button class="requirements-link" data-destination="International requirements">View international requirements</button></p>
          </section>` : ''}
        </div>
        ${workflowPlacements(
          (showAllModules || !app.redirect) && 'materials',
          showApplicationTasks && 'missingInfo',
          showApplicationTasks && 'payment',
          (showAllModules || (showApplicationTasks && app.stage > 0)) && 'hold',
          showEvaluation && 'credentialDocuments',
          (showEvaluation || showOfferWorkflows) && 'financialStatus',
          (showAllModules || app.campus === 'Toronto') && 'canadaRequirements',
          showOfferWorkflows && 'enrollment',
        )}
        ${showAllModules || !app.redirect ? community(app) : ''}`}
      </div>
    </div>`;
    panel.querySelectorAll('.decision').forEach((section, index) => {
      if (!section.dataset.reviewModule) section.dataset.reviewModule =
        app.redirect && index > 0 ? 'alternate-program' : app.status.toLowerCase().includes('conditional') ?
          'conditional-admission' : app.admit ? 'admission-offer' : 'admission-decision';
    });
    document.dispatchEvent(new Event('applicant:render'));
  }

  tabs.addEventListener('click', event => {
    const tab = event.target.closest('[data-app]');
    if (!tab) return;

    const previouslyVisible = visibleApplications();
    destination = 'Overview';
    active = Number(tab.dataset.app);
    if (prev) {
      const firstAlternative = previouslyVisible.find(index => index !== active);
      offset = Math.min(maxOffset, Math.max(0, otherApplications().indexOf(firstAlternative)));
    }
    render();
    document.getElementById('tab' + active).focus();
  });

  panel.addEventListener('click', event => {
    const nav = event.target.closest('[data-destination]');
    if (nav) {
      destination = nav.dataset.destination;
      render();
      panel.querySelector('.nav .selected').focus();
      return;
    }
    const button = event.target.closest('[data-task]');
    if (!button) return;

    const key = taskKey(button.dataset.task);
    const checked = !completedTasks.delete(key);
    if (checked) completedTasks.add(key);
    button.setAttribute('aria-checked', String(checked));
    button.innerHTML = circle(checked);
  });

  if (prev) {
    prev.addEventListener('click', () => {
      offset--;
      render();
      if (prev.disabled) next.focus();
    });
    next.addEventListener('click', () => {
      offset++;
      render();
      if (next.disabled) prev.focus();
    });
  }
  render();
})();
