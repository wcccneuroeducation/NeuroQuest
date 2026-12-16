import { node, svg, labButton } from './lab-instruments.js';
import { createMembraneMotion, measureMembraneRoute } from './membrane-motion.js';
import { alveolar, bloodAt, buttons, drawing, fixed, line, panel, playback, textAt } from './diffusion-models.js';

const dataUrl = file => new URL(`./assets/data/${file}`, import.meta.url);
async function read(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not load ${url}`);
  return response.json();
}

function optional(label, change) {
  const wrapper = node('label', undefined, 'diffusion-toggle');
  const input = node('input');
  input.type = 'checkbox';
  input.checked = true;
  input.addEventListener('change', () => change(input.checked));
  wrapper.append(input, document.createTextNode(label));
  return wrapper;
}

function marker(defs, id, color) {
  const tip = svg('marker', { id, viewBox: '0 0 8 8', refX: 7, refY: 4, markerWidth: 5, markerHeight: 5, orient: 'auto' });
  tip.append(svg('path', { d: 'M0 0 L8 4 L0 8 Z', fill: color }));
  defs.append(tip);
  return `url(#${id})`;
}

function photo(src, alt, [width, height], url) {
  const stage = node('div', undefined, 'diffusion-photo');
  const image = node('img');
  Object.assign(image, { src: new URL(src, url).href, alt, width, height });
  stage.append(image);
  return stage;
}

function figureButtons(items, onSelect) {
  const controls = buttons();
  controls.setAttribute('role', 'group');
  controls.setAttribute('aria-label', 'Select illustration');
  const choices = items.map((item, i) => labButton(item, () => select(i)));
  function select(index) {
    choices.forEach((button, i) => button.setAttribute('aria-pressed', i === index));
    onSelect(index);
  }
  controls.append(...choices);
  return { controls, select };
}

export function gradientViewer() {
  const root = panel('Opposing gas gradients', 'Green oxygen moves into blood while amber carbon dioxide moves into alveolar gas. Follow the outlined blood sample through the illustrated exchange region. Red cell colour and particle counts are qualitative.');
  const status = node('p', 'Loading the exchange illustrations…');
  root.append(status);
  setup().catch(() => { status.textContent = 'The exchange illustrations could not be loaded.'; });
  async function setup() {
    const url = dataUrl('alveolar-capillary-membrane.json');
    const config = await read(url);
    if (!root.isConnected) return;
    const model = config.exchangeJourney.membrane;
    const images = [
      [model.src, model.alt, model.size],
      ['../images/alveolar-wall.webp', 'Individual alveolus with a curved pulmonary capillary beneath it.', [1402, 1122]],
      [config.src, config.alt, [1199, 1312]]
    ].map(([src, alt, size]) => photo(src, alt, size, url));
    const [width, height] = [600, 400];
    const point = ([x, y]) => [x * width / 100, y * height / 100];
    const overlay = drawing(width, height, 'Opposing oxygen and carbon dioxide flows and moving pulmonary capillary blood');
    const defs = svg('defs');
    const effects = svg('g');
    overlay.append(defs, effects);
    images[0].append(overlay);
    const motion = createMembraneMotion({ model, point, defs, drawing: effects, prefix: 'diffusion-motion' });
    const arrows = svg('g');
    for (const [gas, start, end] of [['oxygen', [46, 28], [50, 63]], ['carbon', [63, 65], [62, 28]]]) {
      const color = `var(--diffusion-${gas})`;
      arrows.append(line(...point(start), ...point(end), { stroke: color, 'stroke-width': 2.2, 'marker-end': marker(defs, 'diffusion-direction-' + gas, color) }));
    }
    const air = textAt(300, 49, 'Alveolar gas · PO₂ 13.3 · PCO₂ 5.3 kPa', { 'text-anchor': 'middle', class: 'diffusion-overlay-text' });
    const tag = svg('g');
    const highlight = svg('ellipse', { rx: motion.radius + 3, ry: motion.radius * .65 + 3, fill: 'none', stroke: '#deedff', 'stroke-width': 1.5, 'stroke-dasharray': '3 2' });
    const leader = line(0, 4, 0, -25, { stroke: '#deedff', 'stroke-width': 1.5 });
    const label = textAt(0, -32, '', { 'text-anchor': 'middle', class: 'diffusion-overlay-text' });
    tag.append(leader, label, highlight);
    overlay.append(arrows, air, tag);
    const route = measureMembraneRoute(model.blood.path.map(point));
    const [start, end] = model.blood.transfer;
    const active = node('div');
    const frame = node('div', undefined, 'diffusion-exchange-frame');
    const values = node('p', undefined, 'diffusion-result');
    const directions = optional('Show net diffusion arrows', visible => arrows.classList.toggle('is-hidden', !visible));
    let elapsed = start * model.blood.seconds;
    function paint() {
      motion.draw({ mode: 'gas', elapsed, showGas: true });
      const progress = elapsed / model.blood.seconds % 1;
      const phase = Math.max(0, Math.min(1, (progress - start) / (end - start)));
      const blood = bloodAt(phase * .75);
      const [x, y] = route.at(progress);
      tag.setAttribute('transform', `translate(${x} ${y})`);
      tag.classList.toggle('is-hidden', progress < start || progress > end + .16);
      label.textContent = `PO₂ ${fixed(blood.oxygen)} · PCO₂ ${fixed(blood.carbon)} kPa`;
      const message = `Blood PO₂ ${fixed(blood.oxygen)} kPa · Blood PCO₂ ${fixed(blood.carbon)} kPa · Remaining gradients O₂ ${fixed(alveolar.oxygen - blood.oxygen)} kPa and CO₂ ${fixed(blood.carbon - alveolar.carbon)} kPa`;
      if (values.textContent !== message) values.textContent = message;
    }
    const animation = playback(root, dt => {
      elapsed += dt;
      paint();
    }, () => { elapsed = start * model.blood.seconds; paint(); });
    active.append(animation.controls, directions, values);
    const views = figureButtons(['Exchange membrane', 'Individual alveolus', 'Alveolar sac'], index => {
      frame.replaceChildren(images[index]);
      active.hidden = index !== 0;
      if (index !== 0) animation.pause();
    });
    status.replaceWith(views.controls, frame, active);
    views.select(0);
    paint();
  }
  return root;
}

function labelsFor(figure) {
  const overlay = drawing(600, 400, `Annotations for ${figure.name}`);
  const defs = svg('defs');
  const color = '#78dcff';
  const tip = marker(defs, 'diffusion-clinical-arrow', color);
  overlay.append(defs);
  const boxes = [];
  for (const [name, [left, top], [targetX, targetY]] of figure.labels) {
    const rows = name.length > 19 ? name.replace(/ (\S+)$/, '\n$1').split('\n') : [name];
    const width = Math.max(...rows.map(row => row.length)) * 7.25 + 12;
    const height = rows.length * 15 + 7;
    const x = Math.min(left * 6, 594 - width);
    const y = Math.min(top * 4, 395 - height);
    const tx = targetX * 6;
    const ty = targetY * 4;
    const startX = Math.max(x, Math.min(tx, x + width));
    const startY = Math.max(y, Math.min(ty, y + height));
    overlay.append(line(startX, startY, tx, ty, { stroke: color, 'stroke-width': 1.8, 'marker-end': tip }));
    boxes.push(svg('rect', { x, y, width, height, rx: 5, fill: '#102b43', stroke: color, 'stroke-width': 1.3 }),
      ...rows.map((row, i) => textAt(x + width / 2, y + 15 + 15 * i, row, { 'text-anchor': 'middle' })));
  }
  if (figure.bracket) {
    const [column, top, bottom] = figure.bracket;
    const x = column * 6;
    const y1 = top * 4;
    const y2 = bottom * 4;
    overlay.append(svg('path', { d: `M${x - 6},${y1} H${x + 6} M${x},${y1} V${y2} M${x - 6},${y2} H${x + 6}`,
      fill: 'none', stroke: 'var(--diffusion-carbon)', 'stroke-width': 2.5 }));
  }
  overlay.append(...boxes);
  return overlay;
}

function septaComparison() {
  const figure = node('figure', undefined, 'diffusion-septa');
  const art = drawing(480, 153, 'Two equal regions. The first has three internal walls and the second has one, leaving less internal exchange surface.');
  for (const [x, title, partitions] of [[23, 'More internal walls', 3], [256, 'Fewer internal walls', 1]]) {
    const stroke = '#78dcff';
    art.append(textAt(x + 100, 26, title, { 'text-anchor': 'middle' }),
      svg('rect', { x, y: 41, width: 200, height: 86, rx: 9, fill: '#26324e', stroke, 'stroke-width': 2 }));
    for (let i = 1; i <= partitions; i++) {
      const wall = x + i * 200 / (partitions + 1);
      art.append(line(wall, 41, wall, 127, { stroke, 'stroke-width': 2 }));
    }
  }
  figure.append(art, node('figcaption', 'Equal outer regions, drawn schematically. Losing internal partitions removes exchange surface even as the remaining spaces become larger.'));
  return figure;
}

export function clinicalViewer() {
  const root = panel('Compare the exchange surfaces', 'Use the labelled illustrations to compare the main anatomical change in each example.');
  const status = node('p', 'Loading clinical illustrations…');
  root.append(status);
  const url = dataUrl('diffusion-clinical.json');
  read(url).then(({ figures }) => {
    if (!root.isConnected) return;
    const imageHost = node('div');
    const notes = node('div');
    const key = node('ul', undefined, 'diffusion-mobile-key');
    key.setAttribute('aria-label', 'Anatomical labels');
    let overlay;
    let show = true;
    const labelToggle = optional('Show anatomical labels', visible => {
      show = visible;
      overlay.classList.toggle('is-hidden', !show);
      key.classList.toggle('is-hidden', !show);
    });
    const views = figureButtons(figures.map(({ name }) => name), index => {
      const figure = figures[index];
      const stage = photo(figure.src, figure.alt, [1536, 1024], url);
      overlay = labelsFor(figure);
      overlay.setAttribute('aria-label', `${figure.name}: ${figure.labels.map(([name]) => name).join(', ')}`);
      overlay.classList.toggle('is-hidden', !show);
      key.replaceChildren(...figure.labels.map(([name]) => node('li', name)));
      stage.append(overlay);
      imageHost.replaceChildren(stage);
      notes.replaceChildren(node('p', figure.summary));
      if (figure.bracket) notes.append(node('p', 'The amber bracket indicates diffusion distance. Compare Normal and Pulmonary fibrosis for the relative change. The artwork has no shared measurement scale.', 'diffusion-note'));
      if (index === 3) notes.append(node('p', 'This illustration shows a wider field of view to make the loss of alveolar partitions visible.', 'diffusion-note'), septaComparison());
    });
    status.replaceWith(views.controls, labelToggle, imageHost, key, notes);
    views.select(0);
  }).catch(() => { status.textContent = 'The clinical illustrations could not be loaded.'; });
  return root;
}
