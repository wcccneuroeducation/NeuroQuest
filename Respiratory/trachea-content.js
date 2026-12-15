export const tracheaContent = {
  topics: [
    ['The posterior wall', 'The open ends of the C-shaped cartilage rings face the oesophagus. The flexible membranous wall between them accommodates oesophageal expansion during swallowing. The trachealis muscle can also change the diameter of the trachea.'],
    ['The carina and cough', 'The carina is the ridge where the trachea divides into the right and left main bronchi. Mechanical stimulation here can trigger a cough.'],
    ['How the mucociliary escalator works', 'Mucus traps inhaled particles and microorganisms. Cilia beat in coordinated waves beneath the mucus and move it towards the pharynx, where it can be swallowed or expectorated. Effective clearance depends on ciliary function, mucus properties and adequate hydration of the airway surface.']
  ],
  takeaway: {
    principle: 'The airway has its own cleaning mechanism',
    implications: [
      'The respiratory tract continuously traps and removes inhaled particles through the mucociliary escalator.',
      'Effective clearance depends on coordinated ciliary movement, appropriate mucus production and adequate hydration.',
      'If any of these mechanisms become impaired, secretions may accumulate, narrow the airway and increase resistance to airflow.'
    ]
  },
  features: [
    {
      kind: 'bedside',
      title: 'Why do ventilated patients need humidification and secretion management?',
      paragraphs: [
        'An endotracheal tube or tracheostomy bypasses the upper airway’s normal warming and humidification of inspired gas. An artificial airway can also interfere with normal clearance and effective coughing. With inadequate humidification, secretions can become concentrated, tenacious and difficult to remove.',
        'Retained secretions can increase airway resistance and form mucus plugs. Plugs may partially or completely obstruct an artificial airway. Retained secretions can also contribute to atelectasis and increase the risk of respiratory infection.',
        'Heated humidification and heat and moisture exchangers help condition inspired gas. Suctioning may be needed when a patient cannot clear their own secretions.'
      ]
    },
    {
      kind: 'why',
      title: 'Remember airway resistance?',
      paragraphs: [
        'Accumulating secretions reduce the effective internal diameter of an airway or endotracheal tube. Even a relatively small reduction can substantially increase resistance. Maintaining the same airflow can require a greater pressure difference. With the same driving pressure, airflow can decrease.',
        'Changes in resistance can affect ventilator pressures, delivered tidal volume and inspiratory flow, depending on the ventilation mode. The fourth-power relationship assumes steady laminar flow in an idealised tube. An irregular mucus plug or turbulent flow through an artificial airway falls outside that model.'
      ]
    }
  ],
  previous: { id: 'airflow', text: 'Revisit airway narrowing and resistance' }
};
