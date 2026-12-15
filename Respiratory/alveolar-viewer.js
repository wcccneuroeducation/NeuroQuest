import { node, svg } from './lab-instruments.js';
import { createAlveolarPhysiology, polygonPath } from './alveolar-physiology.js';

const artWidth = 740;
const gutter = 130;
const cyan = '#58dcff';
const cellOrder = ['type1', 'type2', 'macrophage', 'surfactant', 'barrier'];

function group(name) {
  const result = node('div', undefined, 'anatomy-controls');
  result.setAttribute('role', 'group');
  result.setAttribute('aria-label', name);
  return result;
}

function button(text) {
  const result = node('button', text);
  result.type = 'button';
  return result;
}

function annotation(entry, point, height, arrow) {
  const [tx, ty] = point(entry.target);
  const y = height * entry.row / 100;
  const x = entry.side === 'left' ? 135 : 865;
  const start = entry.side === 'left' ? 251 : 749;
  const boxHeight = entry.lines.length * 26 + 10;
  const label = svg('g', { class: 'alveolar-callout' });
  const leaders = {
    x1: entry.leaderFrom === 'bottom' ? x : start,
    y1: entry.leaderFrom === 'bottom' ? y + boxHeight / 2 : y,
    x2: tx,
    y2: ty
  };
  const text = svg('text', { 'text-anchor': 'middle', 'dominant-baseline': 'central' });
  entry.lines.forEach((line, i) => {
    const span = svg('tspan', { x, y: y + (i - (entry.lines.length - 1) / 2) * 26 });
    span.textContent = line;
    text.append(span);
  });
  label.append(svg('line', { ...leaders, class: 'alveolar-leader-shadow' }),
    svg('line', { ...leaders, class: 'alveolar-leader', 'marker-end': entry.id === 'sac' || entry.id === 'barrier' ? 'none' : `url(#${arrow})` }),
    svg('rect', { x: x - 116, y: y - boxHeight / 2, width: 232, height: boxHeight, rx: 9 }), text);
  return label;
}

function zoomHotspot(coords, point, height, activate, description) {
  const [cx, cy] = point(coords);
  const rx = coords[2] * artWidth / 100;
  const ry = coords[3] * height / 100;
  const spot = svg('g', { tabindex: 0, role: 'button', 'aria-label': description, class: 'alveolar-hotspot' });
  const x = cx + rx * .69;
  const y = cy + ry * .56;
  spot.append(svg('ellipse', { cx, cy, rx, ry, class: 'alveolar-hotspot-region' }),
    svg('circle', { cx: x, cy: y, r: 19, fill: '#051927', stroke: cyan, 'stroke-width': 2 }),
    svg('circle', { cx: x - 3, cy: y - 3, r: 6, fill: 'none', stroke: '#fff', 'stroke-width': 2 }),
    svg('path', { d: `M${x + 2} ${y + 2}l7 7`, stroke: '#fff', 'stroke-width': 2 }));
  spot.addEventListener('click', activate);
  spot.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      activate();
    }
  });
  return spot;
}

export function mountAlveolarViewer(config, configUrl, firstImage, placeholder, caption, prefix, renderFinalLevel) {
  const { levels, physiology } = config.magnification;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const viewer = node('section', undefined, 'anatomy-viewer alveolar-viewer');
  viewer.setAttribute('aria-label', config.title);
  const navigation = group('Magnification levels');
  const modes = group('Individual alveolus viewing mode');
  const actions = group('Magnification controls');
  const keys = group('Anatomical structures');
  const previous = button('Previous view');
  const magnify = button('Magnify');
  const overview = button('Return to overview');
  const toggle = button('Hide anatomical labels');
  actions.append(previous, magnify, overview, toggle);
  const stage = node('div', undefined, 'alveolar-viewport');
  const intro = node('p');
  const instruction = node('p', undefined, 'alveolar-instruction');
  const detail = node('div', undefined, 'anatomy-detail alveolar-detail');
  detail.setAttribute('aria-live', 'polite');
  const motion = node('p', 'Reduced motion is enabled. Ventilation and perfusion are shown as a still view.', 'anatomy-reduced-motion');
  const flowExplanation = 'Ventilation brings gas to the alveolus. Perfusion brings blood to the alveolus. Both are necessary for effective gas exchange.';
  let index = 0;
  let currentMode = 'anatomy';
  let selected;
  let showLabels = true;
  let simulation;
  let finalLevel;

  const plates = levels.map((entry, i) => {
    if (renderFinalLevel && i === levels.length - 1) {
      finalLevel = renderFinalLevel({ entry, prefix, annotation, group, button });
      stage.append(finalLevel.panel);
      return finalLevel;
    }
    const [w, h] = entry.size;
    const height = artWidth * h / w;
    const point = ([x, y]) => [gutter + artWidth * x / 100, height * y / 100];
    const panel = node('div', undefined, 'anatomy-stage alveolar-plate');
    panel.style.aspectRatio = `1000 / ${height}`;
    const image = i === 0 ? firstImage : node('img');
    image.alt = entry.alt;
    image.hidden = false;
    const error = node('p', 'This illustration could not be loaded.', 'alveolar-image-error');
    error.hidden = true;
    const drawing = svg('svg', { viewBox: `0 0 1000 ${height}` });
    const defs = svg('defs');
    const arrowId = prefix + '-alveolar-' + i;
    const arrow = svg('marker', { id: arrowId, viewBox: '0 0 12 10', refX: 11, refY: 5, markerWidth: 12, markerHeight: 10, markerUnits: 'userSpaceOnUse', orient: 'auto' });
    arrow.append(svg('path', { d: 'M0 0 L11 5 L0 10 Z', fill: cyan }));
    defs.append(arrow);
    drawing.append(defs);
    const outlines = svg('g', { 'aria-hidden': 'true' });
    const highlight = svg('g', { 'aria-hidden': 'true' });
    const callouts = svg('g', { 'aria-hidden': 'true' });
    const calloutNodes = entry.labels.map(label => {
      const callout = annotation(label, point, height, arrowId);
      callout.addEventListener('click', () => choose(label));
      return callout;
    });
    callouts.append(...calloutNodes);
    if (entry.outline) outlines.append(svg('path', { d: polygonPath(entry.outline.map(point)), class: 'alveolar-cluster-outline' }));
    if (i === 2 && physiology) {
      simulation = createAlveolarPhysiology({ config: physiology, point, width: artWidth, prefix, defs, drawing, control: button });
      outlines.append(svg('polyline', { points: physiology.geometry.barrier.map(point).join(' '), class: 'alveolar-barrier' }));
    }
    if (entry.bracket) outlines.append(svg('polyline', { points: entry.bracket.map(point).join(' '), class: 'alveolar-barrier' }));
    drawing.append(outlines, highlight, callouts);
    if (entry.hotspot) drawing.append(zoomHotspot(entry.hotspot, point, height, () => {
      selectLevel(i + 1);
      tabs[i + 1].focus();
    }, 'Magnify ' + levels[i + 1].title.toLowerCase()));
    drawing.style.display = 'none';
    image.addEventListener('load', () => { error.hidden = true; drawing.style.display = ''; });
    image.addEventListener('error', () => { error.hidden = false; drawing.style.display = 'none'; });
    panel.append(image, drawing, error);
    stage.append(panel);
    return {
      panel, image, callouts, calloutNodes, highlight, outlines, point,
      load() {
        if (!image.hasAttribute('src')) image.src = new URL(entry.src, configUrl).href;
      }
    };
  });

  const tabs = levels.map((entry, i) => {
    const tab = button(`${i + 1}. ${entry.title}`);
    tab.addEventListener('click', () => selectLevel(i));
    navigation.append(tab);
    return tab;
  });
  const modeButtons = [['anatomy', 'Anatomy'], ['cells', 'Cellular function'], ['flow', 'Ventilation and perfusion']].map(([id, name]) => {
    const choice = button(name);
    choice.addEventListener('click', () => {
      currentMode = id;
      selected = id === 'cells' ? levels[index].labels.find(label => label.id === cellOrder[0]) : undefined;
      update();
    });
    modes.append(choice);
    return [id, choice];
  });

  function showHighlight(plate) {
    plate.highlight.replaceChildren();
    if (currentMode !== 'cells' || !selected) return;
    const shape = physiology.geometry[selected.id];
    if (!shape) return;
    const points = shape.map(plate.point);
    const open = selected.id === 'surfactant' || selected.id === 'barrier';
    plate.highlight.append(svg('path', {
      d: open ? 'M' + points.join(' L') : polygonPath(points),
      class: 'alveolar-cell-highlight', 'fill-opacity': open ? 0 : .13, 'stroke-width': selected.id === 'surfactant' ? 2 : 3
    }));
  }

  function choose(label) {
    selected = currentMode === 'cells' || selected !== label ? label : undefined;
    update();
  }

  function update() {
    const entry = levels[index];
    const plate = plates[index];
    const isFinal = Boolean(finalLevel && plate === finalLevel);
    const hasAlveolarModes = Boolean(simulation && index === 2);
    const cells = hasAlveolarModes && currentMode === 'cells';
    const flow = hasAlveolarModes && currentMode === 'flow';
    tabs.forEach((tab, i) => tab.setAttribute('aria-current', i === index ? 'step' : 'false'));
    modeButtons.forEach(([id, control]) => control.setAttribute('aria-pressed', String(currentMode === id)));
    modes.hidden = !hasAlveolarModes;
    previous.disabled = overview.disabled = index === 0;
    magnify.disabled = index === levels.length - 1;
    toggle.disabled = flow;
    toggle.hidden = isFinal;
    if (finalLevel) finalLevel.setActive(isFinal);
    intro.textContent = entry.intro;
    instruction.hidden = !entry.instruction;
    instruction.textContent = entry.instruction ?? '';
    if (isFinal) {
      keys.hidden = detail.hidden = motion.hidden = true;
      return;
    }
    toggle.textContent = showLabels ? 'Hide anatomical labels' : 'Show anatomical labels';
    plate.callouts.classList.toggle('is-hidden', !showLabels || flow);
    plate.outlines.classList.toggle('is-hidden', !showLabels || flow || cells);
    plate.calloutNodes.forEach((callout, i) => {
      callout.classList.toggle('is-hidden', cells && selected !== entry.labels[i]);
      callout.classList.toggle('is-selected', selected === entry.labels[i]);
    });
    showHighlight(plate);
    keys.hidden = flow || (!showLabels && !cells);
    keys.replaceChildren();
    if (!keys.hidden) {
      const choices = cells ? cellOrder.map(id => entry.labels.find(label => label.id === id)).filter(Boolean) : entry.labels;
      for (const label of choices) {
        const key = button(cells && label.id === 'surfactant' ? 'Surfactant' : label.lines.join(' '));
        key.setAttribute('aria-pressed', String(selected === label));
        key.addEventListener('click', () => {
          choose(label);
          Array.from(keys.children).find(item => item.textContent === key.textContent)?.focus();
        });
        keys.append(key);
      }
    }
    detail.hidden = !flow && !selected;
    detail.textContent = flow ? flowExplanation : selected?.description ?? '';
    if (simulation) {
      simulation.controls.hidden = !flow;
      simulation.setActive(flow);
    }
    motion.hidden = !flow;
  }

  function selectLevel(next) {
    if (next < 0 || next >= levels.length || next === index) return;
    index = next;
    currentMode = 'anatomy';
    selected = undefined;
    plates.forEach((plate, i) => { plate.panel.hidden = i !== index; });
    plates[index].load();
    if (!reduced.matches) plates[index].panel.animate([{ opacity: .35 }, { opacity: 1 }], { duration: 190, easing: 'ease-out' });
    update();
  }

  previous.addEventListener('click', () => selectLevel(index - 1));
  magnify.addEventListener('click', () => selectLevel(index + 1));
  overview.addEventListener('click', () => selectLevel(0));
  toggle.addEventListener('click', () => { showLabels = !showLabels; update(); });
  viewer.append(navigation, intro, modes, instruction, stage, actions, keys);
  if (simulation) viewer.append(simulation.controls);
  viewer.append(detail, motion);
  placeholder.replaceWith(viewer);
  caption.textContent = config.caption;
  plates.forEach((plate, i) => { plate.panel.hidden = i !== 0; });
  plates[0].load();
  update();
}
