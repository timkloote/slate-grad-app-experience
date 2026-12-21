// Synthetic application rows for the standalone design review only.
const rows = [
  ['Analytics','College of Professional Studies','Online','Spring 2027','Awaiting materials'],
  ['Applied AI','College of Professional Studies','Toronto','Fall 2027','Under review'],
  ['Robotics','College of Engineering','Seattle','Fall 2027','Started'],
  ['Business Administration','D’Amore-McKim School of Business','Boston','Spring 2027','Submitted'],
  ['Cybersecurity – ALIGN','Khoury College of Computer Sciences','Boston','Fall 2027','Awaiting decision'],
  ['Business Law','School of Law','Online','Fall 2027','Submitted'],
  ['Applied Physics and Engineering','College of Science','Toronto','Fall 2027','Started'],
  ['Computer Science – ALIGN','Khoury College of Computer Sciences','Boston','Spring 2027','Under review'],
  ['Global Studies and International Relations','College of Professional Studies','Boston','Fall 2027','Started'],
  ['Legal Studies','School of Law','Online','Fall 2027','Submitted'],
  ['Legal Studies','School of Law','Online','Spring 2027','Under review'],
  ['LLM','School of Law','Boston','Fall 2027','Awaiting materials'],
  ['Applied Artificial Intelligence','Northeastern University London','London','Fall 2027','Submitted'],
  ['','College of Professional Studies','Toronto','Spring 2027',''],
];
const params = new URLSearchParams(location.search);
const counts = [0,1,2,3,4,5,8,14];
const count = counts.includes(Number(params.get('count') ?? 5)) ? Number(params.get('count') ?? 5) : 5;
const chosen = rows.slice(0,count).findIndex((_,i) => params.get('current') === 'demo-' + (i+1));
const index = chosen < 0 ? Math.min(count-1,1) : chosen;
for (const n of counts) {
  const link = document.createElement('a');
  link.href = '?count=' + n;
  link.textContent = n;
  if (count === n) link.setAttribute('aria-current','page');
  document.querySelector('nav').append(link);
}
document.querySelector('header a').search = location.search;
rows.slice(0,count).forEach(([program,college,campus,term,status],i) => {
  const card = document.querySelector('template').content.firstElementChild.cloneNode(true);
  card.dataset.guid = 'demo-' + (i+1);
  card.querySelector('a').href = '?count=' + count + '&current=' + card.dataset.guid;
  card.querySelector('.apps-program').textContent = program;
  card.querySelector('.application-college').textContent = college;
  card.querySelector('.apps-meta span').textContent = campus;
  card.querySelector('.apps-meta span + span').textContent = term;
  card.querySelector('strong').textContent = status;
  document.querySelector('#apps').append(card);
  if (index === i) {
    document.querySelector('.nu-selector').dataset.current = card.dataset.guid;
    document.querySelector('.nu-application-placeholder h2').textContent = program || 'Graduate application';
  }
});
