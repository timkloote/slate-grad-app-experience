// Explicit allowlist. Keep identifiers, decision text, free text and document links out.
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const index = JSON.parse(await readFile(new URL('field-index.json',import.meta.url),'utf8'));
const groups = [
  ['Journey inputs', 'Proposed exports for the selected application. Check these first when the tracker shows sample progress.', [
    ['journey_path',''], ['journey_step',''], ['current_application_guid','',true],
  ]],
  ['Program and term', 'Names found in existing Main View templates. Compare these with the selected card.', [
    ['program','LLM'], ['college','School of Law'], ['major','LLM'],
    ['concentration','General'], ['degree','Master of Laws (LLM)'], ['degree_category','Master’s'], ['college_category','School of Law'],
    ['campus','Boston'], ['nu_campus','Boston'], ['modality','On Ground'], ['round_key','PA'],
    ['start-term',''], ['enroll-term','Fall 2025'], ['enrollterm_exists','Y'],
  ]],
  ['Application and checklist', 'Existing Main View references. Confirm each value’s meaning before using it to advance the journey.', [
    ['pre-decision_status','Awaiting Decision'], ['phd_pre-decision_status',''], ['status','',true],
    ['app_type4','Regular'], ['global_pathway','N'], ['pba','N'], ['awaiting_materials','N'],
    ['admit_checklist','',true], ['enrollment_status','Full-time'], ['accept_admission.status','',true],
    ['deposit_fee.status','',true], ['final_official_transcript.status','Present',true], ['my_neu_account.status','',true],
  ]],
  ['Other views', 'Referenced in the Transactions, Enrollment or FCE view. These may be unavailable in Main View.', [
    ['app_guid','',true], ['deposit_status','',true], ['fce_checklist_flags','Present',true],
  ]],
];
const appFields = ['program','college','campus','term','concentration','guid','status_label','status_detail',
  'status','pre-decision_status','degree','major','round_key','awaiting_materials'];
const cps = 'College of Professional Studies';
const law = 'School of Law';
const examples = [
  ['',cps,'Toronto','Spring 2026'],
  ['Analytics',cps,'Online','Spring 2024'],
  ['Applied AI',cps,'Toronto','Fall 2027','Conversational AI and Chatbots'],
  ['Applied Artificial Intelligence','Northeastern University London','London','Fall 2026'],
  ['Applied Physics and Engineering','College of Science','Toronto','Fall 2023'],
  ['Business Administration','School of Business','Online','Spring 2024'],
  ['Business Law',law,'Online','Fall 2026'],
  ['Computer Science - ALIGN','Khoury College of Computer Sciences','Boston','Spring 2027'],
  ['Cybersecurity - ALIGN','Khoury College of Computer Sciences','','Fall 2026'],
  ['Global Studies and International Relations',cps,'Boston','Spring 2026'],
  ['Legal Studies',law,'Online','Fall 2025'],
  ['Legal Studies',law,'Online','Spring 2025','Human Resources Law'],
  ['LLM',law,'Boston','Fall 2025','General'],
  ['Robotics','College of Engineering','Seattle','Fall 2024'],
];

// Keep example delimiters out of Slate's Liquid parser.
const literal = source => source.replaceAll('{', '&#123;').replaceAll('}', '&#125;');
const mergeCode = key => `<code data-key="${key}">${literal('{{' + key + '}}')}</code>`;

function sheet(demo) {
  function field(key, example, presence = false) {
    const token = '{{' + key + '}}';
    const limited = key.endsWith('pre-decision_status') || key === 'result.status_label';
    const allowed = ['Awaiting Decision','Awaiting Materials','Submitted','Under Review','Started','Awaiting Submission','Application Complete'];
    const value = limited
      ? `{% if ${token} == null or ${token} == empty %}{% elsif ${allowed.map(label => token + " == '" + label + "'").join(' or ')} %}${token}{% else %}Present{% endif %}`
      : presence
      ? `{% if ${token} == null or ${token} == empty %}{% else %}Present{% endif %}`
      : token;
    return `<tr><th scope="row">${mergeCode(key)}${limited ? ' <small>Limited values</small>' : presence ? ' <small>Presence only</small>' : ''}</th><td class="probe-value">${demo ? example : value}</td></tr>`;
  }
  const table = rows => `<table><thead><tr><th scope="col">Liquid expression</th><th scope="col">Result</th></tr></thead><tbody>${rows}</tbody></table>`;
  const card = values => `<details class="probe-group probe-app"><summary>Application ${demo ? values[0] : '{{result.program}}'}</summary>${table(appFields.map((key,i) =>
    field('result.' + key, i === 5 ? 'Present' : values[i] || '', ['guid','status_detail','status'].includes(key))).join('\n'))}</details>`;
  return `<section class="nu-probe" aria-label="Slate merge field checks">
  <div class="probe-head"><h2>Slate Liquid reference</h2>
  <strong class="probe-warning">${demo ? 'Local example only. All results are fictional.' : 'Staff testing only. Use synthetic records in a restricted Sandbox view.'}</strong>
  </div>
  <div class="probe-group probe-check" ${demo ? 'data-example="1"' : ''} hidden="hidden">
    <h3>Application comparison</h3><p></p><p></p><p></p>
  </div>
  <div class="probe-tools"  hidden="hidden">
    <label>Find a field or value <input type="search" placeholder="Search fields and results" /></label>
    <label>Show <select><option value="">All results</option><option value="value">Has a result</option><option value="blank">Blank</option><option value="literal">Unresolved markup</option></select></label>
    <strong role="status"></strong>
  </div>
  <p class="probe-intro">Switch applications to compare values. Blank can mean an empty record or a missing export. Presence only confirms that a value exists, including zero or “No”. Limited values show common workflow labels and mask other results as Present. Enrollment status describes attendance.</p>
  ${groups.map(([heading, note, fields]) => `<div class="probe-group"><h3>${heading}</h3><p>${note}</p>${table(fields.map(args => field(...args)).join('\n'))}</div>`).join('\n')}
  <div class="probe-collection"><h3>Application selector</h3>
  <p>Each group comes from one row of the apps loop. The result fields belong to that row. Fields from result.status through result.awaiting_materials are candidates to test. Check the apps query for their actual names.</p>
  <pre><code>${literal('{% for result in {{apps}} %}\n  {{result.program}}\n{% endfor %}')}</code></pre>
  ${demo ? examples.map(card).join('') : '{% for result in {{apps}} %}\n' + card([]) + '\n{% endfor %}'}
  <p class="probe-no-apps">No application rows returned. Check the apps export and eligibility filters.</p>
  </div>
  <details class="probe-group probe-index"><summary>Template reference · ${index.length} names</summary>
    <p>Names found in slate-modules, including loop variables. This list does not test Slate exports.</p>
    <label>Search names or views <input type="search" /></label>
    <table><thead><tr><th>Liquid expression</th><th>Source folders</th></tr></thead><tbody>
    ${index.map(([key,views]) => `<tr><td>${mergeCode(key)}</td><td>${views}</td></tr>`).join('\n')}
    </tbody></table>
  </details>
</section>`;
}

for (const demo of [true, false]) {
  const folder = new URL(demo ? '../slate-cheat-sheet/' : '../dist/staging/', import.meta.url);
  const file = new URL(demo ? 'preview.html' : 'slate-cheat-sheet.html', folder);
  const head = demo ? `<meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Slate Liquid reference</title><link rel="stylesheet" href="../dist/grad-admissions.css" />
<script defer="defer" src="../dist/grad-admissions.js"></script>` : '<title></title>';
  const html = `<html xmlns="http://www.w3.org/1999/xhtml">
<head>${head}</head>
<body>
${sheet(demo)}
</body>
</html>
`;
  if (process.argv.includes('--check')) {
    if (html !== await readFile(file,'utf8')) throw new Error('Rebuild ' + file.pathname);
  } else {
    await mkdir(folder,{recursive:true});
    await writeFile(file,html);
  }
}
