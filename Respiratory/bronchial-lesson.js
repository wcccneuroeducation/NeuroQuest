import { node, svg } from './lab-instruments.js';

const cyan = '#56dcff';
const amber = '#ffbf69';
const ink = '#e4edf8';
const chartStages = [
  [['Trachea'], 1],
  [['Main', 'bronchi'], 1.25],
  [['Smaller', 'bronchi'], 2.2],
  [['Bronchioles'], 6],
  [['Terminal', 'bronchioles'], 22],
  [['Respiratory', 'bronchioles'], 65]
];

export const conductingZone = [
  'The conducting zone extends from the upper airway through the terminal bronchioles. It transports, warms, humidifies and filters inspired gas. This volume forms the anatomical dead space because it does not participate directly in alveolar gas exchange.',
  'Beyond the terminal bronchioles, alveoli begin to appear along the walls of the respiratory bronchioles. This marks the beginning of the respiratory zone.'
];

export const bronchialTakeaway = {
  principle: 'Smaller individual airways, greater combined area',
  implications: [
    'As the airways repeatedly divide, each individual airway becomes narrower. The increasing number of parallel airways provides a much greater combined cross-sectional area.',
    'For a given total volumetric airflow, this reduces mean airflow velocity towards the gas exchange region.',
    'The numerous small airways arranged in parallel normally provide relatively low combined resistance.'
  ]
};

function svgText(text, attrs) {
  const label = svg('text', { fill: ink, ...attrs });
  label.textContent = text;
  return label;
}

export function combinedAirwayArea(count, relativeDiameter) {
  const circleArea = diameter => Math.PI * (diameter / 2) ** 2;
  return count * circleArea(relativeDiameter) / circleArea(1);
}

export function relativeMeanVelocity(relativeArea) {
  return 1 / relativeArea;
}

function areaExample(count, diameter) {
  const tile = node('div', undefined, 'bronchial-area-example');
  const drawing = svg('svg', { viewBox: '0 0 150 150', 'aria-hidden': 'true' });
  const side = Math.sqrt(count);
  const radius = 43 * diameter;
  const step = radius * 2 + 5;
  for (let i = 0; i < count; i++) {
    drawing.append(svg('circle', {
      cx: 75 + (i % side - (side - 1) / 2) * step,
      cy: 75 + (Math.floor(i / side) - (side - 1) / 2) * step,
      r: radius, fill: '#12374d', stroke: cyan, 'stroke-width': 1.7
    }));
  }
  const stats = node('dl');
  for (const [term, value] of [
    ['Number of airways', count],
    ['Individual diameter', Math.round(diameter * 100) + '%'],
    ['Combined area', Math.round(combinedAirwayArea(count, diameter) * 100) + '%']
  ]) {
    const row = node('div');
    row.append(node('dt', term), node('dd', String(value)));
    stats.append(row);
  }
  tile.append(drawing, stats);
  return tile;
}

function velocityGraph() {
  const figure = node('figure', undefined, 'bronchial-graph');
  const stageKey = node('ol', undefined, 'bronchial-graph-stages');
  const plot = svg('svg', { viewBox: '0 0 530 275', role: 'img', 'aria-label': 'Logarithmic chart of illustrative airway area and mean airflow velocity. Area rises from one to 65 times the tracheal value. Velocity falls from one to about one sixty-fifth as area increases.' });
  const x = i => 59 + i * 84;
  const y = value => 122 - 49 * Math.log10(value);
  const yTicks = [.01, .1, 1, 10, 100];
  for (const value of yTicks) {
    const position = y(value);
    plot.append(svg('line', {
      x1: 59, x2: 479, y1: position, y2: position, stroke: '#465c70',
      'stroke-dasharray': value === 1 ? 'none' : '3 4'
    }), svgText(value + '×', { x: 48, y: position + 5, 'text-anchor': 'end', 'font-size': 13 }));
  }
  plot.append(svgText('Relative to trachea · log scale', { x: 59, y: 15, 'font-size': 13 }));
  chartStages.forEach(([lines], i) => {
    lines.forEach((line, row) => plot.append(svgText(line, {
      x: x(i), y: 240 + row * 16, 'text-anchor': 'middle', 'font-size': 12, class: 'bronchial-graph-stage-name'
    })));
    plot.append(svgText(String(i + 1), {
      x: x(i), y: 249, 'text-anchor': 'middle', 'font-size': 21, class: 'bronchial-graph-stage-number'
    }));
    stageKey.append(node('li', lines.join(' ')));
  });
  for (const [color, model] of [[cyan, area => area], [amber, relativeMeanVelocity]]) {
    const points = chartStages.map(([, area], i) => [x(i), y(model(area))]);
    plot.append(svg('polyline', { points: points.join(' '), fill: 'none', stroke: color, 'stroke-width': 2.7, 'stroke-linejoin': 'round' }));
    for (const [cx, cy] of points) plot.append(svg('circle', { cx, cy, r: 3.8, fill: color, stroke: '#000' }));
  }
  const legend = node('ul', undefined, 'bronchial-legend');
  for (const [key, label] of [['area', 'Total cross-sectional area'], ['velocity', 'Mean airflow velocity']]) {
    legend.append(node('li', label, 'bronchial-legend-' + key));
  }
  figure.append(legend, plot, stageKey, node('figcaption', 'Illustrative values at constant total volumetric airflow. Both series are normalised to their own tracheal values.'));
  return figure;
}

export function renderBronchialConcepts() {
  const section = node('section');
  const examples = node('div', undefined, 'bronchial-area-grid');
  for (const [count, diameter] of [[1, 1], [4, .6], [16, .35]]) examples.append(areaExample(count, diameter));
  section.append(
    node('h3', 'Smaller airways, greater total area'),
    node('p', 'Cross-sectional area is the area of the internal opening through which gas can flow. As the bronchial tree divides, individual airways become narrower. Their growing number in parallel gives them a much greater combined cross-sectional area towards the distal lungs.'),
    node('p', 'Imagine a motorway repeatedly dividing into smaller roads. Although each individual road becomes narrower, the combined number of lanes available to traffic increases.'),
    examples,
    node('p', 'Although each individual airway becomes smaller, the increasing number of airways provides a greater combined area through which gas can flow. The examples use circular openings and simplified airway counts and diameters.'),
    node('h3', 'What happens to airflow velocity?'),
    velocityGraph(),
    node('p', 'For a given volume of gas moving through the respiratory system per unit time, increasing the total cross-sectional area reduces the mean velocity of that gas. Volumetric airflow is the amount of gas passing per unit time. Velocity is the speed at which it moves. Gas can move more slowly while the same total volume passes each second.'),
    node('p', 'As air approaches the alveoli, bulk airflow slows and diffusion becomes increasingly important for gas transport.')
  );
  return section;
}

export function renderBronchialPractice(learningFeature) {
  const box = learningFeature(node, {
    kind: 'bedside',
    title: 'Why do patients with COPD struggle to empty their lungs?',
    paragraphs: [
      'In healthy lungs, the many small airways in parallel provide relatively low combined resistance. In COPD, chronic inflammation, airway remodelling and retained secretions can narrow these airways. Loss of elastic recoil and supporting lung tissue makes them more likely to collapse during expiration.',
      'When many airways narrow or collapse, fewer pathways remain available for gas to leave the lungs. Expiratory resistance rises, breathing may take more effort, and the lungs take longer to empty.'
    ]
  });
  const sequence = node('ol', undefined, 'bronchial-clinical-sequence');
  for (const step of ['Small airway narrowing', 'Increased expiratory resistance', 'Slower lung emptying', 'Air trapping', 'Hyperinflation']) sequence.append(node('li', step));
  box.append(sequence, node('p', 'During mechanical ventilation, patients with expiratory airflow obstruction may need more time to exhale. Insufficient expiratory time can cause dynamic hyperinflation and intrinsic PEEP, which is positive pressure remaining in the lungs at the end of expiration.'));
  const source = node('a', 'Clinical reference on expiratory airflow obstruction');
  source.href = 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7652057/';
  const citation = node('p');
  citation.append(source);
  box.append(citation);
  return box;
}
