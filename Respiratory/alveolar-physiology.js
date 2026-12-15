import { node, svg } from './lab-instruments.js';

const interpolate = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);
export const polygonPath = points => 'M' + points.join(' L') + ' Z';

function route(points) {
  let length = 0;
  const segments = points.slice(1).map((end, i) => {
    const start = points[i];
    const distance = Math.hypot(end[0] - start[0], end[1] - start[1]);
    length += distance;
    return { start, end, distance, length };
  });
  return progress => {
    const distance = length * progress;
    const segment = segments.find(part => part.length >= distance) ?? segments.at(-1);
    const ratio = 1 - (segment.length - distance) / segment.distance;
    const [x, y] = segment.start.map((value, i) => interpolate(value, segment.end[i], ratio));
    const angle = Math.atan2(segment.end[1] - segment.start[1], segment.end[0] - segment.start[0]) * 180 / Math.PI;
    return { x, y, angle };
  };
}

export function breathPosition(phase, delay, retained) {
  const inspiration = phase < .42;
  const stage = inspiration ? phase / .42 : (phase - .42) / .58;
  const progress = smooth(Math.max(0, Math.min(1, (stage - delay) / (1 - delay))));
  return inspiration ? interpolate(retained, 1, progress) : interpolate(1, retained, progress);
}

export function createAlveolarPhysiology({ config, point, width, prefix, defs, drawing, control }) {
  const { ventilation, perfusion, geometry } = config;
  const layer = svg('g', { 'aria-hidden': 'true' });
  drawing.append(layer);
  const clip = (name, d) => {
    const id = prefix + '-' + name;
    const clipping = svg('clipPath', { id, clipPathUnits: 'userSpaceOnUse' });
    clipping.append(svg('path', { d, 'clip-rule': 'evenodd' }));
    defs.append(clipping);
    const group = svg('g', { 'clip-path': `url(#${id})` });
    layer.append(group);
    return group;
  };
  const airway = clip('airspace', polygonPath(geometry.airBoundary.map(point)) + ' ' + polygonPath(geometry.macrophage.map(point)));
  const vessel = clip('capillary', polygonPath([...geometry.capillaryTop, ...geometry.capillaryBottom.slice().reverse()].map(point)));
  const cellsId = prefix + '-red-cell';
  const cellColor = svg('radialGradient', { id: cellsId, cx: '52%', cy: '50%', r: '58%' });
  for (const [offset, color] of [['0%', perfusion.cell.centre], ['36%', perfusion.cell.centre], ['73%', perfusion.cell.body], ['95%', perfusion.cell.rim], ['100%', perfusion.cell.body]]) {
    cellColor.append(svg('stop', { offset, 'stop-color': color }));
  }
  defs.append(cellColor);
  const cells = Array.from({ length: perfusion.cellCount }, () => {
    const rx = perfusion.cell.width * width / 200;
    const cell = svg('g');
    cell.append(svg('ellipse', { rx, ry: rx * perfusion.cell.aspect, fill: `url(#${cellsId})`, stroke: perfusion.cell.rim, 'stroke-width': .7 }),
      svg('path', { d: `M${-rx * .63},${-rx * .19} Q0,${-rx * .56} ${rx * .57},${-rx * .23}`, fill: 'none', stroke: '#ffd5dc', 'stroke-opacity': .63, 'stroke-width': 1.2 }));
    vessel.append(cell);
    return cell;
  });
  const bloodPath = route(geometry.capillaryRoute.map(point));
  const particles = Array.from({ length: ventilation.particleDensity }, (_, i) => {
    const target = geometry.ventilationTargets[i % geometry.ventilationTargets.length];
    const dot = svg('circle', { r: 2.4 + i % 3 * .55, fill: '#81f1ff', class: 'alveolar-air-particle' });
    airway.append(dot);
    return { dot, path: route([geometry.entrance, geometry.entryBend, target].map(point)), retained: i < ventilation.retained ? .56 + (i % 4) * .08 : 0, delay: (i % 6) * .048 };
  });
  const supplemental = svg('g');
  layer.append(supplemental);
  // Future illustrations can opt into independent, config-defined paths for fluid, debris or gas diffusion.
  const overlays = new Map(Object.entries(config.overlays ?? {}).map(([id, spec]) => {
    const group = svg('g');
    for (const points of spec.paths ?? []) {
      group.append(svg('path', { d: spec.closed ? polygonPath(points.map(point)) : 'M' + points.map(point).join(' L'),
        fill: spec.closed ? spec.color : 'none', stroke: spec.color, opacity: spec.opacity ?? .6, 'stroke-width': spec.width ?? 2 }));
    }
    supplemental.append(group);
    group.classList.toggle('is-hidden', !spec.enabled);
    return [id, group];
  }));
  const tracers = new Map(Object.entries(config.tracers ?? {}).map(([id, spec]) => {
    const group = svg('g');
    const dots = Array.from({ length: spec.count }, () => svg('circle', { r: spec.radius, fill: spec.color }));
    group.append(...dots);
    supplemental.append(group);
    return [id, { group, dots, path: route(spec.path.map(point)), seconds: spec.seconds, enabled: spec.enabled, time: 0 }];
  }));
  const controls = node('div', undefined, 'anatomy-controls');
  controls.setAttribute('role', 'group');
  controls.setAttribute('aria-label', 'Ventilation and perfusion layers');
  const airButton = control('Ventilation');
  const bloodButton = control('Perfusion');
  controls.append(airButton, bloodButton);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let airEnabled = ventilation.enabled;
  let bloodEnabled = perfusion.enabled;
  let airTime = .36;
  let bloodTime = .5;
  let active = false;
  let inView = false;
  let frame;
  let last;

  function draw() {
    airway.classList.toggle('is-hidden', !airEnabled);
    vessel.classList.toggle('is-hidden', !bloodEnabled);
    const phase = (airTime * ventilation.rate / 60) % 1;
    for (const { dot, path, delay, retained } of particles) {
      const progress = breathPosition(phase, delay, retained);
      const { x, y } = path(progress);
      dot.setAttribute('cx', x);
      dot.setAttribute('cy', y);
      dot.setAttribute('opacity', retained ? .76 : interpolate(.1, .86, Math.min(1, progress * 6)));
    }
    cells.forEach((cell, i) => {
      const { x, y, angle } = bloodPath((bloodTime / perfusion.transitSeconds + i / cells.length) % 1);
      cell.setAttribute('transform', `translate(${x} ${y}) rotate(${angle})`);
    });
    for (const { group, dots, path, seconds, enabled, time } of tracers.values()) {
      group.classList.toggle('is-hidden', !enabled);
      if (!enabled) continue;
      dots.forEach((dot, i) => {
        const { x, y } = path((time / seconds + i / dots.length) % 1);
        dot.setAttribute('cx', x);
        dot.setAttribute('cy', y);
      });
    }
  }

  function stop() {
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = last = undefined;
  }

  function tick(now) {
    if (!drawing.isConnected || !active || !inView || reduced.matches || document.hidden) { stop(); return; }
    const dt = Math.min(.058, (now - (last ?? now)) / 1000);
    last = now;
    if (airEnabled) airTime += dt;
    if (bloodEnabled) bloodTime += dt;
    for (const tracer of tracers.values()) {
      if (tracer.enabled) tracer.time += dt;
    }
    draw();
    frame = requestAnimationFrame(tick);
  }

  function refresh() {
    airButton.setAttribute('aria-pressed', String(airEnabled));
    bloodButton.setAttribute('aria-pressed', String(bloodEnabled));
    layer.classList.toggle('is-hidden', !active);
    draw();
    const hasMotion = airEnabled || bloodEnabled || Array.from(tracers.values()).some(tracer => tracer.enabled);
    if (active && inView && drawing.isConnected && !document.hidden && !reduced.matches && hasMotion) {
      if (frame === undefined) frame = requestAnimationFrame(tick);
    } else stop();
  }

  airButton.addEventListener('click', () => { airEnabled = !airEnabled; refresh(); });
  bloodButton.addEventListener('click', () => { bloodEnabled = !bloodEnabled; refresh(); });
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (!drawing.isConnected) observer.disconnect();
    refresh();
  });
  observer.observe(drawing);
  refresh();
  return {
    controls,
    setActive(enabled) { active = enabled; refresh(); },
    showOverlay(id, enabled) { overlays.get(id)?.classList.toggle('is-hidden', !enabled); },
    showTracer(id, enabled) {
      const tracer = tracers.get(id);
      if (tracer) { tracer.enabled = enabled; refresh(); }
    }
  };
}
