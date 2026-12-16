import { node, svg, labButton } from './lab-instruments.js';

export const fixed = value => value.toFixed(1);
export const pressure = (percent, total) => percent / 100 * total;
export const relativeRate = (area, thickness, gradient) => area * (gradient / 8) / thickness;
export const alveolar = { oxygen: 13.3, carbon: 5.3 };
export function bloodAt(seconds) {
  return { oxygen: alveolar.oxygen - 8 * Math.exp(-16 * seconds), carbon: alveolar.carbon + .8 * Math.exp(-19 * seconds) };
}

export function panel(title, description) {
  const root = node('section', undefined, 'diffusion-panel');
  root.append(node('h4', title), node('p', description));
  return root;
}

export function drawing(width, height, label) {
  return svg('svg', { viewBox: `0 0 ${width} ${height}`, role: 'img', 'aria-label': label, class: 'diffusion-drawing' });
}

export function textAt(x, y, content, attrs = {}) {
  const text = svg('text', { x, y, ...attrs });
  text.textContent = content;
  return text;
}

export function line(x1, y1, x2, y2, attrs = {}) {
  return svg('line', { x1, y1, x2, y2, ...attrs });
}

export function buttons() {
  return node('div', undefined, 'diffusion-buttons');
}

export function range(title, min, max, step, initial, format) {
  const label = node('label', undefined, 'diffusion-variable');
  const name = node('span', title);
  const value = node('span');
  const input = node('input');
  Object.assign(input, { type: 'range', min, max, step, value: initial });
  input.setAttribute('aria-label', title);
  function update() {
    value.textContent = format(input.valueAsNumber);
    input.setAttribute('aria-valuetext', value.textContent);
  }
  input.addEventListener('input', update);
  label.append(name, value, input);
  update();
  return { label, input, update };
}

export function playback(root, frame, reset, advance = true) {
  let running = false;
  let requested = 0;
  let previous;
  const controls = buttons();
  const play = labButton('Play', () => setRunning(true));
  const pause = labButton('Pause', () => setRunning(false));
  function setRunning(active) {
    running = active;
    play.disabled = active;
    pause.disabled = !active;
    cancelAnimationFrame(requested);
    previous = undefined;
    if (active) requested = requestAnimationFrame(tick);
  }
  function tick(now) {
    if (!running || !root.isConnected) return;
    frame(previous === undefined ? 0 : Math.min(.04, (now - previous) / 1000));
    previous = now;
    requested = requestAnimationFrame(tick);
  }
  controls.append(play, pause, labButton('Restart', () => {
    const wasRunning = running;
    setRunning(false);
    reset();
    if (wasRunning && advance) setRunning(true);
  }));
  const observer = new IntersectionObserver(([entry]) => {
    if (!root.isConnected) observer.disconnect();
    else if (!entry.isIntersecting && running) setRunning(false);
  });
  observer.observe(root);
  setRunning(false);
  return { controls, play: () => setRunning(true), pause: () => setRunning(false) };
}

export function molecularModel() {
  const root = panel('Molecular diffusion', 'Watch random movement in two equal chambers. Remove the partition to allow molecules to cross in both directions.');
  const art = drawing(480, 220, 'Two equal chambers containing randomly moving particles');
  const partition = line(240, 0, 240, 220, { stroke: '#89b9dd', 'stroke-width': 3 });
  const dots = Array.from({ length: 80 }, () => svg('circle', { r: 3, fill: '#82cbff' }));
  art.append(...dots, partition);
  const counts = node('p', undefined, 'diffusion-result');
  const explanation = node('p');
  let particles;
  let closed;
  let reportAfter;
  const direction = () => Math.random() * 2 * Math.PI;
  function render(report) {
    particles.forEach(({ x, y }, i) => {
      dots[i].setAttribute('cx', x);
      dots[i].setAttribute('cy', y);
    });
    if (!report) return;
    const left = particles.filter(({ x }) => x < 240).length;
    const difference = left - (80 - left);
    counts.textContent = `Left ${left} · Right ${80 - left} · Concentration difference ${Math.abs(difference)} per chamber volume · Total 80`;
    explanation.textContent = closed ? 'The partition prevents exchange. Molecules still move on both sides.'
      : 'After opening, more molecules initially cross from the crowded side. Near equilibrium the counts fluctuate around an even split while molecules keep moving in both directions.';
  }
  function reset() {
    closed = true;
    remove.disabled = false;
    partition.classList.remove('is-hidden');
    reportAfter = 0;
    particles = dots.map((_, i) => ({ x: 5 + Math.random() * 230 + (i < 66 ? 0 : 240), y: 5 + Math.random() * 210, angle: direction() }));
    render(true);
  }
  const remove = labButton('Remove partition', () => {
    closed = false;
    remove.disabled = true;
    partition.classList.add('is-hidden');
    render(true);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) motion.play();
  }, true);
  const motion = playback(root, dt => {
    for (const particle of particles) {
      if (Math.random() < dt * 4) particle.angle = direction();
      const left = particle.x < 240;
      const min = closed && !left ? 244 : 4;
      const max = closed && left ? 236 : 476;
      particle.x += Math.cos(particle.angle) * 152 * dt;
      particle.y += Math.sin(particle.angle) * 152 * dt;
      if (particle.x < min || particle.x > max) {
        particle.x = particle.x < min ? 2 * min - particle.x : 2 * max - particle.x;
        particle.angle = Math.PI - particle.angle;
      }
      if (particle.y < 4 || particle.y > 216) {
        particle.y = particle.y < 4 ? 8 - particle.y : 432 - particle.y;
        particle.angle = -particle.angle;
      }
    }
    reportAfter -= dt;
    render(reportAfter <= 0);
    if (reportAfter <= 0) reportAfter = .35;
  }, reset, false);
  motion.controls.prepend(remove);
  root.append(art, motion.controls, counts, explanation);
  reset();
  return root;
}

export function gasMixture() {
  const root = panel('Gas mixture and partial pressure', 'Green particles represent oxygen and muted purple particles represent other gases. The particles show proportions only.');
  const art = drawing(480, 160, 'Gas mixture chamber');
  const dots = Array.from({ length: 100 }, (_, i) => svg('circle', {
    cx: 20 + i % 20 * 23 + Math.sin(i * 29) * 4, cy: 19 + Math.floor(i / 20) * 30 + Math.cos(i * 17) * 6, r: 4.5
  }));
  art.append(...dots);
  const result = node('p', undefined, 'diffusion-result');
  result.setAttribute('role', 'status');
  const fraction = range('Oxygen concentration', 0, 100, 1, 21, n => `${n}%`);
  const total = range('Total atmospheric pressure', 45, 110, .1, 101.3, n => `${fixed(n)} kPa`);
  const controls = buttons();
  function update() {
    const oxygen = fraction.input.valueAsNumber;
    const atmospheric = total.input.valueAsNumber;
    dots.forEach((dot, i) => dot.setAttribute('fill', (i * 37) % 100 < oxygen ? 'var(--diffusion-oxygen)' : '#a38abc'));
    result.textContent = `Oxygen concentration ${oxygen}% · Oxygen partial pressure ${fixed(pressure(oxygen, atmospheric))} kPa`;
    art.setAttribute('aria-label', `Gas chamber showing ${oxygen}% oxygen`);
  }
  for (const [label, oxygen, atmospheric] of [
    ['Room air at sea level', 21, 101.3], ['Room air at high altitude', 21, 70],
    ['Supplemental oxygen (40%)', 40, 101.3], ['100% oxygen at sea level', 100, 101.3]
  ]) controls.append(labButton(label, () => {
    fraction.input.value = oxygen;
    total.input.value = atmospheric;
    fraction.update();
    total.update();
    update();
  }));
  for (const control of [fraction, total]) control.input.addEventListener('input', update);
  root.append(art, fraction.label, total.label, controls, result);
  update();
  return root;
}

export function equilibrationGraph() {
  const root = panel('Pulmonary capillary equilibration', 'Illustrative resting curves. Solid lines show blood partial pressures and dashed lines show the corresponding alveolar pressures. Green represents oxygen and amber represents carbon dioxide.');
  const art = drawing(480, 270, 'Chart of blood oxygen rising to 13.3 kPa and carbon dioxide falling to 5.3 kPa over 0.75 seconds');
  const x = t => 65 + t / .75 * 382;
  const y = p => 209 - (p - 4) / 10 * 182;
  const guide = { stroke: '#658098', 'stroke-width': 1 };
  const cursor = line(x(0), y(14), x(0), y(4), { stroke: '#bcd4ea', 'stroke-dasharray': '3 4' });
  for (const tick of [4, 6, 8, 10, 12, 14]) {
    art.append(line(x(0), y(tick), x(.75), y(tick), { ...guide, opacity: .4 }),
      textAt(56, y(tick) + 4, tick, { 'text-anchor': 'end' }));
  }
  for (const tick of [0, .25, .5, .75]) {
    art.append(line(x(tick), y(14), x(tick), y(4), { ...guide, opacity: .4 }),
      textAt(x(tick), 229, tick.toFixed(2), { 'text-anchor': 'middle' }));
  }
  art.append(line(x(0), y(4), x(.75), y(4), guide), line(x(0), y(14), x(0), y(4), guide),
    textAt(253, 254, 'Capillary transit time (s)', { 'text-anchor': 'middle' }),
    textAt(19, 119, 'Partial pressure (kPa)', { transform: 'rotate(-90 19 119)', 'text-anchor': 'middle' }), cursor);
  const markers = {};
  for (const gas of ['oxygen', 'carbon']) {
    const color = `var(--diffusion-${gas})`;
    const points = Array.from({ length: 76 }, (_, i) => [x(i / 100), y(bloodAt(i / 100)[gas])].join(','));
    markers[gas] = svg('circle', { r: 4, fill: color, stroke: '#101a29' });
    art.append(line(x(0), y(alveolar[gas]), x(.75), y(alveolar[gas]), { stroke: color, 'stroke-dasharray': '5 4', opacity: .65 }),
      svg('polyline', { points: points.join(' '), fill: 'none', stroke: color, 'stroke-width': 2.6 }));
  }
  art.append(...Object.values(markers));
  const transit = range('Inspect capillary transit time', 0, .75, .01, 0, n => `${n.toFixed(2)} s`);
  const result = node('p', undefined, 'diffusion-result');
  result.setAttribute('role', 'status');
  function update() {
    const t = transit.input.valueAsNumber;
    const blood = bloodAt(t);
    for (const end of ['x1', 'x2']) cursor.setAttribute(end, x(t));
    for (const [gas, marker] of Object.entries(markers)) {
      marker.setAttribute('cx', x(t));
      marker.setAttribute('cy', y(blood[gas]));
    }
    result.textContent = `${t.toFixed(2)} s · Blood PO₂ ${fixed(blood.oxygen)} kPa · Blood PCO₂ ${fixed(blood.carbon)} kPa`;
  }
  transit.input.addEventListener('input', update);
  root.append(art, transit.label, result);
  update();
  return root;
}

export function fickModel() {
  const root = panel('Test Fick’s law', 'Adjust the exchange area, barrier thickness and oxygen gradient. The diffusion coefficient stays constant. The calculated rate is relative to the model baseline and does not predict SpO₂, PaO₂ or total patient gas exchange.');
  const art = drawing(480, 235, 'Conceptual alveolar gas, exchange barrier and blood compartments');
  const barrier = svg('rect', { x: 28, y: 102, width: 424, fill: '#685886', rx: 4 });
  const exchange = svg('rect', { x: 28, y: 102, fill: '#367c89', rx: 4 });
  const blood = svg('rect', { x: 28, width: 424, fill: '#552135', rx: 4 });
  const gas = svg('rect', { x: 28, y: 25, width: 424, height: 77, fill: '#172c45', rx: 4 });
  const particles = Array.from({ length: 26 }, () => svg('circle', { r: 3.3, fill: 'var(--diffusion-oxygen)' }));
  art.append(gas, barrier, exchange, blood, ...particles, textAt(40, 46, 'Alveolar gas'),
    textAt(441, 96, 'Exchange barrier', { 'text-anchor': 'end' }), textAt(40, 216, 'Pulmonary capillary blood'));
  const area = range('Available exchange surface area', 10, 100, 1, 100, n => `${n}%`);
  const thickness = range('Diffusion distance', 1, 5, .1, 1, n => `${fixed(n)}× normal`);
  const gradient = range('Oxygen partial pressure gradient', 0, 16, .1, 8, n => `${fixed(n)} kPa`);
  const variables = [area, thickness, gradient];
  const presets = buttons();
  const result = node('p', undefined, 'diffusion-result');
  const explanation = node('p');
  result.setAttribute('role', 'status');
  let elapsed = 0;
  let values;
  function paint() {
    const [a, t, g] = values;
    const rate = relativeRate(a, t, g);
    const distance = 10 + t * 11;
    const width = 424 * a / 100;
    const density = Math.min(particles.length, Math.ceil(rate / 8));
    const pathLength = 75 + distance;
    barrier.setAttribute('height', distance);
    exchange.setAttribute('height', distance);
    exchange.setAttribute('width', width);
    blood.setAttribute('y', 102 + distance);
    blood.setAttribute('height', 122 - distance);
    gas.setAttribute('opacity', .68 + .32 * g / 16);
    particles.forEach((dot, i) => {
      dot.classList.toggle('is-hidden', i >= density);
      dot.setAttribute('cx', 33 + ((i * .618) % 1) * (width - 10));
      const offset = (i * .381 % 1) * pathLength;
      dot.setAttribute('cy', 57 + (offset + elapsed * 34) % pathLength);
    });
  }
  function update() {
    values = variables.map(({ input }) => input.valueAsNumber);
    const [a, t, g] = values;
    result.textContent = `Relative diffusion rate ${fixed(relativeRate(a, t, g))}% of normal`;
    const changes = [
      a < 100 && 'Less exchange surface reduces the rate.',
      t > 1 && 'A longer diffusion path reduces the rate.',
      g < 8 && 'A smaller pressure difference weakens the driving gradient.',
      g > 8 && 'A larger pressure difference strengthens the driving gradient.'
    ].filter(Boolean);
    explanation.textContent = g === 0 ? 'With no gradient, there is no net oxygen transfer.'
      : changes.length ? changes.join(' ') : 'The area, diffusion distance and pressure gradient are at their normal reference values.';
    paint();
  }
  for (const [label, ...preset] of [['Normal', 100, 1, 8], ['Reduced surface area', 50, 1, 8],
    ['Increased diffusion distance', 100, 2, 8], ['Reduced partial pressure gradient', 100, 1, 4],
    ['Increased partial pressure gradient', 100, 1, 16]]) {
    presets.append(labButton(label, () => {
      variables.forEach((control, index) => {
        control.input.value = preset[index];
        control.update();
      });
      update();
    }));
  }
  variables.forEach(({ input }) => input.addEventListener('input', update));
  const motion = playback(root, dt => {
    elapsed += dt;
    paint();
  }, () => { elapsed = 0; paint(); });
  root.append(art, motion.controls, ...variables.map(control => control.label), presets, result, explanation);
  update();
  return root;
}
