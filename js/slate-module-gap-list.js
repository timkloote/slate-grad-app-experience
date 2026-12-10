(() => {
  const gaps = document.getElementById('slate-gaps-list');
  const { snapshotDate, mappedActiveParts, views } = slateModuleGaps;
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
      modules.append(item);
    }
    gapCount += parts.length;
    group.append(heading, modules);
    gaps.append(group);
  }
  document.getElementById('slate-gaps-summary').textContent =
    `${gapCount} of ${mappedActiveParts} mapped parts marked active in the audit, using the ${snapshotDate} clone export mappings.`;
})();
