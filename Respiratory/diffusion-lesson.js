import { node } from './lab-instruments.js';
import { equilibrationGraph, fickModel, gasMixture, molecularModel } from './diffusion-models.js';
import { clinicalViewer, gradientViewer } from './diffusion-illustrations.js';

export const diffusionLesson = {
  id: 'science-of-diffusion',
  title: 'The science of diffusion',
  minutes: 22,
  objectives: [
    'Explain the principles of diffusion.',
    'Distinguish gas concentration from partial pressure.',
    'Explain Dalton’s law and its relevance to respiratory physiology.',
    'Identify the normal oxygen and carbon dioxide partial pressure gradients within the lungs.',
    'Explain the factors affecting diffusion using Fick’s law.',
    'Relate changes in diffusion distance, surface area and partial pressure gradients to clinical conditions.',
    'Recognise how impaired diffusion can contribute to hypoxaemia.'
  ],
  guidance: ['Some of this science may initially seem complicated. You do not need to memorise every equation. Focus on what changes and why. These relationships help explain respiratory disease and the rationale behind clinical interventions.'],
  topics: [
    ['From the exchange barrier to gas transfer', 'In the previous lesson we traced the routes oxygen and carbon dioxide take across the alveolar-capillary membrane. Now we’ll explore why gases move, how quickly their partial pressures change and what can make transfer less effective.']
  ],
  revisit: { id: 'exchange-surface', text: 'Revisit the alveolar-capillary membrane' },
  practice: './assets/data/activities/science-of-diffusion.json',
  takeawayAfterPractice: true,
  takeaway: {
    principle: 'Effective gas exchange depends on more than delivering oxygen to the alveoli.',
    examplesLead: 'Gas transfer is influenced by four factors:',
    examples: ['Available exchange surface area.', 'The distance gases must travel.', 'The partial pressure gradient of each gas.', 'The properties of the gas and the exchange medium.'],
    implications: ['These principles explain how different respiratory diseases can impair gas exchange through different mechanisms.']
  },
  check: {
    prompt: 'A patient with emphysema has enlarged alveolar airspaces. Why can their ability to transfer oxygen into the blood be reduced?',
    options: [
      ['A larger airspace necessarily increases the distance across every surviving exchange barrier.', 'Airspace size and barrier thickness describe different parts of the system. Consider what the lung loses when septa are destroyed.'],
      ['Oxygen must first diffuse from the capillary into the alveolar gas.', 'Oxygen normally moves from alveolar gas to incoming pulmonary capillary blood, down its own partial pressure gradient.'],
      ['Destruction of alveolar walls reduces the available exchange surface area and associated pulmonary capillary bed.', 'The internal walls provide exchange surface and carry capillaries. Losing those walls leaves fewer places for oxygen to enter blood.']
    ],
    answer: 2
  }
};

function section(title, ...children) {
  const root = node('section');
  root.append(node('h3', title), ...children);
  return root;
}

const p = text => node('p', text);
function definitionList(entries) {
  const list = node('dl', undefined, 'diffusion-definitions');
  for (const [term, description] of entries) list.append(node('dt', term), node('dd', description));
  return list;
}

function clinicalTable() {
  const table = node('table', undefined, 'diffusion-comparison');
  const head = table.createTHead().insertRow();
  for (const title of ['Condition', 'Principal change demonstrated', 'Effect on gas exchange']) {
    const header = node('th', title);
    header.scope = 'col';
    head.append(header);
  }
  const body = table.createTBody();
  for (const [condition, change, effect] of [
    ['Normal', 'Large surface area and short diffusion distance', 'Efficient diffusion'],
    ['Pulmonary fibrosis', 'Increased diffusion distance', 'Reduced diffusion capacity'],
    ['Pulmonary oedema', 'Additional fluid and impaired alveolar ventilation', 'Impaired gas exchange'],
    ['Emphysema', 'Reduced surface area and capillary bed', 'Reduced diffusion capacity']
  ]) {
    const row = body.insertRow();
    const header = node('th', condition);
    header.scope = 'row';
    row.append(header, node('td', change), node('td', effect));
  }
  return table;
}

export function renderDiffusionLesson({ takeaway, feature, bronchialLink }) {
  const root = node('div', undefined, 'diffusion-lesson');
  const optional = node('details', undefined, 'learning-feature feature-why');
  optional.append(node('summary', 'Explore the science · Fick’s law and proportional calculations'),
    p('Diffusion rate ∝ (A × D × ΔP) ÷ T. A is exchange area, D is the diffusion coefficient, ΔP is the partial pressure difference and T is diffusion distance.'),
    p('For a fixed gas and exchange medium, the relative rate (%) is 100 × (area ÷ 100) × (gradient ÷ 8 kPa) ÷ relative thickness. At the reference state, all three multipliers equal one.'),
    p('With the other factors held constant, halving area gives 50%, doubling thickness gives 50% and doubling the gradient gives 200%. Combining half the area with double the thickness gives 25%.'));
  const copd = p('Revisit the Chapter 1 discussion in ');
  copd.append(bronchialLink, document.createTextNode('.'));
  root.append(
    section('Understanding diffusion',
      p('Gas molecules move continuously and randomly in all directions. When there are more molecules per unit volume on one side, more molecules cross from that side per unit time. The result is net diffusion down a concentration gradient. Diffusion is passive and requires no cellular ATP.'),
      p('At equilibrium, molecules continue moving in both directions. On average, the opposing rates are equal, so there is no net transfer.'),
      molecularModel(),
      takeaway({ principle: 'Random molecular movement produces net diffusion.', implications: ['More molecules cross from a region of higher concentration than return from a region of lower concentration until the concentrations approach equilibrium.'] })),
    section('Understanding partial pressures',
      p('Atmospheric pressure is the total pressure exerted by the surrounding air. At sea level it is approximately 101.3 kPa. Dry atmospheric air contains approximately 78% nitrogen, 21% oxygen and 1% other gases.'),
      feature({ kind: 'principle', title: 'Dalton’s law', paragraphs: [
        'The total pressure of a gas mixture equals the sum of the partial pressures of its individual gases.',
        'Partial pressure = fractional concentration × total pressure. For dry oxygen at sea level, 0.21 × 101.3 kPa ≈ 21.3 kPa.'
      ] }),
      gasMixture(),
      p('At high altitude, oxygen still makes up about 21% of dry air. Lower atmospheric pressure reduces oxygen partial pressure. At a fixed atmospheric pressure, increasing the fraction of inspired oxygen raises its partial pressure.'),
      definitionList([
        ['Atmospheric PO₂', 'Oxygen in dry environmental air. About 21.3 kPa at sea level.'],
        ['Humidified inspired PO₂', 'At body temperature, fully humidified inspired gas contains water vapour exerting about 6.3 kPa. The dry gases share the remaining pressure, so room-air oxygen contributes about 20.0 kPa at sea level.'],
        ['Alveolar PO₂', 'Oxygen is taken up into blood and carbon dioxide is added to alveolar gas. Alveolar PO₂ is typically around 13.3 kPa at rest on room air at sea level.'],
        ['Arterial PO₂', 'The oxygen partial pressure measured in systemic arterial blood after blood leaving different lung regions mixes. It can be lower than the ideal alveolar or end-capillary value.']
      ]),
      takeaway({ principle: 'Oxygen percentage measures proportion. Oxygen partial pressure also depends on total pressure.', implications: ['The same 21% oxygen provides a lower oxygen partial pressure when atmospheric pressure falls.'] })),
    section('Partial pressure gradients within the lungs',
      p('At rest on room air at sea level, alveolar gas has a PO₂ of about 13.3 kPa and a PCO₂ of 5.3 kPa. Incoming mixed venous blood has a PO₂ of about 5.3 kPa and a PCO₂ of 6.1 kPa.'),
      definitionList([
        ['Oxygen gradient', '13.3 − 5.3 = 8.0 kPa, from alveolus to blood.'],
        ['Carbon dioxide gradient', '6.1 − 5.3 = 0.8 kPa, from blood to alveolus.']
      ]),
      p('Each gas diffuses passively down its own partial pressure gradient. As blood partial pressures approach those in the alveolus, the gradients decrease.'),
      gradientViewer(),
      feature({ kind: 'why', title: 'Why does carbon dioxide diffuse effectively?', paragraphs: ['Carbon dioxide is about 20 times more diffusible than oxygen through biological tissues, largely because it is more soluble. The amount transferred also depends on the driving gradient and the exchange conditions.'] }),
      equilibrationGraph(),
      p('In this resting example, oxygen is close to equilibrium by about 0.25 seconds of a roughly 0.75-second transit. The remaining time is a diffusion reserve. Ideal end-capillary values describe blood leaving this exchange unit. Systemic arterial values reflect blood from many lung regions mixing together.')),
    section('Fick’s law and the factors affecting diffusion',
      p('Gas transfer increases with available surface area, the diffusion coefficient and the partial pressure gradient. It decreases as the diffusion distance increases. Compare one factor at a time to see its effect.'),
      definitionList([
        ['A · Available exchange surface area', 'More surface lets more gas cross at once. The many alveoli introduced in Chapter 1 provide a large total exchange area.'],
        ['T · Diffusion distance', 'A thinner exchange barrier gives molecules a shorter path across the alveolar-capillary membrane.'],
        ['ΔP · Partial pressure gradient', 'A larger pressure difference increases net transfer when the other factors remain constant.'],
        ['D · Diffusion coefficient', 'The gas and the tissue it crosses determine how readily it diffuses. Carbon dioxide’s greater solubility helps it cross more readily than oxygen.']
      ]),
      optional, fickModel()),
    section('Relating to clinical practice', clinicalViewer(), clinicalTable(),
      p('Each example illustrates selected mechanisms. A patient’s oxygenation can also be affected by how ventilation and blood flow are distributed.'),
      node('h4', 'Linking back to COPD'), copd,
      p('Small-airway narrowing increases airflow resistance. Loss of elastic recoil contributes to expiratory flow limitation. Destruction of alveolar walls reduces the surface available for gas exchange. Ventilation brings fresh gas to the alveoli, and diffusion transfers gases across the exchange barrier. The Mechanics of Breathing will return to compliance, recoil and air trapping.'))
  );
  return root;
}
