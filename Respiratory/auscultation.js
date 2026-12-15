import { node, svg } from './lab-instruments.js';
import { questionForm } from './learning-activities.js?v=alveolar-sac';

const chest = 'M158 14H222L226 53Q269 61 309 79Q339 92 350 141L361 322H19L30 141Q41 92 71 79Q110 61 154 53Z';
const lateral = 'M119 24Q144 11 170 24L171 52Q209 69 215 115L222 321H63L66 142Q64 88 111 64Z';
const anteriorUpper = 'M159 88Q119 63 86 116Q58 157 58 218L169 187Q177 119 159 88Z';
const anteriorMiddle = 'M58 218L169 187L172 241Q115 266 62 280Z';
const posteriorUpper = 'M162 87Q121 65 86 116Q64 147 62 176Q116 159 166 144Z';
const posteriorLower = 'M62 176Q116 159 166 144Q182 202 172 287Q122 309 62 291Z';
const lateralMid = 'M103 145Q145 141 185 174L178 222Q142 233 113 252L101 214Z';
const lateralBase = 'M106 252Q145 228 178 222L193 204L196 284Q151 310 104 281Z';

function site(id, x, y, name, region, explanation, shape, transform) {
  return { id, x, y, name, region, explanation, shape, transform };
}

const views = [
  {
    name: 'Anterior chest',
    landmarks: 'Clavicles and sternum',
    sites: [
      site('front-right-upper', 118, 137, 'Right upper anterior', 'Right upper lobe', 'The upper anterior right chest overlies much of the right upper lobe.', anteriorUpper),
      site('front-left-upper', 262, 137, 'Left upper anterior', 'Left upper lobe', 'Compare with the matching right upper anterior site for differences in air entry.', anteriorUpper, 'translate(380 0) scale(-1 1)'),
      site('front-right-middle', 120, 234, 'Right lower anterior', 'Right middle lobe', 'An appropriate right anterolateral site samples the right middle lobe.', anteriorMiddle),
      site('front-left-lingula', 260, 234, 'Left lower anterior', 'Lingula of the left upper lobe', 'The lingula lies anteriorly and laterally on the left.', anteriorMiddle, 'translate(380 0) scale(-1 1)')
    ]
  },
  {
    name: 'Posterior chest',
    landmarks: 'Spine and shoulder blades',
    sites: [
      site('back-left-upper', 123, 117, 'Left upper posterior', 'Left upper lobe', 'The upper posterior chest samples the upper lobe above the oblique fissure.', posteriorUpper),
      site('back-right-upper', 257, 117, 'Right upper posterior', 'Right upper lobe', 'Compare this region with the corresponding left posterior site.', posteriorUpper, 'translate(380 0) scale(-1 1)'),
      site('back-left-lower', 112, 247, 'Left lower posterior', 'Left lower lobe', 'Much of the lower posterior chest overlies the left lower lobe.', posteriorLower),
      site('back-right-lower', 268, 247, 'Right lower posterior', 'Right lower lobe', 'The posterior base is useful for assessing air entry in the right lower lobe.', posteriorLower, 'translate(380 0) scale(-1 1)')
    ]
  },
  {
    name: 'Lateral chest',
    landmarks: 'Axillae and costal margins',
    sites: [
      site('side-right-middle', 99, 186, 'Right anterolateral', 'Right middle lobe', 'A right anterolateral point below the axilla is useful for sampling the right middle lobe.', lateralMid, 'translate(-51 0)'),
      site('side-left-lingula', 281, 186, 'Left anterolateral', 'Lingula of the left upper lobe', 'The lingula is part of the left upper lobe and can be sampled from the left anterolateral chest.', lateralMid, 'translate(431 0) scale(-1 1)'),
      site('side-right-base', 112, 270, 'Right lateral base', 'Right lower lobe', 'Posterolateral listening near the base complements posterior assessment of the lower lobe.', lateralBase, 'translate(-51 0)'),
      site('side-left-base', 268, 270, 'Left lateral base', 'Left lower lobe', 'Compare lateral bases at equivalent levels to identify differences in ventilation.', lateralBase, 'translate(431 0) scale(-1 1)')
    ]
  }
];

const questions = [
  { prompt: 'Where would you listen to predominantly assess the lower lobes? Select one point.', correct: ['back-left-lower', 'back-right-lower', 'side-right-base', 'side-left-base'],
    feedback: 'The lower lobes occupy much of the posterior surface. Posterior basal and posterolateral sites help sample them.', retry: 'Try a lower posterior or posterolateral point. The anterior view mainly samples the upper lobes, right middle lobe and lingula.' },
  { prompt: 'Which region would help assess the right middle lobe? Select one point.', correct: ['front-right-middle', 'side-right-middle'],
    feedback: 'The right middle lobe is best sampled at suitable right anterior or anterolateral sites.', retry: 'Use the patient’s right anterior or anterolateral chest. The middle lobe is predominantly anterior and lateral.' },
  { prompt: 'Why compare corresponding areas on both sides?', answer: 'asymmetry',
    options: [
      { id: 'asymmetry', label: 'To detect differences in regional air entry.' },
      { id: 'identical', label: 'Because all regions normally produce identical sounds.', feedback: 'Sounds vary across the chest. Compare corresponding areas to judge whether a difference is asymmetric.' }
    ], feedback: 'Matching levels and locations helps distinguish asymmetry from normal differences between lung regions.' },
  { prompt: 'Why is anterior auscultation alone insufficient?', answer: 'posterior',
    options: [
      { id: 'posterior', label: 'It may miss abnormalities in posterior and lateral regions.' },
      { id: 'front', label: 'It can assess every lobe equally well.', feedback: 'Much of the lower lobes projects posteriorly, so anterior listening gives incomplete coverage.' }
    ], feedback: 'Use posterior and lateral sites as well as anterior sites to sample the different lobes and compare sides.' }
];

function button(text) {
  return Object.assign(node('button', text), { type: 'button' });
}

function svgText(value, attrs) {
  const text = svg('text', attrs);
  text.textContent = value;
  return text;
}

export function renderAuscultation() {
  const root = node('section', undefined, 'anatomy-viewer auscultation-viewer');
  const viewsBar = node('div', undefined, 'anatomy-controls');
  viewsBar.setAttribute('role', 'group');
  viewsBar.setAttribute('aria-label', 'Chest view');
  const modeBar = node('div', undefined, 'anatomy-controls');
  modeBar.setAttribute('role', 'group');
  modeBar.setAttribute('aria-label', 'Auscultation activity mode');
  const explore = button('Explore sites');
  const practice = button('Practice');
  const next = button('Next question');
  const retry = button('Try again');
  modeBar.append(explore, practice);
  const landmarks = node('p', undefined, 'thoracic-note');
  const drawing = svg('svg', { viewBox: '0 0 380 347', role: 'group', 'aria-label': 'Interactive auscultation sites', class: 'auscultation-drawing' });
  const siteBar = node('div', undefined, 'anatomy-controls');
  siteBar.setAttribute('role', 'group');
  siteBar.setAttribute('aria-label', 'Listening sites');
  const questionPanel = node('div', undefined, 'auscultation-question');
  const feedback = node('div', undefined, 'anatomy-detail auscultation-feedback');
  feedback.setAttribute('aria-live', 'polite');
  const advance = node('div', undefined, 'anatomy-controls');
  advance.append(retry, next);
  let viewIndex = 0;
  let practiceMode = false;
  let questionIndex = 0;
  let selected;
  let correct = false;

  const viewButtons = views.map((view, i) => {
    const control = button(view.name);
    control.addEventListener('click', () => {
      viewIndex = i;
      selected = undefined;
      renderChest();
      if (!practiceMode) feedback.textContent = 'Select a listening site to explore the underlying lobe.';
    });
    viewsBar.append(control);
    return control;
  });

  function selectSite(candidate) {
    selected = candidate;
    renderChest();
    const question = questions[questionIndex];
    if (practiceMode && question.correct) {
      correct = question.correct.includes(candidate.id);
      feedback.textContent = correct ? question.feedback : question.retry;
      next.disabled = !correct;
    } else if (!practiceMode) {
      feedback.replaceChildren(node('strong', candidate.region), node('p', candidate.explanation));
    }
    root.dispatchEvent(new CustomEvent('auscultation-site', { detail: { id: candidate.id, region: candidate.region } }));
  }

  function renderChest() {
    const view = views[viewIndex];
    viewButtons.forEach((control, i) => control.setAttribute('aria-pressed', String(i === viewIndex)));
    landmarks.textContent = view.landmarks;
    const outline = svg('g', { class: 'auscultation-outline' });
    const bones = svg('g', { class: 'auscultation-landmarks' });
    if (viewIndex === 2) {
      outline.append(svg('path', { d: lateral, transform: 'translate(-51 0)' }),
        svg('path', { d: lateral, transform: 'translate(431 0) scale(-1 1)' }));
      bones.append(svg('path', { d: 'M49 112Q81 100 108 127M58 290Q105 299 146 285M331 112Q299 100 272 127M322 290Q275 299 234 285' }));
    } else {
      outline.append(svg('path', { d: chest }));
      bones.append(svg('path', { d: viewIndex === 0
        ? 'M69 89Q124 74 183 101M311 89Q256 74 197 101M190 103V242M65 275Q121 294 181 273M315 275Q259 294 199 273'
        : 'M190 65V299M66 111Q105 85 153 123L131 198Z M314 111Q275 85 227 123L249 198Z' }));
    }
    const highlight = svg('g');
    if (selected) highlight.append(svg('path', { d: selected.shape, transform: selected.transform ?? '', class: 'auscultation-region' }));
    const markers = svg('g');
    const siteButtons = view.sites.map((candidate, i) => {
      const active = selected === candidate;
      const marker = svg('g', {
        class: 'auscultation-site' + (active ? ' is-selected' : ''), role: 'button', tabindex: 0,
        'aria-label': candidate.name, 'aria-pressed': String(active)
      });
      const activate = () => {
        selectSite(candidate);
        drawing.querySelectorAll('.auscultation-site')[i]?.focus();
      };
      marker.addEventListener('click', activate);
      marker.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); activate(); }
      });
      marker.append(svg('circle', { cx: candidate.x, cy: candidate.y, r: 21, class: 'auscultation-site-target' }),
        svg('circle', { cx: candidate.x, cy: candidate.y, r: 13 }),
        svgText(String(i + 1), { x: candidate.x, y: candidate.y, 'text-anchor': 'middle', 'dominant-baseline': 'central' }));
      markers.append(marker);
      const choice = button(`${i + 1}. ${candidate.name}`);
      choice.setAttribute('aria-pressed', String(active));
      choice.addEventListener('click', () => { selectSite(candidate); siteBar.children[i]?.focus(); });
      return choice;
    });
    const sides = svg('g', { class: 'auscultation-sides' });
    sides.append(svgText(viewIndex === 1 ? 'Patient left' : 'Patient right', { x: 91, y: 337, 'text-anchor': 'middle' }),
      svgText(viewIndex === 1 ? 'Patient right' : 'Patient left', { x: 289, y: 337, 'text-anchor': 'middle' }));
    drawing.replaceChildren(outline, highlight, bones, markers, sides);
    siteBar.replaceChildren(...siteButtons);
  }

  function renderMode() {
    selected = undefined;
    correct = false;
    explore.setAttribute('aria-pressed', String(!practiceMode));
    practice.setAttribute('aria-pressed', String(practiceMode));
    const question = questions[questionIndex];
    questionPanel.replaceChildren();
    questionPanel.hidden = !practiceMode;
    advance.hidden = !practiceMode;
    feedback.textContent = practiceMode ? 'Choose an answer to see feedback.' : 'Select a listening site to explore the underlying lobe.';
    const showChest = !practiceMode || Boolean(question.correct);
    for (const display of [viewsBar, landmarks, drawing, siteBar]) {
      display.style.display = showChest ? '' : 'none';
    }
    if (practiceMode) {
      questionPanel.append(node('p', `Question ${questionIndex + 1} of ${questions.length}`, 'practice-meta'));
      if (showChest) questionPanel.append(node('p', question.prompt));
      else questionPanel.append(questionForm(question, (isCorrect, answer) => {
        correct = isCorrect;
        feedback.textContent = isCorrect ? question.feedback : answer.feedback;
        next.disabled = !correct;
        retry.hidden = isCorrect;
      }));
      retry.hidden = true;
      next.disabled = true;
      next.textContent = questionIndex === questions.length - 1 ? 'Finish practice' : 'Next question';
    }
    renderChest();
  }

  explore.addEventListener('click', () => { practiceMode = false; renderMode(); });
  practice.addEventListener('click', () => { practiceMode = true; questionIndex = 0; renderMode(); });
  retry.addEventListener('click', () => { renderMode(); questionPanel.querySelector('input')?.focus(); });
  next.addEventListener('click', () => {
    if (!correct) return;
    if (questionIndex === questions.length - 1) {
      practiceMode = false;
      renderMode();
      feedback.textContent = 'Practice complete. You sampled the lower lobes and right middle lobe and explained why comparing chest regions matters.';
      explore.focus();
      return;
    }
    questionIndex++;
    renderMode();
    questionPanel.tabIndex = -1;
    questionPanel.focus();
  });

  root.append(node('h3', 'Where would you listen?'),
    node('p', 'These sites represent approximate underlying lung regions. Breath sounds can transmit between regions, so compare findings across the chest.'),
    modeBar, questionPanel, viewsBar, landmarks, drawing, siteBar, feedback, advance);
  renderMode();
  return root;
}
