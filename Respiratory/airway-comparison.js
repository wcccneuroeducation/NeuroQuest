const ns = 'http://www.w3.org/2000/svg';
let viewerId = 0;

function svgNode(tag, attrs = {}) {
  const node = document.createElementNS(ns, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  return node;
}

function limitsAt(sections, x) {
  const i = sections.findIndex(([px]) => px >= x);
  if (i <= 0) return sections[i === 0 ? 0 : sections.length - 1].slice(1);
  const [start, top, bottom] = sections[i - 1];
  const [end, nextTop, nextBottom] = sections[i];
  const fraction = (x - start) / (end - start);
  return [top + (nextTop - top) * fraction, bottom + (nextBottom - bottom) * fraction];
}

function lumenPath(sections) {
  const path = new Path2D();
  sections.forEach(([x, top], i) => i ? path.lineTo(x, top) : path.moveTo(x, top));
  for (const [x, , bottom] of [...sections].reverse()) path.lineTo(x, bottom);
  path.closePath();
  return path;
}

function arrow(ctx, x, y, vx, vy, size) {
  const angle = Math.atan2(vy, vx);
  ctx.beginPath();
  ctx.moveTo(x - size * Math.cos(angle - .55), y - size * Math.sin(angle - .55));
  ctx.lineTo(x, y);
  ctx.lineTo(x - size * Math.cos(angle + .55), y - size * Math.sin(angle + .55));
  ctx.stroke();
}

export function renderAirwayComparison(config, element, alt, laminarVelocity) {
  const { width, height, sections, lanes, colour, flowSpeed, downstream, throat } = config;
  const id = 'airway-comparison-' + ++viewerId;
  const root = element('section', undefined, 'physics-viewer');
  root.setAttribute('aria-label', config.title);
  const stage = element('div', undefined, 'physics-stage airway-comparison');
  const image = element('img');
  image.src = config.image;
  image.alt = alt;
  image.width = width;
  image.height = height;
  const canvas = element('canvas', undefined, 'physics-overlay');
  canvas.setAttribute('aria-hidden', 'true');
  const scale = 2 / 3;
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext('2d');
  ctx.scale(canvas.width / width, canvas.height / height);
  const overlay = svgNode('svg', { class: 'physics-overlay', viewBox: `0 0 ${width} ${height}`, 'aria-hidden': 'true' });
  const defs = svgNode('defs');
  const gradient = svgNode('linearGradient', { id: id + '-fill', x2: '0%', y2: '100%' });
  gradient.append(svgNode('stop', { 'stop-color': '#123950' }), svgNode('stop', { offset: '100%', 'stop-color': '#061622' }));
  const tip = svgNode('marker', { id: id + '-tip', viewBox: '0 0 10 10', markerWidth: 5, markerHeight: 5, refX: 9, refY: 5, orient: 'auto' });
  tip.append(svgNode('path', { d: 'M0 0 L10 5 L0 10 Z', fill: colour }));
  defs.append(gradient, tip);
  overlay.append(defs);
  const key = element('ul', undefined, 'anatomy-label-key airway-comparison-key');
  key.setAttribute('role', 'list');
  key.setAttribute('aria-label', 'Airflow annotations');
  for (const { text, box: [x, y, w], target: [tx, ty] } of config.labels) {
    const top = y < height / 2;
    overlay.append(svgNode('line', { x1: x + w / 2, y1: top ? y + 36 : y, x2: tx, y2: ty,
      stroke: colour, 'stroke-width': 2, 'marker-end': `url(#${id}-tip)` }));
    overlay.append(svgNode('rect', { x, y, width: w, height: 36, fill: `url(#${id}-fill)`, stroke: colour, 'stroke-width': 2, rx: 8 }));
    const label = svgNode('text', { x: x + w / 2, y: y + 25, fill: '#f1f7ff', 'font-size': 25, 'font-weight': 650, 'text-anchor': 'middle' });
    label.textContent = text;
    overlay.append(label);
    const item = element('li', text);
    item.style.setProperty('--key-colour', colour);
    key.append(item);
  }
  stage.append(image, canvas, overlay);

  const controls = element('div', undefined, 'anatomy-controls');
  controls.setAttribute('role', 'group');
  controls.setAttribute('aria-label', 'Airflow comparison controls');
  function button(label, action) {
    const result = element('button', label, 'action');
    result.type = 'button';
    result.addEventListener('click', action);
    return result;
  }
  const speedLabel = element('label', undefined, 'physics-slider');
  const speed = element('input');
  speed.type = 'range';
  speed.min = 25;
  speed.max = 125;
  speed.value = config.defaultSpeed;
  const speedValue = element('output', speed.value + '%');
  speed.addEventListener('input', () => { speedValue.textContent = speed.value + '%'; });
  speedLabel.append(element('span', 'Animation speed'), speed, speedValue);

  const clips = { upper: lumenPath(sections.upper), lower: lumenPath(sections.lower) };
  const left = sections.upper[0][0];
  const right = sections.upper.at(-1)[0];
  const bottomEnd = sections.lower.at(-1)[0];
  const laneOffsets = Array.from({ length: lanes }, (_, i) => (2 * i / (lanes - 1) - 1) * .79);
  const laneY = (rows, x, offset) => {
    const [top, bottom] = limitsAt(rows, x);
    return (top + bottom + offset * (bottom - top)) / 2;
  };
  const particles = [];
  let seconds = 0;
  let frame;
  let last;
  let trails = true;
  let arrows = false;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  function field(x, y) {
    const [top, bottom] = limitsAt(sections.lower, x);
    const relative = (2 * y - top - bottom) / (bottom - top);
    const acceleration = Math.min(3.5, 180 / (bottom - top));
    let vx = flowSpeed * (.14 + .86 * laminarVelocity(relative)) * acceleration;
    let vy = 0;
    if (x < downstream) {
      vy = (laneY(sections.lower, x + 2, relative) - y) * vx / 2;
    } else {
      const blend = Math.min(1, (x - downstream) / 190);
      vx *= 1 + blend * .16 * Math.sin(x * .015 + seconds * 2 + y * .025);
      vy = blend * 37 * Math.sin(x * .02 - seconds * 2.2 + y * .01);
      for (const [i, vortex] of config.vortices.entries()) {
        const cycle = (seconds / (3.8 + i * .44) + i * .24) % 1;
        const envelope = Math.sin(Math.PI * cycle) ** 2;
        const cx = vortex.x + 58 * (cycle - .35);
        const cy = vortex.y + 11 * Math.sin(seconds * 1.8 + i);
        const radius = vortex.radius * (.65 + .55 * envelope);
        const dx = x - cx;
        const dy = y - cy;
        const strength = 8.7 * vortex.spin * blend * envelope * Math.exp(-(dx * dx + dy * dy) / (2 * radius * radius));
        vx -= dy * strength;
        vy += dx * strength;
      }
    }
    return [vx, vy];
  }

  function reset() {
    seconds = 0;
    particles.length = 0;
    laneOffsets.forEach((offset, lane) => {
      for (let i = 0; i < 6; i++) {
        const x = left + (bottomEnd - left) * (i + lane * .13) / 6;
        particles.push({ x, y: laneY(sections.lower, x, offset), offset, history: [], lastSample: -Infinity });
      }
    });
  }

  function advance(dt) {
    seconds += dt;
    for (const particle of particles) {
      const [vx, vy] = field(particle.x, particle.y);
      particle.x += vx * dt;
      if (particle.x > bottomEnd) {
        particle.x = left;
        particle.y = laneY(sections.lower, left, particle.offset);
        particle.history.length = 0;
        particle.lastSample = -Infinity;
      } else {
        const [top, bottom] = limitsAt(sections.lower, particle.x);
        particle.y = Math.max(top + 5, Math.min(bottom - 5, particle.y + vy * dt));
      }
      if (particle.x > downstream && seconds - particle.lastSample >= .025) {
        particle.history.push([particle.x, particle.y]);
        particle.lastSample = seconds;
        const oldest = particle.history[0];
        if (particle.history.length > 25 || Math.hypot(particle.x - oldest[0], particle.y - oldest[1]) > 190) particle.history.shift();
      }
    }
  }

  function streamline(rows, offset, end) {
    ctx.beginPath();
    ctx.moveTo(left, laneY(rows, left, offset));
    for (const [x] of rows.slice(1)) {
      if (x >= end) break;
      ctx.lineTo(x, laneY(rows, x, offset));
    }
    ctx.lineTo(end, laneY(rows, end, offset));
    ctx.stroke();
  }

  function pulse(x, y, strong = false) {
    ctx.globalAlpha = strong ? .42 : .26;
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.arc(x, y, strong ? 10 : 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#c7f6ff';
    ctx.beginPath();
    ctx.arc(x, y, strong ? 4.5 : 3.6, 0, Math.PI * 2);
    ctx.fill();
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    for (const key of ['upper', 'lower']) {
      ctx.save();
      ctx.clip(clips[key]);
      ctx.strokeStyle = colour;
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.globalAlpha = .48;
      const end = key === 'upper' ? right : downstream + 120;
      if (trails) for (const offset of laneOffsets) streamline(sections[key], offset, end);
      if (key === 'upper') {
        for (const [i, offset] of laneOffsets.entries()) {
          for (const phase of [0, .5]) {
            const progress = (seconds * flowSpeed * laminarVelocity(offset) / (right - left) + i * .071 + phase) % 1;
            const x = left + progress * (right - left);
            pulse(x, laneY(sections.upper, x, offset));
          }
        }
        ctx.globalAlpha = .7;
        if (arrows) for (const offset of [-.5, 0, .5]) arrow(ctx, 1090, laneY(sections.upper, 1090, offset), 1, 0, 17);
      } else {
        for (const [i, particle] of particles.entries()) {
          const { x, y, history } = particle;
          if (trails && history.length > 2) {
            for (let j = 1; j < history.length; j++) {
              ctx.globalAlpha = .64 * j / history.length;
              ctx.beginPath();
              ctx.moveTo(...history[j - 1]);
              ctx.lineTo(...history[j]);
              ctx.stroke();
            }
          }
          pulse(x, y, x > throat[0] && x < throat[1]);
          if (arrows && i % 9 === 0 && x > downstream) {
            ctx.globalAlpha = .8;
            arrow(ctx, x, y, ...field(x, y), 18);
          }
        }
      }
      ctx.restore();
    }
  }

  function pause() {
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = last = undefined;
    play.disabled = false;
    pauseButton.disabled = true;
  }
  function tick(now) {
    if (!root.isConnected || prefersReduced.matches) {
      pause();
      return;
    }
    const dt = Math.min(.04, (now - (last ?? now)) / 1000) * Number(speed.value) / 100;
    last = now;
    if (dt > 0) advance(dt);
    draw();
    frame = requestAnimationFrame(tick);
  }
  function playAnimation() {
    if (frame !== undefined || prefersReduced.matches) return;
    play.disabled = true;
    pauseButton.disabled = false;
    frame = requestAnimationFrame(tick);
  }

  const play = button('Play', playAnimation);
  const pauseButton = button('Pause', pause);
  const restart = button('Restart', () => {
    pause();
    reset();
    draw();
    playAnimation();
  });
  function toggle(label, initial, changed) {
    let shown = initial;
    const control = button((shown ? 'Hide ' : 'Show ') + label, () => {
      shown = !shown;
      control.textContent = (shown ? 'Hide ' : 'Show ') + label;
      changed(shown);
    });
    return control;
  }
  for (const control of [play, pauseButton, restart]) control.classList.add('anatomy-motion-control');
  controls.append(play, pauseButton, restart,
    toggle('labels', true, shown => { overlay.classList.toggle('physics-hidden', !shown); key.hidden = !shown; }),
    toggle('directional arrows', false, shown => { arrows = shown; draw(); }),
    toggle('airflow trails', true, shown => { trails = shown; draw(); }));
  const message = element('p', 'The comparison image could not be loaded.');
  message.hidden = true;
  image.addEventListener('error', () => {
    pause();
    stage.hidden = controls.hidden = speedLabel.hidden = key.hidden = true;
    message.hidden = false;
  });
  root.append(stage, message, controls, speedLabel, key,
    element('p', 'Animation is disabled while reduced motion is enabled.', 'anatomy-reduced-motion'),
    element('p', 'Animation speed changes playback only. Whether a narrowing produces disturbed flow also depends on flow rate, airway shape and gas properties.', 'practice-meta'));
  pause();
  reset();
  draw();
  return root;
}
