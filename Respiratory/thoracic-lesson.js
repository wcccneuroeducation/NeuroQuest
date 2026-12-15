import { renderAuscultation } from './auscultation.js';
import { node } from './lab-instruments.js';

export const thoracicLesson = {
  id: 'thoracic-anatomy',
  title: 'The lungs and thoracic anatomy',
  minutes: 10,
  objective: 'Identify the five lung lobes and major fissures, explain right–left differences, relate the lungs to the heart and diaphragm, distinguish the pleural layers, and explain why a respiratory assessment includes the posterior and lateral chest.',
  objectives: [
    'Identify the five lobes and the major fissures, and explain how the right and left lungs differ.',
    'Describe how the lungs sit in relation to the heart, diaphragm and surrounding thoracic structures.',
    'Distinguish visceral pleura from parietal pleura.',
    'Relate lobar anatomy to regional respiratory assessment and explain why anterior auscultation alone is incomplete.'
  ],
  topics: [
    ['Zooming back out', 'Throughout this chapter, we have followed a breath from the nose through progressively smaller airways to the alveoli. Now we can zoom back out to see how the airways and alveoli are organised within the lungs and how the lungs sit within the thorax. This anatomy helps us understand respiratory assessment, the distribution of lung disease and the mechanics of breathing.'],
    ['The right and left lungs', 'Fissures divide the lungs into lobes. The right lung is generally wider and shorter, and the liver beneath the right hemidiaphragm contributes to its higher position. The left lung is generally narrower to accommodate the heart. The lingula is part of the left upper lobe and is broadly comparable to the right middle lobe. The asymmetry reflects differences in embryological bronchial branching and the arrangement of surrounding organs.']
  ],
  images: ['lungs-anterior', 'pleural-anatomy'],
  practice: './assets/data/activities/thoracic-anatomy.json',
  checks: [
    {
      prompt: 'Why is posterior chest auscultation particularly important?',
      options: [
        ['The right middle lobe occupies most of the posterior chest.', 'The right middle lobe lies predominantly anteriorly and laterally.'],
        ['Much of the posterior lung surface is formed by the lower lobes.', 'The lower lobes occupy a substantial proportion of the posterior surface. Listening only anteriorly can miss abnormalities in these regions.'],
        ['Air only enters the lungs through their posterior surfaces.', 'Air reaches all lobes through the branching bronchial tree. The listening position changes which regions are sampled most directly.']
      ],
      answer: 1
    },
    {
      prompt: 'Which arrangement allows the healthy lungs to move smoothly with the chest wall?',
      options: [
        ['Visceral and parietal pleura lie closely together with a thin lubricating film of fluid.', 'The smooth, closely opposed surfaces slide during breathing and help couple the lungs to the chest wall.'],
        ['A wide layer of air separates the two pleural surfaces.', 'Air in the pleural cavity can disrupt the mechanical coupling between the lung and chest wall.'],
        ['Both pleural layers line the chest wall and leave the lung uncovered.', 'Visceral pleura covers the lung. Parietal pleura lines the thoracic cavity, including the diaphragm.']
      ],
      answer: 0
    }
  ],
  takeaway: {
    principle: 'Lobar and pleural anatomy guide respiratory assessment',
    implications: [
      'The right lung contains three lobes and the left lung contains two. Their shape and position reflect the organisation of the airways and surrounding thoracic organs.',
      'Knowing where the lobes lie helps clinicians assess different chest regions and recognise abnormalities in regional ventilation.',
      'Visceral pleura covers the lungs, while parietal pleura lines the thoracic cavity. The closely opposed surfaces slide smoothly during breathing and help couple the lungs to the chest wall.'
    ]
  }
};

export function renderLungComparison() {
  const table = node('table', undefined, 'thoracic-comparison');
  table.append(node('caption', 'Right and left lung comparison'));
  const head = node('thead');
  const header = node('tr');
  for (const value of ['Feature', 'Right lung', 'Left lung']) {
    const cell = node('th', value);
    cell.scope = 'col';
    header.append(cell);
  }
  head.append(header);
  const body = node('tbody');
  const rows = [
    ['Lobes', 'Upper, middle and lower', 'Upper and lower'],
    ['Fissures', 'Horizontal and oblique', 'Oblique'],
    ['Shape', 'Generally wider and shorter, above the higher right hemidiaphragm', 'Generally narrower, with a cardiac notch'],
    ['Anterior and lateral region', 'Right middle lobe', 'Lingula, part of the upper lobe']
  ];
  for (const [title, right, left] of rows) {
    const row = node('tr');
    const term = node('th', title);
    term.scope = 'row';
    row.append(term, node('td', right), node('td', left));
    body.append(row);
  }
  table.append(head, body);
  return table;
}

export function renderPleuralIntro() {
  const section = node('section');
  section.append(node('h3', 'Organisation within the lungs'),
    node('p', 'Each lobe is subdivided into bronchopulmonary segments. Each segment receives its own segmental bronchus and pulmonary arterial branch. This helps explain why an obstruction, infection or collapse may affect a particular region.'),
    node('h3', 'Pleura and pleural cavity'),
    node('p', 'Visceral pleura covers the outside of the lung and extends into its fissures. Parietal pleura lines the inside of the chest wall, diaphragm and mediastinal surfaces.'),
    node('p', 'The pleural cavity is the potential space between the two membranes. A thin film of pleural fluid allows the surfaces to slide during breathing and helps keep the lungs mechanically coupled to the chest wall.'));
  return section;
}

export function renderThoracicApplications(learningFeature) {
  const section = node('section');
  const cards = node('div', undefined, 'thoracic-clinical-cards');
  const applications = [
    ['Right main bronchus intubation', 'The right main bronchus is generally wider, shorter and more vertical. An endotracheal tube advanced too far may enter it and reduce ventilation to the left lung.'],
    ['Aspiration', 'Main bronchus anatomy and patient position influence where aspirated material travels. Either lung can be affected.'],
    ['Lobar collapse', 'A bronchial obstruction may reduce ventilation in the region it supplies and contribute to atelectasis.'],
    ['Pneumonia', 'Infection and consolidation can affect a particular lobe or region. Lobar anatomy helps relate examination findings to its position.'],
    ['Pneumothorax', 'Air entering the pleural cavity disrupts lung–chest wall coupling and can cause the lung to collapse partly or completely. The mechanics of breathing chapter returns to this.']
  ];
  for (const [title, text] of applications) cards.append(learningFeature(node, { title, kind: 'bedside', paragraphs: [text] }, 'h4'));
  section.append(
    learningFeature(node, {
      kind: 'bedside',
      title: 'Why does lung anatomy matter at the bedside?',
      paragraphs: [
        'The upper lobes occupy much of the upper anterior chest, while the lower lobes occupy much of the posterior chest. Appropriate anterior and lateral sites help assess the right middle lobe and lingula.',
        'Compare corresponding areas on both sides to identify asymmetry in air entry. Include anterior, posterior and lateral regions so abnormalities behind or to the side of the chest are less likely to be missed.'
      ]
    }),
    renderAuscultation(), node('h3', 'Additional clinical applications'), cards
  );
  return section;
}
