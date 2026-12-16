(() => {
  const el = id => document.getElementById(id);
  const number = value => value.toLocaleString('en-US', { maximumFractionDigits: 2 });
  const total = scenarios.length;
  const modules = Object.keys(applicantModules).length;
  el('people').textContent = personas.length;
  el('scenarios').textContent = total;
  el('modules').textContent = modules;

  const counts = personas.map((_, i) => scenarios.filter(row => row.person === i).length);
  el('distribution').innerHTML = personas.map((name, i) => `
    <a href="journeys.html?person=${i}#matrix"><span>${name}</span>
      <span class="track"><span style="width:${100 * counts[i] / Math.max(...counts)}%"></span></span>
      <b>${counts[i]}</b></a>`).join('');

  const { mappedActiveParts, snapshotDate, views } = slateModuleGaps;
  const gaps = Object.values(views).flat().length;
  const percent = gaps / mappedActiveParts * 100;
  el('audit').innerHTML = `<strong>${gaps} of ${mappedActiveParts} active parts (${Math.round(percent)}%)</strong> had no direct match in the original redesign comparison, based on the ${snapshotDate} Sandbox export. The team still needs to decide which workflows to retain, combine or retire.`;
  el('audit-gap').style.width = percent + '%';
  el('pairs').innerHTML = `Comparing every scenario with every module gives <strong>${total} × ${modules} = ${number(total * modules)} possible pairings</strong>. This is a starting point for identifying applicable checks. The actual test count depends on the release scope and visibility rules.`;

  el('scope').add(new Option('All (' + total + ')', total));
  personas.forEach((name, i) => el('scope').add(new Option(name + ' (' + counts[i] + ')', counts[i])));
  for (let i = 1; i <= modules; i++) el('checks').add(new Option(i, i));
  el('checks').value = modules;
  for (const n of [2,5,10,15]) el('minutes').add(new Option(n, n));
  el('minutes').value = 5;
  function calculate() {
    const checks = Number(el('scope').value) * Number(el('checks').value);
    const hours = checks * Number(el('minutes').value) / 60;
    el('effort').textContent = `${number(checks)} checks · ${number(hours)} hours · ${number(hours / 40)} person-weeks`;
  }
  document.querySelector('.assumptions').addEventListener('change', calculate);
  calculate();
})();
