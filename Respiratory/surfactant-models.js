import { node, svg, labButton } from './lab-instruments.js';
import { buttons, drawing, line, panel, range, textAt } from './diffusion-models.js';

const cyan = 'var(--surfactant-cyan)';
const wall = 'var(--surfactant-wall)';
const airspace = 'var(--surfactant-airspace)';
const pressureFormat = new Intl.NumberFormat('en-GB', { minimumFractionDigits: 1, maximumFractionDigits: 2 });

export function laplaceValues(radiusRatio, surfactant) {
  const tension = surfactant ? radiusRatio : 1;
  return { tension, pressure: tension / radiusRatio };
}

function molecule(x, y, ux, uy, size = 3) {
  return [
    line(x, y, x + ux * 10, y + uy * 10, { stroke: cyan, 'stroke-width': 1.8, 'stroke-linecap': 'round' }),
    svg('circle', { cx: x, cy: y, r: size, fill: cyan, class: 'surfactant-molecule' })
  ];
}

function alveolus(x, y, count, open = false) {
  const body = svg('g');
  const outline = open
    ? svg('path', { fill: airspace, stroke: wall, 'stroke-width': 4 })
    : svg('circle', { cx: x, cy: y, fill: airspace, stroke: wall, 'stroke-width': 4 });
  const film = svg('g');
  const particles = Array.from({ length: count }, (_, i) => {
    const angle = -.5 * Math.PI + 2 * Math.PI * (i + .5) / count;
    const [tail, head] = molecule(0, 0, 0, -1, open ? 1.7 : 2.55);
    const part = svg('g');
    part.append(tail, head);
    film.append(part);
    return { angle, part };
  });
  body.append(outline, film);
  return { body, draw(radius, withSurfactant) {
    if (open) {
      const top = y - Math.sqrt(radius ** 2 - 7.5 ** 2);
      outline.setAttribute('d', `M${x + 7.5} ${top} A${radius} ${radius} 0 1 1 ${x - 7.5} ${top}`);
    } else outline.setAttribute('r', radius);
    film.style.display = withSurfactant ? '' : 'none';
    for (const { angle, part } of particles) {
      const px = x + Math.cos(angle) * (radius - 6);
      const py = y + Math.sin(angle) * (radius - 6);
      part.setAttribute('transform', `translate(${px} ${py}) rotate(${angle * 180 / Math.PI - 90})`);
    }
  } };
}

export function surfaceTensionModel() {
  const root = panel('Compare two air–liquid interfaces', 'Conceptual molecular model, drawn without a physical scale. Fine violet lines show cohesion between neighbouring water molecules. Adding surfactant reduces surface tension while water molecules within the liquid continue to attract one another.');
  const art = drawing(560, 229, 'Water molecules at two interfaces. Surfactant occupies the interface in the right-hand panel and water molecules below still attract each other.');
  for (const [x, withSurfactant, title] of [[15, false, 'Without surfactant'], [293, true, 'With surfactant']]) {
    const count = withSurfactant ? 7 : 8;
    art.append(svg('rect', { x, y: 78, width: 252, height: 134, rx: 7, fill: '#14294a' }),
      line(x, 78, x + 252, 78, { stroke: '#72a0c3', 'stroke-width': 1.5 }),
      textAt(x + 126, 23, title, { 'text-anchor': 'middle' }),
      textAt(x + 12, 55, 'Air'), textAt(x + 12, 199, 'Water'));
    for (let row = 0; row < 3; row++) {
      const y = 98 + row * 33 + (withSurfactant ? 8 : 0);
      for (let i = 0; i < count; i++) {
        const cx = x + 22 + i * (210 / (count - 1));
        if (i < count - 1) art.append(line(cx + 5, y, cx + 210 / (count - 1) - 5, y, { stroke: '#a99bd8', opacity: .65 }));
        if (row < 2) art.append(line(cx, y + 5, cx, y + 28, { stroke: '#a99bd8', opacity: .65 }));
        art.append(svg('circle', { cx, cy: y, r: 5.4, fill: '#9686c8' }));
      }
    }
    if (withSurfactant) {
      for (let i = 0; i < 9; i++) art.append(...molecule(x + 18 + i * 27, 78, .28, -1, 4));
    }
  }
  root.append(art, node('p', 'The horizontal boundary separates air and liquid. Cyan marks surfactant in the right-hand panel.'));
  return root;
}

export function interconnectedAlveoli() {
  const root = panel('Two interconnected alveoli', 'Change the smaller alveolus radius. The reference alveolus keeps its radius, surface tension and pressure difference at 1.0. The indicated airflow is a tendency for this idealised model.');
  const art = drawing(560, 266, 'Two idealised alveoli connected by a common airway');
  const defs = svg('defs');
  const marker = svg('marker', { id: 'surfactant-flow-arrow', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 5, markerHeight: 5, orient: 'auto' });
  marker.append(svg('path', { d: 'M0 0 L10 5 L0 10 Z', fill: cyan }));
  defs.append(marker);
  const airways = svg('g');
  const smaller = alveolus(147, 161, 28, true);
  const reference = alveolus(413, 161, 28, true);
  const branches = svg('path', { fill: 'none', stroke: wall, 'stroke-width': 15, 'stroke-linejoin': 'round' });
  const lumen = svg('path', { fill: 'none', stroke: airspace, 'stroke-width': 10, 'stroke-linejoin': 'round' });
  const flow = svg('path', { fill: 'none', stroke: cyan, 'stroke-width': 2.4, 'marker-end': 'url(#surfactant-flow-arrow)' });
  const legends = svg('g', { 'text-anchor': 'middle' });
  legends.append(textAt(147, 253, 'Adjustable alveolus'), textAt(413, 253, 'Reference alveolus'), textAt(280, 24, 'Shared airway'));
  airways.append(branches, lumen);
  art.append(defs, airways, smaller.body, reference.body, flow, legends);
  const radius = range('Smaller alveolus radius', 25, 100, 1, 50, value => `${value}% of reference`);
  const actions = buttons();
  actions.setAttribute('aria-label', 'Surface tension mode');
  const constant = labButton('Constant surface tension', () => setMode(false));
  const surfactant = labButton('Surfactant effect', () => setMode(true));
  const reset = labButton('Reset', () => {
    radius.input.value = 50;
    radius.update();
    check.checked = true;
    setMode(false);
  });
  const labels = node('label', undefined, 'diffusion-toggle');
  const check = node('input');
  Object.assign(check, { type: 'checkbox', checked: true });
  labels.append(check, document.createTextNode('Show explanatory labels'));
  const readout = node('p', undefined, 'diffusion-result');
  readout.setAttribute('role', 'status');
  const note = node('p');
  let film = false;
  function update() {
    const fraction = radius.input.valueAsNumber / 100;
    const small = 80 * fraction;
    const top = 161 - small;
    const { tension, pressure } = laplaceValues(fraction, film);
    const path = `M280 34 V57 M147 ${top + 2} V72 Q147 57 166 57 H394 Q413 57 413 72 V83`;
    branches.setAttribute('d', path);
    lumen.setAttribute('d', path);
    smaller.draw(small, film);
    reference.draw(80, film);
    flow.setAttribute('d', `M147 ${Math.max(72, top - 6)} V72 Q147 57 166 57 H392 Q413 57 413 72 V90`);
    const unequal = pressure > 1;
    flow.style.display = unequal ? '' : 'none';
    legends.style.display = check.checked ? '' : 'none';
    readout.textContent = `Adjustable alveolus · Radius ${radius.input.value}% · Relative tension ${tension.toFixed(2)} · Relative pressure difference ${pressureFormat.format(pressure)}. Reference alveolus · Radius 100% · Tension 1.00 · Pressure difference 1.0.`;
    const direction = unequal ? 'Potential airflow runs from the smaller alveolus towards the reference alveolus.' : 'Equal pressure differences give no net airflow tendency between these model alveoli.';
    note.textContent = film
      ? `${direction} In this illustrative model, relative surface tension falls in proportion to the radius and exactly offsets the effect of shrinking. Real surfactant behaviour is more complex.`
      : direction;
  }
  function setMode(active) {
    film = active;
    constant.setAttribute('aria-pressed', !active);
    surfactant.setAttribute('aria-pressed', active);
    update();
  }
  radius.input.addEventListener('input', update);
  check.addEventListener('change', update);
  actions.setAttribute('role', 'group');
  actions.append(constant, surfactant, reset);
  root.append(actions, art, radius.label, labels, readout, note);
  setMode(false);
  return root;
}

export function breathingCycle() {
  const root = panel('Surfactant during a breath', 'The same number of cyan molecules is shown throughout this simplified cycle. Real surfactant films change composition and organisation as the surface expands and compresses.');
  const art = drawing(560, 248, 'A conceptual alveolus changing size while holding the number of illustrated surfactant molecules constant');
  const alveolarBody = alveolus(280, 124, 32);
  art.append(alveolarBody.body);
  const controls = buttons();
  const readout = node('p', undefined, 'diffusion-result');
  readout.setAttribute('role', 'status');
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  let elapsed = 0;
  let previous;
  let frame;
  let phase;
  const play = labButton('Play breathing cycle', toggle);
  function paint() {
    const breath = elapsed % 8;
    const expansion = (1 - Math.cos(breath / 8 * 2 * Math.PI)) / 2;
    const inspiration = breath > 0 && breath <= 4;
    alveolarBody.draw(59 + 41 * expansion, true);
    if (inspiration !== phase) {
      phase = inspiration;
      readout.textContent = inspiration
        ? 'Inspiration · The surface expands and molecules spread farther apart. Surface tension generally rises relative to expiration.'
        : 'Expiration · The surface gets smaller and molecules pack closer together. Surface tension falls, helping stabilise the alveolus.';
    }
  }
  function pause() {
    cancelAnimationFrame(frame);
    frame = undefined;
    previous = undefined;
    play.textContent = 'Play breathing cycle';
  }
  function tick(now) {
    if (!root.isConnected) { pause(); return; }
    elapsed += Math.min(.04, (now - (previous ?? now)) / 1000);
    previous = now;
    paint();
    frame = requestAnimationFrame(tick);
  }
  function toggle() {
    if (frame !== undefined) { pause(); return; }
    play.textContent = 'Pause breathing cycle';
    frame = requestAnimationFrame(tick);
  }
  function show(time) {
    pause();
    elapsed = time;
    paint();
  }
  const syncMotion = () => {
    if (motionPreference.matches) pause();
    play.hidden = motionPreference.matches;
  };
  controls.append(play, labButton('Show inspiration', () => show(4)), labButton('Show expiration', () => show(0)), labButton('Reset', () => show(0)));
  const visibility = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) pause();
    if (!root.isConnected) {
      visibility.disconnect();
      motionPreference.removeEventListener('change', syncMotion);
    }
  });
  visibility.observe(root);
  motionPreference.addEventListener('change', syncMotion);
  syncMotion();
  root.append(art, controls, readout);
  paint();
  return root;
}
