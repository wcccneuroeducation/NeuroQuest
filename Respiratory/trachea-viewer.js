import { instrumentPanel } from './lab-instruments.js';

const clamp = (value, max = 1) => Math.min(max, Math.max(0, value));
const smooth = x => x * x * (3 - 2 * x);

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function atX(points, x) {
  const index = points.findIndex(([px]) => px >= x);
  if (index <= 0) return points[index === 0 ? 0 : points.length - 1][1];
  const [left, y] = points[index - 1];
  const [right, end] = points[index];
  return y + (end - y) * (x - left) / (right - left);
}

export function ciliumStroke(phase, length) {
  if (phase < .38) {
    const stroke = smooth(phase / .38);
    return { reach: length * (.91 + .09 * Math.sin(Math.PI * stroke)), bend: length * (stroke - .5) * .82, curl: .16 };
  }
  const recovery = smooth((phase - .38) / .62);
  return { reach: length * (.91 - .49 * Math.sin(Math.PI * recovery)),
    bend: length * (.5 - recovery) * .82, curl: .16 + .85 * Math.sin(Math.PI * recovery) };
}

export function retainedMucus(mode, elapsed) {
  return mode.mucus + clamp(elapsed * mode.growth, 22);
}

export function mountTracheaViewer({ config, configUrl, viewer, stage, svg, prefix, point, svgElement, control, annotationLabel }) {
  const model = config.mucociliary;
  stage.classList.add('trachea-stage');
  const mainControls = el('div', undefined, 'anatomy-controls');
  const key = el('div', undefined, 'anatomy-choices');
  key.setAttribute('role', 'group');
  key.setAttribute('aria-label', 'Tracheal anatomy');
  const description = el('p', 'Select a structure to see its function.', 'anatomy-detail');
  description.setAttribute('role', 'status');
  const track = svgElement('g');
  svg.append(track);
  let selected;
  let showMain = true;

  const structures = config.structures.map(structure => {
    const { group, target } = structure;
    const colors = config.groups[group];
    const { label, rect, sheen, name, x, y, w, h } = annotationLabel(structure, colors, point, prefix);
    const [cx, cy] = point(target);
    label.append(svgElement('polyline', {
      points: [[cx > x + w / 2 ? x + w : x, y + h / 2], [cx, cy]].join(' '),
      class: 'anatomy-arrow', stroke: colors.arrow, 'marker-end': `url(#${prefix}-arrow-${group})`
    }), rect, sheen, name);
    const spot = svgElement('circle', { cx, cy, r: 13, class: 'anatomy-hotspot', stroke: colors.border });
    const button = control(structure.label);
    button.style.setProperty('--anatomy-accent', colors.border);
    const choose = () => {
      selected = selected === structure ? undefined : structure;
      updateAnatomy();
    };
    for (const target of [button, spot, rect, name]) target.addEventListener('click', choose);
    track.append(label, spot);
    key.append(button);
    return { label, spot, button, structure };
  });
  function updateAnatomy() {
    for (const { label, spot, button, structure } of structures) {
      const active = selected === structure;
      label.classList.toggle('is-hidden', !active || !showMain);
      spot.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    }
    track.classList.toggle('is-hidden', !showMain);
    description.textContent = selected ? selected.label + ' · ' + selected.description : 'Select a structure to see its function.';
  }

  const anatomyToggle = control('Hide anatomy labels');
  anatomyToggle.addEventListener('click', () => {
    showMain = !showMain;
    anatomyToggle.textContent = showMain ? 'Hide anatomy labels' : 'Show anatomy labels';
    updateAnatomy();
  });
  const magnified = el('section', undefined, 'mucociliary-viewer');
  const title = el('h4', 'Mucociliary escalator');
  title.tabIndex = -1;
  const zoom = () => { title.focus(); title.scrollIntoView({ block: 'start' }); };
  const zoomButton = control('Magnify the tracheal lining');
  zoomButton.addEventListener('click', zoom);
  const [cx, cy] = point(model.hotspot);
  const zoomSpot = svgElement('g', { class: 'mucociliary-zoom' });
  zoomSpot.append(svgElement('circle', { cx, cy, r: 22, stroke: '#ffb454', 'stroke-width': 4 }),
    svgElement('path', { d: `M${cx - 9} ${cy}h18m-9 -9v18`, stroke: '#ffcc93', 'stroke-width': 3 }));
  zoomSpot.addEventListener('click', zoom);
  svg.append(zoomSpot);
  mainControls.append(anatomyToggle, zoomButton);
  viewer.append(mainControls, stage, key, description, magnified);
  magnified.append(title, el('p', 'This horizontal view shows mucus moving upwards along the trachea towards the throat. This clearance is independent of the direction of inspired airflow.'));
  updateAnatomy();

  const image = el('img');
  image.alt = model.image.alt;
  const loading = el('p', 'Loading the magnified epithelium…', 'practice-meta');
  magnified.append(loading);
  image.addEventListener('load', () => {
    if (!magnified.isConnected) return;
    loading.replaceWith(renderEscalator({ model, image, groups: config.groups, prefix, svgElement, control }));
  }, { once: true });
  image.addEventListener('error', () => { loading.textContent = 'The magnified epithelium could not be loaded.'; }, { once: true });
  image.src = new URL(model.image.src, configUrl).href;
}

function renderEscalator({ model, image, groups, prefix, svgElement: svg, control }) {
  const width = 1000;
  const height = width * image.naturalHeight / image.naturalWidth;
  const point = ([x, y]) => [x * width / 100, y * height / 100];
  const surface = model.surface.map(point);
  const openings = model.goblets.map(point);
  const topAt = x => atX(surface, x);
  const root = el('div', undefined, 'mucociliary-figure');
  const panel = el('div', undefined, 'anatomy-stage mucociliary-stage');
  const overlay = svg('svg', { viewBox: `0 0 ${width} ${height}`, 'aria-hidden': 'true' });
  panel.append(image, overlay);
  const defs = svg('defs');
  const arrowId = prefix + '-clearance-arrow';
  const arrow = svg('marker', { id: arrowId, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 4, markerHeight: 4, orient: 'auto' });
  arrow.append(svg('path', { d: 'M0 0 L10 5 L0 10 Z', fill: '#ffd890' }));
  defs.append(arrow);
  overlay.append(defs);
  const liquid = svg('path', { fill: '#3586d9', 'fill-opacity': .25 });
  const ciliaLayer = svg('g');
  const mucus = svg('path', { fill: '#ffa935', 'fill-opacity': .29 });
  const highlights = svg('path', { fill: 'none', stroke: '#ffcc7b', 'stroke-width': 2, 'stroke-opacity': .52, 'stroke-dasharray': '10 26 5 37' });
  const secretion = svg('g', { fill: '#ffd584' });
  const debrisLayer = svg('g');
  const direction = svg('g', { class: 'mucociliary-direction' });
  const annotations = svg('g');
  overlay.append(liquid, ciliaLayer, mucus, highlights, secretion, debrisLayer, direction, annotations);
  const arrowY = height * .19;
  const directionText = svg('text', { x: width / 2, y: arrowY - 13, 'text-anchor': 'middle', fill: '#ffd890', 'font-size': 24 });
  directionText.textContent = 'Towards the pharynx';
  direction.append(svg('line', { x1: width * .25, x2: width * .75, y1: arrowY, y2: arrowY, stroke: '#ffd890',
    'stroke-width': 3, 'marker-end': `url(#${arrowId})` }), directionText);
  const palette = ['#b78dff', '#88c9ff', '#cbd9ff', '#a695f3'];
  const cilia = model.cells.flatMap((cell, cellIndex) => {
    const points = cell.map(point);
    const first = points[0][0];
    const count = Math.floor((points.at(-1)[0] - first) / model.cilia.spacing) + 1;
    return Array.from({ length: count }, (_, index) => {
      const x = first + index * model.cilia.spacing;
      const node = svg('path', { fill: palette[(cellIndex + index) % palette.length], opacity: .82 });
      ciliaLayer.append(node);
      return { x, y: atX(points, x), node, cellIndex, index };
    });
  });
  const droplets = openings.map(() => {
    const dot = svg('circle', { r: 4 });
    secretion.append(dot);
    return dot;
  });
  const choices = el('div', undefined, 'anatomy-choices');
  choices.setAttribute('role', 'group');
  choices.setAttribute('aria-label', 'Magnified illustration labels');
  const detail = el('p', 'Select a label to explore the magnified illustration.', 'anatomy-detail');
  detail.setAttribute('role', 'status');

  let activeLabel;
  let showLabels = true;
  let showArrow = true;
  let mode = model.modes[0];
  let elapsed = 0;
  let drift = 0;
  let frame;
  let previous;
  let generation = 0;
  let nextArrival = 0;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const particles = [];
  const modeControls = el('div', undefined, 'anatomy-controls nasal-segments');
  modeControls.setAttribute('role', 'group');
  modeControls.setAttribute('aria-label', 'Mucociliary physiology mode');
  const controls = el('div', undefined, 'anatomy-controls');
  const play = control('Play');
  const pause = control('Pause');
  const restart = control('Restart');
  const labelToggle = control('Hide labels');
  const directionToggle = control('Hide directional arrow');
  const speed = el('input');
  speed.type = 'range';
  speed.min = '50';
  speed.max = '150';
  speed.value = '100';
  const output = el('output', '100%');
  const speedLabel = el('label', undefined, 'physics-slider anatomy-motion-control');
  speedLabel.append(el('span', 'Animation speed'), speed, output);
  speed.addEventListener('input', () => { output.textContent = speed.value + '%'; });
  const statusPanel = instrumentPanel('Mucociliary clearance · illustrative status');
  const statuses = el('div', undefined, 'mucociliary-statuses');
  const statusFields = ['Ciliary activity', 'Airway surface hydration', 'Mucus viscosity', 'Mucus clearance effectiveness'].map(title => {
    const cell = el('div', undefined, 'lab-display');
    const value = el('strong', undefined, 'mucociliary-value');
    cell.append(el('span', title), value);
    statuses.append(cell);
    return value;
  });
  statusPanel.append(statuses);
  const heading = el('h4');
  const explanation = el('p');
  const reducedNote = el('p', 'Motion is disabled. Select a mode to compare the static layers and status indicators.', 'anatomy-reduced-motion');

  const marker = svg('circle', { r: 8, fill: 'none', stroke: '#ffda9e', 'stroke-width': 3 });
  const connector = svg('path', { fill: 'none', stroke: '#ffda9e', 'stroke-width': 2, 'marker-end': `url(#${arrowId})` });
  const box = svg('rect', { rx: 7, height: 38, fill: '#0b1a2e', 'stroke-width': 2 });
  const name = svg('text', { fill: '#f1f7ff', 'font-size': 20, 'text-anchor': 'middle' });
  annotations.append(connector, marker, box, name);
  const labelButtons = model.labels.map(label => {
    const button = control(label.label);
    button.style.setProperty('--anatomy-accent', groups[label.group].border);
    button.addEventListener('click', () => {
      activeLabel = activeLabel === label ? undefined : label;
      updateLabelControls();
      draw();
    });
    choices.append(button);
    return button;
  });

  function updateLabelControls() {
    choices.hidden = !showLabels;
    detail.hidden = !showLabels;
    detail.textContent = activeLabel ? activeLabel.description : 'Select a label to explore the magnified illustration.';
    labelButtons.forEach((button, index) => button.setAttribute('aria-pressed', String(model.labels[index] === activeLabel)));
  }

  function addDebris(x, airborne) {
    const seed = generation++;
    const node = svg('circle', { r: 2 + seed % 4 * .65, fill: ['#d99850', '#ffe6a7', '#aa6537'][seed % 3] });
    debrisLayer.append(node);
    particles.push({ x, airborne, age: airborne ? 0 : 1, fraction: .28 + seed % 4 * .13, node });
  }

  function mucusBottom(x) {
    return topAt(x) - mode.depth + 1.1 * Math.sin(x * .053 - drift * .065);
  }

  function band(upper, lower) {
    return 'M' + surface.map(([x]) => [x, upper(x)].join(',')).join('L') +
      'L' + [...surface].reverse().map(([x]) => [x, lower(x)].join(',')).join('L') + 'Z';
  }

  function draw() {
    const thickness = retainedMucus(mode, elapsed);
    const mucusTop = x => mucusBottom(x) - thickness - 1.7 * Math.sin(x * .04 - drift * .048);
    liquid.setAttribute('d', band(mucusBottom, topAt));
    mucus.setAttribute('d', band(mucusTop, mucusBottom));
    mucus.setAttribute('fill-opacity', Math.min(.52, .23 + mode.viscosity * .085));
    highlights.setAttribute('d', 'M' + surface.map(([x]) => [x, (mucusTop(x) + mucusBottom(x)) / 2].join(',')).join('L'));
    highlights.setAttribute('stroke-dashoffset', -drift);
    for (const { x, y, node, cellIndex, index } of cilia) {
      const stagger = .66 * mode.coherence * x / width + (1 - mode.coherence) * (.21 * cellIndex + .09 * index);
      const phase = ((elapsed * mode.beat - stagger) % 1 + 1) % 1;
      const length = model.cilia.length * (.13 + .87 * mode.depth / 24);
      const { reach, bend, curl } = ciliumStroke(phase, length);
      node.setAttribute('d', `M${x - 1.05},${y} C${x - 2 - bend * .25},${y - reach * .42} ${x + bend * curl - 2},${y - reach * .87} ${x + bend},${y - reach}
        C${x + bend * curl + 2},${y - reach * .82} ${x + 1 - bend * .25},${y - reach * .39} ${x + 1.05},${y}Z`);
    }
    droplets.forEach((dot, i) => {
      const [x, y] = openings[i];
      const age = (elapsed / mode.secretion + i * .39) % 1;
      const join = smooth(clamp(age / .56));
      const target = (mucusTop(x) + mucusBottom(x)) / 2;
      dot.setAttribute('cx', x + 8 * join);
      dot.setAttribute('cy', y + (target - y) * join);
      dot.setAttribute('opacity', age > .68 ? 0 : Math.sin(Math.PI * clamp(age / .68)) * .83);
    });
    for (const particle of particles) {
      const { node, x, airborne, age, fraction } = particle;
      const y = airborne ? Math.max(height * .10, mucusTop(x) - 65 * (1 - smooth(clamp(age)))) :
        mucusTop(x) + (mucusBottom(x) - mucusTop(x)) * fraction;
      node.setAttribute('cx', x);
      node.setAttribute('cy', y);
    }
    annotations.classList.toggle('is-hidden', !showLabels || !activeLabel);
    if (activeLabel) {
      const [x, fixedY] = point(activeLabel.target);
      const trapped = particles.find(particle => !particle.airborne);
      const cx = activeLabel.layer === 'debris' && trapped ? trapped.x : x;
      const top = mucusTop(cx);
      const bottom = mucusBottom(cx);
      const y = activeLabel.layer === 'liquid' ? (bottom + topAt(cx)) / 2
        : activeLabel.layer === 'mucus' ? (top + bottom) / 2
        : activeLabel.layer === 'debris' && trapped ? top + (bottom - top) * trapped.fraction : fixedY;
      const center = Math.max(210, Math.min(790, cx));
      const boxY = 21;
      box.setAttribute('x', center - 205);
      box.setAttribute('y', boxY);
      box.setAttribute('width', 410);
      box.setAttribute('stroke', groups[activeLabel.group].border);
      name.setAttribute('x', center);
      name.setAttribute('y', boxY + 26);
      name.textContent = activeLabel.label;
      connector.setAttribute('d', `M${center},${boxY + 38} L${cx},${y}`);
      marker.setAttribute('cx', cx);
      marker.setAttribute('cy', y);
    }
  }

  function advance(dt) {
    elapsed += dt;
    drift += mode.speed * dt;
    if (elapsed >= nextArrival && particles.length < 34) {
      const x = mode.id === 'normal' ? 24 + (generation * 53) % 470 : 50 + (generation * 97) % 780;
      addDebris(x, true);
      nextArrival = elapsed + mode.interval;
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      if (p.airborne) {
        p.age += dt * 1.25;
        if (p.age >= 1) { p.airborne = false; p.fraction = 0; }
      } else {
        p.x += mode.speed * dt;
        p.fraction += (.45 - p.fraction) * (1 - Math.exp(-4 * dt));
      }
      if (p.x > width + 5) {
        p.node.remove();
        particles.splice(i, 1);
      }
    }
  }
  function stop() {
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = previous = undefined;
    play.disabled = false;
    pause.disabled = true;
  }
  function tick(now) {
    if (!root.isConnected || reduced.matches) { stop(); return; }
    const dt = Math.min(.05, (now - (previous ?? now)) / 1000) * Number(speed.value) / 100;
    previous = now;
    advance(dt);
    draw();
    frame = requestAnimationFrame(tick);
  }
  function start() {
    if (frame !== undefined || reduced.matches) return;
    play.disabled = true;
    pause.disabled = false;
    frame = requestAnimationFrame(tick);
  }
  function reset() {
    stop();
    elapsed = drift = generation = 0;
    nextArrival = 1;
    particles.length = 0;
    debrisLayer.replaceChildren();
    for (const x of [56, 164, 320, 415, 545, 680, 912]) addDebris(x, false);
    draw();
  }
  const selectors = model.modes.map(option => {
    const button = control(option.title);
    button.addEventListener('click', () => {
      mode = option;
      updateMode();
    });
    modeControls.append(button);
    return button;
  });
  function updateMode() {
    selectors.forEach((button, index) => button.setAttribute('aria-pressed', String(model.modes[index] === mode)));
    heading.textContent = mode.title;
    explanation.textContent = mode.description;
    statusFields.forEach((node, index) => { node.textContent = mode.status[index]; });
    reset();
  }
  play.addEventListener('click', start);
  pause.addEventListener('click', stop);
  restart.addEventListener('click', () => { reset(); start(); });
  labelToggle.addEventListener('click', () => {
    showLabels = !showLabels;
    labelToggle.textContent = showLabels ? 'Hide labels' : 'Show labels';
    updateLabelControls();
    draw();
  });
  directionToggle.addEventListener('click', () => {
    showArrow = !showArrow;
    directionToggle.textContent = showArrow ? 'Hide directional arrow' : 'Show directional arrow';
    direction.classList.toggle('is-hidden', !showArrow);
  });
  for (const button of [play, pause, restart]) button.classList.add('anatomy-motion-control');
  controls.append(play, pause, restart, labelToggle, directionToggle);
  root.append(modeControls, panel, statusPanel, controls, speedLabel, choices, detail, heading, explanation, reducedNote);
  updateMode();
  return root;
}
