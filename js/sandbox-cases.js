(() => {
  const checks = [
    [
      'Compare a submitted file with missing materials, a complete file and an application under review. Confirm that decisions stay hidden until release.',
      'Test conditional admission, a waitlist update, an alternate program and denial. Check what happens when an applicant defers, withdraws or lets an offer expire.',
      'Compare revised and missing awards, deposits due, paid or waived, and registration pending, open or complete.',
    ],
    [
      'Switch among three applications at different stages. Verify that each program retains its own tasks, documents and decision.',
      'Compare US and Canadian campuses. Check eligibility for PAL, I-20 and financial documents separately from credential evaluation. Include a record where international navigation remains visible without an evaluation.',
    ],
    [
      'Test both the standard application and performance-based Fast App. Verify pathway choice, account setup and access to courses. Try both routes on one account if Slate supports it.',
      'Compare missing transcripts, insufficient grades and qualifying coursework. Verify when full degree admission appears.',
    ],
    [
      'Verify direct course enrollment and any deposit without a traditional admission decision. Test transcript status on either side of the proposed 30-day deadline.',
      'Check earned credits, academic standing and completion. Compare applicants with and without eligibility for optional Stack Track continuation.',
    ],
  ];
  document.getElementById('journey-personas').innerHTML = personas.map((name, index) => {
    const count = scenarios.filter(row => row.person === index).length;
    return `<article id="persona-${index}">
      <h2>${name}</h2>
      <ul>${checks[index].map(check => `<li>${check}</li>`).join('')}</ul>
      <p><a href="journeys.html?person=${index}#matrix">View ${count} scenarios</a> · <a href="journey-map-${index}.html">Journey map</a></p>
    </article>`;
  }).join('');
})();
