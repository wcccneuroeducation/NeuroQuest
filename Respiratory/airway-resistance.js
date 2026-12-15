const ns = 'http://www.w3.org/2000/svg';
let nextId = 0;

function svg(tag, attrs = {}) {
  const node = document.createElementNS(ns, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  return node;
}

export function resistanceValues(diameters, mode) {
  return diameters.map(diameter => {
    const ratio = diameter / diameters[0];
    const area = ratio ** 2;
    const resistance = ratio ** -4;
    const flow = mode === 'flow' ? 1 : 1 / resistance;
    return { diameter, area, resistance, flow, velocity: flow / area, pressure: flow * resistance };
  });
}

export function renderAirwayResistance(config, element, alt, laminarVelocity) {
  const { width, height, lumens, diameters, colour, pressureColour } = config;
  const prefix = 'resistance-' + ++nextId;
  const root = element('section', undefined, 'physics-viewer resistance-viewer');
  root.setAttribute('aria-label', config.title);
  const modeControls = element('div', undefined, 'anatomy-controls nasal-segments');
  modeControls.setAttribute('role', 'group');
  modeControls.setAttribute('aria-label', 'Compare airway resistance');
  const stage = element('div', undefined, 'physics-stage airway-comparison');
  const background = element('img');
  background.width = width;
  background.height = height;
  background.alt = alt;
  const diagram = svg('svg', { viewBox: `0 0 ${width} ${height}`, class: 'physics-overlay', 'aria-hidden': 'true' });
  const defs = svg('defs');
  const glow = svg('linearGradient', { id: prefix + '-glow' });
  glow.append(svg('stop', { 'stop-color': colour, 'stop-opacity': 0 }),
    svg('stop', { offset: '100%', 'stop-color': colour, 'stop-opacity': .85 }));
  const arrowTip = svg('marker', { id: prefix + '-tip', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto' });
  arrowTip.append(svg('path', { d: 'M0 0 L10 5 L0 10 Z', fill: colour }));
  defs.append(glow, arrowTip);
  diagram.append(defs);
  const labels = svg('g');
  const readouts = svg('g');
  const arrows = svg('g');
  const rows = lumens.map(({ left, right, top, bottom }, index) => {
    const clipId = prefix + '-clip-' + index;
    const clip = svg('clipPath', { id: clipId });
    clip.append(svg('rect', { x: left, y: top, width: right - left, height: bottom - top }));
    defs.append(clip);
    const layer = svg('g', { 'clip-path': `url(#${clipId})` });
    const trails = svg('g');
    const pulses = svg('g');
    const lengths = right - left;
    const particles = [];
    const middle = (top + bottom) / 2;
    for (let lane = 0; lane < config.lanes; lane++) {
      const offset = .8 * (2 * lane / (config.lanes - 1) - 1);
      const y = middle + offset * (bottom - top) / 2;
      trails.append(svg('line', { x1: left, x2: right, y1: y, y2: y, stroke: colour, 'stroke-width': 2.5, opacity: .45 }));
      for (let i = 0; i < config.pulsesPerLane; i++) {
        const mark = svg('g');
        const wake = svg('rect', { x: -145, y: -2.8, width: 145, height: 5.6, rx: 2.8, fill: `url(#${prefix}-glow)` });
        mark.append(wake, svg('circle', { r: 8, fill: colour, opacity: .34 }), svg('circle', { r: 4, fill: '#d4f8ff' }));
        pulses.append(mark);
        const initial = ((i / config.pulsesPerLane + lane * .061) % 1) * lengths;
        particles.push({ mark, wake, y, initial, position: initial, velocity: laminarVelocity(offset) });
      }
    }
    layer.append(trails, pulses);
    diagram.append(layer);
    const captionY = index === 0 ? 22 : 407;
    for (const [text, x, w, target, color] of [
      [config.tubeLabels[index] + ' · ' + diameters[index] + ' mm', 815, 540, undefined, colour],
      ['Inlet pressure', 135, 265, [left, top], pressureColour],
      ['Outlet pressure', 1770, 272, [right, top], pressureColour]
    ]) {
      if (target) labels.append(svg('line', {
        x1: target[0], y1: captionY + 40, x2: target[0], y2: target[1], stroke: color,
        'stroke-width': 2, 'marker-end': `url(#${prefix}-tip)`
      }));
      const titleBox = svg('rect', { x, y: captionY, width: w, height: 38, rx: 8, fill: '#091a2a', stroke: color, 'stroke-width': 2 });
      const title = svg('text', { x: x + w / 2, y: captionY + 26, fill: '#f1f7ff', 'font-size': 25, 'text-anchor': 'middle' });
      title.textContent = text;
      labels.append(titleBox, title);
    }
    const pressureBarY = captionY + 48;
    const pressureBar = svg('rect', { x: 145, y: pressureBarY, width: 224, height: 10, rx: 5, fill: pressureColour, class: 'resistance-pressure-fill' });
    const pressureText = svg('text', { x: 145, y: pressureBarY + 29, fill: pressureColour, 'font-size': 25 });
    const outlet = svg('text', { x: 1898, y: pressureBarY + 29, fill: pressureColour, 'font-size': 25, 'text-anchor': 'middle' });
    outlet.textContent = 'Outlet 0';
    const flowY = index === 0 ? 90 : 644;
    const airflow = svg('text', { x: 1086, y: flowY, fill: colour, 'font-size': 30, 'font-weight': 650, 'text-anchor': 'middle' });
    readouts.append(svg('rect', { x: 145, y: pressureBarY, width: 224, height: 10, rx: 5, fill: '#4c3825' }), pressureBar, pressureText, outlet, airflow);
    arrows.append(svg('line', { x1: 975, y1: middle, x2: 1200, y2: middle, stroke: colour, 'stroke-width': 3,
      'marker-end': `url(#${prefix}-tip)` }));
    return { left, lengths, particles, trails, pressureBar, pressureText, airflow, velocity: 1 };
  });
  diagram.append(readouts, labels, arrows);
  arrows.classList.add('physics-hidden');
  stage.append(background, diagram);
  const error = element('p', 'The airway narrowing image could not be loaded.');
  error.hidden = true;
  background.addEventListener('error', () => { stop(); stage.hidden = true; error.hidden = false; });
  background.src = config.image;

  const description = element('p');
  description.setAttribute('role', 'status');
  const controlBar = element('div', undefined, 'anatomy-controls');
  controlBar.setAttribute('role', 'group');
  controlBar.setAttribute('aria-label', 'Resistance animation controls');
  function button(label, click) {
    const control = element('button', label, 'action');
    control.type = 'button';
    control.addEventListener('click', click);
    return control;
  }
  const speedLabel = element('label', undefined, 'physics-slider');
  const speed = element('input');
  speed.type = 'range';
  speed.min = 25;
  speed.max = 125;
  speed.value = config.defaultSpeed;
  const output = element('output', speed.value + '%');
  speedLabel.append(element('span', 'Animation speed'), speed, output);
  speed.addEventListener('input', () => { output.textContent = speed.value + '%'; });

  const names = ['Internal diameter', 'Cross-sectional area', 'Resistance', 'Volumetric airflow', 'Mean airflow velocity', 'Pressure difference'];
  const table = element('table', undefined, 'resistance-table');
  const head = element('thead');
  const headRow = element('tr');
  for (const title of ['Measurement', 'Wider tube', 'Narrower tube']) {
    const th = element('th', title);
    th.scope = 'col';
    headRow.append(th);
  }
  head.append(headRow);
  const body = element('tbody');
  const cells = names.map(name => {
    const row = element('tr');
    const header = element('th', name);
    header.scope = 'row';
    const values = [element('td'), element('td')];
    row.append(header, ...values);
    body.append(row);
    return values;
  });
  table.append(element('caption', 'Relative to the wider tube'), head, body);
  const graph = pressureGraph(element, colour, pressureColour);

  let mode = config.modes[0];
  let values = resistanceValues(diameters, mode.id);
  rows.forEach((row, i) => { row.velocity = values[i].velocity; });
  let frame;
  let last;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const play = button('Play', start);
  const pause = button('Pause', stop);
  const restart = button('Restart', () => {
    stop();
    rows.forEach((row, i) => {
      row.velocity = values[i].velocity;
      row.particles.forEach(pulse => { pulse.position = pulse.initial; });
    });
    draw(0);
    start();
  });
  function toggle(name, initial, change) {
    let shown = initial;
    const control = button((shown ? 'Hide ' : 'Show ') + name, () => {
      shown = !shown;
      control.textContent = (shown ? 'Hide ' : 'Show ') + name;
      change(shown);
    });
    return control;
  }
  controlBar.append(play, pause, restart,
    toggle('labels', true, shown => labels.classList.toggle('physics-hidden', !shown)),
    toggle('directional arrows', false, shown => arrows.classList.toggle('physics-hidden', !shown)),
    toggle('airflow trails', true, shown => rows.forEach(({ trails, particles }) => {
      trails.classList.toggle('physics-hidden', !shown);
      for (const { wake } of particles) wake.classList.toggle('physics-hidden', !shown);
    })));
  for (const item of [play, pause, restart]) item.classList.add('anatomy-motion-control');
  const modeButtons = config.modes.map(option => {
    const item = button(option.title, () => {
      mode = option;
      values = resistanceValues(diameters, mode.id);
      update();
    });
    modeControls.append(item);
    return item;
  });

  const pct = value => value * 100 + '%';
  function update() {
    modeButtons.forEach((item, i) => item.setAttribute('aria-pressed', String(mode === config.modes[i])));
    values.forEach(({ diameter, area, resistance, flow, velocity, pressure }, i) => {
      [diameter + ' mm', pct(area), resistance + '×', pct(flow), velocity + '×', pressure + '×']
        .forEach((text, row) => { cells[row][i].textContent = text; });
      rows[i].pressureBar.style.transform = `scaleX(${pressure / 16})`;
      rows[i].pressureText.textContent = 'Inlet ' + pressure;
      rows[i].airflow.textContent = 'Volumetric airflow ' + pct(flow);
    });
    description.textContent = mode.explanation;
    graph.update(values, mode.id);
  }

  function draw(dt) {
    for (const [i, row] of rows.entries()) {
      row.velocity += (values[i].velocity - row.velocity) * (1 - Math.exp(-dt * 7));
      for (const pulse of row.particles) {
        pulse.position = (pulse.position + dt * config.baseSpeed * Number(speed.value) / 100 *
          row.velocity * pulse.velocity) % row.lengths;
        pulse.mark.setAttribute('transform', `translate(${row.left + pulse.position} ${pulse.y})`);
      }
    }
  }

  function tick(now) {
    if (!root.isConnected || reduced.matches) { stop(); return; }
    draw(Math.min(.04, (now - (last ?? now)) / 1000));
    last = now;
    frame = requestAnimationFrame(tick);
  }
  function start() {
    if (frame !== undefined || reduced.matches || !error.hidden) return;
    play.disabled = true;
    pause.disabled = false;
    frame = requestAnimationFrame(tick);
  }
  function stop() {
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = last = undefined;
    play.disabled = false;
    pause.disabled = true;
  }

  root.append(modeControls, stage, error, controlBar, speedLabel,
    element('p', 'Animation is disabled while reduced motion is enabled.', 'anatomy-reduced-motion'),
    graph.root, description, table, element('p', config.assumptions, 'practice-meta'));
  stop();
  update();
  draw(0);
  return root;
}

function pressureGraph(element, cyan, amber) {
  const root = element('figure', undefined, 'resistance-graph');
  const title = element('h4', 'Pressure difference required to move gas through each airway');
  const subtitle = element('p', undefined, 'resistance-graph-subtitle');
  const caption = element('p', 'This graph shows how pressure decreases along the length of each airway as resistance is overcome.', 'practice-meta');
  const scale = element('p', undefined, 'practice-meta');
  scale.setAttribute('role', 'status');
  const chart = svg('svg', { viewBox: '0 0 620 240', role: 'img' });
  const label = (x, y, content, anchor = 'start') => {
    const node = svg('text', { x, y, 'text-anchor': anchor, fill: 'currentColor', 'font-size': 15 });
    node.textContent = content;
    chart.append(node);
    return node;
  };
  const ground = 183;
  const start = 59;
  const end = 567;
  const axisHeight = 137.6;
  const ticks = Array.from({ length: 5 }, (_, i) => {
    const y = ground - i * axisHeight / 4;
    chart.append(svg('line', { x1: start, x2: end, y1: y, y2: y, stroke: 'currentColor', opacity: .22 }));
    return label(start - 9, y + 5, '', 'end');
  });
  chart.append(svg('line', { x1: start, x2: start, y1: ground - axisHeight, y2: ground, stroke: 'currentColor', opacity: .4 }));
  label(start, 21, 'Relative pressure above outlet pressure');
  label(start, 207, 'Airway entrance');
  label(end, 207, 'Airway exit', 'end');
  label((start + end) / 2, 232, 'Distance along airway', 'middle');
  const lines = [cyan, amber].map(stroke => {
    const node = svg('line', { x1: start, y1: ground, x2: end, y2: ground,
      stroke, 'stroke-width': 3.8, 'vector-effect': 'non-scaling-stroke' });
    chart.append(node);
    return node;
  });
  const legend = element('p', 'Cyan: wider tube. Amber dashed: narrower tube.', 'practice-meta');
  lines[1].setAttribute('stroke-dasharray', '8 6');
  root.append(title, subtitle, caption, scale, chart, legend);
  return {
    root,
    update(values, mode) {
      const [wide, narrow] = values;
      const maximum = Math.max(wide.pressure, narrow.pressure);
      subtitle.textContent = mode === 'flow'
        ? 'Same airflow – Different pressure requirements'
        : 'Same pressure difference – Different airflow volumes';
      scale.textContent = `Vertical scale for this mode: 0–${maximum} relative pressure units.`;
      ticks.forEach((tick, i) => { tick.textContent = String(maximum * i / 4); });
      lines.forEach((line, i) => line.setAttribute('y1', ground - axisHeight * values[i].pressure / maximum));
      chart.setAttribute('aria-label', `Pressure decreases linearly from ${wide.pressure} in the wider tube and ${narrow.pressure} in the narrower tube to zero at both outlets. Vertical scale: 0 to ${maximum}.`);
    }
  };
}
