const clamp = value => Math.min(1, Math.max(0, value));
const progress = (time, [from, to]) => clamp((time - from) / (to - from));
const eased = value => value * value * (3 - 2 * value);

export function swallowState(time, timing, folds) {
  const closing = progress(time, timing.close);
  const reopening = progress(time, timing.open);
  const folded = closing < .5
    ? folds.open + (folds.partial - folds.open) * eased(closing * 2)
    : folds.partial + (folds.closed - folds.partial) * eased(closing * 2 - 1);
  return {
    image: time >= timing.protected[0] && time < timing.protected[1] ? 'swallow' : 'breathing',
    fold: folded + (folds.open - folded) * eased(reopening),
    foldStatus: closing === 0 || reopening === 1 ? 'open' : reopening > 0 ? 'reopening' : closing === 1 ? 'closed' : 'closing',
    airflow: 1 - progress(time, timing.airPause) + progress(time, timing.airResume),
    bolus: time < timing.pass[0] ? 'prepare' : time < timing.pass[1] ? 'pass' : null
  };
}

export function swallowImageOpacity(time, [closed, reopening], reducedMotion) {
  if (reducedMotion) return Number(time >= closed && time < reopening);
  const blend = .18;
  return eased(progress(time, [closed, closed + blend])) *
    (1 - eased(progress(time, [reopening, reopening + blend])));
}

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

export function vocalFoldInset(svgElement, prefix) {
  const root = el('div', undefined, 'vocal-fold-inset');
  const inset = svgElement('svg', { viewBox: '0 0 240 222', role: 'img', 'aria-label': 'Schematic view from above showing two opposing vocal folds' });
  const definitions = svgElement('defs');
  const gradient = svgElement('linearGradient', { id: prefix + '-vocal-tissue', x2: '0%', y2: '100%' });
  gradient.append(svgElement('stop', { 'stop-color': '#26346b' }),
    svgElement('stop', { offset: '72%', 'stop-color': '#32115a' }),
    svgElement('stop', { offset: '100%', 'stop-color': '#0a1936' }));
  const pearl = svgElement('linearGradient', { id: prefix + '-vocal-pearl' });
  pearl.append(svgElement('stop', { 'stop-color': '#495ba9' }), svgElement('stop', { offset: '60%', 'stop-color': '#a6c6ed' }),
    svgElement('stop', { offset: '100%', 'stop-color': '#edfaff' }));
  definitions.append(gradient, pearl);
  inset.append(definitions,
    svgElement('path', { d: 'M120 18C71 18 23 50 25 100S56 197 120 202 216 151 215 100 169 18 120 18Z',
      fill: `url(#${prefix}-vocal-tissue)`, stroke: '#548fff', 'stroke-width': 3 }),
    svgElement('path', { d: 'M120 62Q61 58 56 106Q48 155 120 160Q191 155 184 106Q179 58 120 62Z',
      fill: '#01050d', stroke: '#855add', 'stroke-width': 2 }));
  const left = svgElement('path', { fill: `url(#${prefix}-vocal-pearl)`, stroke: '#c8eaff', 'stroke-width': 2 });
  const right = svgElement('path', { fill: `url(#${prefix}-vocal-pearl)`, stroke: '#c8eaff', 'stroke-width': 2, transform: 'translate(240 0) scale(-1 1)' });
  inset.append(left, right);
  const state = el('p');
  state.setAttribute('role', 'status');
  root.append(el('h4', 'Vocal folds – viewed from above'), inset, state);
  let lastOpenness;
  let lastStatus;
  return {
    root,
    update(openness, status) {
      if (openness !== lastOpenness) {
        const edge = 120 - 43 * openness;
        const shape = `M120 62 C91 56 73 66 62 94 C52 125 61 156 74 165 Q${edge - 8} 171 ${edge} 160 Q${120 - 19 * openness} 99 120 62Z`;
        left.setAttribute('d', shape);
        right.setAttribute('d', shape);
        lastOpenness = openness;
      }
      if (status !== lastStatus) {
        state.textContent = 'Vocal folds ' + status + '.';
        lastStatus = status;
      }
    }
  };
}

export function mountPharynxViewer({ config, configUrl, viewer, stage, svg, prefix, width, height,
  point, svgElement, control, annotationLabel, curvedPath }) {
  const model = config.larynx;
  const swallowHeight = width * model.swallowImage.height / model.swallowImage.width;
  const swallowPoint = ([x, y]) => [x * width / 100, y * swallowHeight / 100];
  const layout = el('div', undefined, 'pharynx-layout');
  stage.classList.add('pharynx-main');
  stage.style.aspectRatio = width + ' / ' + height;
  const swallowing = el('img', undefined, 'pharynx-swallow-image');
  swallowing.alt = model.swallowImage.alt;
  swallowing.hidden = true;
  stage.append(swallowing);
  const inset = vocalFoldInset(svgElement, prefix);
  layout.append(stage, inset.root);

  const tabs = el('div', undefined, 'anatomy-controls nasal-segments');
  tabs.setAttribute('role', 'group');
  tabs.setAttribute('aria-label', 'Pharynx and larynx mode');
  const choices = el('div', undefined, 'anatomy-choices');
  choices.setAttribute('role', 'group');
  choices.setAttribute('aria-label', 'Select an anatomical structure');
  const controls = el('div', undefined, 'anatomy-controls');
  const sequence = el('div', undefined, 'anatomy-controls pharynx-sequence');
  sequence.setAttribute('role', 'group');
  sequence.setAttribute('aria-label', 'Swallowing sequence');
  const info = el('div', undefined, 'anatomy-detail');
  const selection = el('p', undefined, 'anatomy-detail');
  selection.setAttribute('role', 'status');
  const status = el('p', undefined, 'pharynx-status');
  status.setAttribute('role', 'status');
  const note = el('p', 'Motion is disabled. Select a swallowing stage to inspect the coordinated changes.', 'anatomy-reduced-motion');
  const imageError = el('p', 'The swallowing image could not be loaded.', 'practice-meta');
  imageError.hidden = true;
  const advanceSpeed = el('label', undefined, 'physics-slider');
  const speed = el('input');
  speed.type = 'range';
  speed.min = 50;
  speed.max = 125;
  speed.value = 100;
  const speedReadout = el('output', '100%');
  advanceSpeed.append(el('span', 'Animation speed'), speed, speedReadout);
  speed.addEventListener('input', () => { speedReadout.textContent = speed.value + '%'; });

  const airLayer = svgElement('g', { visibility: 'hidden' });
  const directions = svgElement('g', { class: 'anatomy-diffusion-arrows is-hidden' });
  const bolusLayer = svgElement('g', { visibility: 'hidden' });
  const landmarks = svgElement('g');
  const insetCallout = svgElement('g', { class: 'is-hidden' });
  svg.append(directions, airLayer, bolusLayer, landmarks, insetCallout);
  const airflow = model.airflow.lanes.map(route => {
    const guiding = svgElement('path', { d: curvedPath(route.map(point), .18), fill: 'none', stroke: model.airflow.colour,
      'stroke-width': 2.2, 'stroke-opacity': .36 });
    const pulse = svgElement('path', { d: curvedPath(route.map(point), .18), fill: 'none', stroke: model.airflow.colour,
      pathLength: 100, 'stroke-dasharray': '7 43', 'stroke-width': 3.4, class: 'pharynx-flow-pulse' });
    const dots = Array.from({ length: 2 }, () => svgElement('circle', { r: 3.1, fill: '#c7f6ff', class: 'anatomy-phase-particle' }));
    airLayer.style.setProperty('--particle-glow', model.airflow.colour);
    airLayer.append(guiding, pulse, ...dots);
    return { guiding, pulse, dots };
  });
  const direction = model.airflow.arrows.map(at => {
    const [x, y] = point(at);
    const line = svgElement('line', { stroke: model.airflow.colour, 'stroke-width': 2, 'marker-end': `url(#${prefix}-arrow-air)` });
    directions.append(line);
    return { line, x, y };
  });

  const bolusPaths = {
    prepare: svgElement('path', { d: curvedPath(model.bolus.prepare.map(point), .18), fill: 'none' }),
    pass: svgElement('path', { d: curvedPath(model.bolus.pass.map(swallowPoint), .18), fill: 'none' })
  };
  const bolus = [8.5, 3.1, 2.5].map((r, i) => svgElement('circle', { r, fill: model.bolus.colour,
    opacity: i ? .48 / i : 1, class: 'anatomy-phase-particle' }));
  bolusLayer.style.setProperty('--particle-glow', model.bolus.colour);
  bolusLayer.append(...Object.values(bolusPaths), ...bolus);

  let activeStructure;
  let labelsVisible = true;
  let arrowsVisible = false;
  let calloutVisible = false;
  let mode;
  let time = 0;
  let frame;
  let previous;
  let currentImage;
  let currentOpacity = 0;
  let swimReady = false;
  let swimFailed = false;
  let activeStage = -1;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const play = control('Play');
  const pause = control('Pause');
  const restart = control('Restart');
  const replay = control('Replay Swallow');
  const labelToggle = control('Hide anatomical labels');
  const directionToggle = control('Show directional arrows');
  const calloutToggle = control('Show vocal fold callout');

  const entries = config.structures.map(structure => {
    const colors = config.groups[structure.group];
    const { label, rect, sheen, name, x, y, w, h } = annotationLabel(structure, colors, point, prefix);
    const [cx, cy] = point(structure.target);
    const line = svgElement('polyline', {
      points: [[cx > x + w / 2 ? x + w : x, y + h / 2], [cx, cy]].join(' '),
      class: 'anatomy-arrow', stroke: colors.arrow, 'marker-end': `url(#${prefix}-arrow-${structure.group})`
    });
    label.append(line, rect, sheen, name);
    const spot = svgElement('circle', { cx, cy, r: 11, stroke: colors.border, class: 'anatomy-hotspot' });
    const button = control(structure.label);
    button.style.setProperty('--anatomy-accent', colors.border);
    for (const target of [button, spot, rect, name]) target.addEventListener('click', () => {
      activeStructure = activeStructure === structure ? undefined : structure;
      updateAnatomy();
    });
    landmarks.append(label, spot);
    choices.append(button);
    if (structure.id === 'vocal-folds') {
      insetCallout.append(svgElement('path', { d: `M${width} ${cy} H${cx}`, fill: 'none',
        'stroke-dasharray': '8 7', stroke: colors.arrow, 'stroke-width': 2,
        'marker-end': `url(#${prefix}-arrow-${structure.group})` }));
    }
    return { structure, label, spot, button };
  });

  function updateAnatomy() {
    for (const { structure, label, spot, button } of entries) {
      const selected = structure === activeStructure;
      label.classList.toggle('is-hidden', !labelsVisible || !selected);
      spot.classList.toggle('is-active', selected);
      button.setAttribute('aria-pressed', String(selected));
    }
    landmarks.classList.toggle('is-hidden', mode.id !== 'anatomy' || !labelsVisible);
    insetCallout.classList.toggle('is-hidden', mode.id !== 'anatomy' || !calloutVisible);
    selection.hidden = mode.id !== 'anatomy';
    selection.replaceChildren(activeStructure
      ? el('strong', activeStructure.label + ' · ') : el('span', 'Select a hotspot or structure name to explore the anatomy.'),
    ...(activeStructure ? [el('span', activeStructure.description)] : []));
  }

  function prepareMotion() {
    for (const path of airflow) path.length ??= path.guiding.getTotalLength();
    for (const item of direction) {
      if (item.ready) continue;
      const { guiding, length } = airflow[0];
      let closest = 0;
      let distance = Infinity;
      for (let i = 0; i <= 100; i++) {
        const p = guiding.getPointAtLength(length * i / 100);
        const squared = (p.x - item.x) ** 2 + (p.y - item.y) ** 2;
        if (squared < distance) { closest = length * i / 100; distance = squared; }
      }
      const before = guiding.getPointAtLength(Math.max(0, closest - 12));
      const after = guiding.getPointAtLength(Math.min(length, closest + 12));
      for (const [key, value] of Object.entries({ x1: before.x, y1: before.y, x2: after.x, y2: after.y })) {
        item.line.setAttribute(key, value);
      }
      item.ready = true;
    }
  }

  function draw() {
    const swallowingMode = mode.id === 'swallowing';
    const current = swallowingMode ? swallowState(time, model.timing, model.folds)
      : { image: 'breathing', fold: model.folds.open, foldStatus: 'open', airflow: mode.id === 'breathing' ? 1 : 0 };
    if (currentImage !== current.image) {
      currentImage = current.image;
      const showSwallow = current.image === 'swallow';
      svg.setAttribute('viewBox', `0 0 ${width} ${showSwallow ? swallowHeight : height}`);
    }
    const opacity = swallowingMode ? swallowImageOpacity(time, model.timing.protected, reduced.matches) : 0;
    if (opacity !== currentOpacity) {
      currentOpacity = opacity;
      swallowing.style.opacity = String(opacity);
      swallowing.hidden = opacity === 0;
    }
    inset.update(current.fold, current.foldStatus);
    airLayer.setAttribute('visibility', current.airflow > 0 ? 'visible' : 'hidden');
    airLayer.setAttribute('opacity', current.airflow);
    directions.classList.toggle('is-hidden', current.airflow === 0 || !arrowsVisible || mode.id === 'anatomy');
    directions.setAttribute('opacity', current.airflow);
    if (current.airflow > 0) {
      prepareMotion();
      drawAirflow(time / model.airflow.cycle % 1);
    }
    const route = bolusPaths[current.bolus];
    const visible = Boolean(route) && time >= model.timing.prepare[0];
    bolusLayer.setAttribute('visibility', visible ? 'visible' : 'hidden');
    if (visible) {
      const length = route.getTotalLength();
      const travelled = progress(time, model.timing[current.bolus]);
      bolusLayer.setAttribute('opacity', current.bolus === 'pass' ? Math.min(1, (1 - travelled) * 12) : 1);
      bolus.forEach((dot, i) => {
        const pos = route.getPointAtLength(Math.max(0, length * travelled - i * 10));
        dot.setAttribute('cx', pos.x);
        dot.setAttribute('cy', pos.y);
      });
    }
    if (swallowingMode) {
      const next = model.status.findLast(item => time >= item.at)?.text;
      if (status.textContent !== next) status.textContent = next;
      const index = time < model.status[1].at ? -1 : time < model.timing.close[1] ? 0
        : time < model.timing.pass[0] ? 1 : time < model.timing.protected[1] ? 2 : 3;
      if (activeStage !== index) {
        activeStage = index;
        stageButtons.forEach((button, i) => button.setAttribute('aria-current', i === index ? 'step' : 'false'));
      }
    }
  }

  function drawAirflow(phase) {
    airflow.forEach(({ guiding, pulse, dots, length }, index) => {
      pulse.setAttribute('stroke-dashoffset', -100 * (phase + index * .13));
      dots.forEach((dot, i) => {
        const pos = guiding.getPointAtLength(length * ((phase + index * .13 + i * .5) % 1));
        dot.setAttribute('cx', pos.x);
        dot.setAttribute('cy', pos.y);
      });
    });
  }

  function updateControls() {
    const isSwallow = mode.id === 'swallowing';
    const pending = isSwallow && !swimReady;
    play.disabled = pending || frame !== undefined;
    pause.disabled = frame === undefined;
    restart.disabled = replay.disabled = pending;
    stageButtons.forEach(button => { button.disabled = pending; });
    imageError.hidden = !isSwallow || !swimFailed;
  }
  function stop() {
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = previous = undefined;
    updateControls();
  }
  function tick(now) {
    if (!viewer.isConnected || reduced.matches) { stop(); return; }
    time += Math.min(.05, (now - (previous ?? now)) / 1000) * Number(speed.value) / 100;
    previous = now;
    const finished = mode.id === 'swallowing' && time >= model.timing.duration;
    if (finished) time = model.timing.duration;
    draw();
    if (finished) stop();
    else frame = requestAnimationFrame(tick);
  }
  function start() {
    if (frame !== undefined || reduced.matches || mode.id === 'anatomy' || (mode.id === 'swallowing' && !swimReady)) return;
    if (mode.id === 'swallowing' && time >= model.timing.duration) time = 0;
    frame = requestAnimationFrame(tick);
    updateControls();
  }
  function beginAgain() {
    stop();
    time = 0;
    draw();
    start();
  }
  const stageButtons = model.stages.map(stage => {
    const button = control(stage.title);
    button.addEventListener('click', () => {
      if (!swimReady) return;
      stop();
      time = stage.at;
      draw();
    });
    sequence.append(button);
    return button;
  });
  function setMode(option) {
    stop();
    mode = option;
    time = 0;
    activeStage = -1;
    stageButtons.forEach(button => button.setAttribute('aria-current', 'false'));
    modeButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(model.modes[i] === option)));
    const anatomy = option.id === 'anatomy';
    const swallowingMode = option.id === 'swallowing';
    for (const button of [play, pause, restart, directionToggle]) button.hidden = anatomy;
    calloutToggle.hidden = labelToggle.hidden = choices.hidden = !anatomy;
    advanceSpeed.hidden = note.hidden = anatomy;
    replay.hidden = status.hidden = sequence.hidden = !swallowingMode;
    info.replaceChildren(...option.paragraphs.map(text => el('p', text)));
    updateAnatomy();
    updateControls();
    draw();
  }
  const modeButtons = model.modes.map(option => {
    const button = control(option.title);
    button.addEventListener('click', () => setMode(option));
    tabs.append(button);
    return button;
  });

  play.addEventListener('click', start);
  pause.addEventListener('click', stop);
  restart.addEventListener('click', beginAgain);
  replay.addEventListener('click', beginAgain);
  labelToggle.addEventListener('click', () => {
    labelsVisible = !labelsVisible;
    labelToggle.textContent = labelsVisible ? 'Hide anatomical labels' : 'Show anatomical labels';
    updateAnatomy();
  });
  directionToggle.addEventListener('click', () => {
    arrowsVisible = !arrowsVisible;
    directionToggle.textContent = arrowsVisible ? 'Hide directional arrows' : 'Show directional arrows';
    draw();
  });
  calloutToggle.addEventListener('click', () => {
    calloutVisible = !calloutVisible;
    calloutToggle.textContent = calloutVisible ? 'Hide vocal fold callout' : 'Show vocal fold callout';
    updateAnatomy();
  });
  for (const button of [play, pause, restart, replay]) button.classList.add('anatomy-motion-control');
  controls.append(play, pause, restart, replay, labelToggle, directionToggle, calloutToggle);
  viewer.classList.add('pharynx-viewer');
  viewer.append(tabs, layout, status, sequence, controls, advanceSpeed, choices, selection, info, note, imageError);
  mode = model.modes[0];
  setMode(mode);
  swallowing.addEventListener('load', () => { swimReady = true; updateControls(); }, { once: true });
  swallowing.addEventListener('error', () => { swimFailed = true; updateControls(); }, { once: true });
  swallowing.src = new URL(model.swallowImage.src, configUrl).href;
}
