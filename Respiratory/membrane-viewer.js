import { mountAlveolarViewer } from './alveolar-viewer.js?v=membrane';
import { createMembraneMotion } from './membrane-motion.js';
import { node, svg } from './lab-instruments.js';

const modes = [
  ['anatomy', 'Anatomy', 'Identify the airspace, lining, epithelial cells, basement membrane region and capillary layers. The apparent separation of the layers is exaggerated.'],
  ['barrier', 'The exchange barrier', 'Follow the route oxygen takes from alveolar gas to haemoglobin. The bracket shows the anatomical barrier. Plasma and the red blood cell complete the route beyond it.'],
  ['blood', 'Blood flow', 'Perfusion brings relatively deoxygenated blood through the capillary. The cells remain burgundy in this mode. Relatively deoxygenated blood is dark red.'],
  ['gas', 'Gas exchange', 'Oxygen and carbon dioxide diffuse simultaneously down their own partial pressure gradients. The particles illustrate net movement, and the change from burgundy to brighter red represents oxygen binding to haemoglobin. Particle counts and colour are illustrative.']
];

function makePanel({ entry, prefix, annotation, group, button, configUrl }) {
  const panel = node('section', undefined, 'membrane-panel');
  panel.setAttribute('aria-label', entry.title);
  const choices = group('Membrane viewing modes');
  const stage = node('div', undefined, 'anatomy-stage alveolar-plate membrane-stage');
  const artWidth = 740;
  const height = artWidth * entry.size[1] / entry.size[0];
  const point = ([x, y]) => [130 + artWidth * x / 100, height * y / 100];
  stage.style.aspectRatio = `1000 / ${height}`;
  const image = node('img');
  image.alt = entry.alt;
  const error = node('p', 'The exchange membrane illustration could not be loaded.', 'alveolar-image-error');
  error.hidden = true;
  const drawing = svg('svg', { viewBox: `0 0 1000 ${height}`, 'aria-hidden': 'true' });
  drawing.style.display = 'none';
  image.addEventListener('load', () => { drawing.style.display = ''; error.hidden = true; });
  image.addEventListener('error', () => { drawing.style.display = 'none'; error.hidden = false; });
  stage.append(image, drawing, error);

  const defs = svg('defs');
  const marker = (id, color) => {
    const arrow = svg('marker', { id, viewBox: '0 0 12 10', refX: 11, refY: 5,
      markerWidth: 12, markerHeight: 10, markerUnits: 'userSpaceOnUse', orient: 'auto' });
    arrow.append(svg('path', { d: 'M0 0 L11 5 L0 10 Z', fill: color }));
    defs.append(arrow);
  };
  const leaderId = prefix + '-membrane-leader';
  marker(leaderId, '#58dcff');
  drawing.append(defs);
  const motion = createMembraneMotion({ model: entry, point, defs, drawing, prefix });
  const highlights = svg('g');
  const bracket = svg('g');
  const bracketLabel = svg('text', { x: point(entry.barrier.label)[0] - 6, y: point(entry.barrier.label)[1],
    'text-anchor': 'end', 'dominant-baseline': 'central', class: 'membrane-measurement' });
  bracketLabel.textContent = entry.barrier.text;
  bracket.append(svg('polyline', { points: entry.barrier.line.map(point).join(' '), class: 'alveolar-barrier' }), bracketLabel);
  const arrows = svg('g');
  for (const [path, color, suffix] of [[entry.gas.oxygen, '#83f1a3', 'oxygen'], [entry.gas.carbon, '#ffbc62', 'carbon']]) {
    const id = prefix + '-net-' + suffix;
    marker(id, color);
    arrows.append(svg('polyline', { points: path.map(point).join(' '), fill: 'none', stroke: color,
      'stroke-width': 2.5, 'stroke-dasharray': '7 5', 'marker-end': `url(#${id})` }));
  }
  const annotations = svg('g');
  const callouts = entry.labels.map(label => {
    const callout = annotation(label, point, height, leaderId);
    callout.addEventListener('click', () => selectLabel(label.id));
    annotations.append(callout);
    return callout;
  });
  drawing.append(highlights, bracket, arrows, annotations);

  const actions = group('Membrane animation controls');
  const layerControls = group('Exchange barrier layers');
  const labelControls = group('Membrane anatomy');
  const previousMode = button('Previous mode');
  const nextMode = button('Next mode');
  const play = button('Play');
  const pause = button('Pause');
  const restart = button('Restart');
  const labels = button('Hide anatomical labels');
  const particles = button('Hide gas particles');
  const directions = button('Show directional arrows');
  const speed = node('input');
  Object.assign(speed, { type: 'range', min: '50', max: '150', step: '10', value: '100' });
  const speedOutput = node('output', '100%');
  const slider = node('label', undefined, 'physics-slider anatomy-motion-control');
  slider.append(node('span', 'Animation speed'), speed, speedOutput);
  speed.addEventListener('input', () => { speedOutput.textContent = speed.value + '%'; });
  for (const control of [play, pause, restart]) control.classList.add('anatomy-motion-control');
  actions.append(previousMode, nextMode, play, pause, restart, labels, particles, directions);
  const description = node('p', modes[0][2]);
  const detail = node('div', undefined, 'anatomy-detail membrane-detail');
  detail.setAttribute('aria-live', 'polite');
  const scale = node('p', 'The thin exchange region is approximately 0.2–0.6 µm. The bracket identifies this region in the schematic. It does not measure the drawing.', 'membrane-scale');
  const legend = node('ul', undefined, 'membrane-legend');
  for (const [text, style] of [['Oxygen', 'oxygen'], ['Carbon dioxide', 'carbon'], ['Relatively deoxygenated red cell', 'venous'], ['Oxygenating red cell', 'oxygenating']]) {
    legend.append(node('li', text, 'membrane-legend-' + style));
  }
  const reducedNote = node('p', 'Reduced motion is enabled. You can select the layers and inspect a still view of blood flow or gas exchange.', 'anatomy-reduced-motion');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let modeIndex = 0;
  let layerIndex = 0;
  let selected;
  let elapsed = 0;
  let frame;
  let last;
  let active = false;
  let visible = false;
  let playing = false;
  let showLabels = true;
  let showGas = true;
  let showArrows = false;
  const stillTime = 1.55;

  const modeButtons = modes.map(([, title], i) => {
    const control = button(title);
    control.addEventListener('click', () => selectMode(i));
    choices.append(control);
    return control;
  });
  const anatomyButtons = entry.labels.map(label => {
    const control = button(label.lines.join(' '));
    control.addEventListener('click', () => selectLabel(label.id));
    labelControls.append(control);
    return control;
  });
  const layerButtons = entry.steps.map((layer, i) => {
    const control = button(`${i + 1}. ${layer.title}`);
    control.addEventListener('click', () => {
      playing = false;
      cancelFrame();
      elapsed = i * 1.7;
      showLayer(i);
      syncControls();
    });
    layerControls.append(control);
    return control;
  });

  function selectLabel(id) {
    if (modeIndex !== 0) return;
    selected = selected === id ? undefined : id;
    const item = entry.labels.find(label => label.id === selected);
    detail.textContent = item?.description ?? 'Select a label to explore the structures on either side of the exchange barrier.';
    syncAnnotations();
  }

  function syncAnnotations() {
    const mode = modes[modeIndex][0];
    annotations.classList.toggle('is-hidden', !showLabels);
    callouts.forEach((callout, i) => {
      const label = entry.labels[i];
      callout.classList.toggle('is-hidden', (mode === 'barrier' && label.id !== entry.steps[layerIndex].id) ||
        ((mode === 'blood' || mode === 'gas') && label.id === 'cell'));
      callout.classList.toggle('is-selected', label.id === selected);
      anatomyButtons[i].setAttribute('aria-pressed', String(label.id === selected));
    });
  }

  function showLayer(index) {
    layerIndex = index;
    const layer = entry.steps[index];
    const region = layer.shape
      ? svg('polygon', { points: layer.shape.map(point).join(' '), class: 'membrane-layer-highlight' })
      : svg('ellipse', { cx: motion.referencePoint[0], cy: motion.referencePoint[1],
        rx: motion.radius * 1.15, ry: motion.radius * .72, class: 'membrane-layer-highlight' });
    highlights.replaceChildren(region);
    layerButtons.forEach((control, i) => control.setAttribute('aria-current', i === index ? 'step' : 'false'));
    detail.replaceChildren(node('strong', layer.title), node('p', layer.description));
    syncAnnotations();
  }

  function syncControls() {
    const animated = modeIndex !== 0;
    previousMode.disabled = modeIndex === 0;
    nextMode.disabled = modeIndex === modes.length - 1;
    play.disabled = !animated || playing;
    pause.disabled = !playing;
    restart.disabled = !animated;
    slider.hidden = !animated;
    particles.hidden = directions.hidden = modeIndex !== 3;
    labels.textContent = showLabels ? 'Hide anatomical labels' : 'Show anatomical labels';
    particles.textContent = showGas ? 'Hide gas particles' : 'Show gas particles';
    directions.textContent = showArrows ? 'Hide directional arrows' : 'Show directional arrows';
  }

  function renderFrame() {
    const mode = modes[modeIndex][0];
    motion.draw({ mode, elapsed, showGas });
    if (mode === 'barrier') {
      const next = Math.min(entry.steps.length - 1, Math.floor(elapsed / 1.7));
      if (next !== layerIndex) showLayer(next);
    }
  }

  function cancelFrame() {
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = last = undefined;
  }

  function schedule() {
    if (active && visible && playing && !reduced.matches && !document.hidden && panel.isConnected) {
      if (frame === undefined) frame = requestAnimationFrame(tick);
    } else cancelFrame();
  }

  function tick(now) {
    frame = undefined;
    if (!active || !visible || !playing || reduced.matches || document.hidden || !panel.isConnected) {
      cancelFrame();
      return;
    }
    elapsed += Math.min(.06, (now - (last ?? now)) / 1000) * Number(speed.value) / 100;
    last = now;
    renderFrame();
    if (modeIndex === 1 && elapsed >= entry.steps.length * 1.7) {
      playing = false;
      cancelFrame();
      syncControls();
    }
    schedule();
  }

  function start() {
    if (modeIndex === 0 || reduced.matches) return;
    if (modeIndex === 1 && elapsed >= entry.steps.length * 1.7) elapsed = 0;
    playing = true;
    syncControls();
    schedule();
  }

  function selectMode(index) {
    if (index < 0 || index >= modes.length) return;
    playing = false;
    cancelFrame();
    modeIndex = index;
    elapsed = index >= 2 ? stillTime : 0;
    selected = undefined;
    showLabels = index < 2;
    modeButtons.forEach((control, i) => control.setAttribute('aria-pressed', String(index === i)));
    description.textContent = modes[index][2];
    layerControls.hidden = scale.hidden = index !== 1;
    labelControls.hidden = index !== 0;
    labelControls.hidden ||= !showLabels;
    legend.hidden = index !== 3;
    bracket.classList.toggle('is-hidden', index !== 1);
    highlights.classList.toggle('is-hidden', index !== 1);
    arrows.classList.toggle('is-hidden', index !== 3 || !showArrows);
    reducedNote.hidden = index === 0;
    if (index === 1) showLayer(0);
    else detail.textContent = index === 0 ? 'Select a label to explore the structures on either side of the exchange barrier.' : '';
    detail.hidden = index > 1;
    syncAnnotations();
    syncControls();
    renderFrame();
    if (index >= 2) start();
  }

  previousMode.addEventListener('click', () => selectMode(modeIndex - 1));
  nextMode.addEventListener('click', () => selectMode(modeIndex + 1));
  play.addEventListener('click', start);
  pause.addEventListener('click', () => { playing = false; cancelFrame(); syncControls(); });
  restart.addEventListener('click', () => {
    elapsed = modeIndex === 1 ? 0 : stillTime;
    last = undefined;
    renderFrame();
    start();
  });
  labels.addEventListener('click', () => {
    showLabels = !showLabels;
    labelControls.hidden = modeIndex !== 0 || !showLabels;
    syncAnnotations();
    syncControls();
  });
  particles.addEventListener('click', () => { showGas = !showGas; syncControls(); renderFrame(); });
  directions.addEventListener('click', () => {
    showArrows = !showArrows;
    arrows.classList.toggle('is-hidden', !showArrows);
    syncControls();
  });

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!panel.isConnected) observer.disconnect();
    schedule();
  });
  observer.observe(stage);
  panel.append(choices, description, stage, legend, actions, slider, layerControls, labelControls, scale, detail, reducedNote);
  selectMode(0);
  return {
    panel,
    load() {
      if (!image.hasAttribute('src')) image.src = new URL(entry.src, configUrl).href;
    },
    setActive(enabled) {
      if (active && !enabled) {
        playing = false;
        syncControls();
      }
      active = enabled;
      schedule();
    }
  };
}

export async function mountMembraneLesson(config, configUrl, image, placeholder, caption, prefix) {
  const model = config.exchangeJourney;
  const overviewUrl = new URL(model.overview, configUrl);
  const response = await fetch(overviewUrl);
  if (!response.ok) throw new Error('Alveolar overview configuration unavailable');
  const overview = await response.json();
  if (!placeholder.isConnected) return;
  const [, sac, wall] = overview.magnification.levels;
  const resolveView = view => ({ ...view, src: new URL(view.src, overviewUrl).href });
  const progression = {
    ...config,
    magnification: {
      levels: [
        resolveView(sac),
        { ...resolveView(wall), hotspot: model.wallHotspot, bracket: overview.magnification.physiology.geometry.barrier,
          instruction: 'Magnify the region where the alveolar lining meets the capillary.' },
        model.membrane
      ]
    }
  };
  mountAlveolarViewer(progression, configUrl, image, placeholder, caption, prefix,
    options => makePanel({ ...options, configUrl }));
}
