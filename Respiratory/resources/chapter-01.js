const diagram = (source, view, marks, title) => ({ source, view, marks, title });
const mark = (id, name, x, y) => ({ id, name, at: [x, y] });

const head = diagram('pharynx-larynx', null, [
  mark('nasal-cavity', 'Nose and nasal cavity', 14, 9),
  mark('pharynx', 'Pharynx', 87, 24),
  mark('epiglottis', 'Epiglottis', 36, 44),
  mark('vocal-folds', 'Vocal folds', 32, 59),
  mark('larynx', 'Larynx', 38, 74)
], 'Upper airway');
const turbinates = diagram('turbinates', null, [
  mark('middle turbinate', 'Turbinates', 16, 30)
], 'Nasal folds');
const trachea = diagram('trachea', null, [
  mark('trachea', 'Trachea', 18, 34),
  mark('carina', 'Carina', 64, 52),
  mark('right main bronchus', 'Right main bronchus', 13, 60),
  mark('left main bronchus', 'Left main bronchus', 82, 57)
], 'Trachea and main bronchi');
const branching = diagram('bronchial-tree', null, [
  mark('smaller bronchi', 'Smaller bronchi', 61, 65),
  mark('bronchioles', 'Bronchioles', 66, 77),
  mark('terminal bronchioles', 'Representative terminal bronchioles', 63, 93)
], 'Branching airways');
const unit = diagram('alveolar-sac', 0, [
  mark('respiratory', 'Respiratory bronchioles', 17, 17),
  mark('ducts', 'Alveolar ducts', 6, 52),
  mark('sacs', 'Alveolar sacs', 95, 18),
  mark('alveoli', 'Individual alveoli', 95, 43)
], 'Respiratory unit');
const sac = diagram('alveolar-sac', 1, [
  mark('duct', 'Alveolar duct', 11, 23),
  mark('shared', 'Shared airspace', 18, 39),
  mark('alveolus', 'Individual alveolus', 89, 43)
], 'Alveolar sac cutaway');
const wall = diagram('alveolar-sac', 2, [
  mark('type1', 'Type I pneumocyte', 8, 58),
  mark('type2', 'Type II pneumocyte', 89, 63),
  mark('macrophage', 'Alveolar macrophage', 18, 30),
  mark('surfactant', 'Surfactant lining', 92, 40),
  mark('capillary', 'Pulmonary capillary', 11, 88),
  mark('barrier', 'Alveolar-capillary barrier', 46, 96)
], 'Individual alveolus');
const wallQuiz = { ...wall, title: 'Alveolar cutaway', marks: wall.marks.filter(item => ['type1', 'type2', 'macrophage', 'capillary'].includes(item.id)) };
const anterior = diagram('lungs-thoracic', 0, [
  mark('right-upper', 'Right upper lobe', 9, 21),
  mark('right-middle', 'Right middle lobe', 7, 50),
  mark('right-lower', 'Right lower lobe', 8, 78),
  mark('left-upper', 'Left upper lobe', 90, 20),
  mark('left-lower', 'Left lower lobe', 92, 82),
  mark('horizontal', 'Right horizontal fissure', 7, 37),
  mark('right-oblique', 'Right oblique fissure', 7, 65),
  mark('left-oblique', 'Left oblique fissure', 90, 63),
  mark('notch', 'Cardiac notch', 91, 37),
  mark('lingula', 'Lingula (left upper lobe)', 52, 87)
], 'Anterior · patient right on your left');
const posterior = diagram('lungs-thoracic', 1, [
  mark('left-upper', 'Left upper lobe', 7, 25),
  mark('right-upper', 'Right upper lobe', 92, 25),
  mark('left-lower', 'Left lower lobe', 7, 76),
  mark('right-lower', 'Right lower lobe', 92, 76),
  mark('right-oblique', 'Oblique fissure', 94, 51)
], 'Posterior · patient right on your right');
const thorax = diagram('lungs-thoracic', 2, [
  mark('mediastinum', 'Mediastinum', 55, 8),
  mark('heart', 'Heart', 63, 53),
  mark('diaphragm', 'Diaphragm', 66, 85),
  mark('liver', 'Liver', 20, 90)
], 'Within the thorax');
const pleura = diagram('pleural-anatomy', 0, [
  mark('visceral', 'Visceral pleura', 48, 61),
  mark('parietal', 'Parietal pleura', 85, 69),
  mark('cavity', 'Pleural cavity', 69, 91)
], 'Pleural layers · space exaggerated');
const lobeQuiz = { ...anterior, marks: anterior.marks.slice(0, 5) };

const figure = (spec, height = 52) => ({ type: 'figure', spec, height });
const grid = (...items) => ({ type: 'grid', items });
const card = (title, text, graphic) => ({ type: 'card', title, text, graphic });
const note = (title, text) => ({ type: 'note', title, text });
const prose = text => ({ type: 'text', text });
const table = (headers, rows) => ({ type: 'table', headers, rows });
const task = (title, prompt, answer, lines = 2) => ({ type: 'task', title, prompt, answer, lines });
const identify = (title, ...specs) => ({ type: 'identify', title, specs });

export const chapter01 = {
  number: '01',
  title: 'The Journey of a Breath',
  lessonId: 'thoracic-anatomy',
  version: '1.0',
  documents: {
    guide: {
      title: 'Illustrated memory aid',
      description: 'A concise visual revision guide covering the respiratory tract, airflow, alveolar anatomy and thoracic anatomy.',
      filename: '01-journey-of-a-breath.pdf',
      pages: [
        {
          title: 'The respiratory tract',
          lead: 'Follow incoming gas from the nose to the exchange surface.',
          blocks: [
            grid(figure(head, 46), figure(turbinates, 46), figure(trachea, 46)),
            grid(figure(branching, 48), figure(unit, 48)),
            table(['Region', 'What it does'], [
              ['Nose and turbinates', 'Warm, humidify and filter inspired air. Turbinates increase contact with the nasal mucosa.'],
              ['Pharynx and larynx', 'The pharynx conducts gas. The larynx guards the airway through coordinated swallowing, including vocal-fold closure and epiglottic movement.'],
              ['Trachea, carina and bronchi', 'Cartilage supports the trachea. At the carina it divides into the main bronchi, which branch to distribute air.'],
              ['Bronchioles and alveoli', 'Conducting bronchioles distribute gas. Respiratory bronchioles and alveolar ducts lead to sacs where alveoli provide the exchange surface.']
            ]),
            note('Where the zones meet', 'The conducting zone ends at the terminal bronchioles. The respiratory zone starts at respiratory bronchioles, where alveoli first appear along the walls.')
          ]
        },
        {
          title: 'Airflow and airway protection',
          lead: 'Diameter, total area and pressure matter at different scales.',
          blocks: [
            grid(
              card('Laminar airflow', 'Layers move in an orderly pattern. Mean flow follows the pressure difference. In an ideal straight tube, gas is fastest at the centre and slows towards the walls.', 'laminar'),
              card('Turbulent airflow', 'Mixing and eddies can develop at high flows or after a narrowing. Turbulent flow may require more pressure for a given flow.', 'comparison')
            ),
            grid(
              card('Airway diameter and resistance', 'Halving diameter from 8 mm to 4 mm gives 25% of the area and 16× the resistance in an ideal laminar tube. At the same flow, the pressure difference is 16× and mean velocity 4×. At the same pressure difference, flow falls to 1/16 and mean velocity to 1/4.', 'resistance'),
              card('Total area and mean velocity', 'Individual branches become smaller while their combined area grows. At a given total volumetric airflow, larger combined area gives lower mean velocity. Real resistance also depends on parallel pathways, airway length and flow conditions.', 'area')
            ),
            grid(
              card('Airway protection during swallowing', 'The vocal folds close, the larynx elevates and the epiglottis inverts as part of a coordinated swallow. Breathing pauses briefly while the bolus passes into the oesophagus.', 'swallow'),
              card('The mucociliary escalator', 'Mucus traps debris. Coordinated cilia move it towards the pharynx. Artificial airways bypass normal upper-airway humidification, which can make secretions harder to clear.', 'cilia')
            ),
            note('At the bedside', 'Secretions, airway swelling and bronchoconstriction can narrow the passage. In COPD, narrowing or collapse of multiple small airways increases expiratory resistance and slows lung emptying, which can trap gas.')
          ]
        },
        {
          title: 'Arrival at the alveoli',
          lead: 'Respiratory bronchiole → alveolar duct → alveolar sac → individual alveolus.',
          blocks: [
            grid(figure(unit, 47), figure(sac, 47)),
            grid(figure(wall, 76), table(['Structure', 'Function'], [
              ['Type I pneumocyte', 'Flat, thin cell that limits diffusion distance.'],
              ['Type II pneumocyte', 'Produces surfactant and helps repair epithelium.'],
              ['Macrophage', 'Engulfs particles, microorganisms and debris.'],
              ['Surfactant', 'Reduces surface tension and helps stabilise alveoli.'],
              ['Capillary', 'Brings blood close to alveolar gas.'],
              ['Alveolar-capillary barrier', 'Thin interface between alveolar gas and blood.']
            ])),
            note('What supports exchange?', 'A large surface, short diffusion distance, adequate pulmonary perfusion, and stable, moist alveolar surfaces.'),
            note('At the bedside', 'Oedema can increase diffusion distance or fill airspaces. Pneumonia can reduce ventilation to affected regions. In ARDS, barrier injury and surfactant dysfunction can contribute to oedema, collapse and impaired oxygenation.')
          ]
        },
        {
          title: 'The lungs and thoracic anatomy',
          lead: 'The right lung has three lobes. The left has two, with the lingula in the upper lobe.',
          blocks: [
            grid(figure(anterior, 51), figure(posterior, 51)),
            grid(figure(thorax, 51), figure(pleura, 51)),
            note('Why the two sides differ', 'Lobar organisation reflects bronchial branching. The heart sits in the mediastinum and projects to the left, where it is accommodated by the cardiac notch. The liver contributes to the higher right dome of the diaphragm.'),
            note('Pleural surfaces', 'Visceral pleura covers the lung. Parietal pleura lines the chest wall, diaphragm and mediastinum. In health, the pleural cavity is a potential space containing only a thin lubricating film, which allows the surfaces to slide while maintaining mechanical coupling.'),
            note('At the bedside', 'Compare equivalent sites on both sides. Use anterior, posterior and lateral sites. Much of the lower lobes lies posteriorly, while the right middle lobe and lingula are best sampled at appropriate anterior and lateral sites.')
          ]
        }
      ]
    },
    worksheet: {
      title: 'Test yourself',
      description: 'Practise anatomical identification and apply your understanding through clinical reasoning questions.',
      filename: '01-journey-of-a-breath-worksheet.pdf'
    },
    answers: {
      title: 'Answer guide',
      description: 'Review your answers and explore the explanations behind them.',
      filename: '01-journey-of-a-breath-answers.pdf'
    }
  },
  practicePages: [
    {
      title: 'Follow the air',
      lead: 'Identify the numbered leaders, then connect each structure to its role.',
      blocks: [
        identify('A · Upper airway and trachea', head, trachea),
        task('B · Sequence a breath', 'Put these in order from air entry to gas exchange: alveolar duct, main bronchi, nasal cavity, terminal bronchiole, alveolus, trachea, respiratory bronchiole, pharynx, alveolar sac, larynx.', 'Nasal cavity → pharynx → larynx → trachea → main bronchi → terminal bronchiole → respiratory bronchiole → alveolar duct → alveolar sac → alveolus. Additional intermediate branches carry gas between these landmarks.', 3),
        task('C · Identify the zones', 'Where does the conducting zone end and where does the respiratory zone begin? What anatomical change marks the start of the respiratory zone?', 'The conducting zone ends at the terminal bronchioles. The respiratory zone begins at the respiratory bronchioles, where alveoli first appear along the airway walls.', 3),
        { type: 'matching', title: 'D · Match the structure to the function', prompts: ['Turbinates', 'Vocal folds', 'Carina', 'Tracheal cartilage'], choices: ['Helps keep the tracheal lumen open', 'Increases contact with nasal mucosa', 'Closes to help protect the airway during swallowing', 'Marks the split into the main bronchi'], answer: [1, 2, 3, 0] }
      ]
    },
    {
      title: 'Airflow and airway defence',
      lead: 'Distinguish what happens to individual airways from what happens to the whole network.',
      blocks: [
        task('E · Ideal laminar tube comparison', 'A tube narrows from 8 mm to 4 mm. With other conditions fixed, give the new area and resistance relative to the original. If volumetric flow is held constant, what happens to pressure difference and mean velocity?', 'Area falls to 25% (diameter squared). Resistance rises 16× (inverse fourth power). At the same volumetric flow, the pressure difference rises 16× and mean velocity rises 4× because the same flow crosses one quarter of the area.', 6),
        task('F · Change the comparison', 'For the same 8 mm to 4 mm narrowing, keep the pressure difference fixed instead. What happens to volumetric flow and mean velocity in the ideal tube?', 'Flow falls to 1/16. Area falls to 1/4. Mean velocity is flow divided by area, so it falls to 1/4 of the original value.', 5),
        task('G · Work of breathing', 'Why can airway narrowing increase the work of breathing?', 'Narrowing raises resistance. Moving the same airflow can require a larger pressure difference, which may increase the effort needed to breathe.', 4),
        task('H · Distal airflow', 'Why does mean gas velocity normally decrease towards the distal lungs even as individual airways become smaller?', 'The number of parallel airways increases enough to raise their total cross-sectional area. At the same total volumetric flow, a larger combined area means lower mean velocity.', 4),
        task('I · Mucociliary clearance', 'Why can impaired mucociliary clearance increase the risk of respiratory infection?', 'When cilia or mucus transport work less effectively, microorganisms, debris and secretions can remain in the airway. Retention also makes obstruction and mucus plugging more likely.', 4)
      ]
    },
    {
      title: 'At the exchange surface',
      lead: 'Use structure to explain how the alveolus works.',
      blocks: [
        identify('J · Identify four structures', wallQuiz),
        task('K · Compare the epithelial cells', 'What does a type I pneumocyte contribute to gas exchange? Give two roles of a type II pneumocyte.', 'Type I cells form a thin epithelial surface, limiting diffusion distance. Type II cells produce surfactant and contribute to epithelial repair, including replacement of damaged type I cells.', 3),
        task('L · Surfactant and defence', 'How does surfactant help maintain alveolar stability? What do alveolar macrophages remove?', 'Surfactant lowers surface tension, reducing the tendency to collapse and the effort needed to expand alveoli. Macrophages engulf microorganisms, inhaled particles and cellular debris.', 3),
        task('M · Gas exchange can still fail', 'Why can gas exchange be impaired even when air reaches the alveoli? Give one example.', 'Ventilation delivers gas, but blood flow and a working exchange barrier are also needed. For example, oedema can lengthen the diffusion path or occupy airspaces and reduce the surface available for ventilation.', 4)
      ]
    },
    {
      title: 'Lobes, pleura and assessment',
      lead: 'Relate what you see in the illustrations to what you assess at the bedside.',
      blocks: [
        identify('N · Identify the lobes and pleural layers', lobeQuiz, pleura),
        task('O · Pleural coupling', 'What normally lies between the two pleural surfaces? How does it help during breathing?', 'A thin film of pleural fluid lies in the closely opposed potential space. It allows the surfaces to slide and contributes to mechanical coupling between the lungs and chest wall.', 3),
        task('P · Endotracheal tube position', 'Why might an endotracheal tube advanced too far enter the right main bronchus, and which lung could receive less ventilation?', 'The right main bronchus is generally wider, shorter and more vertical. A tube that advances into it can preferentially ventilate the right lung and reduce ventilation to the left lung.', 3),
        task('Q · Listening beyond the front', 'Why is anterior chest auscultation alone insufficient? Which other views help?', 'The lower lobes occupy much of the posterior surface. Posterior and lateral listening samples regions that anterior listening may miss. Compare corresponding sites on both sides to assess asymmetry.', 3)
      ]
    }
  ]
};
