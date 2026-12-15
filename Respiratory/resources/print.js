import { chapter01 } from './chapter-01.js';

const ns = 'http://www.w3.org/2000/svg';
const dataRoot = new URL('../assets/data/', import.meta.url);
const images = new URL('../assets/images/', import.meta.url);
const configs = new Map();
const imageSizes = new Map();
const query = new URLSearchParams(location.search);
const documentType = query.get('doc') ?? 'guide';
const chapters = new Map([[chapter01.number, chapter01]]);
const chapter = chapters.get(query.get('chapter') ?? '01');
const doc = chapter?.documents[documentType];
const worksheet = documentType === 'worksheet';
const printButton = document.querySelector('#print');
const status = document.querySelector('#status');
const main = document.querySelector('#resource');

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function svg(tag, attrs = {}) {
  const node = document.createElementNS(ns, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  return node;
}

async function data(name) {
  if (!configs.has(name)) configs.set(name, fetch(new URL(name + '.json', dataRoot)).then(response => {
    if (!response.ok) throw Error('Illustration configuration unavailable');
    return response.json();
  }));
  return configs.get(name);
}

async function size(url) {
  if (!imageSizes.has(url)) imageSizes.set(url, (async () => {
    const img = new Image();
    img.src = url;
    await img.decode();
    return [img.naturalWidth, img.naturalHeight];
  })());
  return imageSizes.get(url);
}

function sourceView(config, view) {
  if (config.magnification) return config.magnification.levels[view];
  if (config.thoracic) return config.thoracic.views[view];
  return config;
}

function findTarget(config, entry, id) {
  const target = (entry.labels ?? entry.structures)?.find(label => (label.id ?? label.label.toLowerCase()) === id)?.target;
  const route = config.anatomy?.labels.find(label => label.lines.join(' ').toLowerCase().endsWith(id));
  if (target || route) return target ?? route.target;
  throw Error('Missing annotation target for ' + id);
}

function leader(drawing, from, target, number) {
  const [x, y] = from;
  const [tx, ty] = target;
  const angle = Math.atan2(ty - y, tx - x);
  const r = 15;
  const edgeX = x + Math.cos(angle) * r;
  const edgeY = y + Math.sin(angle) * r;
  drawing.append(
    svg('line', { x1: edgeX, y1: edgeY, x2: tx, y2: ty, stroke: '#031323', 'stroke-width': 4.2 }),
    svg('line', { x1: edgeX, y1: edgeY, x2: tx, y2: ty, stroke: '#9af0ff', 'stroke-width': 2.1 }),
    svg('path', { d: 'M0 0 L-12 -5 L-12 5 Z', fill: '#9af0ff', stroke: '#031323',
      'stroke-width': 1, transform: `translate(${tx} ${ty}) rotate(${angle * 180 / Math.PI})` }),
    svg('circle', { cx: x, cy: y, r, fill: '#102945', stroke: '#9af0ff', 'stroke-width': 2 })
  );
  const label = svg('text', { x, y, fill: '#fff', 'font-size': 17, 'font-weight': 750,
    'text-anchor': 'middle', 'dominant-baseline': 'central' });
  label.textContent = number;
  drawing.append(label);
}

async function picture(spec) {
  const config = await data(spec.source);
  const entry = sourceView(config, spec.view);
  const url = new URL(entry.src, dataRoot).href;
  const [w, h] = await size(url);
  const width = 600;
  const height = width * h / w;
  const canvas = svg('svg', { viewBox: `0 0 ${width} ${height}`, role: 'img',
    'aria-label': worksheet ? 'Numbered anatomy identification diagram' : spec.title + ' with numbered leaders' });
  canvas.append(svg('image', { href: url, width, height }));
  const point = ([x, y]) => [
    x * width / 100,
    y * height / 100
  ];
  spec.marks.forEach(({ id, at }, index) => leader(canvas, point(at), point(findTarget(config, entry, id)), index + 1));
  return canvas;
}

async function figure({ spec, height }) {
  const item = el('figure', undefined, 'block figure');
  const panel = el('div', undefined, 'panel');
  panel.style.height = height + 'mm';
  panel.append(await picture(spec));
  const key = el('ol', undefined, 'key' + (spec.marks.length > 6 ? ' long-key' : ''));
  spec.marks.forEach(({ name }, index) => {
    const line = el('li');
    line.append(el('b', String(index + 1)), worksheet ? el('span', undefined, 'blank') : el('span', name));
    key.append(line);
  });
  const caption = el('figcaption');
  caption.append(el('h2', spec.title), key);
  item.append(panel, caption);
  return item;
}

async function graphic(name) {
  const panel = el('div', undefined, 'panel');
  const image = async filename => {
    const href = new URL(filename, images).href;
    await size(href);
    const img = el('img');
    img.src = href;
    img.alt = '';
    return img;
  };
  if (name === 'comparison') {
    const { width, height } = await data('airway-compare');
    const href = new URL('airway-compare.webp', images).href;
    await size(href);
    const drawing = svg('svg', { viewBox: `0 0 ${width} ${height}`, role: 'img',
      'aria-label': 'Orderly flow above. Below, flow accelerates through a narrowing and mixes downstream.' });
    drawing.append(svg('image', { href, width, height }));
    const traces = [
      'M140 146H1970', 'M140 184H1970', 'M140 224H1970',
      'M140 518H1100C1220 518 1320 542 1460 524S1730 500 1980 521',
      'M1140 485C1220 452 1330 456 1385 484S1510 511 1545 468C1570 441 1518 429 1492 455',
      'M1150 552C1250 590 1390 577 1460 551S1570 547 1645 582C1695 605 1750 580 1717 548'
    ];
    for (const d of traces) drawing.append(svg('path', { d, fill: 'none', stroke: '#a5edff', 'stroke-width': 9, 'stroke-linecap': 'round' }));
    panel.append(drawing);
  } else if (name === 'resistance') {
    panel.append(await image('tube-resistance-comparison.svg'));
  } else if (name === 'swallow') {
    panel.classList.add('pair');
    panel.append(await image('pharynx-larynx.webp'), await image('pharynx-larynx-swallow.webp'));
  } else {
    const drawing = svg('svg', { viewBox: '0 0 420 120', 'aria-hidden': 'true' });
    if (name === 'laminar') {
      const { tube, colours } = await data('laminar-flow');
      const left = tube.left * 4.2;
      const top = (tube.centre - tube.radius) * 1.2;
      const width = (tube.right - tube.left) * 4.2;
      const height = tube.radius * 2.4;
      drawing.append(svg('rect', { x: left, y: top, width, height, rx: 2, fill: colours.inside, stroke: colours.walls, 'stroke-width': 2 }));
      for (const offset of [-.8, -.4, 0, .4, .8]) {
        const y = tube.centre * 1.2 + offset * height / 2;
        const x = left + 23;
        const end = x + 235 * (1 - offset ** 2);
        drawing.append(svg('path', { d: `M${x},${y}H${end}m-8,-4 8,4 -8,4`, fill: 'none', stroke: colours.particles, 'stroke-width': 2 }));
      }
    } else if (name === 'area') {
      for (const [index, [count, ratio]] of [[1, 1], [4, .6], [16, .35]].entries()) {
        const side = Math.sqrt(count);
        const r = 28 * ratio;
        const step = r * 2 + 3;
        const cx = 70 + index * 140;
        for (let i = 0; i < count; i++) {
          drawing.append(svg('circle', { cx: cx + (i % side - (side - 1) / 2) * step,
            cy: 50 + (Math.floor(i / side) - (side - 1) / 2) * step, r, fill: '#113751', stroke: '#83e5ff', 'stroke-width': 1.5 }));
        }
        const label = svg('text', { x: cx, y: 111, 'font-size': 13, fill: '#e9f6ff', 'text-anchor': 'middle' });
        label.textContent = `${Math.round(count * ratio ** 2 * 100)}% total area`;
        drawing.append(label);
      }
    } else {
      const { mucociliary } = await data('trachea');
      const url = new URL(mucociliary.image.src, dataRoot).href;
      const [w, h] = await size(url);
      const artWidth = 390;
      const artHeight = artWidth * h / w;
      drawing.setAttribute('viewBox', `0 0 420 ${artHeight + 28}`);
      drawing.append(svg('image', { x: 15, y: 27, width: artWidth, height: artHeight, href: url }));
      const point = ([x, y]) => [15 + x * artWidth / 100, 27 + y * artHeight / 100];
      drawing.append(svg('polyline', { points: mucociliary.surface.map(point).map(([x, y]) => [x, y - 11]).join(' '), fill: 'none', stroke: '#ffbb68', 'stroke-width': 3 }));
      for (const cell of mucociliary.cells) for (const p of cell.filter((_, index) => index % 2 === 0)) {
        const [x, y] = point(p);
        drawing.append(svg('path', { d: `M${x},${y}q1,-7 5,-10`, fill: 'none', stroke: '#c699ff', 'stroke-width': 1.5 }));
      }
      const text = svg('text', { x: 210, y: 18, 'font-size': 14, fill: '#ffdaab', 'text-anchor': 'middle' });
      text.textContent = 'Mucus moves towards the pharynx →';
      drawing.append(text);
    }
    panel.append(drawing);
  }
  return panel;
}

function table({ headers, rows }) {
  const component = el('table', undefined, 'block');
  const head = el('thead');
  const tr = el('tr');
  for (const name of headers) tr.append(Object.assign(el('th', name), { scope: 'col' }));
  head.append(tr);
  const body = el('tbody');
  for (const [term, ...values] of rows) {
    const row = el('tr');
    row.append(Object.assign(el('th', term), { scope: 'row' }), ...values.map(value => el('td', value)));
    body.append(row);
  }
  component.append(head, body);
  return component;
}

async function block(item) {
  if (item.type === 'figure') return figure(item);
  if (item.type === 'table') return table(item);
  if (item.type === 'text') return el('p', item.text, 'block');
  const component = el('section', undefined, 'block ' + item.type);
  if (item.title) component.append(el('h2', item.title));
  if (item.type === 'grid') component.append(...await Promise.all(item.items.map(block)));
  if (item.type === 'card' && item.graphic) component.append(await graphic(item.graphic));
  if (item.text) component.append(el('p', item.text));
  if (item.type === 'identify') {
    const figures = el('div', undefined, 'grid');
    const height = item.specs.length > 1 ? 62 : 72;
    figures.append(...await Promise.all(item.specs.map(spec => figure({ spec, height }))));
    component.append(figures);
  }
  if (item.type === 'task') {
    component.append(el('p', item.prompt));
    if (worksheet) {
      const ruled = el('div', undefined, 'ruled');
      ruled.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < item.lines; i++) ruled.append(el('span'));
      component.append(ruled);
    } else component.append(el('p', item.answer, 'answer'));
  }
  if (item.type === 'matching') {
    const table = el('div', undefined, 'grid match-grid');
    const prompts = el('ol');
    const choices = el('ol');
    choices.type = 'A';
    prompts.append(...item.prompts.map(prompt => el('li', worksheet ? prompt + ' ______' : prompt)));
    choices.append(...item.choices.map(choice => el('li', choice)));
    table.append(prompts, choices);
    component.append(table);
    if (!worksheet) component.append(el('p', item.answer.map((choice, i) => `${i + 1} → ${String.fromCharCode(65 + choice)}`).join('  ·  '), 'answer'));
  }
  return component;
}

async function sheet(page, index, count) {
  const pageNode = el('article', undefined, 'sheet');
  const header = el('header', undefined, 'sheet-header');
  const info = el('div', undefined, 'masthead');
  info.append(el('span', 'Respiratory Lab · Respiratory Foundations'), el('span', 'Chapter ' + chapter.number + ' · ' + doc.title));
  header.append(info, el('h1', page.title), el('p', page.lead, 'lead'));
  const content = el('div', undefined, 'sheet-content');
  content.append(...await Promise.all(page.blocks.map(block)));
  const footer = el('footer', undefined, 'sheet-footer');
  footer.append(el('span', chapter.title + ' · Version ' + chapter.version), el('span', `Page ${index + 1} of ${count}`));
  pageNode.append(header, content, footer);
  return pageNode;
}

async function render() {
  if (!doc) throw Error('This resource is unavailable.');
  document.title = doc.title + ' | ' + chapter.title;
  document.querySelector('#lesson-link').hash = chapter.lessonId;
  const pages = doc.pages ?? chapter.practicePages;
  main.append(...await Promise.all(pages.map((page, i) => sheet(page, i, pages.length))));
  await Promise.all([...main.querySelectorAll('img')].map(image => image.decode()));
  await document.fonts.ready;
  status.hidden = true;
  printButton.disabled = false;
  document.body.dataset.printReady = 'true';
  if (query.get('print') === '1') window.print();
}

printButton.addEventListener('click', () => window.print());
render().catch(error => { status.textContent = 'The resource could not be assembled. ' + error.message; });
