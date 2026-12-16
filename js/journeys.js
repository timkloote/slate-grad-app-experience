// Shared routing for the matrix and the existing public, single and multi-application views.
function scenarioUrl(id) {
  const pages = { 0: 'index', 1: 'application-in-progress', 3: 'multiple-applications', 5: 'application-overflow' };
  return pages[scenarios[id].apps.length] + '.html?scenario=' + id;
}

function pathway(id) {
  if (id === 42) return 'Pathway selection';
  if (id >= 70) return 'Certificate Fast App';
  if (id > 42 && id < 50) return 'Online Fast App';
  return 'Standard';
}

(() => {
  const params = new URLSearchParams(location.search);
  const id = Number(params.get('scenario'));
  if (!params.has('scenario') || !Number.isInteger(id) || !scenarios[id]) return;
  const view = document.body.dataset.view;
  if (!view || !scenarioUrl(id).startsWith(view + '.')) return;
  const { person, name, apps } = scenarios[id];
  document.title = name + ' | ' + personas[person];
  const controls = document.createElement('div');
  controls.className = 'scenario-strip';
  controls.innerHTML = `<div class="wrap"><a href="journeys.html?person=${person}#matrix">← Scenario list</a>
    <strong>${personas[person]}</strong><select aria-label="Preview scenario"></select>
    <span>Sample data · No live actions</span></div>`;
  const select = controls.querySelector('select');
  scenarios.forEach((item, index) => {
    if (person === item.person) select.add(new Option(item.name, index, false, id === index));
  });
  select.onchange = () => location.assign(scenarioUrl(Number(select.value)));
  document.querySelector('.bar').before(controls);
  if (apps.length) {
    applicantViews[view] = apps.map((key, index) => ({
      ...journeyApps[key],
      pathway: pathway(id),
      // The second international application illustrates documents without an FCE.
      evaluationEligible: !(person === 1 && index === 1),
    }));
    document.querySelectorAll('#tabs [data-app]').forEach(tab => {
      tab.setAttribute('aria-selected', String(tab.dataset.app === '0'));
    });
    return;
  }

  const account = document.querySelector('[data-review-module="account-access"]');
  if (person >= 2) document.querySelector('h1').textContent = 'Your Northeastern Online journey starts here.';
  if (id === 42 || id === 70) {
    document.querySelector('.welcome p').textContent = id === 42 ? 'Choose your application pathway.' : 'Start your online graduate certificate application.';
    account.innerHTML = `<h2>Start your Fast App</h2><p>${id === 42 ? 'Begin with pathway courses and qualify for degree admission through coursework.' : 'Enroll directly in certificate courses and explore a degree later.'}</p>
      <a class="cta" href="${scenarioUrl(id + 1)}">Start Fast App</a>
      ${id === 42 ? `<hr class="rule"><h2>Standard application</h2><p>Apply through the traditional admissions process.</p><a class="cta" href="${scenarioUrl(50)}">Start standard application</a>` : ''}
      <hr class="rule"><a href="${scenarioUrl(id + 2)}">Returning applicant · Preview submitted application</a>`;
  } else {
    if (person === 1) document.querySelector('.welcome p').textContent = 'Review international requirements for your program and campus before applying.';
    account.querySelectorAll('.cta').forEach((button, index) => {
      const link = document.createElement('a');
      link.className = 'cta';
      link.href = scenarioUrl(id + 1 + index);
      link.textContent = button.textContent;
      button.replaceWith(link);
    });
  }
})();
