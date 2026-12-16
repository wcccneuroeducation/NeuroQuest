export const membraneLesson = {
  id: 'exchange-surface',
  title: 'The alveolar-capillary membrane',
  minutes: 9,
  objectives: [
    'Identify the epithelial, basement membrane and endothelial regions that separate alveolar gas from capillary blood.',
    'Explain how a short diffusion distance supports rapid gas exchange.',
    'Trace oxygen into a red blood cell and explain why carbon dioxide moves in the opposite direction.',
    'Explain why effective gas exchange requires both ventilation and pulmonary blood flow.'
  ],
  topics: [
    ['From airflow to gas exchange', 'In Chapter 1, we followed a breath from the nose through the conducting airways to the alveoli. Ventilation brings oxygen into the alveolus and removes carbon dioxide during expiration. Diffusion transfers oxygen across the exchange barrier into the blood and carbon dioxide in the opposite direction, from blood to alveolar gas. The oxygen in blood can then be transported to the tissues.']
  ],
  revisit: { id: 'arrival', text: 'Revisit Arrival at the alveoli' },
  images: ['exchange-membrane'],
  figureNotes: {
    'exchange-membrane': {
      topics: [
        ['Why is the exchange barrier so thin?', 'Flattened Type I pneumocytes form the thin epithelium covering most of the alveolar surface. The capillary endothelium forms the thin cellular lining of the capillary. The basement membranes support these two layers and are often fused in the thinnest regions. This arrangement shortens the diffusion distance. Type II pneumocytes produce surfactant and help repair the alveolar epithelium.'],
        ['How does oxygen reach haemoglobin?', 'Oxygen dissolves in the alveolar surface liquid, which contains surfactant. It diffuses across the thin exchange barrier into blood plasma, the liquid around the red blood cells. Oxygen then enters a red blood cell and binds reversibly to haemoglobin.'],
        ['Why is blood flow necessary?', 'Pulmonary capillaries bring relatively deoxygenated blood to the exchange surface and carry oxygenated blood away. Continued ventilation refreshes alveolar gas, while blood flow renews the blood available for exchange. Together they help maintain the conditions for continued transfer.'],
        ['Why do oxygen and carbon dioxide move in opposite directions?', 'Each gas diffuses down its own partial pressure gradient. Normally the oxygen partial pressure is higher in alveolar gas than in incoming capillary blood, while the carbon dioxide partial pressure is higher in incoming blood than in alveolar gas. Net transfer can therefore occur in opposite directions at the same time.']
      ],
      featureGrid: {
        title: 'Relating to clinical practice',
        cards: [
          { kind: 'bedside', title: 'Pulmonary fibrosis', paragraphs: ['Thickening of the exchange barrier can increase diffusion distance and impair oxygen transfer.'] },
          { kind: 'bedside', title: 'Pulmonary oedema', paragraphs: ['Interstitial fluid can increase diffusion distance. Fluid entering alveoli can also interfere with ventilation.'] },
          { kind: 'bedside', title: 'Emphysema', paragraphs: ['Destruction of alveolar walls reduces the surface area available for exchange.'] }
        ]
      },
      features: [{
        kind: 'why',
        title: 'Several mechanisms can affect oxygenation',
        paragraphs: ['Changes in diffusion distance and surface area help explain part of the problem. Uneven ventilation and blood flow can also contribute to hypoxaemia. The next lesson looks more closely at diffusion.']
      }]
    }
  },
  practice: './assets/data/activities/alveolar-capillary-membrane.json',
  takeawayAfterPractice: true,
  takeaway: {
    principle: 'Oxygen still has to cross into the blood',
    implications: [
      'Getting oxygen into the alveoli does not guarantee that oxygen will reach the bloodstream. Effective gas exchange requires an available exchange surface, a short diffusion distance, suitable partial pressure gradients and adequate pulmonary blood flow.'
    ]
  },
  check: {
    prompt: 'Why is the alveolar-capillary membrane normally extremely thin?',
    options: [
      ['It creates the pressure difference that moves air into the lungs.', 'Pressure differences drive bulk airflow. The membrane’s thickness affects the distance gas must diffuse after air reaches the alveolus.'],
      ['It gives oxygen and carbon dioxide a short distance to diffuse.', 'The thin epithelium, closely associated basement membranes and thin endothelium minimise the distance between alveolar gas and capillary blood.'],
      ['It creates the opposite directions of oxygen and carbon dioxide transfer.', 'Each gas moves down its own partial pressure gradient. The thin barrier makes transfer more efficient in either direction.']
    ],
    answer: 1
  }
};
