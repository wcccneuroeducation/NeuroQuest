import { chapters } from './content.js?v=surfactant-stability';
import { renderChapterResources } from './chapter-resources.js';
import { mountAnatomyViewer } from './anatomy-viewer.js?v=membrane-fixed-speed';
import { renderLungComparison, renderPleuralIntro, renderThoracicApplications, thoracicLesson } from './thoracic-lesson.js';
import { bronchialTakeaway, conductingZone, renderBronchialConcepts, renderBronchialPractice } from './bronchial-lesson.js?v=copd-callout';
import { introduction } from './introduction-content.js?v=exchange-membrane';
import { learningFeature, renderIntroduction } from './introduction.js?v=laminar-flow';
import { renderLearningPractice } from './learning-activities.js?v=alveolar-sac';
import { laminarVelocity, renderPhysicsViewer } from './physics-viewer.js?v=stable-laminar-labels';
import { renderAirwayComparison } from './airway-comparison.js';
import { renderAirwayResistance } from './airway-resistance.js?v=pressure-graph';
import { renderRespiratoryLab } from './respiratory-lab.js';
import { diffusionLesson, renderDiffusionLesson } from './diffusion-lesson.js';
import { surfactantLesson, renderSurfactantLesson } from './surfactant-lesson.js';

const groups = [introduction, ...chapters];
const lessons = groups.flatMap((chapter, chapterIndex) =>
  chapter.sections.map((section, sectionIndex) => ({
    ...section, chapter, chapterIndex, sectionIndex
  }))
);
const developed = lessons.filter(lesson => lesson.chapterIndex === 0 || lesson.topics);
const availableMinutes = developed.filter(lesson => lesson.chapterIndex < 2).reduce((total, lesson) => total + lesson.minutes, 0);
const storageKey = 'neuroquest.respiratory.foundations.v1';
const state = loadState();
const nav = document.querySelector('#course-nav');
const toggle = document.querySelector('#toggle');
const chapterList = document.querySelector('#chapters');
const article = document.querySelector('#section');
const paging = document.querySelector('#paging');
const progress = document.querySelector('#module-progress');
const progressText = document.querySelector('#progress-text');
const chapterProgress = element('p', undefined, 'chapter-progress');
const narrowScreen = window.matchMedia('(max-width: 760px)');

function loadState() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    const completed = Array.isArray(stored?.completed) ? stored.completed : [];
    return {
      last: stored?.last,
      completed: new Set(developed.map(lesson => lesson.id).filter(id => completed.includes(id))),
      practice: stored?.practice && typeof stored.practice === 'object' ? stored.practice : {}
    };
  } catch {
    return { completed: new Set(), practice: {} };
  }
}

function saveState() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ last: state.last, completed: [...state.completed], practice: state.practice }));
    return true;
  } catch {
    return false;
  }
}

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function lessonLink(lesson, text = lesson.title, className) {
  const link = element('a', text, className);
  link.href = '#' + lesson.id;
  link.dataset.lesson = lesson.id;
  return link;
}

function callout(title, text, className = 'callout') {
  const box = element('aside', undefined, className);
  box.append(element('h3', title), element('p', text));
  return box;
}

function figure(spec) {
  const container = element('figure');
  if (spec.physics) {
    const mount = element('div', 'Loading airflow illustration…', 'physics-loading');
    const caption = element('figcaption', spec.caption);
    container.append(mount, caption);
    loadPhysicsFigure(spec, mount, caption);
    return container;
  }
  const placeholder = element('div', undefined, 'figure-placeholder');
  placeholder.style.setProperty('--ratio', spec.aspectRatio.replace(':', ' / '));
  if (spec.available) {
    placeholder.append(element('span', 'Loading ' + spec.title.toLowerCase() + '…'));
  } else placeholder.append(
    element('span', 'Illustration planned · ' + spec.id),
    element('strong', spec.title),
    element('span', spec.description),
    element('span', spec.filename + ' · ' + spec.aspectRatio)
  );
  const image = element('img');
  image.alt = spec.alt;
  image.hidden = true;
  const caption = element('figcaption', spec.caption);
  container.append(placeholder, image, caption);
  if (spec.available) image.addEventListener('error', () => {
    placeholder.replaceChildren(element('p', 'This illustration could not be loaded.'));
  });
  function loadStaticImage() {
    image.addEventListener('load', () => {
      image.hidden = false;
      placeholder.hidden = true;
    }, { once: true });
    image.src = './assets/images/' + encodeURIComponent(spec.filename);
  }
  if (spec.viewer) mountAnatomyViewer(spec.viewer, image, placeholder, caption, feature =>
    learningFeature(element, feature, 'h4')
  ).catch(loadStaticImage);
  else loadStaticImage();
  return container;
}

async function loadPhysicsFigure(spec, mount, caption) {
  try {
    const response = await fetch(spec.physics);
    if (!response.ok) throw new Error('Physics illustration data unavailable');
    const config = await response.json();
    if (!mount.isConnected) return;
    const flowViewer = { 'airway-comparison': renderAirwayComparison, 'airway-resistance': renderAirwayResistance }[config.type];
    const viewer = flowViewer
      ? flowViewer(config, element, spec.alt, laminarVelocity)
      : renderPhysicsViewer({ ...config, alt: spec.alt }, element);
    mount.replaceWith(viewer);
    caption.textContent = config.caption ?? spec.caption;
  } catch {
    mount.textContent = 'The airflow illustration could not be loaded.';
  }
}

function knowledgeCheck(check, title = 'Knowledge check') {
  const form = element('form', undefined, 'check');
  const choices = element('fieldset');
  choices.append(element('legend', check.prompt));
  check.options.forEach(([label], index) => {
    const option = element('label', undefined, 'option');
    const input = element('input');
    input.type = 'radio';
    input.name = 'answer';
    input.value = index;
    input.required = true;
    option.append(input, element('span', label));
    choices.append(option);
  });
  const submit = element('button', 'Check answer', 'action');
  submit.type = 'submit';
  const feedback = element('div');
  feedback.setAttribute('role', 'status');
  form.append(element('h3', title), choices, submit, feedback);
  form.addEventListener('change', () => feedback.replaceChildren());
  form.addEventListener('submit', event => {
    event.preventDefault();
    const answer = Number(new FormData(form).get('answer'));
    const message = answer === check.answer ? 'Correct. ' : 'Try again. ';
    feedback.replaceChildren(element('p', message + check.options[answer][1], 'feedback'));
  });
  return form;
}

function setNavigation(open) {
  toggle.setAttribute('aria-expanded', String(open));
  nav.hidden = !open;
}

function updateProgress(current) {
  progress.max = developed.length;
  progress.value = state.completed.size;
  progressText.textContent = state.completed.size + ' of ' + developed.length;
  const firstChapter = developed.filter(lesson => lesson.chapter === chapters[0]);
  chapterProgress.textContent = firstChapter.filter(lesson => state.completed.has(lesson.id)).length + ' of ' + firstChapter.length + ' sections complete';
  chapterList.querySelectorAll('a').forEach(link => {
    const lesson = lessons.find(item => item.id === link.dataset.lesson);
    const status = state.completed.has(lesson.id) ? ' · Complete' : '';
    link.textContent = lesson.title + status;
    if (lesson === current) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

function completionControl(lesson) {
  const actions = element('div', undefined, 'actions');
  const button = element('button', undefined, 'action primary');
  const status = element('span', undefined, 'completion');
  status.setAttribute('role', 'status');
  const refresh = () => {
    const complete = state.completed.has(lesson.id);
    button.setAttribute('aria-pressed', String(complete));
    button.textContent = complete ? 'Mark as incomplete' : 'Mark as complete';
    status.textContent = complete ? 'Lesson complete' : (lesson.practice ? 'Lesson incomplete' : '');
  };
  button.addEventListener('click', () => {
    if (state.completed.has(lesson.id)) state.completed.delete(lesson.id);
    else state.completed.add(lesson.id);
    const saved = saveState();
    updateProgress(lesson);
    refresh();
    if (!saved) status.textContent += (status.textContent ? ' · ' : '') + 'Progress is available for this visit only.';
  });
  refresh();
  actions.append(button, status);
  return actions;
}

function renderLesson(lesson, illustrations, moveFocus) {
  const index = lessons.indexOf(lesson);
  const isIntroduction = lesson.chapterIndex === 0;
  const title = element('h2', lesson.heading ?? lesson.title);
  title.id = 'section-title';
  title.tabIndex = -1;
  const kind = lesson.minutes ? lesson.minutes + ' min reading' : '2 min reading · Chapter preview';
  const section = isIntroduction
    ? 'Introduction · 0.' + (lesson.sectionIndex + 1)
    : 'Chapter ' + lesson.chapterIndex + ' · ' + lesson.chapter.title +
      ' · Section ' + (lesson.sectionIndex + 1) + ' of ' + lesson.chapter.sections.length;
  article.replaceChildren(element('p', section + ' · ' + kind, 'meta'), title);
  if (isIntroduction) {
    article.append(renderIntroduction(lesson, {
      element, availableMinutes, renderImage: id => illustrations.has(id) ? figure(illustrations.get(id)) : null
    }));
  } else {
    renderChapterContent(lesson, illustrations);
  }

  paging.replaceChildren();
  if (index > 0) paging.append(lessonLink(lessons[index - 1], 'Previous · ' + lessons[index - 1].title, 'action'));
  const next = lessons[index + 1];
  if (next) {
    const label = isIntroduction ? (next.chapterIndex === 0 ? 'Continue' : 'Begin the Journey') : 'Next · ' + next.title;
    const link = lessonLink(next, label, 'action primary next');
    if (isIntroduction) {
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        state.completed.add(lesson.id);
        saveState();
        updateProgress(lesson);
      });
    }
    paging.append(link);
  }
  updateProgress(lesson);
  if (moveFocus) {
    if (narrowScreen.matches) setNavigation(false);
    title.focus();
  }
}

function renderChapterContent(lesson, illustrations) {
  const objectives = learningFeature(element, {
    kind: 'objective', title: lesson.objectives ? 'Learning objectives' : 'Learning objective',
    paragraphs: lesson.objectives ? [] : [lesson.objective]
  });
  if (lesson.objectives) {
    const list = element('ul');
    list.append(...lesson.objectives.map(objective => element('li', objective)));
    objectives.append(list);
  }
  article.append(objectives);
  if (lesson.guidance) article.append(learningFeature(element, {
    kind: 'guidance', title: 'A note before we begin', paragraphs: lesson.guidance
  }));

  if (lesson.topics) {
    lesson.topics.forEach(([heading, description]) => {
      article.append(element('h3', heading), element('p', description));
    });
    if (lesson.principle) article.append(learningFeature(element, { kind: 'principle', title: 'Key principle', paragraphs: [lesson.principle] }));
  } else {
    const list = element(lesson.ordered ? 'ol' : 'ul');
    lesson.plan.forEach(topic => list.append(element('li', topic)));
    article.append(element('h3', 'Planned content'), list);
  }

  const isThoracic = lesson.id === thoracicLesson.id;
  if (lesson.revisit) {
    const previous = lessons.find(section => section.id === lesson.revisit.id);
    if (previous) {
      const link = element('p');
      link.append(lessonLink(previous, lesson.revisit.text));
      article.append(link);
    }
  }
  if (isThoracic) article.append(renderLungComparison(), element('h3', 'Explore the lungs'));
  if (lesson.bronchialTree) article.append(renderBronchialConcepts(), element('h3', 'Journey through the bronchial tree'));
  for (const id of lesson.images ?? []) {
    if (isThoracic && id === 'pleural-anatomy') article.append(renderPleuralIntro());
    if (illustrations.has(id)) article.append(figure(illustrations.get(id)));
    const notes = lesson.figureNotes?.[id];
    if (notes) {
      for (const [heading, text] of notes.topics) article.append(element('h3', heading), element('p', text));
      if (notes.science) {
        const details = element('details', undefined, 'learning-feature feature-why');
        const summary = element('summary', 'Explore the science');
        summary.append(element('span', 'Optional deeper understanding', 'optional-science-note'));
        details.append(summary, ...notes.science.map(text => element('p', text)));
        article.append(details);
      }
      if (notes.featureGrid) {
        const cards = element('div', undefined, 'alveolar-feature-grid');
        cards.append(...notes.featureGrid.cards.map(card => learningFeature(element, card, 'h4')));
        article.append(element('h3', notes.featureGrid.title), cards);
      }
      for (const feature of notes.features ?? []) article.append(learningFeature(element, feature));
      if (notes.previous) {
        const previous = lessons.find(section => section.id === notes.previous.id);
        if (previous) {
          const link = element('p');
          link.append(lessonLink(previous, notes.previous.text));
          article.append(link);
        }
      }
      if (notes.reflection) article.append(renderReflection(notes.reflection));
      if (notes.takeaway) article.append(renderEssentialTakeaway(notes.takeaway));
    }
  }
  if (isThoracic) article.append(renderThoracicApplications(learningFeature));
  if (lesson.id === diffusionLesson.id) {
    article.append(renderDiffusionLesson({
      takeaway: renderEssentialTakeaway,
      feature: config => learningFeature(element, config),
      bronchialLink: lessonLink(lessons.find(section => section.id === 'bronchi'), 'Bronchi and bronchioles')
    }));
  }
  if (lesson.id === surfactantLesson.id) {
    article.append(renderSurfactantLesson({
      figure: id => figure(illustrations.get(id)),
      link: (id, label) => lessonLink(lessons.find(section => section.id === id), label),
      takeaway: renderEssentialTakeaway,
      feature: config => learningFeature(element, config)
    }));
  }
  if (!lesson.takeaway) {
    for (const feature of lesson.features ?? []) article.append(learningFeature(element, feature));
  }
  if (lesson.reflection) article.append(renderReflection(lesson.reflection));
  if (lesson.science) {
    const optional = element('details', undefined, 'learning-feature feature-why');
    const toggle = element('summary', 'Explore the science');
    toggle.append(element('span', 'Optional deeper understanding', 'optional-science-note'));
    optional.append(toggle);
    for (const [heading, paragraphs] of lesson.science) {
      optional.append(element('h4', heading), ...paragraphs.map(text => element('p', text)));
    }
    for (const extension of [lesson.scienceExtension, lesson.deeper]) {
      if (!extension) continue;
      const [heading, text] = extension;
      const detail = element('details');
      detail.append(element('summary', heading), element('p', text));
      optional.append(detail);
    }
    article.append(optional);
  } else if (lesson.deeper) {
    const details = element('details', undefined, 'learning-feature feature-why');
    const summary = element('summary', 'Explore the science · ' + lesson.deeper[0]);
    const icon = element('span', '?', 'feature-icon');
    icon.setAttribute('aria-hidden', 'true');
    summary.prepend(icon);
    details.append(summary, element('p', lesson.deeper[1]));
    article.append(details);
  }
  if (lesson.takeaway) {
    if (!lesson.takeawayAfterPractice) article.append(renderEssentialTakeaway(lesson.takeaway));
    for (const feature of lesson.features ?? []) article.append(learningFeature(element, feature));
  }
  if (lesson.bronchialTree) {
    const airflow = lessons.find(section => section.id === 'airflow');
    const revisit = element('p');
    revisit.append(lessonLink(airflow, 'Revisit the Science of Airflow'));
    article.append(
      element('h3', 'Why don’t smaller airways create greater overall resistance?'),
      element('p', 'Narrowing an individual airway increases its resistance. The bronchial tree has many small airways arranged in parallel, giving gas multiple pathways. Together they normally offer relatively low resistance, even though each individual airway is narrow.'),
      element('p', 'The increase in combined cross-sectional area explains why mean velocity falls at a given total flow. Combined resistance also depends on which pathways are in parallel, the length and dimensions of the airways, and how gas flows through them. A simple model for a single tube cannot predict resistance through the whole tree.'),
      revisit,
      element('h3', 'Conducting and respiratory zones'),
      ...conductingZone.map(text => element('p', text)),
      renderEssentialTakeaway(bronchialTakeaway),
      renderBronchialPractice(learningFeature)
    );
  } else if (lesson.clinical) {
    article.append(learningFeature(element, {
      kind: 'bedside', title: lesson.plan ? 'Planned clinical application' : 'Clinical relevance', paragraphs: [lesson.clinical]
    }));
  }
  if (lesson.practice && lesson.transition) article.append(renderTransition(lesson.transition));
  if (lesson.summary) article.append(element('h3', lesson.practice ? 'In Summary' : 'In summary'), element('p', lesson.summary));
  if (lesson.practice) {
    const practice = element('div');
    article.append(practice);
    loadPractice(lesson, practice);
  }
  if (lesson.lab) {
    const lab = element('div');
    article.append(lab);
    loadPractice(lesson, lab, 'lab');
  }
  if (lesson.takeawayAfterPractice) article.append(renderEssentialTakeaway(lesson.takeaway));
  if (lesson.checks) {
    article.append(element('h3', 'Knowledge check'));
    lesson.checks.forEach((check, index) => article.append(knowledgeCheck(check, 'Question ' + (index + 1))));
  } else if (lesson.check) article.append(knowledgeCheck(lesson.check));
  if (lesson.formative) {
    const reflection = element('details', undefined, 'learning-feature feature-think');
    reflection.append(element('summary', 'Think It Through'), knowledgeCheck(lesson.formative, 'Try it'));
    article.append(reflection);
  }
  if (lesson.activities?.length) {
    const activity = element('section', undefined, 'planned');
    const list = element('ul');
    lesson.activities.forEach(item => list.append(element('li', item)));
    activity.append(element('h3', 'Planned interactive activities'), list);
    article.append(activity);
  }
  if (lesson.sectionIndex === lesson.chapter.sections.length - 1 && (lesson.chapter.resources || lesson.chapter.memoryAid)) {
    article.append(lesson.chapter.resources
      ? renderChapterResources(element, lesson.chapter.resources)
      : callout('Downloadable memory aid · Planned', lesson.chapter.memoryAid, 'planned'));
  }
  if (lesson.transition && !lesson.practice) article.append(renderTransition(lesson.transition));
  if (lesson.topics) article.append(completionControl(lesson));
}

function renderEssentialTakeaway({ principle, analogy, examplesLead, examples, implications, illustration }) {
  const box = element('aside', undefined, 'callout learning-feature feature-think essential-takeaway');
  const heading = element('h3');
  const icon = element('span', '💡', 'feature-icon');
  icon.setAttribute('aria-hidden', 'true');
  heading.append(icon, document.createTextNode('Essential takeaway'));
  box.append(heading, element('p', principle, 'takeaway-principle'));
  if (analogy) box.append(element('p', analogy));
  if (illustration) {
    const image = element('img');
    image.className = 'takeaway-illustration';
    image.src = illustration.src;
    image.alt = illustration.alt;
    box.append(image);
  }
  if (examples?.length) {
    if (examplesLead) box.append(element('p', examplesLead));
    const list = element('ul');
    list.append(...examples.map(text => element('li', text)));
    box.append(list);
  }
  box.append(...implications.map(text => element('p', text)));
  return box;
}

function renderTransition({ paragraphs, topics }) {
  const transition = element('section', undefined, 'intro-transition lesson-transition');
  const list = element('ul');
  list.append(...topics.map(topic => element('li', topic)));
  transition.append(element('h3', 'Next: The Science of Airflow'),
    ...paragraphs.map(text => element('p', text)), list);
  return transition;
}

async function loadPractice(lesson, container, kind = 'practice') {
  container.replaceChildren(element('p', 'Loading learning activities…'));
  try {
    const response = await fetch(lesson[kind]);
    if (!response.ok) throw new Error('Learning activity data unavailable');
    const config = await response.json();
    if (!container.isConnected) return;
    const record = state.practice[lesson.id] ??= {};
    const storageNotice = element('p', undefined, 'practice-meta');
    storageNotice.setAttribute('role', 'status');
    const onSave = () => {
      if (!saveState()) storageNotice.textContent = 'Practice progress is available for this visit only.';
    };
    const panels = kind === 'lab'
      ? [renderRespiratoryLab(config, record.lab ??= {}, onSave)]
      : renderLearningPractice(config, record, onSave);
    container.replaceChildren(...panels, storageNotice);
  } catch {
    if (!container.isConnected) return;
    const retry = element('button', 'Retry loading activities', 'action');
    retry.type = 'button';
    retry.addEventListener('click', () => loadPractice(lesson, container, kind));
    container.replaceChildren(element('p', 'The activities could not be loaded.'), retry);
  }
}

function renderReflection({ question, paragraphs }) {
  const reflection = element('details', undefined, 'learning-feature feature-think lesson-reflection');
  const label = element('summary');
  const icon = element('span', '↳', 'feature-icon');
  icon.setAttribute('aria-hidden', 'true');
  label.append(icon, document.createTextNode('Think It Through'), element('strong', question, 'reflection-question'));
  reflection.append(label, ...paragraphs.map(text => element('p', text)));
  return reflection;
}

async function start() {
  const response = await fetch('./image-manifest.json?v=surfactant-stability');
  if (!response.ok) throw new Error('Image manifest failed to load');
  const illustrations = new Map((await response.json()).map(spec => [spec.id, spec]));
  groups.forEach((chapter, index) => {
    const group = element('section', undefined, 'chapter');
    const list = element('ul');
    lessons.filter(lesson => lesson.chapter === chapter).forEach(lesson => {
      const item = element('li');
      item.append(lessonLink(lesson));
      list.append(item);
    });
    const heading = index ? index + '. ' + chapter.title + (chapter.sections.every(section => section.plan) ? ' · Preview' : '') : chapter.title;
    group.append(element('h2', heading));
    if (chapter === chapters[0]) group.append(chapterProgress);
    group.append(list);
    chapterList.append(group);
  });
  toggle.addEventListener('click', () => setNavigation(nav.hidden));
  setNavigation(!narrowScreen.matches);

  let current;
  function navigate(moveFocus) {
    const requested = location.hash.slice(1);
    // The skip link uses a real document anchor and should leave the lesson alone.
    if (requested === 'lesson' && current) return;
    const lesson = lessons.find(item => item.id === requested) ??
      lessons.find(item => item.id === state.last) ?? lessons[0];
    if (requested !== lesson.id && requested !== 'lesson') history.replaceState(null, '', '#' + lesson.id);
    state.last = lesson.id;
    saveState();
    renderLesson(lesson, illustrations, moveFocus);
    current = lesson;
  }

  window.addEventListener('hashchange', () => navigate(true));
  navigate(false);
}

start().catch(() => {
  const title = element('h2', 'The module could not load');
  title.id = 'section-title';
  article.replaceChildren(title, element('p', 'Open this project through a local web server and reload the page. Check that image-manifest.json is available alongside index.html.'));
});
