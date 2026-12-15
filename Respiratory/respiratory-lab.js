import { questionForm } from './learning-activities.js?v=respiratory-lab';
import { node, svg, labButton, drivingPressureModel, analogueGauge, digitalDisplay, rotaryControl,
  targetIndicator, instrumentPanel } from './lab-instruments.js';

let airwayId = 0;

function message(text, className = 'lab-feedback') {
  const region = node('div', text, className);
  region.setAttribute('role', 'status');
  return region;
}

function series(root, items, completed, title, doneText, renderItem, save, summary = []) {
  const steps = node('div', undefined, 'lab-buttons');
  steps.setAttribute('role', 'group');
  steps.setAttribute('aria-label', title);
  const detail = node('div');
  const finish = message();
  const body = node('div');
  root.append(steps, detail, body, finish);
  let current = items.findIndex((_, i) => !completed[i]);
  if (current < 0) current = 0;
  const selectors = items.map((item, i) => {
    const button = labButton(String(i + 1), () => open(i, true));
    button.setAttribute('aria-label', item.title);
    steps.append(button);
    return button;
  });

  function refresh() {
    const count = items.filter((_, i) => completed[i]).length;
    selectors.forEach((button, i) => {
      button.disabled = i > 0 && !completed[i - 1] && !completed[i];
      button.setAttribute('aria-pressed', String(i === current));
      button.textContent = String(i + 1) + (completed[i] ? ' ✓' : '');
    });
    finish.replaceChildren(node('p', title + ' · ' + count + ' of ' + items.length + ' completed'));
    if (count === items.length) {
      finish.append(node('strong', doneText));
      for (const text of summary) finish.append(node('p', text));
    }
  }

  function open(index, focus = false) {
    current = index;
    const item = items[index];
    const heading = node('h5', item.title);
    heading.tabIndex = -1;
    detail.replaceChildren(node('p', title + ' ' + (index + 1) + ' of ' + items.length, 'lab-secondary'), heading);
    const next = index < items.length - 1 ? labButton('Continue', () => open(index + 1, true), true) : null;
    const success = () => {
      if (completed[index] !== true) {
        completed[index] = true;
        save();
      }
      if (next) next.disabled = false;
      refresh();
    };
    if (next) next.disabled = completed[index] !== true;
    const render = () => body.replaceChildren(renderItem(item, success, () => {
      render();
      heading.focus();
    }, index), ...(next ? [next] : []));
    render();
    refresh();
    if (focus) heading.focus();
  }
  open(current);
}

function airwayDiagram(item, select) {
  const id = 'lab-airway-' + ++airwayId;
  const stage = node('div', undefined, 'lab-airway-stage');
  const diagram = svg('svg', { viewBox: '0 0 600 180', 'aria-hidden': 'true' });
  const defs = svg('defs');
  const clip = svg('clipPath', { id });
  clip.append(svg('path', { d: item.shape }));
  defs.append(clip);
  const arrow = svg('marker', { id: id + '-direction', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 5, markerHeight: 5, orient: 'auto' });
  arrow.append(svg('path', { d: 'M0 0L10 5L0 10Z', fill: '#43dcff' }));
  defs.append(arrow);
  diagram.append(defs, svg('rect', { width: 600, height: 180, fill: '#040a11' }),
    svg('path', { d: item.shape, fill: '#0c263e', stroke: '#43dcff', 'stroke-width': 3 }),
    svg('path', { d: 'M42 90 H116', stroke: '#43dcff', 'stroke-width': 2, 'marker-end': `url(#${id}-direction)` }));
  const result = svg('g', { 'clip-path': `url(#${id})` });
  diagram.append(result);
  stage.append(diagram);
  const spots = item.options.filter(option => option.x !== undefined).map((option, i) => {
    const target = labButton(String(i + 1), () => select(option.id));
    target.classList.add('lab-spot');
    target.tabIndex = -1;
    target.setAttribute('aria-label', option.label);
    target.style.left = option.x + '%';
    target.style.top = option.y + '%';
    stage.append(target);
    return { id: option.id, target };
  });
  function reveal() {
    const paths = ['M34 90 H566'];
    if (item.eddy) {
      const [x, y] = item.eddy;
      const curve = `M${x - 32} ${y} c0 -17 65 -19 65 0 c0 15 -65 17 -65 0`;
      result.append(svg('ellipse', { cx: x, cy: y, rx: 44, ry: 24, fill: '#ffb454', opacity: .18 }));
      paths.push(curve);
    }
    const canAnimate = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    for (const [index, path] of paths.entries()) {
      result.append(svg('path', { d: path, fill: 'none', stroke: index ? '#ffb454' : '#43dcff',
        'stroke-width': 2, 'marker-end': `url(#${id}-direction)` }));
      if (canAnimate) {
        const dot = svg('circle', { r: 4, fill: '#e7faff', class: 'lab-motion-dot', opacity: 0 });
        const visible = svg('set', { attributeName: 'opacity', to: 1, begin: 'indefinite', dur: '2.8s' });
        const motion = svg('animateMotion', { path, dur: index ? '1.2s' : '1.35s', repeatCount: 2, begin: 'indefinite' });
        dot.append(visible, motion);
        result.append(dot);
        visible.beginElement?.();
        motion.beginElement?.();
      }
    }
  }
  return { stage, spots, reveal };
}

function investigatorItem(config, item, success, restart) {
  const root = node('div');
  const choices = node('div', undefined, 'lab-buttons');
  choices.setAttribute('role', 'group');
  choices.setAttribute('aria-label', 'Prediction region');
  let selected;
  const diagram = airwayDiagram(item, select);
  const buttons = item.options.map((option, i) => {
    const button = labButton(option.x === undefined ? option.label : (i + 1) + '. ' + option.label, () => select(option.id));
    button.setAttribute('aria-pressed', 'false');
    choices.append(button);
    return { id: option.id, target: button };
  });
  const result = message();
  const check = labButton('Check prediction', () => {
    const correct = selected === item.answer;
    diagram.reveal();
    check.disabled = true;
    for (const option of [...buttons, ...diagram.spots]) {
      option.target.disabled = true;
      option.target.classList.toggle('lab-achieved', option.id === item.answer);
    }
    const expected = item.options.find(option => option.id === item.answer).label;
    result.replaceChildren(node('strong', correct ? 'Prediction supported' : 'Review the expected region'),
      node('p', 'Expected region: ' + expected + '.'), node('p', item.explanation));
    if (correct) success();
  }, true);
  check.disabled = true;
  function select(id) {
    selected = id;
    for (const option of [...buttons, ...diagram.spots]) option.target.setAttribute('aria-pressed', String(option.id === id));
    check.disabled = false;
  }
  root.append(node('p', config.prompt), diagram.stage, choices, check, labButton('Try again', restart), result, node('p', config.note, 'lab-secondary'));
  return root;
}

function clinicalItem(item, success, restart) {
  const root = node('article', undefined, 'lab-case-file');
  const result = message();
  const form = questionForm(item, correct => {
    result.replaceChildren(node('strong', correct ? 'Reasoning supported' : 'Review the explanation'), node('p', item.explanation));
    if (correct) success();
    const retry = labButton('Try again', restart);
    result.append(retry);
    result.tabIndex = -1;
    result.focus();
  });
  root.append(node('p', item.scenario), form, result);
  return root;
}

function pressureItem(config, item, success, restart, index) {
  const root = node('div');
  const instruction = message(item.scenario, 'lab-instructions');
  const surface = node('div', undefined, 'lab-console');
  const instruments = node('div', undefined, 'lab-readings');
  const inputs = node('div', undefined, 'lab-buttons lab-adjustments');
  const plot = svg('svg', { viewBox: '0 0 260 85', class: 'lab-pressure-airway', role: 'img' });
  const lumen = svg('path', { fill: '#102f47', stroke: '#43dcff', 'stroke-width': 2.5 });
  plot.append(lumen, svg('path', { d: 'M35 42H68l-8-6m8 6-8 6', fill: 'none', stroke: '#43dcff', 'stroke-width': 2 }));
  const dial = analogueGauge(config.gauge);
  const flowDisplay = digitalDisplay(config.displays.flow);
  const resistanceDisplay = digitalDisplay(config.displays.resistance);
  const target = targetIndicator(config.target, config.tolerance);
  const result = message();
  const restartButton = labButton('Restart level', restart);
  let stage = 0;
  let pressure = item.pressure;
  let diameter = item.diameter;
  let achieved = false;
  instruments.append(dial.root, flowDisplay.root, resistanceDisplay.root);
  surface.append(instruments, plot, inputs, target.root);
  root.append(instruction);
  if (index === 1) {
    surface.hidden = true;
    target.root.hidden = true;
    const form = questionForm(item, correct => {
      surface.hidden = false;
      update();
      result.replaceChildren(node('strong', correct ? 'Prediction supported' : 'Review the instrument readings'), node('p', item.explanation));
      if (correct) success();
      result.tabIndex = -1;
      result.focus();
    });
    root.append(form);
  } else if (index === 2) {
    const stageB = labButton('Continue to Stage B', () => {
      stage = 1;
      instruction.textContent = 'Stage B · The restored airway stays at 8 mm. Adjust the driving pressure until flow returns to 100%.';
      inputs.replaceChildren(rotaryControl(config.pressureControl, pressure, value => { pressure = value; update(); }));
      update();
      inputs.querySelector('input').focus();
    }, true);
    stageB.disabled = true;
    instruction.append(node('p', 'Stage A · Restore the diameter with pressure held constant. The high flow you may see is a mathematical result, not a clinical recommendation.'));
    inputs.append(rotaryControl(config.diameterControl, diameter, value => {
      diameter = value;
      stageB.disabled = diameter !== config.referenceDiameter;
      update();
    }), stageB);
  } else {
    inputs.append(rotaryControl(config.pressureControl, pressure, value => { pressure = value; update(); }));
  }
  function update() {
    const model = drivingPressureModel(config.referenceDiameter, diameter, pressure);
    dial.set(pressure);
    flowDisplay.set(model.flow);
    resistanceDisplay.set(model.resistance);
    const half = diameter * 3.6;
    lumen.setAttribute('d', `M8 13H48 Q67 13 80 ${42-half} H175 Q192 ${42-half} 209 13 H252 V71 H209 Q192 71 175 ${42+half} H80 Q67 ${42+half} 48 71 H8Z`);
    plot.setAttribute('aria-label', 'Schematic airway, available diameter ' + diameter + ' millimetres');
    const reached = target.set(model.flow);
    if (index === 2) target.root.hidden = stage === 0;
    const canComplete = index === 0 || (index === 2 && stage === 1);
    if (canComplete && reached && !achieved) {
      achieved = true;
      result.replaceChildren(node('strong', index === 0 ? 'Target airflow achieved' : 'You have restored airflow by addressing the resistance.'),
        node('p', item.success));
      result.classList.add('lab-achieved');
      success();
    }
  }
  root.append(surface, result, restartButton, node('p', 'Idealised laminar-flow experiment. Values are relative to the original airway.', 'lab-secondary'));
  if (index !== 1) update();
  return root;
}

export function renderRespiratoryLab(config, state, onSave) {
  state.investigator ??= {};
  state.pressure ??= {};
  state.clinical ??= {};
  const root = node('section', undefined, 'resp-lab');
  const heading = node('h3', 'Respiratory Lab');
  heading.tabIndex = -1;
  const cards = node('div', undefined, 'lab-cards');
  const exercise = node('div');
  const total = message(undefined, 'lab-secondary');
  root.append(heading, ...config.intro.map(text => node('p', text)), cards, total, exercise);
  const lengths = { investigator: config.investigator.cases.length, pressure: config.pressure.levels.length, clinical: config.clinical.length };
  const isComplete = id => Array.from({ length: lengths[id] }, (_, i) => state[id][i] === true).every(Boolean);
  const badges = config.activities.map(activity => {
    const card = node('article', undefined, 'lab-card');
    const badge = node('p', undefined, 'lab-card-status');
    const start = labButton('Open activity', () => open(activity), true);
    start.setAttribute('aria-label', 'Open ' + activity.title);
    card.append(node('h4', activity.title), node('p', activity.card), badge, start);
    cards.append(card);
    return { id: activity.id, badge };
  });

  function sync() {
    let count = 0;
    for (const { id, badge } of badges) {
      const complete = isComplete(id);
      if (complete) count++;
      badge.textContent = complete ? 'Completed' : 'Not yet completed';
      badge.classList.toggle('lab-achieved', complete);
    }
    total.textContent = count + ' of ' + badges.length + ' activities completed';
  }

  function open(activity) {
    const heading = node('h4', activity.title);
    heading.tabIndex = -1;
    const panel = activity.id === 'clinical' ? node('section', undefined, 'lab-clinical')
      : instrumentPanel(activity.subtitle);
    panel.append(heading);
    if (activity.id === 'clinical') panel.append(node('p', activity.subtitle));
    const close = labButton('Back to activities', () => {
      exercise.replaceChildren();
      cards.hidden = false;
      root.querySelector('h3').focus();
    });
    const save = () => { sync(); onSave(); };
    if (activity.id === 'investigator') {
      series(panel, config.investigator.cases, state.investigator, 'Configuration', 'Airflow investigation complete',
        (item, success, retry) => investigatorItem(config.investigator, item, success, retry), save);
    } else if (activity.id === 'pressure') {
      series(panel, config.pressure.levels, state.pressure, 'Level', 'Pressure Challenge complete',
        (item, success, retry, index) => pressureItem(config.pressure, item, success, retry, index), save, config.pressure.summary);
    } else {
      series(panel, config.clinical, state.clinical, 'Case', 'Clinical Detective complete', clinicalItem, save);
    }
    cards.hidden = true;
    exercise.replaceChildren(close, panel);
    heading.focus();
  }
  sync();
  return root;
}
