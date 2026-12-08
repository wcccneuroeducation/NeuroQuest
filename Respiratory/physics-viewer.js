const namespace = 'http://www.w3.org/2000/svg';
let physicsViewerCount = 0;

function svgElement(tag, attributes = {}) {
  const node = document.createElementNS(namespace, tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  return node;
}

export function laminarVelocity(radialFraction) {
  return Math.max(0, 1 - radialFraction ** 2);
}

export function renderPhysicsViewer(config, element) {
  if (config.type !== 'steady-circular-tube') throw new Error('Unsupported physics illustration');
  const { tube, particles, colours, controls, viewport: { width, height } } = config;
  const id = 'physics-' + ++physicsViewerCount;
  const x = value => value * width / 100;
  const y = value => value * height / 100;
  const left = x(tube.left);
  const right = x(tube.right);
  const centre = y(tube.centre);
  const radius = y(tube.radius);
  const top = centre - radius;
  const bottom = centre + radius;
  const length = right - left;
  const root = element('section', undefined, 'physics-viewer');
  root.setAttribute('aria-label', config.title);
  const stage = element('div', undefined, 'physics-stage');
  const flowSvg = svgElement('svg', {
    viewBox: `0 0 ${width} ${height}`, role: 'img', 'aria-label': config.alt ??
      'A blue tube with horizontal streams. Gas in the middle moves faster than gas near the walls.'
  });
  const overlay = svgElement('svg', {
    viewBox: `0 0 ${width} ${height}`, class: 'physics-overlay', 'aria-hidden': 'true'
  });
  stage.append(flowSvg, overlay);
  const defs = svgElement('defs');
  const clip = svgElement('clipPath', { id: id + '-tube' });
  clip.append(svgElement('rect', { x: left, y: top, width: length, height: bottom - top }));
  const head = svgElement('marker', {
    id: id + '-head', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 4, markerHeight: 4, orient: 'auto'
  });
  head.append(svgElement('path', { d: 'M0 0 L10 5 L0 10 Z', fill: colours.profile }));
  const labelHead = svgElement('marker', {
    id: id + '-label-head', viewBox: '0 0 10 10', refX: 9, refY: 5,
    markerWidth: 5, markerHeight: 5, orient: 'auto'
  });
  labelHead.append(svgElement('path', { d: 'M0 0 L10 5 L0 10 Z', fill: colours.walls }));
  defs.append(clip);
  const overlayDefs = svgElement('defs');
  overlayDefs.append(head, labelHead);
  flowSvg.append(defs, svgElement('rect', { width, height, fill: colours.background }),
    svgElement('rect', { x: left, y: top, width: length, height: bottom - top, fill: colours.inside }));
  const flow = svgElement('g', { 'clip-path': `url(#${id}-tube)` });
  const trailGroup = svgElement('g');
  const dots = svgElement('g', { fill: colours.highlight });
  flow.append(trailGroup, dots);
  const profile = svgElement('g');
  const annotations = svgElement('g');
  flowSvg.append(flow);
  overlay.append(overlayDefs, profile);
  for (const edge of [top, bottom]) {
    overlay.append(svgElement('line', { x1: left, x2: right, y1: edge, y2: edge, stroke: colours.walls, class: 'physics-wall' }));
  }
  overlay.append(annotations);
  const marks = Array.from({ length: particles.lanes }, (_, lane) => {
    const fraction = lane / (particles.lanes - 1) * 2 - 1;
    const velocity = laminarVelocity(fraction);
    const py = centre + fraction * radius;
    return Array.from({ length: particles.countPerLane }, (_, index) => {
      const origin = length * (index / particles.countPerLane + lane * .063) % length;
      const dot = svgElement('circle', { cy: py, r: particles.radius, class: 'physics-dot' });
      const trail = velocity > 0 ? [.62, .36, .16].map(opacity => svgElement('line', {
        y1: py, y2: py, stroke: colours.particles, 'stroke-opacity': opacity, 'stroke-width': 2
      })) : [];
      dots.append(dot);
      trailGroup.append(...trail);
      return { dot, trail, origin, position: origin, velocity };
    });
  }).flat();
  const reference = x(55);
  const vector = Array.from({ length: 11 }, (_, i) => {
    const fraction = i / 5 - 1;
    const py = centre + fraction * radius;
    const line = svgElement('line', {
      x1: reference, y1: py, y2: py, stroke: colours.profile, 'stroke-width': 2,
      'marker-end': `url(#${id}-head)`
    });
    if (laminarVelocity(fraction) > 0) profile.append(line);
    return { fraction, line };
  });
  const curve = svgElement('path', { fill: 'none', stroke: colours.profile, 'stroke-width': 3 });
  profile.prepend(svgElement('line', { x1: reference, x2: reference, y1: top, y2: bottom,
    stroke: colours.profile, 'stroke-width': 1, 'stroke-dasharray': '4 6' }));
  profile.append(curve);

  const optionalLabel = config.labels.find(label => label.optional);
  const labelNodes = config.labels.map(({ text, at, from, target, group, anchor, optional }) => {
    const label = svgElement('g');
    const labelX = x(at[0]);
    const labelY = y(at[1]);
    const boxWidth = text.length * 9 + 24;
    const color = colours[group];
    const targetY = anchor === 'centreline' ? centre
      : anchor === 'near-wall' ? bottom - 2 * radius / (particles.lanes - 1)
      : anchor === 'upper-wall' ? top : y(target[1]);
    const line = svgElement('line', {
      x1: from ? x(from[0]) : labelX + 12, y1: from ? y(from[1]) : labelY, x2: x(target[0]), y2: targetY,
      stroke: color, 'stroke-width': 1.5, 'marker-end': `url(#${id}-${group === 'profile' ? 'head' : 'label-head'})`
    });
    const box = svgElement('rect', { x: labelX, y: labelY - 20, width: boxWidth, height: 28, rx: 6, fill: colours.inside, stroke: color });
    const name = svgElement('text', { x: labelX + 11, y: labelY, fill: '#F1F7FF', class: 'physics-label' });
    name.textContent = text;
    label.append(line, box, name);
    annotations.append(label);
    return { node: label, line, group, anchor, targetY, optional };
  });

  const toolbar = element('div', undefined, 'anatomy-controls');
  toolbar.setAttribute('role', 'group');
  toolbar.setAttribute('aria-label', 'Laminar flow controls');
  const control = (name, action) => {
    const button = element('button', name, 'action');
    button.type = 'button';
    button.addEventListener('click', action);
    return button;
  };
  const sliderLabel = element('label', undefined, 'physics-slider');
  const slider = element('input');
  slider.type = 'range';
  slider.min = 0;
  slider.max = 100;
  slider.value = controls.initialFlow;
  const value = element('output', controls.initialFlow + '%');
  sliderLabel.append(element('span', 'Relative airflow'), slider, value);
  let frame;
  let previous;
  let showTrails = controls.trails;
  let showProfile = controls.profile;
  let showLabels = controls.labels;
  let showWallVelocity = false;
  const wallNote = optionalLabel && element('p', optionalLabel.explanation, 'practice-meta');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const play = control('Play', start);
  const pause = control('Pause', stop);
  const restart = control('Restart', () => {
    stop();
    for (const mark of marks) mark.position = mark.origin;
    drawParticles(0);
    start();
  });
  const toggle = (name, initial, set) => {
    let active = initial;
    const button = control((active ? 'Hide ' : 'Show ') + name, () => {
      active = !active;
      button.textContent = (active ? 'Hide ' : 'Show ') + name;
      set(active);
      updateOverlay();
    });
    return button;
  };
  const trails = toggle('particle trails', showTrails, active => { showTrails = active; });
  const profileButton = toggle('velocity profile', showProfile, active => { showProfile = active; });
  const labels = toggle('labels', showLabels, active => { showLabels = active; });
  toolbar.append(play, pause, restart, trails, profileButton, labels);
  if (optionalLabel) {
    toolbar.append(toggle('zero velocity at the wall', false, active => { showWallVelocity = active; }));
  }
  for (const button of [play, pause, restart]) button.classList.add('anatomy-motion-control');
  slider.addEventListener('input', () => {
    value.textContent = slider.value + '%';
    drawParticles(0);
    updateOverlay();
  });

  function drawParticles(dt) {
    const relative = Number(slider.value) / 100;
    for (const mark of marks) {
      mark.position = (mark.position + particles.speed * mark.velocity * relative * dt) % length;
      const px = left + mark.position;
      mark.dot.setAttribute('cx', px);
      const segment = particles.trail * mark.velocity * relative / mark.trail.length;
      mark.trail.forEach((line, index) => {
        line.setAttribute('x1', px - segment * (index + 1));
        line.setAttribute('x2', px - segment * index);
      });
    }
  }

  function updateOverlay() {
    const relative = Number(slider.value) / 100;
    const amplitude = x(24) * relative;
    for (const { fraction, line } of vector) line.setAttribute('x2', reference + amplitude * laminarVelocity(fraction));
    curve.setAttribute('d', `M${reference},${top} Q${reference + 2 * amplitude},${centre} ${reference},${bottom}`);
    profile.classList.toggle('physics-hidden', !showProfile || relative === 0);
    trailGroup.classList.toggle('physics-hidden', !showTrails || relative === 0);
    annotations.classList.toggle('physics-hidden', !showLabels);
    for (const { node, line, group, anchor, targetY, optional } of labelNodes) {
      if (anchor === 'profile-curve') {
        line.setAttribute('x2', reference + amplitude * laminarVelocity((targetY - centre) / radius));
      }
      node.classList.toggle('physics-hidden', (group === 'profile' && (!showProfile || relative === 0)) ||
        (optional && !showWallVelocity));
    }
    if (wallNote) wallNote.hidden = !showLabels || !showWallVelocity;
  }

  function stop() {
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = previous = undefined;
    play.disabled = false;
    pause.disabled = true;
  }

  function tick(now) {
    if (!root.isConnected || motion.matches) {
      stop();
      return;
    }
    drawParticles(Math.min(.05, (now - (previous ?? now)) / 1000));
    previous = now;
    frame = requestAnimationFrame(tick);
  }

  function start() {
    if (frame !== undefined || motion.matches) return;
    play.disabled = true;
    pause.disabled = false;
    frame = requestAnimationFrame(tick);
  }

  stop();
  drawParticles(0);
  updateOverlay();
  root.append(stage, toolbar, sliderLabel,
    element('p', 'Animation is disabled while reduced motion is enabled.', 'anatomy-reduced-motion'),
    ...(wallNote ? [wallNote] : []),
    ...config.explanations.map(text => element('p', text, 'practice-meta')));
  return root;
}
