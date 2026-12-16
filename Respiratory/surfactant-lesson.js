import { node } from './lab-instruments.js';
import { breathingCycle, interconnectedAlveoli, surfaceTensionModel } from './surfactant-models.js';

export const surfactantLesson = {
  id: 'surfactant',
  title: 'Surfactant and alveolar stability',
  minutes: 14,
  objectives: [
    'Explain what surface tension is and why it exists within the alveoli.',
    'Identify Type II pneumocytes as the source of pulmonary surfactant.',
    'Explain how surfactant reduces surface tension.',
    'Describe how surface tension and radius affect pressure difference in Laplace’s law.',
    'Explain how surfactant contributes to alveolar stability during expiration.',
    'Relate surfactant dysfunction and alveolar collapse to impaired gas exchange.',
    'Recognise how these principles apply to atelectasis, ARDS and neonatal respiratory distress syndrome.'
  ],
  guidance: ['You do not need to memorise every equation. Focus on how changing surface tension or radius affects the pressure difference in the model, and how that relationship helps explain what happens in the lungs.'],
  topics: [
    ['Why do alveoli need surfactant?', 'The earlier lessons showed why gas exchange depends on a large, thin exchange surface. Air has to reach that surface and the alveoli have to remain adequately inflated. The liquid lining contributes to inward recoil, and surfactant reduces that contribution.']
  ],
  practice: './assets/data/activities/surfactant.json',
  takeawayAfterPractice: true,
  takeaway: {
    principle: 'Pulmonary surfactant reduces surface tension at the alveolar air–liquid interface.',
    implications: [
      'This makes the lungs easier to inflate, reduces the work of breathing and helps maintain alveolar stability, particularly at lower lung volumes.',
      'When surfactant function is impaired, alveoli are more prone to collapse. This reduces the amount of aerated lung available for gas exchange.',
      'The same principle helps explain atelectasis, ARDS, changes in lung compliance and why positive pressure can support alveolar inflation.'
    ]
  },
  check: {
    prompt: 'Why does pulmonary surfactant help maintain alveolar stability during expiration?',
    options: [
      ['The molecules spread farther apart as surface area decreases.', 'During expiration, the shrinking surface brings the molecules closer together.'],
      ['The molecules pack more closely as surface area decreases, reducing surface tension and helping resist collapse.', 'A more closely packed surfactant film lowers surface tension at smaller alveolar volumes, reducing inward recoil from the liquid lining.'],
      ['The smaller radius alone reduces the pressure difference at constant surface tension.', 'In the spherical model, a smaller radius increases the pressure difference if tension stays constant. Surfactant lowers the tension as the surface compresses.']
    ],
    answer: 1
  }
};

const p = text => node('p', text);
function section(title, ...content) {
  const wrapper = node('section');
  wrapper.append(node('h3', title), ...content);
  return wrapper;
}

function steps(items) {
  const list = node('ol', undefined, 'surfactant-chain');
  list.append(...items.map(text => node('li', text)));
  return list;
}

function source(title, href) {
  const link = node('a', title);
  link.href = href;
  return link;
}

export function renderSurfactantLesson({ figure, link, takeaway, feature }) {
  const root = node('div', undefined, 'surfactant-lesson diffusion-lesson');
  const previous = node('p');
  previous.append('Revisit ', link('arrival', 'Arrival at the alveoli'), ', ',
    link('exchange-surface', 'The alveolar-capillary membrane'), ' and ', link('science-of-diffusion', 'The science of diffusion'), '.');
  const science = node('details', undefined, 'learning-feature feature-why');
  science.append(node('summary', 'Explore the science · Laplace’s law'),
    p('P = 2T / r. P is the pressure difference that balances surface tension, T is surface tension and r is the radius of the idealised spherical interface.'),
    p('Relative to the larger alveolus, the model uses P ÷ P₍ref₎ = (T ÷ T₍ref₎) ÷ (r ÷ r₍ref₎). At constant tension, equal radii give 1.0, half the reference radius gives 2.0, and a quarter gives 4.0. If both tension and radius halve, the two changes cancel and the relative pressure difference is 1.0.'),
    p('P here is the pressure difference across an idealised air–liquid interface. Total airway pressure and lung tissue elasticity require a fuller model.'),
    source('The biophysical function of pulmonary surfactant', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11213971/'));
  const diffusion = node('p');
  diffusion.append('Revisit the exchange area and diffusion distance factors in ', link('science-of-diffusion', 'The science of diffusion'), '.');
  const references = node('details', undefined, 'learning-feature feature-why');
  references.append(node('summary', 'Clinical references'),
    ...[
      ['Acute respiratory distress syndrome · Review', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8248927/'],
      ['Neonatal respiratory distress syndrome · NCBI Bookshelf', 'https://www.ncbi.nlm.nih.gov/books/NBK560779/'],
      ['Alveolar tension · NCBI Bookshelf', 'https://www.ncbi.nlm.nih.gov/books/NBK539825/']
    ].map(([title, url]) => { const item = node('p'); item.append(source(title, url)); return item; }));

  root.append(previous,
    section('Understanding surface tension',
      p('A very thin film of liquid covers the inside of each alveolus. Water molecules attract one another through cohesive forces, including hydrogen bonding. At the boundary with air, this cohesion creates surface tension, which tends to minimise the liquid surface area.'),
      p('Surface tension helps explain why water forms rounded droplets and beads on some surfaces. Washing-up liquid lowers the surface tension of water so it can spread more easily. In an alveolus, surface tension contributes to inward recoil and increases the pressure needed to expand the airspace.'),
      surfaceTensionModel(),
      takeaway({ principle: 'Surface tension pulls the alveolar surface inward.', implications: ['It takes more pressure to expand an airspace against higher surface tension. The airspace is also more prone to collapse.'] })),
    section('Pulmonary surfactant',
      p('Type I pneumocytes form the thin exchange lining. Type II pneumocytes produce and secrete pulmonary surfactant, a mixture rich in phospholipids and proteins. Select the Type II pneumocyte in the individual alveolus to find its location.'),
      figure('surfactant-type-ii'),
      p('Surfactant phospholipids are amphipathic. Each molecule has a hydrophilic head that interacts with water and hydrophobic tails that avoid water. At the air–liquid interface the heads interact with the surface liquid and the tails face the alveolar air. This arrangement lowers surface tension.'),
      figure('surfactant'),
      node('h4', 'Why surfactant matters'),
      p('Lower surface tension reduces the pressure needed to inflate the lungs. This improves compliance, the ease with which the lungs expand, and reduces the work of breathing. It also helps keep alveoli stable and less prone to collapse. Chapter 3 returns to lung compliance.')),
    section('Laplace’s law and alveolar stability',
      p('For an idealised spherical air–liquid interface, the pressure difference needed to balance surface tension is proportional to the tension and inversely proportional to the radius. At constant tension a smaller sphere requires a greater pressure difference. Halving the radius doubles it.'),
      science, interconnectedAlveoli(),
      feature({ kind: 'why', title: 'From the model to real alveoli', paragraphs: [
        'Real alveoli have irregular shapes and share walls with their neighbours. Surrounding lung tissue supports them. Lung volume, tissue elasticity and this shared support, called alveolar interdependence, affect how they behave.',
        'Surfactant helps stabilise alveoli, although pressures can vary and collapse can still occur. Use the relationship to compare the effects of radius and surface tension in the model.'
      ] })),
    section('Inspiration and expiration', breathingCycle(),
      p('Inspiration increases surface area and spreads the molecules farther apart. Surface tension generally rises relative to the compressed state. Expiration brings the molecules closer together as surface area falls, lowering surface tension.'),
      takeaway({ principle: 'Surfactant helps keep alveoli stable at lower lung volumes.', implications: ['Its effect on surface tension becomes especially important as the surface compresses during expiration.'] })),
    section('At the bedside · Atelectasis',
      p('Atelectasis is loss of aeration with loss of volume in part of the lung. In emphysema, destruction of alveolar walls leaves larger airspaces. Atelectasis can develop through reduced lung expansion, airway obstruction, external compression or surfactant dysfunction.'),
      figure('atelectasis'),
      p('Collapse reduces the effective aerated surface available for gas exchange. If blood continues through a region with little ventilation, it contributes to ventilation–perfusion mismatch. If the region receives no ventilation and blood still flows through it, this is intrapulmonary shunting.'), diffusion),
    section('At the bedside · ARDS',
      p('Acute respiratory distress syndrome (ARDS) involves widespread inflammatory lung injury and impaired gas exchange. Injury is heterogeneous, so relatively aerated regions can sit next to fluid-filled or collapsed regions. The illustration represents inflammatory cells as neutrophils.'),
      figure('surfactant-ards'),
      node('h4', 'One pathway from inflammatory injury to impaired exchange'),
      steps(['Alveolar epithelial and endothelial injury', 'Increased permeability and inflammatory oedema', 'Surfactant dysfunction and potentially reduced production', 'Increased surface tension', 'Alveolar instability and collapse', 'Reduced aerated lung volume and compliance', 'Impaired gas exchange and increased work of breathing']),
      p('Protein-rich alveolar fluid can interfere with surfactant already present, and injury to Type II pneumocytes can reduce production. Surfactant dysfunction contributes alongside other mechanisms. Fluid can increase diffusion distance, collapse reduces effective exchange area, and continued perfusion of non-ventilated regions can cause shunting.'),
      p('This uneven pattern matters during mechanical ventilation. Some regions can regain aeration while pressure may overdistend the relatively open regions. Later lessons cover recruitment, PEEP and ARDS management.')),
    section('At the bedside · Neonatal respiratory distress syndrome',
      p('Premature infants may produce too little surfactant because their lungs are immature. Higher surface tension can make inflation harder, reduce compliance and contribute to collapse, increased work of breathing and impaired gas exchange. Replacement surfactant can be given in appropriate neonatal circumstances. In adult ARDS, surfactant dysfunction occurs within a more complex inflammatory injury.')),
    section('Introduction to positive pressure',
      p('CPAP means continuous positive airway pressure. PEEP means positive end-expiratory pressure, the pressure maintained at the end of expiration. Positive pressure can help preserve end-expiratory inflation and restore aeration in recruitable regions, increasing the lung available for gas exchange.'),
      p('Positive pressure supports inflation mechanically. Surfactant acts at the air–liquid interface. Some collapsed regions cannot be recruited, and excessive pressure can overdistend lung tissue and contribute to injury. Chapter 3 develops these ideas.'), references)
  );
  return root;
}
