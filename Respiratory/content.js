import { turbinateContent } from './turbinate-content.js';

export const chapters = [
  {
    title: 'The Journey of a Breath',
    memoryAid: 'Trace the respiratory tract and match each region to its main function.',
    sections: [
      {
        id: 'nose', title: 'Nose and nasal cavity', minutes: 9,
        objective: 'Explain how nasal anatomy conditions inspired air and what changes when that route is bypassed.',
        topics: [
          ['The first part of the airway', 'Air enters through the nostrils, passes through the nasal cavity and reaches the nasopharynx. The septum divides the cavity. The turbinates are curved projections from its lateral walls that increase the mucosal surface area and shape the channels through which air passes.'],
          ['Warming, humidifying and filtering', 'Blood vessels close to the mucosal surface supply heat, and water evaporates from the moist lining into the incoming air. Coarse hairs near the nostrils catch larger particles. Mucus traps other particles and cilia move mucus towards the pharynx, where it can be swallowed.'],
          ['Geometry changes the flow', 'Air speeds up through narrow regions and changes direction around curves. Jets, recirculation and sometimes local turbulence redistribute air, depending on anatomy and inspiratory flow. This mixing can bring more incoming air into contact with warm, moist mucosa. Mouth breathing bypasses the nasal passages. The mouth and downstream airways still condition air, with less contribution from the nasal surfaces.'],
          ['More than an entrance', 'The turbinates create curved channels and increase the surface available for heat and moisture exchange. Together, nasal geometry, vascular supply and the moist lining warm, humidify and partially filter inspired air. The same geometry that supports air conditioning also contributes to airway resistance.']
        ],
        principle: 'Heat and water transfer depend on the available surface area and how the moving air contacts it.',
        clinical: 'An endotracheal tube bypasses the upper airway. Artificial humidification replaces moisture normally added upstream and helps limit the drying and thickening of airway secretions.',
        summary: 'The nasal cavity uses its shape, blood supply and mucosal lining to prepare air for the lower respiratory tract.',
        images: ['respiratory-tract', 'nasal-cavity', 'turbinates'],
        figureNotes: { turbinates: turbinateContent },
        transition: { paragraphs: turbinateContent.transition, topics: turbinateContent.preview },
        "features": [
          {
            "kind": "why",
            "title": "Understanding the Why",
            "paragraphs": [
              "Why isn't the nasal cavity simply a straight tube?",
              "A straight tube would provide a relatively direct route for inspired air.",
              "However, the curved internal structures of the nasal cavity increase the available mucosal surface area and influence the way air moves through it.",
              "Changes in airflow direction, local velocity and mixing influence the interaction between inspired air and the mucosal surfaces.",
              "This supports the warming, humidification and filtration of inspired air.",
              "The shape of the nasal cavity therefore reflects its function.",
              "We will explore the scientific principles governing airflow in the next section."
            ]
          },
          {
            "kind": "principle",
            "title": "Key Principle",
            "paragraphs": [
              "Anatomical structure influences physiological function.",
              "The geometry of an airway affects how air moves through it, whilst the characteristics of its lining influence what happens to that air during its journey."
            ]
          },
          {
            "kind": "bedside",
            "title": "At the Bedside",
            "paragraphs": [
              "What happens when we bypass the nose?",
              "An endotracheal tube or tracheostomy bypasses the normal nasal air conditioning mechanisms.",
              "Inspired gas therefore no longer receives the same warming, humidification and filtration normally provided by the upper airway.",
              "Without adequate humidification, airway secretions may become thicker and more difficult to clear, potentially contributing to airway obstruction.",
              "This is why appropriate humidification is an important consideration when caring for patients with artificial airways.",
              "We will return to this principle when exploring artificial airways and mechanical ventilation."
            ]
          }
        ],
        "reflection": {
          "question": "Why might a patient with a blocked nose find breathing more difficult?",
          "paragraphs": [
            "Swelling of the nasal mucosa reduces the available airway cross-sectional area.",
            "This can increase resistance to airflow, meaning that a greater pressure difference may be required to achieve the same airflow.",
            "The patient may therefore experience increased breathing effort or compensate by breathing through the mouth.",
            "We will explore the relationship between airway dimensions, airflow and resistance in the next section."
          ]
        },
        activities: ['Respiratory tract sequencing'],
        check: {
          prompt: 'Why does an intubated patient need artificial humidification?',
          options: [
            ['The tube bypasses the upper airway that normally adds moisture.', 'The tube bypasses the mucosal surfaces that normally warm and humidify inspired air.'],
            ['Positive pressure removes water from the blood.', 'The relevant change is the route that inspired gas takes. The tube bypasses the upper airway mucosa.'],
            ['The alveoli stop making surfactant during intubation.', 'Surfactant helps stabilise alveoli. Humidification replaces moisture normally added higher in the airway.']
          ], answer: 0
        }
      },
      {
        id: 'airflow', title: 'The science of airflow', minutes: 7,
        objective: 'Predict how narrowing and changing flow affect the pressure needed to move air.',
        topics: [
          ['What drives air movement?', 'Air flows down a pressure gradient. Flow rate is volume per unit time, while velocity is the speed of the gas. At a fixed volume flow through a single passage, a smaller cross-sectional area means higher average velocity. Resistance describes the pressure drop needed to achieve a given flow.'],
          ['Laminar, transitional and turbulent flow', 'In laminar flow, gas moves in orderly layers, with friction arising from gas viscosity. In turbulent flow, irregular fluctuations and eddies mix the gas, and inertia and gas density become more important. Transitional flow can show features of both. Branches, bends and changes in calibre can disturb the flow. Real airways can have different flow patterns at different points in the same breath.'],
          ['What Poiseuille’s law can explain', 'For steady, fully developed laminar flow in a straight, rigid circular tube, resistance is proportional to viscosity and tube length and inversely proportional to the fourth power of radius. Halving radius gives sixteen times the resistance in this model. Maintaining the same flow then takes sixteen times the pressure drop. Branching, deformable airways and artificial tubes with disturbed flow can behave differently.']
        ],
        principle: 'At fixed flow, higher resistance requires a greater pressure drop. At fixed pressure drop, higher resistance reduces flow.',
        deeper: ['Reynolds number', 'Reynolds number compares inertial and viscous effects. For a circular tube it is gas density × mean velocity × diameter ÷ dynamic viscosity. Higher values favour flow instability, though geometry and unsteady breathing affect when transition occurs. Use this relationship to reason about flow rather than memorising a threshold.'],
        clinical: 'Bronchospasm constricts airway smooth muscle. Oedema makes the wall thicker, and secretions occupy space within the lumen. Each can reduce the effective radius. During mechanical ventilation, a smaller endotracheal tube or higher inspiratory flow can increase the pressure drop across the tube. Flow may be transitional or turbulent, so the fourth-power model cannot predict the pressure drop at the bedside.',
        summary: 'Narrowing changes velocity and resistance. The flow pattern determines how pressure and flow are related.',
        images: ['laminar-flow', 'turbulent-flow', 'airway-narrowing'],
        activities: ['Laminar versus turbulent airflow demonstration', 'Adjustable airway diameter and resistance'],
        check: {
          prompt: 'In an ideal tube with steady laminar flow, why does maintaining flow after narrowing require a larger pressure drop?',
          options: [
            ['The gas becomes more viscous as the radius falls.', 'The model holds gas viscosity constant. The change in resistance comes from the smaller radius.'],
            ['Resistance rises steeply as radius falls.', 'The model scales resistance with the inverse fourth power of radius. A larger pressure drop is needed to maintain flow.'],
            ['Flow remains constant at the same pressure regardless of radius.', 'At a fixed pressure drop the flow would fall as resistance rises.']
          ], answer: 1
        }
      },
      {
        id: 'larynx', title: 'Pharynx and larynx', minutes: 4,
        objective: 'Explain how swallowing protects the shared airway and why aspiration can occur.',
        topics: [
          ['A shared passage', 'Air from the nose and mouth travels through the pharynx. Its lower regions also carry swallowed food and liquid. The larynx sits at the entrance to the trachea, while food and liquid normally continue into the oesophagus.'],
          ['Protection during swallowing', 'Breathing briefly pauses while the larynx elevates and moves forwards, the vocal folds close and the epiglottis inverts. These coordinated movements help direct the bolus away from the airway. During breathing the vocal folds separate so air can pass.']
        ],
        principle: 'Airway protection depends on coordinated movement, sensation and a protective cough response.',
        clinical: 'Reduced alertness or impaired swallowing can disrupt closure or timing. Aspiration occurs when material passes below the vocal folds. Impaired airway sensation may leave aspiration without an obvious cough.',
        summary: 'The larynx protects a shared passage through coordinated closure and reopening.',
        images: ['pharynx-larynx'],
        check: {
          prompt: 'Why can aspiration occur without coughing in a patient with impaired airway sensation?',
          options: [
            ['Reduced sensation may blunt the protective cough.', 'Material can pass below the vocal folds without triggering a noticeable cough.'],
            ['Material must reach the stomach before a cough can start.', 'Airway receptors can trigger a cough when material enters the airway. Reduced sensation can impair this response.']
          ], answer: 0
        }
      },
      {
        id: 'trachea', title: 'Trachea', minutes: 4,
        objective: 'Connect tracheal support and mucus clearance to the effects of an artificial airway.',
        topics: [
          ['A supported airway', 'The trachea extends from the larynx to the carina, where it divides into the main bronchi. C-shaped cartilage rings help keep the lumen open. The membranous posterior wall lies next to the oesophagus and contains trachealis smooth muscle, which can narrow the lumen during cough.'],
          ['Two routes for clearance', 'The mucociliary escalator carries mucus and trapped material towards the pharynx. Cough provides a faster clearance mechanism. After an inspiration, pressure can build behind a closed glottis, and opening it creates a high expiratory flow that can dislodge secretions. The carina is sensitive to mechanical stimulation.']
        ],
        principle: 'Airway patency depends on both structural support and clearance of material from the lumen.',
        clinical: 'An endotracheal tube changes glottic closure and can impair effective cough and secretion clearance. Suction can remove retained secretions from the artificial airway. Contact near the carina can provoke coughing.',
        summary: 'Cartilage maintains patency while cilia and cough move material out of the trachea.',
        images: ['trachea'],
        check: {
          prompt: 'Why can secretions accumulate despite a patent endotracheal tube?',
          options: [
            ['The tube increases ciliary transport towards the pharynx.', 'A patent lumen allows airflow, but secretion transport and cough can still be impaired.'],
            ['The tube interferes with an effective cough and normal clearance.', 'Air can still flow through the tube while altered cough and mucus transport leave secretions behind.']
          ], answer: 1
        }
      },
      {
        id: 'bronchi', title: 'Bronchi and bronchioles', minutes: 5,
        objective: 'Explain how branching influences airflow and identify the contribution of the conducting zone to dead space.',
        topics: [
          ['From two bronchi to many bronchioles', 'The right main bronchus is generally wider, shorter and more vertical than the left. Both divide into smaller bronchi and then bronchioles. Bronchi have cartilaginous support. Bronchioles lack cartilage, and smooth muscle in their walls can alter calibre.'],
          ['The area of all branches matters', 'Each successive airway is generally smaller, but the branches multiply. Their combined cross-sectional area increases considerably towards the periphery. Flow splits among parallel pathways, so average gas velocity falls as the aggregate cross-section grows. Parallel pathways also explain why the many small airways can have low combined resistance in healthy lungs.'],
          ['Conducting zone and dead space', 'The conducting zone ends at the terminal bronchioles. Gas in these passages is transported and conditioned, with negligible exchange across their walls. This volume is anatomical dead space. The respiratory zone begins at the respiratory bronchioles, where alveoli first appear along the airway walls.']
        ],
        principle: 'Reason about the area and resistance of the entire parallel network as well as the diameter of individual branches.',
        clinical: 'Bronchospasm can narrow many pathways, and secretions may partially obstruct individual branches. Uneven narrowing changes how ventilation is distributed. The greater vertical alignment of the right main bronchus can favour passage of an aspirated object to the right, although position and anatomy matter.',
        summary: 'Branching increases total cross-sectional area, slows gas and divides flow among parallel pathways.',
        images: ['bronchial-tree', 'cross-sectional-area'],
        check: {
          prompt: 'Why does average gas velocity fall in distal airways even though each branch is smaller?',
          options: [
            ['The total area of the many parallel branches is larger.', 'The delivered flow is shared over a larger combined cross-sectional area.'],
            ['The radius of each branch increases.', 'Individual branches are generally smaller. Their number increases enough to enlarge the combined area.']
          ], answer: 0
        }
      },
      {
        id: 'arrival', title: 'Arrival at the alveoli', minutes: 4,
        objective: 'Trace the transition into the respiratory zone and distinguish bulk flow from diffusion.',
        topics: [
          ['The end of the journey', 'Terminal bronchioles lead into respiratory bronchioles. These open into alveolar ducts, whose walls are lined by alveolar openings. At the ends of ducts, groups of alveoli open into shared spaces in alveolar sacs.'],
          ['Two ways gases move', 'Bulk airflow carries the gas mixture down a pressure gradient through the conducting airways. In the distal lung the much greater total area slows bulk gas movement, and diffusion becomes increasingly important over short distances. Each gas diffuses down its own partial pressure gradient. Across the alveolar-capillary membrane, oxygen normally moves into blood and carbon dioxide into the alveolar gas.']
        ],
        principle: 'Bulk flow delivers fresh gas to the respiratory zone. Diffusion transfers individual gases across short distances.',
        clinical: 'Air can move through an open conducting airway while exchange at the alveoli is impaired. Fluid in an alveolus, for example, can reduce available exchange surface and increase the distance over which gases must diffuse.',
        summary: 'Ventilation brings air towards the exchange surface. Effective gas exchange also depends on the membrane and blood flow.',
        images: ['alveolar-sac'],
        check: {
          prompt: 'Why can gas exchange be impaired even when air reaches the distal lung?',
          options: [
            ['Bulk airflow guarantees diffusion once the gas arrives.', 'Delivery of gas and transfer across the membrane are separate processes.'],
            ['The exchange surface or its blood supply can be compromised.', 'Gas transfer also depends on the available surface, diffusion distance, gradients and pulmonary perfusion.']
          ], answer: 1
        }
      }
    ]
  },
  {
    title: 'Gas Exchange',
    memoryAid: 'Recall the factors governing diffusion and alveolar stability.',
    sections: [
      {
        id: 'exchange-surface', title: 'The alveolar-capillary membrane',
        objective: 'Relate the structure of the alveolar-capillary interface to efficient gas transfer.',
        plan: ['Alveolar wall, type I pneumocytes and the thin exchange barrier', 'Type II pneumocytes and alveolar macrophages', 'Pulmonary capillaries and pulmonary circulation', 'Fick’s law and the effects of surface area, diffusion distance and partial pressure gradients', 'Oxygen and carbon dioxide diffusion, partial pressures in kPa and haemoglobin-bound oxygen'],
        clinical: 'Compare how pulmonary oedema, pneumonia and ARDS can alter the available exchange surface, diffusion distance or matching of ventilation to perfusion.',
        images: ['exchange-membrane', 'gas-diffusion', 'pulmonary-circulation'],
        activities: ['Alveolar gas exchange animation']
      },
      {
        id: 'surfactant', title: 'Surfactant and alveolar stability',
        objective: 'Explain how surfactant lowers surface tension and helps keep alveoli open.',
        plan: ['Type II pneumocytes as the source of surfactant', 'Surface tension at the air–liquid interface', 'Laplace’s law as a simplified spherical model and the limits of applying it to interconnected alveoli', 'Alveolar stability and the effects of losing aerated units'],
        clinical: 'Connect impaired alveolar stability to atelectasis and surfactant dysfunction in ARDS.',
        images: ['surfactant'], activities: ['Surfactant and alveolar stability demonstration']
      }
    ]
  },
  {
    title: 'The Mechanics of Breathing',
    memoryAid: 'Trace pressure changes through a breath and distinguish the different pressure compartments.',
    sections: [
      {
        id: 'spontaneous-breath', title: 'Inspiration and expiration',
        objective: 'Trace a spontaneous breath from brainstem drive to expiratory airflow.',
        plan: ['Brainstem respiratory drive', 'Signals through the phrenic and intercostal nerves', 'Contraction of the diaphragm and external intercostal muscles', 'Increase in thoracic volume', 'Intrapleural pressure becomes more negative', 'Expansion of the lungs', 'Alveolar pressure falls below atmospheric pressure', 'Air flows in', 'Respiratory muscles relax', 'Elastic recoil reduces lung volume', 'Alveolar pressure rises above atmospheric pressure', 'Air flows out'],
        ordered: true,
        clinical: 'Explain how separating the visceral and parietal pleura in a pneumothorax disrupts mechanical coupling.',
        images: ['breathing-muscles', 'pleura', 'breath-cycle'],
        activities: ['Interactive breathing mechanics', 'Pressure changes during inspiration and expiration']
      },
      {
        id: 'work-of-breathing', title: 'Pressures and work of breathing',
        objective: 'Distinguish the pressures that move gas from the pressure that distends the lungs.',
        plan: ['Atmospheric pressure as the reference, alveolar pressure within the gas space and intrapleural pressure in the pleural space', 'Transpulmonary pressure as alveolar minus intrapleural pressure', 'Boyle’s law as a simplified pressure–volume model', 'Elastic recoil, lung compliance and airway resistance', 'Passive and active expiration, accessory muscles and work of breathing'],
        clinical: 'Connect work of breathing to respiratory fatigue. Preview how positive pressure ventilation, CPAP and PEEP alter airway pressure.'
      }
    ]
  },
  {
    title: 'Regulation of Breathing',
    memoryAid: 'Compare minute and alveolar ventilation and summarise the feedback loops controlling breathing.',
    sections: [
      {
        id: 'respiratory-drive', title: 'Respiratory drive and chemoreceptors',
        objective: 'Explain how neural and chemical feedback influence breathing.',
        plan: ['Medullary rhythm generation and pontine modulation', 'Central chemoreceptor response to changes in brain extracellular fluid pH related to carbon dioxide', 'Peripheral chemoreceptors and responses to falling arterial oxygen, rising carbon dioxide and reduced pH'],
        clinical: 'Introduce the multifactorial physiology of oxygen-related hypercapnia in COPD, including changes in ventilation–perfusion matching and the Haldane effect.',
        images: ['neural-pathways', 'chemoreceptors']
      },
      {
        id: 'alveolar-ventilation', title: 'Minute and alveolar ventilation',
        objective: 'Predict how rate, tidal volume and dead space affect effective ventilation.',
        plan: ['Respiratory rate and tidal volume', 'Minute ventilation equals tidal volume × respiratory rate', 'Alveolar ventilation equals (tidal volume − physiological dead space per breath) × respiratory rate', 'Anatomical dead space as the conducting airway contribution', 'Foundations for respiratory failure and arterial blood gas interpretation'],
        clinical: 'Use rapid, shallow breathing as a worked example of how similar minute ventilation can deliver less fresh gas to exchanging units.',
        activities: ['Minute ventilation and dead space calculator']
      }
    ]
  }
];
