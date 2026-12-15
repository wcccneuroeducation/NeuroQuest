import { node, svg } from './lab-instruments.js';

const artWidth = 710;
const inset = (1000 - artWidth) / 2;
const cyan = '#58dcff';

function button(text) {
  return Object.assign(node('button', text), { type: 'button' });
}

function controls(label) {
  const group = node('div', undefined, 'anatomy-controls');
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', label);
  return group;
}

function labelLines(text) {
  if (text.length <= 15) return [text];
  const words = text.split(' ');
  const breakAt = words.reduce((best, _, i) => {
    if (!i) return best;
    const imbalance = index => Math.abs(words.slice(0, index).join(' ').length - words.slice(index).join(' ').length);
    return imbalance(i) < imbalance(best) ? i : best;
  }, 1);
  return [words.slice(0, breakAt).join(' '), words.slice(breakAt).join(' ')];
}

export function mountThoracicViewer(config, configUrl, firstImage, placeholder, caption, prefix) {
  const { views, lobes } = config.thoracic;
  const viewer = node('section', undefined, 'anatomy-viewer thoracic-viewer');
  viewer.setAttribute('aria-label', config.title);
  const modeControls = controls('Anatomical view');
  const actions = controls('Annotation controls');
  const toggle = button('Hide anatomical labels');
  const clear = button('Clear selection');
  actions.append(toggle, clear);
  const orientation = node('div', undefined, 'thoracic-orientation');
  const note = node('p', undefined, 'thoracic-note');
  const display = node('div', undefined, 'thoracic-display');
  const selections = controls(lobes ? 'Lobes and anatomical landmarks' : 'Pleural anatomy');
  const detail = node('div', undefined, 'anatomy-detail thoracic-detail');
  detail.setAttribute('aria-live', 'polite');
  let index = 0;
  let selected;
  let showLabels = true;

  const panels = views.map((view, i) => {
    const [w, h] = view.size;
    const height = artWidth * h / w;
    const point = ([x, y]) => [inset + x * artWidth / 100, y * height / 100];
    const panel = node('div', undefined, 'anatomy-stage thoracic-panel');
    panel.style.aspectRatio = `1000 / ${height}`;
    const image = i === 0 ? firstImage : node('img');
    image.alt = view.alt;
    image.hidden = false;
    const error = node('p', 'This illustration could not be loaded.', 'thoracic-image-error');
    error.hidden = true;
    const overlay = svg('svg', { viewBox: `0 0 1000 ${height}`, 'aria-hidden': 'true' });
    overlay.style.display = 'none';
    image.addEventListener('load', () => { error.hidden = true; overlay.style.display = ''; });
    image.addEventListener('error', () => { error.hidden = false; overlay.style.display = 'none'; });
    const defs = svg('defs');
    const markerId = prefix + '-' + i;
    const marker = svg('marker', {
      id: markerId, viewBox: '0 0 13 10', refX: 12, refY: 5,
      markerWidth: 13, markerHeight: 10, markerUnits: 'userSpaceOnUse', orient: 'auto'
    });
    marker.append(svg('path', { d: 'M0 0L12 5 0 10Z', fill: cyan }));
    defs.append(marker);
    const regions = svg('g');
    const regionNodes = Object.entries(view.regions ?? {}).map(([id, coords]) => {
      const region = svg('polygon', { points: coords.map(point).join(' '), class: 'thoracic-lobe' });
      region.addEventListener('click', () => choose(id));
      regions.append(region);
      return [id, region];
    });
    const pointer = svg('circle', { r: 10, class: 'thoracic-target is-hidden' });
    const annotationLayer = svg('g');
    const annotations = view.labels.map(label => {
      const entry = svg('g', { class: 'thoracic-label' });
      const left = label.side === 'left';
      const cx = left ? 108 : 892;
      const cy = height * label.row / 100;
      const [tx, ty] = point(label.target);
      const lines = labelLines(label.name);
      const boxHeight = lines.length * 24 + 9;
      const leader = { x1: left ? 199 : 801, y1: cy, x2: tx, y2: ty };
      const text = svg('text', { 'text-anchor': 'middle', 'dominant-baseline': 'central' });
      lines.forEach((line, j) => {
        const t = svg('tspan', { x: cx, y: cy + (j - (lines.length - 1) / 2) * 24 });
        t.textContent = line;
        text.append(t);
      });
      entry.append(svg('line', { ...leader, class: 'thoracic-leader-shadow' }),
        svg('line', { ...leader, class: 'thoracic-leader', 'marker-end': `url(#${markerId})` }),
        svg('rect', { x: cx - 91, y: cy - boxHeight / 2, width: 182, height: boxHeight, rx: 8 }), text);
      entry.addEventListener('click', () => choose(label.id));
      annotationLayer.append(entry);
      return { id: label.id, entry, tx, ty };
    });
    overlay.append(defs, regions, pointer, annotationLayer);
    panel.append(image, overlay, error);
    display.append(panel);
    return { panel, image, annotationLayer, annotations, pointer, regionNodes };
  });

  const modes = views.map((view, i) => {
    const mode = button(view.title);
    mode.addEventListener('click', () => {
      index = i;
      if (selected && !lobes?.[selected]) selected = undefined;
      update();
    });
    modeControls.append(mode);
    return mode;
  });

  function choose(id) {
    selected = selected === id ? undefined : id;
    update();
  }

  function update() {
    const view = views[index];
    const active = panels[index];
    panels.forEach(({ panel }, i) => { panel.hidden = i !== index; });
    if (!active.image.hasAttribute('src')) active.image.src = new URL(view.src, configUrl).href;
    modes.forEach((mode, i) => mode.setAttribute('aria-pressed', String(i === index)));
    orientation.hidden = !view.orientation;
    orientation.replaceChildren(...(view.orientation ?? []).map(text => node('span', text)));
    note.textContent = view.note;
    clear.disabled = !selected;
    toggle.textContent = showLabels ? 'Hide anatomical labels' : 'Show anatomical labels';
    active.annotationLayer.classList.toggle('is-hidden', !showLabels);
    active.annotations.forEach(({ id, entry }) => {
      entry.classList.toggle('is-muted', Boolean(selected && selected !== id));
      entry.classList.toggle('is-selected', selected === id);
    });
    active.regionNodes.forEach(([id, region]) => region.classList.toggle('is-selected', selected === id));
    const point = active.annotations.find(entry => entry.id === selected);
    active.pointer.classList.toggle('is-hidden', !point || Boolean(view.regions?.[selected]));
    if (point) {
      active.pointer.setAttribute('cx', point.tx);
      active.pointer.setAttribute('cy', point.ty);
    }
    const options = new Map(Object.entries(lobes ?? {}).map(([id, [name]]) => [id, name]));
    view.labels.forEach(label => options.set(label.id, label.name));
    selections.replaceChildren(...Array.from(options, ([id, name]) => {
      const choice = button(name);
      choice.setAttribute('aria-pressed', String(id === selected));
      choice.addEventListener('click', () => {
        choose(id);
        Array.from(selections.children).find(element => element.textContent === name)?.focus();
      });
      return choice;
    }));
    const label = view.labels.find(entry => entry.id === selected);
    if (label) {
      detail.replaceChildren(node('strong', label.name), node('p', label.description));
    } else if (selected && lobes?.[selected]) {
      const [name, description] = lobes[selected];
      const availability = index === 1 && selected === 'right-middle'
        ? 'The right middle lobe is predominantly anterior and lateral. Use the anterior view to see its highlighted region.'
        : 'Use the anterior or posterior view to see the visible lobar boundaries. This view shows how the lungs sit within the thorax.';
      detail.replaceChildren(node('strong', name), node('p', description), node('p', availability));
    } else {
      detail.textContent = lobes ? 'Select a lobe or landmark to explore its position.' : 'Select a landmark to explore the layers of the chest wall and pleura.';
    }
  }

  toggle.addEventListener('click', () => { showLabels = !showLabels; update(); });
  clear.addEventListener('click', () => { selected = undefined; update(); toggle.focus(); });
  if (views.length > 1) viewer.append(modeControls);
  viewer.append(note, orientation, display, actions, selections, detail);
  placeholder.replaceWith(viewer);
  caption.textContent = config.caption;
  update();
}
