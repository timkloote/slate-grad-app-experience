(() => {
  const gaps = document.getElementById('slate-gaps-list');
  const { snapshotDate, mappedActiveParts, views } = slateModuleGaps;
  // Candidate destinations only. The original audit counts stay unchanged.
  const candidates = {
    'Main View': {
      23: [28, 'US financial documents'], 24: [3, 'Canada financial documents'],
      29: [13, 'Financial award'], 30: [3, 'Canada PAL'], 32: [18, 'Registration'],
      48: [17, 'Enrollment deposit'], 49: [17, 'Enrollment deposit'],
      72: [3, 'Study permit'], 73: [3, 'Study permit'], 121: [2, 'Upload Materials'],
      128: [77, 'Stack Track'], 129: [47, 'Pathway qualification'],
    },
    'Enrollment Module': { 3: [15, 'Enrollment confirmation'] },
    Options: { 3: [14, 'Offer reply'] },
    Transactions: { 4: [20, 'Withdrawal'], 8: [48, 'Performance-based offer decline'] },
  };
  let gapCount = 0;
  for (const [view, parts] of Object.entries(views)) {
    const group = document.createElement('details');
    const heading = document.createElement('summary');
    heading.textContent = `${view} (${parts.length})`;
    const modules = document.createElement('ol');
    for (const { order, name } of parts) {
      const item = document.createElement('li');
      item.value = order;
      item.textContent = name;
      const candidate = candidates[view]?.[order];
      if (candidate) {
        const [id, label] = candidate;
        const link = document.createElement('a');
        link.href = scenarioUrl(id);
        link.textContent = label;
        item.append(' · Verify fit with ', link);
      }
      modules.append(item);
    }
    gapCount += parts.length;
    group.append(heading, modules);
    gaps.append(group);
  }
  document.getElementById('slate-gaps-summary').textContent =
    `${gapCount} of ${mappedActiveParts} mapped parts marked active in the audit, using the ${snapshotDate} clone export mappings.`;
})();
