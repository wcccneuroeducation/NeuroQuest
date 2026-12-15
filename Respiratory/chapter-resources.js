export function renderChapterResources(element, chapter) {
  const section = element('section', undefined, 'chapter-resources');
  const list = element('div', undefined, 'chapter-resource-list');
  for (const [key, resource] of Object.entries(chapter.documents)) {
    const card = element('div', undefined, 'chapter-resource-card');
    const actions = element('div', undefined, 'actions chapter-resource-actions');
    const query = new URLSearchParams({ chapter: chapter.number, doc: key });
    const view = element('a', 'View resource', 'action primary');
    view.href = './resources/resource.html?' + query;
    view.setAttribute('aria-label', 'View resource: ' + resource.title);
    const print = element('a', 'Print / Save as PDF', 'action');
    print.href = view.href + '&print=1';
    print.target = '_blank';
    print.rel = 'noopener';
    print.setAttribute('aria-label', 'Print / Save as PDF: ' + resource.title);
    actions.append(view, print);
    if (resource.filename) {
      const pdf = element('a', 'Download PDF', 'action');
      pdf.href = './resources/output/pdf/' + encodeURIComponent(resource.filename);
      pdf.download = resource.filename;
      pdf.setAttribute('aria-label', 'Download PDF: ' + resource.title);
      actions.append(pdf);
    }
    card.append(element('h4', resource.title), element('p', resource.description), actions);
    list.append(card);
  }
  section.append(element('h3', 'Chapter ' + Number(chapter.number) + ' – Revision and learning resources'),
    element('p', 'Consolidate your understanding of respiratory anatomy and the journey of a breath using these printable learning resources.'), list);
  return section;
}
