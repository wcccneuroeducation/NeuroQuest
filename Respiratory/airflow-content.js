export const airflowContent = {
  narrowing: {
    topics: [
      ['What happens when an airway becomes narrower?', 'Narrowing increases resistance. At the same volumetric airflow, the narrower tube needs a greater pressure difference. At the same pressure difference, it delivers less airflow.'],
    ],
    science: [
      'Resistance = pressure difference ÷ volumetric flow.',
      'Volumetric flow = pressure difference ÷ resistance.',
      'Mean airflow velocity = volumetric flow ÷ cross-sectional area.',
      'Under ideal laminar flow conditions, resistance is inversely proportional to the fourth power of the internal radius. Halving the internal diameter increases theoretical resistance sixteenfold. At the same flow, the pressure difference increases sixteenfold. At the same pressure difference, flow falls to one sixteenth.',
      'Actual airways and artificial tubes may behave differently because of branching, changing geometry, disturbed airflow and other physiological factors.'
    ],
    features: [{
      kind: 'bedside',
      title: 'Why might a patient need more pressure to breathe?',
      paragraphs: [
        'Imagine a patient whose airways have narrowed because of bronchoconstriction, swelling or secretions. If they try to maintain the same airflow, they must generate a greater pressure difference. If they cannot, airflow may decrease.',
        'The same relationship applies during mechanical ventilation. Depending on how ventilation is delivered, increased resistance may require higher pressures or reduce airflow and delivered tidal volume. We will return to these principles in respiratory mechanics and mechanical ventilation.'
      ]
    }],
    takeaway: {
      principle: 'Narrower airways make it more difficult to move gas.',
      implications: [
        'When an airway becomes narrower, resistance to airflow increases.',
        'To maintain the same airflow, a greater pressure difference is required.',
        'If the pressure difference cannot increase, airflow decreases.',
        'This helps explain why airway narrowing can increase the work of breathing and affect the pressures or volumes required during mechanical ventilation.',
        'You do not need to remember the mathematical equations to understand this relationship.'
      ]
    }
  },
  comparison: {
    topics: [
      ['Laminar airflow', 'Gas moves in relatively organised layers. In an ideal straight tube, velocity is greatest near the centre and decreases towards the walls.'],
      ['Turbulent airflow', 'Gas can accelerate through a narrowing and separate as it enters the wider airway beyond it. Eddies, recirculation and fluctuations in velocity and direction may develop. These disturbances increase energy losses and can increase the pressure difference required to maintain airflow.']
    ],
    takeaway: {
      principle: 'Disturbed airflow can make it more difficult to move gas through an airway.',
      implications: [
        'When an airway becomes narrowed or obstructed, gas may accelerate through the narrowed region and develop disturbed airflow beyond it.',
        'This can increase the pressure required to maintain the same airflow.',
        'These principles help us understand why bronchoconstriction, airway swelling and secretions within an endotracheal tube can affect breathing and mechanical ventilation.'
      ]
    }
  },
  "note": [
    "Some of the scientific principles in this section may be unfamiliar or initially difficult to understand.",
    "You are not expected to become an expert in fluid dynamics or memorise complex mathematical equations.",
    "The purpose of exploring these principles is to help you understand why air behaves the way it does and how this relates to the patients you care for.",
    "Take your time, explore the animations and revisit the explanations if you wish.",
    "If you find the detailed science challenging, concentrate on the essential principles highlighted throughout the section."
  ],
  "laminar": [
    [
      "What is laminar airflow?",
      "Laminar airflow describes a pattern of gas movement in which the gas travels in relatively orderly layers. In an ideal straight circular tube, the gas moves fastest at the centre and progressively more slowly towards the walls. There is limited large-scale mixing between adjacent layers."
    ],
    [
      "Why does air move more slowly near the walls?",
      "As gas moves through a tube, its interaction with the stationary walls and its internal viscosity influence its movement. The gas immediately adjacent to the wall has effectively zero velocity relative to that wall. Adjacent layers move progressively faster with increasing distance from the wall. This produces a characteristic distribution of velocities across the tube."
    ],
    [
      "The parabolic velocity profile",
      "When fully developed laminar flow occurs through a straight circular tube, the distribution of velocities forms a parabolic profile. The centre of the tube contains the fastest-moving gas, whilst the gas near the walls moves more slowly. Turn on the velocity profile and compare the vector lengths with the moving particles."
    ]
  ],
  "science": [
    [
      "Viscosity",
      [
        "Viscosity describes a fluid's internal resistance to deformation and movement between adjacent layers.",
        "Air has viscosity, even though it is much less viscous than many liquids.",
        "Viscosity influences the transfer of momentum between adjacent layers of moving gas."
      ]
    ],
    [
      "The no-slip condition",
      [
        "In conventional fluid dynamics, gas immediately adjacent to a stationary solid wall is assumed to have zero velocity relative to that wall.",
        "This is known as the no-slip condition.",
        "It helps explain why velocity progressively decreases towards the wall of a tube."
      ]
    ],
    [
      "Maximum and mean velocity",
      [
        "In ideal, fully developed laminar flow through a straight circular tube, the maximum centreline velocity is twice the mean velocity across the tube's cross-sectional area.",
        "This relationship arises from the parabolic velocity distribution."
      ]
    ],
    [
      "Pressure and airflow",
      [
        "A pressure difference is required to overcome resistance and maintain airflow through a tube.",
        "Under ideal laminar flow conditions, increasing the pressure difference increases volumetric airflow proportionally when tube geometry and gas viscosity remain unchanged.",
        "We will explore this relationship in greater detail later."
      ]
    ]
  ],
  "bedside": [
    "When we support a patient's breathing, air must move through the patient's natural airways or through artificial airways such as endotracheal tubes.",
    "The physical properties of these airways influence the resistance encountered by moving gas.",
    "A narrower airway or the presence of secretions can increase resistance and the pressure difference required to maintain airflow.",
    "Understanding how gas moves through a simple tube provides a foundation for understanding these more complex clinical situations.",
    "Real respiratory airflow is not always laminar. Changes in airway geometry, airflow rate and other factors can produce transitional or turbulent flow.",
    "We will explore these differences in the next part of this section."
  ],
  "takeaway": {
    "principle": "The narrower the airway, the greater the resistance to airflow.",
    "analogy": "Think about breathing through a wide drinking straw compared with a narrow one. You would need to make considerably more effort to move the same amount of air through the narrower straw.",
    "examplesLead": "The same principle applies to our patients:",
    "examples": [
      "Swelling can narrow the airway.",
      "Secretions can reduce the available space for airflow.",
      "Smaller endotracheal tubes can increase resistance.",
      "Bronchoconstriction can make breathing more difficult."
    ],
    "implications": [
      "In each case, a greater pressure difference is required to maintain the same airflow.",
      "For a spontaneously breathing patient, this may increase the effort required to breathe. During mechanical ventilation, increased resistance may increase the pressure required to deliver the same airflow.",
      "You do not need to remember the mathematics to understand and apply this principle."
    ],
    "illustration": {
      "src": "./assets/images/tube-resistance-comparison.svg",
      "alt": "Wide and narrow tubes carrying the same airflow. The narrow tube requires a greater pressure difference."
    }
  },
  "formative": {
    "prompt": "In ideal laminar flow through a straight circular tube, where would you expect the gas to move fastest?",
    "options": [
      [
        "Immediately adjacent to the tube wall.",
        "The gas immediately adjacent to a stationary wall has effectively zero velocity relative to it."
      ],
      [
        "At the centre of the tube.",
        "The gas at the centre moves fastest, whilst its velocity progressively decreases towards the stationary walls. This produces the characteristic parabolic velocity profile."
      ],
      [
        "At the same velocity throughout the tube.",
        "The velocity is highest at the centre and decreases towards the stationary walls."
      ]
    ],
    "answer": 1
  }
};
