const icons = {
  objective: '◎',
  principle: '◇',
  why: '?',
  bedside: '+',
  think: '↳'
};

export function learningFeature(element, { kind, title, paragraphs }, headingTag = 'h3') {
  const box = element('aside', undefined, 'callout learning-feature feature-' + kind);
  const heading = element(headingTag);
  const icon = element('span', icons[kind], 'feature-icon');
  icon.setAttribute('aria-hidden', 'true');
  heading.append(icon, document.createTextNode(title));
  box.append(heading, ...paragraphs.map(text => element('p', text)));
  return box;
}

export function learningObjectives(element, objectives) {
  const section = element('section');
  const list = element('ul');
  list.append(...objectives.map(objective => element('li', objective)));
  section.append(element('h3', 'Learning objectives'),
    element('p', 'By the end of the respiratory foundations module, you should be able to:'), list);
  return section;
}

export function learningJourney(element, journey) {
  const section = element('section');
  const list = element('ol', undefined, 'learning-journey');
  for (const { title, question, status } of journey) {
    const item = element('li');
    item.append(element('strong', title));
    if (status) item.append(element('span', status, 'journey-status'));
    item.append(element('div', question));
    list.append(item);
  }
  section.append(element('h3', 'Your learning journey'), list);
  return section;
}

function pathway(element) {
  const panel = element('aside', undefined, 'intro-pathway');
  panel.append(element('h3', 'A simplified physiological overview'));
  const routes = [
    ['oxygen', 'Oxygen towards the tissues', ['Atmosphere', 'Airways', 'Alveoli', 'Bloodstream', 'Body tissues']],
    ['carbon', 'Carbon dioxide towards the atmosphere', ['Body tissues', 'Bloodstream', 'Alveoli', 'Airways', 'Atmosphere']]
  ];
  for (const [kind, label, stages] of routes) {
    const list = element('ol', undefined, 'pathway-steps pathway-' + kind);
    for (const [index, stage] of stages.entries()) {
      const item = element('li');
      if (index) {
        const arrow = element('span', '→', 'pathway-arrow');
        arrow.setAttribute('aria-hidden', 'true');
        item.append(arrow);
      }
      item.append(element('span', stage));
      list.append(item);
    }
    panel.append(element('h4', label), list);
  }
  return panel;
}

export function renderIntroduction(lesson, { element, renderImage, availableMinutes }) {
  const content = element('div', undefined, 'intro-content' + (lesson.closing && !lesson.processes ? ' intro-foreword' : ''));
  if (lesson.subtitle) content.append(element('p', lesson.subtitle, 'intro-subtitle'));
  content.append(...lesson.paragraphs.map(text => element('p', text)));

  if (lesson.journey) {
    content.append(learningJourney(element, lesson.journey), learningObjectives(element, lesson.objectives));
    content.append(element('h3', 'How to use this programme'), element('p', lesson.howTo));
    const features = element('div', undefined, 'intro-features');
    for (const feature of lesson.features) {
      features.append(learningFeature(element, { ...feature, paragraphs: [feature.description] }, 'h4'));
    }
    const [minimum, maximum] = lesson.plannedMinutes;
    content.append(features, element('p',
      'Provisional estimate for the completed module: ' + minimum + '–' + maximum +
      ' minutes. Current Introduction and Chapter 1 reading: about ' + availableMinutes + ' minutes.',
      'intro-timing'));
  }

  if (lesson.processes) {
    content.append(pathway(element), element('h3', 'Four fundamental processes'));
    const sequence = element('ol', undefined, 'intro-processes');
    lesson.processes.forEach(({ title, paragraphs, image }, index) => {
      const item = element('li', undefined, 'intro-process process-' + index);
      item.append(element('h4', title), ...paragraphs.map(text => element('p', text)));
      const illustration = renderImage(image);
      if (illustration) item.append(illustration);
      sequence.append(item);
    });
    content.append(sequence, learningFeature(element, {
      kind: 'bedside', title: 'At the Bedside', paragraphs: lesson.clinical
    }));
  }

  if (lesson.closing) {
    const closing = element('p', lesson.closing, lesson.processes ? 'intro-transition' : 'intro-final');
    content.append(closing);
  }
  return content;
}
