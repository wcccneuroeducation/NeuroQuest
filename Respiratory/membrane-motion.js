import { svg } from './lab-instruments.js';

const clamp = value => Math.max(0, Math.min(1, value));
const smooth = value => value * value * (3 - 2 * value);
const mix = (a, b, t) => a.map((value, i) => value + (b[i] - value) * t);
const green = '#83f1a3';
const amber = '#ffbc62';
const polygon = points => 'M' + points.join(' L') + ' Z';

export function measureMembraneRoute(points) {
  let total = 0;
  const segments = points.slice(1).map((point, i) => {
    const distance = Math.hypot(point[0] - points[i][0], point[1] - points[i][1]);
    total += distance;
    return { start: points[i], end: point, distance, boundary: total };
  });
  return {
    length: total,
    at(progress) {
      const position = clamp(progress) * total;
      const segment = segments.find(item => item.boundary >= position) ?? segments.at(-1);
      return mix(segment.start, segment.end, 1 - (segment.boundary - position) / segment.distance);
    }
  };
}

function gradient(defs, id, colours) {
  const paint = svg('radialGradient', { id, cx: '50%', cy: '47%', r: '57%' });
  ['0%', '44%', '78%', '100%'].forEach((offset, index) => paint.append(svg('stop', { offset, 'stop-color': colours[index] })));
  defs.append(paint);
  return `url(#${id})`;
}

export function createMembraneMotion({ model, point, defs, drawing, prefix }) {
  const { blood, gas } = model;
  const frame = svg('g', { 'aria-hidden': 'true' });
  drawing.append(frame);
  const clip = (id, d) => {
    const name = prefix + '-' + id;
    const mask = svg('clipPath', { id: name });
    mask.append(svg('path', { d }));
    defs.append(mask);
    const layer = svg('g', { 'clip-path': `url(#${name})` });
    frame.append(layer);
    return layer;
  };
  const bloodLayer = clip('lumen', polygon([...blood.top, ...blood.bottom.slice().reverse()].map(point)));
  const gasLayer = clip('art', polygon([[0, 0], [100, 0], [100, 100], [0, 100]].map(point)));
  const route = measureMembraneRoute(blood.path.map(point));
  const oxygenRoute = measureMembraneRoute(gas.oxygen.map(point));
  const carbonRoute = measureMembraneRoute(gas.carbon.map(point));
  const rx = (point([blood.cellSize, 0])[0] - point([0, 0])[0]) / 2;
  const darkPaint = gradient(defs, prefix + '-burgundy', ['#400619', '#72182b', '#a62a46', '#6d1733']);
  const brightPaint = gradient(defs, prefix + '-scarlet', ['#811926', '#bd2934', '#ff686c', '#c73549']);

  function makeCell() {
    const cell = svg('g', { class: 'membrane-rbc' });
    const shape = { rx, ry: rx * .56, 'stroke-width': 1 };
    const dark = svg('ellipse', { ...shape, fill: darkPaint, stroke: '#c2485d' });
    const bright = svg('ellipse', { ...shape, fill: brightPaint, stroke: '#ff8c9d', opacity: 0 });
    const rim = svg('path', { d: `M${-.72 * rx} ${-.14 * rx} Q0 ${-.55 * rx} ${.63 * rx} ${-.19 * rx}`,
      fill: 'none', stroke: '#ffd9df', 'stroke-width': 1.4, opacity: .5 });
    cell.append(dark, bright, rim);
    bloodLayer.append(cell);
    return { cell, bright };
  }

  function dot(color, radius) {
    const particle = svg('circle', { r: radius, fill: color, class: 'membrane-particle' });
    gasLayer.append(particle);
    return particle;
  }

  function placeDot(dotNode, [x, y], opacity) {
    dotNode.setAttribute('cx', x);
    dotNode.setAttribute('cy', y);
    dotNode.setAttribute('opacity', opacity);
  }

  const reference = makeCell();
  const cells = Array.from({ length: blood.cellCount }, () => ({ ...makeCell(), oxygen: dot(green, 3), carbon: dot(amber, 2.7) }));
  const air = gas.airParticles.map(coord => ({ point: point(coord), dot: dot(green, 2.55) }));
  const plasma = gas.plasmaParticles.map(coord => ({ point: point(coord), dot: dot(amber, 2.45) }));
  const referencePoint = point(model.anatomyCell);
  reference.cell.setAttribute('transform', `translate(${referencePoint.join(' ')})`);

  function draw({ mode, elapsed, showGas }) {
    const stationary = mode === 'anatomy' || mode === 'barrier';
    reference.cell.classList.toggle('is-hidden', !stationary);
    gasLayer.classList.toggle('is-hidden', mode !== 'gas' || !showGas);
    for (const [i, cell] of cells.entries()) {
      cell.cell.classList.toggle('is-hidden', stationary);
      if (stationary) continue;
      const progress = (elapsed / blood.seconds + i / cells.length) % 1;
      const [x, y] = route.at(progress);
      const a = route.at(progress - .014);
      const b = route.at(progress + .014);
      const angle = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
      const visible = smooth(clamp(progress / .09)) * smooth(clamp((1 - progress) / .085));
      const [start, end] = blood.transfer;
      const transfer = clamp((progress - start) / (end - start));
      const oxygenated = mode === 'gas' ? smooth(clamp((progress - end + .03) / .15)) : 0;
      cell.cell.setAttribute('transform', `translate(${x} ${y}) rotate(${angle})`);
      cell.cell.setAttribute('opacity', visible);
      cell.bright.setAttribute('opacity', oxygenated);
      if (mode !== 'gas' || !showGas) continue;
      const bound = transfer >= 1;
      const oxygen = transfer < .79
        ? oxygenRoute.at(smooth(transfer / .79))
        : mix(oxygenRoute.at(1), [x, y], smooth((transfer - .79) / .21));
      placeDot(cell.oxygen, oxygen, progress < start ? 0 : (bound ? .74 * visible : smooth(clamp(transfer * 6))));
      const carbonStage = clamp((transfer - .06) / .94);
      const carbon = carbonStage < .22
        ? mix([x, y - 12], carbonRoute.at(0), smooth(carbonStage / .22))
        : carbonRoute.at(smooth((carbonStage - .22) / .78));
      placeDot(cell.carbon, carbon, progress < start || bound ? 0 : Math.min(1, transfer * 12, (1 - transfer) * 9));
    }
    if (mode !== 'gas' || !showGas) return;
    for (const particles of [air, plasma]) particles.forEach(({ dot: particle, point: [x, y] }, i) => {
      placeDot(particle, [x + Math.sin(elapsed * .98 + i) * 5, y + Math.cos(elapsed * .77 + i) * 4], .7);
    });
  }

  return { draw, referencePoint, radius: rx };
}
