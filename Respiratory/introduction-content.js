// This programme-wide page can be imported by other foundation modules.
export const programmeForeword = {
  "id": "foreword",
  "title": "Foreword: Understanding the Why",
  "heading": "Understanding the Why",
  "subtitle": "Building knowledge. Developing understanding. Applying clinical reasoning.",
  "minutes": 4,
  "paragraphs": [
    "Clinical practice is rarely as predictable as a textbook. Patients do not always present with the expected signs and symptoms, respond to treatment in the anticipated way, or follow a clearly defined clinical pathway.",
    "Throughout our professional development, we acquire a considerable amount of clinical knowledge. We learn to recognise signs of deterioration, interpret observations and respond with appropriate interventions. However, knowing what to do in a particular situation is not necessarily the same as understanding why we do it.",
    "When faced with an unfamiliar or complex clinical situation, it is our understanding of the underlying principles that allows us to make sense of what is happening.",
    "This is the philosophy upon which this educational programme has been developed.",
    "Rather than presenting anatomy, physiology, scientific principles and clinical management as separate subjects, this programme brings them together. As we explore each anatomical structure, we will consider its function, the scientific principles that underpin it and its relevance to clinical practice.",
    "Some concepts may initially appear removed from everyday nursing care. Understanding how gas flows through a tube, how pressure changes influence movement, or how surface tension affects the stability of an alveolus may seem more relevant to a physics lesson than to the bedside. However, these same principles help us understand why a patient develops respiratory distress, why ventilator pressures change and why particular interventions may or may not be effective.",
    "Throughout this programme, we will progressively build upon these foundations. Concepts introduced early in the learning journey will be revisited and applied in increasingly complex clinical situations, allowing you to develop connections between what you have learned and what you encounter in practice.",
    "The accompanying interactive learning activities and clinical simulations are designed not simply to assess your ability to recall information, but to encourage you to investigate, interpret and apply your knowledge.",
    "You are not expected to memorise every scientific equation or anatomical detail. The emphasis is on understanding the relationships between them and developing a framework upon which you can build your clinical reasoning.",
    "Whether you are new to acute and critical care or an experienced practitioner revisiting your foundational knowledge, this programme encourages you to remain curious, question what you observe and consider the physiological reasons behind your clinical decisions.",
    "The ultimate aim is not to prepare you for every possible clinical situation. It is to provide you with the knowledge and understanding to approach situations for which you may not have been specifically prepared."
  ],
  "closing": "Don't just learn what to do. Understand why."
};

export const introduction = {
  title: 'Introduction',
  sections: [
    programmeForeword,
    {
      "id": "about-this-module",
      "title": "About This Module",
      "heading": "Understanding Breathing",
      "subtitle": "From the first breath to cellular respiration.",
      "minutes": 4,
      "paragraphs": [
        "The respiratory system is responsible for much more than the movement of air into and out of the lungs. Effective respiration depends upon the coordinated interaction of anatomical structures, physical forces, neurological control mechanisms and the cardiovascular system.",
        "In this module, we will explore these processes from their fundamental principles, gradually building an understanding of how normal respiration occurs and establishing the foundations for recognising and managing respiratory dysfunction."
      ],
      "journey": [
        {
          "title": "The Journey of a Breath",
          "question": "Where does the air go, and how are the lungs organised within the thorax?"
        },
        {
          "title": "Gas Exchange",
          "question": "What happens when it gets there?",
          "status": "First lesson available"
        },
        {
          "title": "The Mechanics of Breathing",
          "question": "How do we move air?",
          "status": "Preview"
        },
        {
          "title": "Regulation of Breathing",
          "question": "What controls the process?",
          "status": "Preview"
        },
        {
          "title": "Clinical Application",
          "question": "What happens when normal physiology is disrupted?",
          "status": "Planned"
        },
        {
          "title": "Electronic Simulation",
          "question": "How can we apply our understanding?",
          "status": "Planned"
        }
      ],
      "objectives": [
        "Describe the anatomical pathway of inspired air.",
        "Explain the relationship between respiratory anatomy and function.",
        "Understand the scientific principles governing airflow and airway resistance.",
        "Explain the mechanisms of alveolar gas exchange.",
        "Describe the pressure and volume changes involved in spontaneous breathing.",
        "Explain how the nervous system regulates ventilation.",
        "Apply foundational physiological principles to clinical situations."
      ],
      "howTo": "Learn at your own pace. Revisit earlier sections whenever you need to, interact with the anatomical illustrations and use the knowledge checks to reinforce your understanding.",
      "features": [
        {
          "kind": "principle",
          "title": "Key Principle",
          "description": "Introduces an important anatomical, physiological or scientific concept."
        },
        {
          "kind": "why",
          "title": "Understanding the Why",
          "description": "Explores the underlying scientific principles that explain how and why a process occurs."
        },
        {
          "kind": "bedside",
          "title": "At the Bedside",
          "description": "Demonstrates how foundational knowledge relates to clinical practice."
        },
        {
          "kind": "think",
          "title": "Think It Through",
          "description": "Encourages learners to apply their understanding to a question or unfamiliar clinical situation."
        }
      ],
      "plannedMinutes": [
        90,
        120
      ]
    },
    {
      "id": "why-do-we-breathe",
      "title": "Why Do We Breathe?",
      "heading": "Every Breath Has a Purpose",
      "minutes": 6,
      "paragraphs": [
        "Breathing is something most of us do without conscious thought. Yet behind every breath is a remarkable interaction between the nervous system, respiratory muscles, airways, lungs and cardiovascular system.",
        "Breathing is not simply about moving air into and out of the lungs. Its ultimate purpose is to support the metabolic needs of every living cell in the body.",
        "Oxygen supports efficient cellular energy production, whilst carbon dioxide, a product of cellular metabolism, must be removed.",
        "The respiratory and cardiovascular systems work together to maintain this continuous exchange."
      ],
      "processes": [
        {
          "title": "Ventilation",
          "image": "intro-ventilation",
          "paragraphs": [
            "The movement of air into and out of the lungs.",
            "Ventilation allows fresh gas to reach the alveoli and facilitates the removal of carbon dioxide from the lungs."
          ]
        },
        {
          "title": "Diffusion",
          "image": "intro-diffusion",
          "paragraphs": [
            "The movement of oxygen and carbon dioxide across the alveolar-capillary membrane, driven by differences in partial pressure."
          ]
        },
        {
          "title": "Perfusion",
          "image": "intro-perfusion",
          "paragraphs": [
            "The flow of blood through the pulmonary capillaries.",
            "Effective pulmonary perfusion allows blood to participate in gas exchange. The cardiovascular system then transports oxygen to the tissues and returns carbon dioxide to the lungs."
          ]
        },
        {
          "title": "Cellular respiration",
          "image": "intro-cellular-respiration",
          "paragraphs": [
            "The metabolic processes through which cells generate usable energy.",
            "Oxygen supports efficient aerobic ATP production, providing energy for essential cellular functions.",
            "Carbon dioxide produced during aerobic metabolism must be transported back to the lungs and removed."
          ]
        }
      ],
      "clinical": [
        "A patient may be breathing rapidly, receiving supplemental oxygen and have apparently acceptable oxygen saturations, yet still be experiencing significant respiratory dysfunction.",
        "Oxygen saturation provides valuable information about haemoglobin oxygen saturation, but it does not directly tell us how effectively the patient is ventilating, removing carbon dioxide or delivering oxygen to the tissues.",
        "Understanding the differences between these processes will help us interpret clinical observations and recognise why apparently reassuring measurements do not always tell the whole story.",
        "We will return to these concepts throughout the programme."
      ],
      "summary": [
        [
          "Ventilation",
          "Moves air into and out of the lungs."
        ],
        [
          "Diffusion",
          "Allows oxygen and carbon dioxide to cross the alveolar-capillary membrane."
        ],
        [
          "Perfusion and circulation",
          "Bring blood to the alveoli and transport oxygen to the tissues."
        ],
        [
          "Cellular respiration",
          "Uses nutrients and oxygen to support efficient ATP production."
        ]
      ],
      "summaryBedside": [
        "Breathing does not guarantee effective oxygen delivery.",
        "A patient may have adequate ventilation and apparently normal oxygen saturations, but this does not necessarily mean that sufficient oxygen is reaching the tissues.",
        "Effective oxygen delivery also depends on factors including haemoglobin concentration and cardiac output.",
        "The respiratory and cardiovascular systems must work together to meet cellular metabolic demands.",
        "Understanding these relationships will help us recognise why individual clinical observations do not always provide the complete picture."
      ],
      "closing": [
        "We have now established why we breathe and how ventilation, diffusion, perfusion and cellular respiration are connected.",
        "Throughout the following chapters, we will explore each of these processes in greater detail, examining the anatomy, physiology and scientific principles that allow them to occur.",
        "Our journey begins with the first point of contact between the atmosphere and the respiratory system: the nose."
      ]
    }
  ]
};
