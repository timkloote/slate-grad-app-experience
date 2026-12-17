// Explicit allowlist. Keep identifiers, decision text, free text and document links out.
import { compile } from 'sass';
import { fileURLToPath } from 'node:url';
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const groups = [
  ['Journey inputs', 'Proposed exports for the selected application. Check these first when the tracker shows sample progress.', [
    ['journey_path','standard'], ['journey_step','3'], ['current_application_guid','Present',true],
  ]],
  ['Program and term', 'Names found in existing Main View templates. Compare these with the selected card.', [
    ['program','Information Systems'], ['college','College of Engineering'], ['major','Information Systems'],
    ['concentration',''], ['degree','MS'], ['degree_category','Master’s'], ['college_category','Engineering'],
    ['campus','Toronto'], ['nu_campus','Toronto'], ['modality','On campus'], ['round_key','example-round'],
    ['start-term','Spring 2027'], ['enroll-term',''], ['enrollterm_exists','N'],
  ]],
  ['Application and checklist', 'Existing Main View references. Confirm each value’s meaning before using it to advance the journey.', [
    ['app_type4','Graduate'], ['global_pathway','N'], ['pba','N'], ['awaiting_materials','N'],
    ['admit_checklist','',true], ['enrollment_status','',true], ['accept_admission.status','',true],
    ['deposit_fee.status','',true], ['final_official_transcript.status','Present',true], ['my_neu_account.status','',true],
  ]],
  ['Other views', 'Referenced in the Enrollment or FCE view. These may be unavailable in Main View.', [
    ['deposit_status','',true], ['fce_checklist_flags','Present',true],
  ]],
];
const appFields = ['program','college','campus','term','concentration','guid','status_label','status_detail'];
const examples = [
  ['Information Systems','College of Engineering','Toronto','Spring 2027','','Present','Present','Present'],
  ['MBA','School of Business','Boston','Fall 2027','','Present','Present',''],
];

function sheet(demo) {
  function field(key, example, presence = false) {
    const token = '{{' + key + '}}';
    const value = presence
      ? `{% if ${token} == null or ${token} == empty %}{% else %}Present{% endif %}`
      : token;
    return `<tr><th scope="row"><code>${key}</code>${presence ? ' <small>Presence only</small>' : ''}</th><td class="probe-value">${demo ? example : value}</td></tr>`;
  }
  const table = rows => `<table><thead><tr><th scope="col">Merge field</th><th scope="col">Result</th></tr></thead><tbody>${rows}</tbody></table>`;
  const card = values => `<div class="probe-group probe-app"><h4>Application</h4>${table(appFields.map((key,i) =>
    field('result.' + key, values[i], i >= 5)).join('\n'))}</div>`;
  return `<section class="nu-probe" aria-label="Slate merge field checks">
  <div class="probe-head"><h2>Slate field cheat sheet</h2>
  <strong class="probe-warning">${demo ? 'Local example only. All results are fictional.' : 'Staff testing only. Use synthetic records in a restricted Sandbox view.'}</strong>
  </div>
  <div class="probe-tools" hidden="hidden">
    <label>Find a field <input type="search" placeholder="Try campus" /></label>
    <label>Show <select><option value="">All results</option><option value="value">Has a result</option><option value="blank">Blank</option><option value="literal">Unresolved markup</option></select></label>
    <strong role="status"></strong>
  </div>
  <p class="probe-intro">Switch applications to compare values. Blank can mean an empty record or a missing export. Presence only confirms that a value exists, including zero or “No”.</p>
  ${groups.map(([heading, note, fields]) => `<div class="probe-group"><h3>${heading}</h3><p>${note}</p>${table(fields.map(args => field(...args)).join('\n'))}</div>`).join('\n')}
  <div class="probe-collection"><h3>Application selector</h3>
  <p>Each group comes from one row of the apps loop. The result fields belong to that row. The journey inputs above belong to the page.</p>
  ${demo ? examples.map(card).join('') : '{% for result in {{apps}} %}\n' + card([]) + '\n{% endfor %}'}
  <p class="probe-no-apps">No application rows returned. Check the apps export and eligibility filters.</p>
  </div>
</section>`;
}

// Include the same scoped styles in the pasted Sandbox part for stale asset caches.
const styles = compile(fileURLToPath(new URL('../scss/_cheat-sheet.scss', import.meta.url)), { style: 'compressed' }).css;
for (const demo of [true, false]) {
  const folder = new URL(demo ? '../slate-cheat-sheet/' : '../dist/staging/', import.meta.url);
  const file = new URL(demo ? 'preview.html' : 'slate-cheat-sheet.html', folder);
  const head = demo ? `<meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Slate field cheat sheet</title><link rel="stylesheet" href="../dist/grad-admissions.css" />
<script defer="defer" src="../dist/grad-admissions.js"></script>` : '<title></title>';
  const html = `<html xmlns="http://www.w3.org/1999/xhtml">
<head>${head}</head>
<body>
${demo ? '' : '<style type="text/css">' + styles + '</style>'}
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
