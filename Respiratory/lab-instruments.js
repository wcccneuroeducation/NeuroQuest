const ns = 'http://www.w3.org/2000/svg';

export function node(tag, text, className) {
  const result = document.createElement(tag);
  if (text !== undefined) result.textContent = text;
  if (className) result.className = className;
  return result;
}

export function svg(tag, attributes = {}) {
  const result = document.createElementNS(ns, tag);
  for (const [key, value] of Object.entries(attributes)) result.setAttribute(key, value);
  return result;
}

export function labButton(label, click, primary = false) {
  const result = node('button', label, 'lab-button' + (primary ? ' lab-primary' : ''));
  result.type = 'button';
  result.addEventListener('click', click);
  return result;
}

const formatted = (value, places) => Number(value).toFixed(places);

export function drivingPressureModel(reference, diameter, pressure) {
  const ratio = diameter / reference;
  const resistance = ratio ** -4;
  const flow = pressure / resistance * 100;
  return { resistance, flow, velocity: (flow / 100) / (ratio ** 2) };
}

export function gaugeAngle(value, { min, max }) {
  return -135 + 270 * (Math.min(max, Math.max(min, value)) - min) / (max - min);
}

export function analogueGauge(config) {
  const root = node('div', undefined, 'lab-gauge');
  const dial = svg('svg', { viewBox: '-100 -100 200 200', 'aria-hidden': 'true' });
  dial.append(svg('circle', { r: 91, class: 'lab-bezel' }), svg('circle', { r: 82, class: 'lab-dial' }));
  const count = Math.round((config.max - config.min) / config.minor);
  for (let i = 0; i <= count; i++) {
    const value = config.min + i * config.minor;
    const degrees = gaugeAngle(value, config);
    const radians = degrees * Math.PI / 180;
    const major = Math.abs((value - config.min) / config.major - Math.round((value - config.min) / config.major)) < .0001;
    dial.append(svg('line', { x1: 0, x2: 0, y1: major ? -64 : -68, y2: -75,
      class: major ? 'lab-major' : 'lab-minor', transform: `rotate(${degrees})` }));
    if (major) {
      const label = svg('text', { x: 53 * Math.sin(radians), y: -53 * Math.cos(radians), class: 'lab-scale' });
      label.textContent = value;
      dial.append(label);
    }
  }
  const needle = svg('path', { d: 'M-3 8 L-1 -63 L1 -63 L3 8 Z', fill: config.colour, class: 'lab-needle' });
  dial.append(needle, svg('circle', { r: 6, class: 'lab-pivot' }));
  const readout = node('output', '—', 'lab-gauge-value');
  readout.setAttribute('aria-label', config.title + ' in ' + config.units);
  root.append(node('strong', config.title), dial);
  if (config.digital !== false) root.append(readout);
  root.append(node('span', config.units, 'lab-secondary'));
  return {
    root,
    set(value) {
      needle.style.transform = `rotate(${gaugeAngle(value, config)}deg)`;
      readout.textContent = formatted(value, config.decimals);
      root.setAttribute('aria-label', config.title + ': ' + readout.textContent + ' ' + config.units);
    }
  };
}

export function digitalDisplay(config) {
  const root = node('div', undefined, 'lab-display');
  const output = node('output', '—');
  output.style.color = config.colour;
  output.setAttribute('aria-label', config.title);
  root.append(node('strong', config.title), output, node('span', config.units, 'lab-secondary'));
  if (config.reference) root.append(node('span', config.reference, 'lab-secondary'));
  return { root, set(value) { output.textContent = value == null ? '—' : formatted(value, config.decimals); } };
}

export function rotaryControl(config, initial, onInput) {
  const root = node('div', undefined, 'lab-rotary');
  const knob = node('div', undefined, 'lab-knob');
  const face = node('span', undefined, 'lab-knob-face');
  face.setAttribute('aria-hidden', 'true');
  const input = node('input');
  input.type = 'range';
  input.min = config.min;
  input.max = config.max;
  input.step = config.step;
  input.setAttribute('aria-label', config.title);
  knob.append(face, input);
  const output = node('output');
  let current;
  const minus = labButton('−', () => update(current - config.step));
  const plus = labButton('+', () => update(current + config.step));
  minus.setAttribute('aria-label', 'Decrease ' + config.title.toLowerCase());
  plus.setAttribute('aria-label', 'Increase ' + config.title.toLowerCase());
  input.addEventListener('input', () => update(Number(input.value)));
  function update(value, notify = true) {
    const snapped = config.min + Math.round((value - config.min) / config.step) * config.step;
    current = Math.min(config.max, Math.max(config.min, Number(snapped.toFixed(config.decimals))));
    input.value = current;
    const text = formatted(current, config.decimals) + ' ' + config.units;
    input.setAttribute('aria-valuetext', text);
    output.textContent = text;
    face.style.transform = `rotate(${gaugeAngle(current, config)}deg)`;
    minus.disabled = current <= config.min;
    plus.disabled = current >= config.max;
    if (notify) onInput(current);
  }
  root.append(node('strong', config.title), node('span', config.units, 'lab-secondary'), knob, minus, output, plus);
  update(initial, false);
  return root;
}

export function targetReached(value, target, tolerance) {
  return Math.abs(value - target) <= tolerance;
}

export function targetIndicator(target, tolerance) {
  const root = node('div', undefined, 'lab-target');
  const readout = node('output');
  const track = node('div', undefined, 'lab-target-track');
  const progress = node('progress');
  progress.setAttribute('aria-label', 'Progress towards target airflow');
  progress.max = target * 1.25;
  const marker = node('div', undefined, 'lab-target-mark');
  marker.setAttribute('aria-hidden', 'true');
  marker.style.left = 100 * target / progress.max + '%';
  track.append(progress, marker);
  const success = node('p');
  success.setAttribute('role', 'status');
  root.append(node('strong', 'Target airflow'), readout, track, success);
  let previousStatus;
  return {
    root,
    set(value) {
      const reached = targetReached(value, target, tolerance);
      readout.textContent = formatted(value, 2) + '% current · ' + target + '% target';
      progress.value = Math.min(value, progress.max);
      const status = reached ? 'Target airflow achieved' : value > target ? 'Above target' : 'Below target';
      if (status !== previousStatus) success.textContent = status;
      previousStatus = status;
      root.classList.toggle('lab-achieved', reached);
      return reached;
    }
  };
}

export function instrumentPanel(subtitle) {
  const root = node('section', undefined, 'lab-instrument');
  const title = node('header', undefined, 'lab-instrument-header');
  title.append(node('strong', 'RESPIRATORY LAB'), node('span', subtitle));
  root.append(title);
  return root;
}
