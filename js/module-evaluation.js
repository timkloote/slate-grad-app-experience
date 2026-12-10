(() => {
  const template = document.getElementById('evaluation-card');
  const list = document.getElementById('evaluation-list');
  const search = document.getElementById('evaluation-search');
  const scope = document.getElementById('evaluation-scope');
  const count = document.getElementById('evaluation-count');

  const entries = Object.entries(applicantModules).map(([id, [title]]) => {
    const evaluation = moduleEvaluations[id];
    const article = template.content.firstElementChild.cloneNode(true);
    article.id = id;
    article.querySelector('h2').textContent = title;
    article.querySelector('code').textContent = id;
    for (const field of article.querySelectorAll('[data-field]')) {
      const value = evaluation[field.dataset.field];
      field.parentElement.hidden = !value;
      field.textContent = value || '';
    }
    if (evaluation.sources) {
      const references = article.querySelector('.evaluation-references');
      const modules = document.createElement('ul');
      for (const { name, path } of evaluation.sources) {
        const item = document.createElement('li');
        item.textContent = name;
        item.title = path;
        modules.append(item);
      }
      references.querySelector('dd').append(modules);
      references.hidden = false;
    }
    list.append(article);

    return {
      article,
      scope: evaluation.scope,
      text: article.textContent.toLowerCase(),
    };
  });

  function filter() {
    const query = search.value.trim().toLowerCase();
    let visible = 0;
    for (const entry of entries) {
      const inScope = !scope.value || entry.scope === scope.value ||
        (entry.scope === 'shared' && scope.value !== 'shared');
      entry.article.hidden = !inScope || !entry.text.includes(query);
      if (!entry.article.hidden) visible++;
    }
    count.textContent = visible === 0 ? 'No matching modules' : `${visible} of ${entries.length} modules`;
  }

  search.addEventListener('input', filter);
  scope.addEventListener('change', filter);
  filter();
})();
