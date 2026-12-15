import { conductingZone } from './bronchial-lesson.js';
import { node, svg } from './lab-instruments.js';

const cyan = '#55ddff';
const cartilage = '#329aff';
const lining = '#bc71ff';
const muscle = '#ef558f';
const referenceRadius = 64;

const wallStyles = {
  'c-ring': { arcs: [[113, 427]], band: 7, muscle: 2.6 },
  support: { arcs: [[4, 101], [114, 221], [237, 350]], band: 6, muscle: 3.5 },
  plates: { arcs: [[7, 58], [84, 126], [154, 191], [216, 258], [291, 337]], band: 5, muscle: 4.5 },
  'small-plates': { arcs: [[19, 45], [109, 132], [208, 240], [304, 325]], band: 3, muscle: 5 },
  muscle: { arcs: [], band: 0, muscle: 6 }
};

const mix = (from, to, ratio) => from + (to - from) * ratio;
const smooth = ratio => ratio * ratio * (3 - 2 * ratio);

function measureRoute(points) {
  let length = 0;
  const segments = points.slice(1).map((end, index) => {
    const start = points[index];
    const distance = Math.hypot(end[0] - start[0], end[1] - start[1]);
    length += distance;
    return { start, end, distance, cumulative: length };
  });
  return progress => {
    const target = progress * length;
    const { start, end, distance, cumulative } = segments.find(segment => segment.cumulative >= target) ?? segments.at(-1);
    const fraction = distance ? (target - cumulative + distance) / distance : 0;
    return start.map((value, axis) => mix(value, end[axis], fraction));
  };
}

function arc(radius, start, end) {
  const point = angle => [Math.cos(angle * Math.PI / 180) * radius, Math.sin(angle * Math.PI / 180) * radius].join(',');
  return `M${point(start)} A${radius},${radius} 0 ${end - start > 180 ? 1 : 0} 1 ${point(end)}`;
}

function airwayAnnotation(point, arrowId) {
  const leaderShadow = svg('line', { class: 'bronchial-leader-shadow' });
  const leader = svg('line', { class: 'bronchial-leader', 'marker-end': `url(#${arrowId})` });
  const rect = svg('rect', { rx: 9, class: 'bronchial-callout-box' });
  const text = svg('text', { class: 'bronchial-callout-text' });
  const group = svg('g');
  group.append(leaderShadow, leader, rect, text);
  return {
    group,
    place({ box, lines }, [targetX, targetY]) {
      const [x, y] = point(box);
      const [width, height] = point(box.slice(2));
      const cx = x + width / 2;
      const cy = y + height / 2;
      const dx = targetX - cx;
      const dy = targetY - cy;
      const edge = 1 / Math.max(1, Math.abs(dx) / (width / 2), Math.abs(dy) / (height / 2));
      for (const line of [leaderShadow, leader]) {
        line.setAttribute('x1', cx + dx * edge);
        line.setAttribute('y1', cy + dy * edge);
        line.setAttribute('x2', targetX);
        line.setAttribute('y2', targetY);
      }
      for (const [key, value] of Object.entries({ x, y, width, height })) rect.setAttribute(key, value);
      text.replaceChildren(...lines.map((line, index) => {
        const span = svg('tspan', { x: cx, y: cy + (index - (lines.length - 1) / 2) * 29 });
        span.textContent = line;
        return span;
      }));
    }
  };
}

function createCrossSection() {
  const drawing = svg('svg', { viewBox: '0 0 200 200', 'aria-hidden': 'true' });
  const crossSection = svg('g', { transform: 'translate(100 100)' });
  const reference = svg('circle', { r: referenceRadius, fill: 'none', stroke: '#a0b5d0', 'stroke-dasharray': '3 5', opacity: .7 });
  const airway = svg('g');
  const lumen = svg('circle', { r: referenceRadius, fill: '#100a21', stroke: lining, 'stroke-width': 2.5 });
  const wall = svg('circle', { r: 70, fill: 'none', stroke: muscle });
  const support = svg('g', { fill: 'none', stroke: cartilage, 'stroke-linecap': 'round' });
  airway.append(wall, lumen, support);
  crossSection.append(reference, airway);
  drawing.append(crossSection);
  let previousWall;
  return {
    drawing,
    show({ wall: structure }, diameter, original, magnified, reveal) {
      const style = wallStyles[structure];
      reference.style.display = magnified ? 'none' : '';
      airway.setAttribute('transform', `scale(${magnified ? 1 : diameter / original})`);
      wall.setAttribute('stroke-width', style.muscle);
      support.setAttribute('opacity', reveal);
      if (structure !== previousWall) {
        const radius = referenceRadius + 10 + style.band / 2;
        const plates = style.arcs.map(([start, end]) => svg('path', { d: arc(radius, start, end), 'stroke-width': style.band }));
        if (structure === 'c-ring') {
          const membrane = svg('path', {
            d: arc(radius - 3, 67, 113), stroke: '#cd8ac6', 'stroke-width': 3
          });
          plates.push(membrane);
        }
        support.replaceChildren(...plates);
        previousWall = structure;
      }
    }
  };
}

export function mountBronchialViewer({ config, viewer, stage, svg: overlay, point, control, prefix }) {
  const { stages, secondsPerStage, travelSeconds, secondaryMainPath } = config.bronchialJourney;
  const totalTime = stages.length * secondsPerStage;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const layout = node('div', undefined, 'bronchial-layout');
  stage.classList.add('bronchial-stage');
  const inset = node('div', undefined, 'bronchial-inset');
  const crossSection = createCrossSection();
  const airwayTitle = node('h4');
  const diameter = node('p', undefined, 'bronchial-diameter');
  const scaleText = node('p', undefined, 'bronchial-scale');
  const wallKey = node('ul', undefined, 'bronchial-wall-key');
  const cartilageKey = node('li', 'Cartilage', 'bronchial-wall-cartilage');
  wallKey.append(cartilageKey, node('li', 'Epithelium', 'bronchial-wall-lining'), node('li', 'Smooth muscle', 'bronchial-wall-muscle'));
  const magnify = control('Magnify airway wall');
  inset.append(crossSection.drawing, airwayTitle, diameter, scaleText, wallKey, magnify);
  layout.append(stage, inset);

  const arrowId = prefix + '-bronchial-arrow';
  const defs = svg('defs');
  const arrow = svg('marker', {
    id: arrowId, viewBox: '0 0 14 12', refX: 13, refY: 6,
    markerWidth: 14, markerHeight: 12, markerUnits: 'userSpaceOnUse', orient: 'auto'
  });
  arrow.append(svg('path', { d: 'M1 1 L13 6 L1 11 Z', fill: cyan, stroke: '#03101b', 'stroke-width': 1 }));
  defs.append(arrow);
  const anatomyLabels = svg('g');
  for (const annotation of config.anatomy.labels) {
    const item = airwayAnnotation(point, arrowId);
    item.place(annotation, point(annotation.target));
    anatomyLabels.append(item.group);
  }
  const routes = svg('g');
  const routeLabel = airwayAnnotation(point, arrowId);
  const pulse = svg('circle', { fill: '#d9fcff', class: 'bronchial-pulse' });
  const path = points => 'M' + points.join(' L');
  const stageRoutes = stages.map(entry => {
    const points = entry.path.map(point);
    return { d: path(points), position: measureRoute(points) };
  });
  const activePath = svg('path', { fill: 'none', stroke: cyan, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  const secondary = svg('path', { d: path(secondaryMainPath.map(point)), fill: 'none', stroke: cyan, 'stroke-width': 5,
    'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: .62 });
  routes.append(activePath, secondary, pulse);
  overlay.append(defs, routes, routeLabel.group, anatomyLabels);

  const modeControls = node('div', undefined, 'anatomy-controls');
  modeControls.setAttribute('role', 'group');
  modeControls.setAttribute('aria-label', 'Bronchial tree viewing mode');
  const anatomyButton = control('Anatomy');
  const journeyButton = control('Journey of a breath');
  modeControls.append(anatomyButton, journeyButton);
  const anatomyNote = node('p', config.anatomy.note);
  const anatomyKey = node('ul', undefined, 'bronchial-accessible-key');
  for (const { lines } of config.anatomy.labels) anatomyKey.append(node('li', lines.join(' ')));
  const selector = node('div', undefined, 'anatomy-controls bronchial-stage-selector');
  selector.setAttribute('role', 'group');
  selector.setAttribute('aria-label', 'Bronchial tree stages');
  const controls = node('div', undefined, 'anatomy-controls');
  const play = control('Play journey');
  const pause = control('Pause');
  const restart = control('Restart');
  const previous = control('Previous stage');
  const next = control('Next stage');
  const toggleLabels = control('Hide anatomical labels');
  const speed = node('input');
  Object.assign(speed, { type: 'range', min: '50', max: '150', step: '10', value: '100' });
  const speedValue = node('output', '100%');
  const speedControl = node('label', undefined, 'physics-slider anatomy-motion-control');
  speedControl.append(node('span', 'Animation speed'), speed, speedValue);
  speed.addEventListener('input', () => { speedValue.textContent = speed.value + '%'; });
  const detail = node('div', undefined, 'anatomy-detail bronchial-detail');
  detail.setAttribute('aria-live', 'polite');
  const explanation = node('p');
  const endpoint = node('div');
  endpoint.append(node('h4', 'The end of the conducting zone'), node('p', conductingZone[0]));
  detail.append(explanation, endpoint);
  const direction = node('p', 'The pulse follows one representative pathway. The other main bronchus also lights up to show how inspired gas travels into both lungs. Airway diameters are teaching examples and vary with the person, airway generation and lung volume.');
  const motionNote = node('p', 'Reduced motion is enabled. Select any stage to explore the anatomy.', 'anatomy-reduced-motion');

  let index = 0;
  let elapsed = 0;
  let frame;
  let lastTime;
  let magnified = false;
  let showLabels = true;
  let journey = false;
  let renderedIndex = -1;
  let displayedDiameter = stages[0].diameter;
  let displayedReveal = 1;

  const stageButtons = stages.map((entry, i) => {
    const button = control(`${i + 1}. ${entry.label}`);
    button.addEventListener('click', () => select(i));
    selector.append(button);
    return button;
  });

  function updateControls() {
    play.disabled = frame !== undefined;
    pause.disabled = frame === undefined;
    previous.disabled = index === 0;
    next.disabled = index === stages.length - 1;
  }

  function updateScale() {
    const factor = stages[0].diameter / stages[index].diameter;
    magnify.textContent = magnified ? 'Return to relative size' : 'Magnify airway wall';
    magnify.setAttribute('aria-pressed', String(magnified));
    scaleText.textContent = magnified
      ? `Magnified view · up to ${Number(factor.toFixed(1))}× relative size at this stage`
      : 'Relative-size view · dashed line shows the tracheal lumen diameter';
  }

  function setMode(isJourney) {
    if (journey && !isJourney) stop();
    journey = isJourney;
    anatomyButton.setAttribute('aria-pressed', String(!journey));
    journeyButton.setAttribute('aria-pressed', String(journey));
    layout.classList.toggle('bronchial-anatomy-layout', !journey);
    for (const element of [direction, selector, inset, controls, speedControl, detail, motionNote]) element.hidden = !journey;
    anatomyNote.hidden = anatomyKey.hidden = journey;
    routes.classList.toggle('is-hidden', !journey);
    anatomyLabels.classList.toggle('is-hidden', journey);
    routeLabel.group.classList.toggle('is-hidden', !journey || !showLabels);
  }

  function draw(stageTime, transitional) {
    const entry = stages[index];
    if (renderedIndex !== index) {
      renderedIndex = index;
      activePath.setAttribute('d', stageRoutes[index].d);
      activePath.setAttribute('stroke-width', entry.width);
      pulse.setAttribute('r', Math.max(1.35, entry.width * .55));
      secondary.classList.toggle('is-hidden', index !== 1);
      routeLabel.place(entry.callout, stageRoutes[index].position(entry.callout.alongPath));
      airwayTitle.textContent = entry.label;
      diameter.textContent = `Approximately ${entry.diameter} mm internal diameter`;
      cartilageKey.hidden = entry.wall === 'muscle';
      explanation.textContent = entry.description;
      endpoint.hidden = index !== stages.length - 1;
      stageButtons.forEach((button, i) => button.setAttribute('aria-current', i === index ? 'step' : 'false'));
      updateScale();
      updateControls();
    }
    const progress = transitional ? Math.min(1, stageTime / travelSeconds) : 1;
    const [x, y] = stageRoutes[index].position(progress);
    pulse.setAttribute('cx', x);
    pulse.setAttribute('cy', y);
    const fraction = transitional ? smooth(Math.min(1, stageTime / .85)) : 1;
    const from = stages[Math.max(0, index - 1)].diameter;
    displayedDiameter = mix(from, entry.diameter, fraction);
    displayedReveal = .3 + .7 * fraction;
    crossSection.show(entry, displayedDiameter, stages[0].diameter, magnified, displayedReveal);
  }

  function stop() {
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = lastTime = undefined;
    updateControls();
  }

  function select(stageIndex) {
    stop();
    index = stageIndex;
    elapsed = index * secondsPerStage;
    draw(0, false);
  }

  function tick(now) {
    if (!viewer.isConnected || reduced.matches) { stop(); return; }
    elapsed = Math.min(totalTime, elapsed + Math.min(.1, (now - (lastTime ?? now)) / 1000) * Number(speed.value) / 100);
    lastTime = now;
    index = Math.min(stages.length - 1, Math.floor(elapsed / secondsPerStage));
    draw(elapsed - index * secondsPerStage, true);
    if (elapsed >= totalTime) stop();
    else frame = requestAnimationFrame(tick);
  }

  function start() {
    if (!journey || frame !== undefined || reduced.matches) return;
    if (elapsed >= totalTime) select(0);
    frame = requestAnimationFrame(tick);
    updateControls();
  }

  play.addEventListener('click', start);
  pause.addEventListener('click', stop);
  restart.addEventListener('click', () => { select(0); start(); });
  previous.addEventListener('click', () => select(index - 1));
  next.addEventListener('click', () => select(index + 1));
  magnify.addEventListener('click', () => {
    magnified = !magnified;
    updateScale();
    crossSection.show(stages[index], displayedDiameter, stages[0].diameter, magnified, displayedReveal);
  });
  toggleLabels.addEventListener('click', () => {
    showLabels = !showLabels;
    routeLabel.group.classList.toggle('is-hidden', !journey || !showLabels);
    toggleLabels.textContent = showLabels ? 'Hide anatomical labels' : 'Show anatomical labels';
  });
  anatomyButton.addEventListener('click', () => setMode(false));
  journeyButton.addEventListener('click', () => setMode(true));
  for (const button of [play, pause]) button.classList.add('anatomy-motion-control');
  controls.append(play, pause, restart, previous, next, toggleLabels);
  viewer.append(modeControls, direction, selector, layout, anatomyNote, anatomyKey, controls, speedControl, detail, motionNote);
  draw(0, false);
  setMode(false);
}
