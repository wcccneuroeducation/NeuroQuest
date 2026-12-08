const svgNamespace = 'http://www.w3.org/2000/svg';
let viewerNumber = 0;

function svgElement(tag, attributes = {}) {
  const node = document.createElementNS(svgNamespace, tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  return node;
}

function control(text) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = text;
  return button;
}

export async function mountAnatomyViewer(configPath, image, placeholder, caption, renderPrinciple) {
  const configUrl = new URL(configPath, document.baseURI);
  const response = await fetch(configUrl);
  if (!response.ok) throw new Error('Anatomy configuration unavailable');
  const config = await response.json();
  image.alt = config.alt;
  if (caption.isConnected && (config.phases || config.diffusion)) {
    const topics = config.diffusion?.gases ?? config.phases;
    const notes = phaseNotes(topics, config);
    const principle = config.diffusion?.principle;
    if (principle && renderPrinciple) notes.children[0].after(renderPrinciple(principle));
    caption.parentElement.after(notes);
  }

  image.addEventListener('load', () => {
    if (!image.isConnected) return;
    const viewer = createViewer(config, image);
    image.replaceWith(viewer);
    viewer.querySelector('.anatomy-stage').prepend(image);
    image.hidden = false;
    caption.textContent = config.caption;
    placeholder.hidden = true;
  }, { once: true });
  image.src = new URL(config.src, configUrl).href;
}

function createViewer(config, image) {
  const prefix = 'anatomy-' + ++viewerNumber;
  const width = 1000;
  const height = width * image.naturalHeight / image.naturalWidth;
  const point = ([x, y]) => [x * width / 100, y * height / 100];
  const viewer = document.createElement('section');
  viewer.className = 'anatomy-viewer';
  viewer.setAttribute('aria-label', config.title);

  const stage = document.createElement('div');
  stage.className = 'anatomy-stage';
  const svg = svgElement('svg', { viewBox: `0 0 ${width} ${height}`, 'aria-hidden': 'true' });
  const defs = svgElement('defs');
  const labels = svgElement('g');
  const hotspots = svgElement('g');
  const highlights = svgElement('g', { class: 'anatomy-highlights' });
  svg.append(defs, highlights, labels, hotspots);
  stage.append(svg);

  for (const [id, colors] of Object.entries(config.groups)) {
    const gradient = svgElement('linearGradient', { id: prefix + '-fill-' + id, x2: '0%', y2: '100%' });
    gradient.append(svgElement('stop', { 'stop-color': colors.from }), svgElement('stop', { offset: '100%', 'stop-color': colors.to }));
    const marker = svgElement('marker', {
      id: prefix + '-arrow-' + id, viewBox: '0 0 10 10', refX: 9, refY: 5,
      markerWidth: 5, markerHeight: 5, orient: 'auto'
    });
    marker.append(svgElement('path', { d: 'M0 0 L10 5 L0 10 Z', fill: colors.arrow }));
    defs.append(gradient, marker);
  }
  if (config.phases) {
    mountPhaseControls({ config, point, viewer, stage, svg, prefix });
    return viewer;
  }
  if (config.diffusion) {
    mountDiffusion({ config, point, viewer, stage, svg, defs, labels, prefix });
    return viewer;
  }

  const modes = document.createElement('div');
  modes.className = 'anatomy-controls';
  modes.setAttribute('role', 'group');
  modes.setAttribute('aria-label', 'Display mode');
  const choices = document.createElement('div');
  choices.className = 'anatomy-choices';
  choices.setAttribute('role', 'group');
  choices.setAttribute('aria-label', 'Anatomical structures');
  const detail = document.createElement('p');
  detail.className = 'anatomy-detail';
  detail.setAttribute('role', 'status');
  const detailTitle = document.createElement('strong');
  detailTitle.className = 'anatomy-detail-title';
  const detailText = document.createElement('span');
  detail.append(detailTitle, detailText);
  const playback = document.createElement('div');
  playback.className = 'anatomy-controls';
  const play = control('Play');
  const step = control('Next structure');
  playback.append(play, step);
  viewer.append(modes, stage, playback, choices, detail);

  const entries = new Map();
  let mode;
  let selected;
  function select(id, announce = true) {
    selected = id;
    for (const [key, entry] of entries) {
      const active = key === selected;
      entry.button.setAttribute('aria-pressed', String(active));
      entry.label.classList.toggle('is-active', active);
      entry.hotspot.classList.toggle('is-active', active);
      entry.highlight.classList.toggle('is-active', active && Boolean(mode.highlight));
    }
    if (announce) {
      const structure = entries.get(id)?.structure;
      detailTitle.textContent = structure?.label ?? '';
      detailTitle.hidden = !structure;
      detailText.textContent = structure?.description ?? 'Select a structure to see its function.';
      detail.style.setProperty('--anatomy-detail-accent', structure ? config.groups[structure.group].border : '');
    }
  }

  const structures = config.structures.filter(item => item.enabled !== false).sort((a, b) => a.order - b.order);
  for (const structure of structures) {
    const { id, group, box, target, via = [] } = structure;
    const colors = config.groups[group];
    const [cx, cy] = point(target);
    const { label, rect, name, sheen, x, y, w, h } = annotationLabel(structure, config.groups[group], point, prefix);
    const from = [cx > x + w / 2 ? x + w : x, y + h / 2];
    const line = svgElement('polyline', {
      points: [from, ...via.map(point), [cx, cy]].map(pair => pair.join(',')).join(' '),
      class: 'anatomy-arrow', stroke: colors.arrow, 'marker-end': `url(#${prefix}-arrow-${group})`
    });
    label.append(line, rect, sheen, name);
    const hotspot = svgElement('circle', { cx, cy, r: 12, class: 'anatomy-hotspot', stroke: colors.border });
    const highlight = structure.highlight?.length
      ? svgElement('polygon', { points: structure.highlight.map(point).map(pair => pair.join(',')).join(' ') })
      : svgElement('circle', { cx, cy, r: 17 });
    highlight.setAttribute('stroke', colors.border);
    highlight.setAttribute('fill', colors.border);

    const button = control(structure.label);
    button.style.setProperty('--anatomy-accent', colors.border);
    for (const target of [button, rect, name, hotspot]) {
      target.addEventListener('click', () => {
        stop();
        select(selected === id ? undefined : id);
      });
    }
    labels.append(label);
    hotspots.append(hotspot);
    highlights.append(highlight);
    choices.append(button);
    entries.set(id, { structure, button, label, hotspot, highlight });
  }

  const animation = config.animation;
  const sequence = animation?.sequence.filter(item => entries.has(item.structure)) ?? [];
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const split = animation?.branches?.length ? animation.splitAt : 1;
  const paths = [
    { points: animation?.path, from: 0, to: split },
    ...(animation?.branches ?? []).map(points => ({ points, from: split, to: 1 }))
  ];
  const settings = animation?.particles;
  const routes = paths.filter(path => path.points?.length > 1).map(({ points, from, to }) => {
    const route = svgElement('polyline', {
      points: points.map(point).map(pair => pair.join(',')).join(' '),
      class: 'anatomy-airflow-trail', pathLength: 1, visibility: 'hidden'
    });
    svg.append(route);
    const particles = Array.from({ length: settings?.count ?? 0 }, () =>
      svgElement('circle', { r: settings.radius, fill: settings.color, class: 'anatomy-particle', visibility: 'hidden' })
    );
    svg.append(...particles);
    return { route, particles, from, to };
  });

  let frame;
  let nextStep = 0;
  function stop() {
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = undefined;
    play.textContent = 'Play ' + (animation?.label.toLowerCase() ?? 'sequence');
    for (const { route, particles } of routes) {
      route.setAttribute('visibility', 'hidden');
      for (const particle of particles) particle.setAttribute('visibility', 'hidden');
    }
  }

  play.addEventListener('click', () => {
    if (frame !== undefined) {
      stop();
      select(selected);
      return;
    }
    let start;
    let stageIndex = -1;
    const lengths = routes.map(({ route }) => route.getTotalLength());
    play.textContent = 'Stop';
    function tick(now) {
      if (!viewer.isConnected || motion.matches) {
        stop();
        return;
      }
      start ??= now;
      const progress = Math.min((now - start) / animation.duration, 1);
      const index = sequence.findLastIndex(item => item.at <= progress);
      if (index >= 0 && index !== stageIndex) {
        stageIndex = index;
        select(sequence[index].structure, false);
        nextStep = (index + 1) % sequence.length;
      }
      routes.forEach(({ route, particles, from, to }, routeIndex) => {
        if (from > 0 && progress > from) {
          const traced = Math.min((progress - from) / (to - from), 1);
          route.setAttribute('stroke-dasharray', traced + ' 1');
          route.setAttribute('visibility', 'visible');
        }
        particles.forEach((particle, i) => {
          const fraction = (progress - i * 0.045 - from) / (to - from);
          const visible = fraction >= 0 && fraction <= 1;
          particle.setAttribute('visibility', visible ? 'visible' : 'hidden');
          if (!visible) return;
          const position = route.getPointAtLength(fraction * lengths[routeIndex]);
          particle.setAttribute('cx', position.x);
          particle.setAttribute('cy', position.y);
        });
      });
      if (progress < 1) frame = requestAnimationFrame(tick);
      else {
        stop();
        select(selected);
        nextStep = 0;
      }
    }
    frame = requestAnimationFrame(tick);
  });
  step.addEventListener('click', () => {
    stop();
    select(sequence[nextStep].structure);
    nextStep = (nextStep + 1) % sequence.length;
  });

  const modeButtons = new Map();
  for (const item of config.modes) {
    const button = control(item.label);
    modeButtons.set(item.id, button);
    modes.append(button);
    button.addEventListener('click', () => setMode(item));
  }

  function setMode(item) {
    mode = item;
    stop();
    nextStep = 0;
    modeButtons.forEach((button, id) => button.setAttribute('aria-pressed', String(id === item.id)));
    labels.classList.toggle('is-hidden', item.annotations !== 'labels');
    hotspots.classList.toggle('is-hidden', item.annotations !== 'hotspots');
    choices.hidden = detail.hidden = item.annotations === 'none';
    playback.hidden = !item.animation || !sequence.length;
    play.hidden = motion.matches;
    select(undefined);
  }

  setMode(config.modes[0]);
  return viewer;
}

function annotationLabel(annotation, colors, point, prefix) {
  const [x, y] = point(annotation.box);
  const [w, h] = point(annotation.box.slice(2));
  const label = svgElement('g', { class: 'anatomy-label' });
  label.style.setProperty('--anatomy-glow', colors.border);
  const rect = svgElement('rect', {
    x, y, width: w, height: h, rx: 7, class: 'anatomy-box', stroke: colors.border,
    fill: `url(#${prefix}-fill-${annotation.group})`
  });
  const sheen = svgElement('path', { d: `M${x + 10} ${y + 4} H${x + w - 10}`, class: 'anatomy-sheen' });
  const name = svgElement('text', { x: x + w / 2, y: y + h / 2, 'font-size': annotation.fontSize ?? 19 });
  name.textContent = annotation.label;
  return { label, rect, name, sheen, x, y, w, h };
}

function phaseNotes(topics, config) {
  const notes = document.createElement('div');
  notes.className = 'anatomy-phase-notes';
  const cards = document.createElement('dl');
  for (const phase of topics) {
    const card = document.createElement('div');
    card.style.setProperty('--phase-accent', phase.color ?? config.groups[phase.group].border);
    const title = document.createElement('dt');
    title.textContent = phase.title;
    const explanation = document.createElement('dd');
    explanation.textContent = phase.description;
    card.append(title, explanation);
    cards.append(card);
  }
  notes.append(cards);
  for (const text of config.notes) {
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    notes.append(paragraph);
  }
  return notes;
}

function curvedPath(points) {
  const bends = points.slice(1, -1).map(([x, y], index) => {
    const [nextX, nextY] = points[index + 2];
    return `Q${x},${y} ${(x + nextX) / 2},${(y + nextY) / 2}`;
  });
  return [`M${points[0]}`, ...bends, `L${points.at(-1)}`].join(' ');
}

function mountDiffusion({ config, point, viewer, stage, svg, defs, labels, prefix }) {
  const model = config.diffusion;
  const legend = document.createElement('ul');
  legend.className = 'anatomy-gas-legend';
  legend.setAttribute('aria-label', 'Gas colours');
  const labelKey = document.createElement('ul');
  labelKey.className = 'anatomy-label-key';
  labelKey.setAttribute('aria-label', 'Anatomical labels');
  for (const structure of config.structures) {
    const colors = config.groups[structure.group];
    const { label, rect, sheen, name, x, y, w, h } = annotationLabel(structure, colors, point, prefix);
    const [cx, cy] = point(structure.target);
    const [exitX] = structure.via?.length ? point(structure.via[0]) : [cx];
    const from = [exitX > x + w / 2 ? x + w : x, y + h / 2];
    const arrow = svgElement('polyline', {
      points: [from, ...(structure.via ?? []).map(point), [cx, cy]].join(' '),
      class: 'anatomy-arrow', stroke: colors.arrow, 'marker-end': `url(#${prefix}-arrow-${structure.group})`
    });
    label.append(arrow, rect, sheen, name);
    labels.append(label);
    const item = document.createElement('li');
    item.textContent = structure.label;
    item.style.setProperty('--key-colour', colors.border);
    labelKey.append(item);
  }
  labels.classList.add('anatomy-static-labels');

  const arrows = svgElement('g', { class: 'anatomy-diffusion-arrows' });
  const particlesLayer = svgElement('g', { visibility: 'hidden' });
  svg.append(arrows, particlesLayer, labels);
  const paths = model.gases.flatMap(gas => {
    const item = document.createElement('li');
    item.textContent = gas.title;
    item.style.setProperty('--key-colour', gas.color);
    legend.append(item);
    const markerId = prefix + '-gas-' + gas.id;
    const marker = svgElement('marker', {
      id: markerId, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 4, markerHeight: 4, orient: 'auto'
    });
    marker.append(svgElement('path', { d: 'M0 0 L10 5 L0 10 Z', fill: gas.color }));
    defs.append(marker);
    arrows.append(svgElement('path', {
      d: curvedPath(gas.arrow.map(point)), stroke: gas.color, 'marker-end': `url(#${markerId})`
    }));
    return gas.paths.map((points, index) => {
      const path = svgElement('path', { d: curvedPath(points.map(point)), fill: 'none' });
      const particles = Array.from({ length: model.particlesPerPath }, () => {
        const particle = svgElement('circle', { r: model.radius, fill: gas.color, class: 'anatomy-phase-particle', opacity: 0 });
        particle.style.setProperty('--particle-glow', gas.color);
        return particle;
      });
      particlesLayer.append(path, ...particles);
      return { path, particles, offset: index / (gas.paths.length * model.particlesPerPath) };
    });
  });

  const controls = document.createElement('div');
  controls.className = 'anatomy-controls';
  controls.setAttribute('role', 'group');
  controls.setAttribute('aria-label', 'Diffusion playback');
  const play = control('Play');
  const pause = control('Pause');
  const restart = control('Restart');
  const notice = document.createElement('p');
  notice.className = 'anatomy-reduced-motion';
  notice.textContent = 'Animation is disabled while reduced motion is enabled.';
  function visibilityControl(name, layer, key) {
    let visible = true;
    const button = control('Hide ' + name);
    button.addEventListener('click', () => {
      visible = !visible;
      layer.classList.toggle('is-hidden', !visible);
      if (key) key.hidden = !visible;
      button.textContent = (visible ? 'Hide ' : 'Show ') + name;
    });
    return button;
  }

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let elapsed = 0;
  let previous;
  let frame;
  function pausePlayback() {
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = previous = undefined;
    play.disabled = false;
    pause.disabled = true;
  }
  function tick(now) {
    if (!viewer.isConnected || motion.matches) {
      pausePlayback();
      particlesLayer.setAttribute('visibility', 'hidden');
      return;
    }
    elapsed = (elapsed + now - (previous ?? now)) % model.duration;
    previous = now;
    for (const { path, particles, offset, length } of paths) {
      particles.forEach((particle, index) => {
        const fraction = (elapsed / model.duration + offset + index / particles.length) % 1;
        const position = path.getPointAtLength(length * fraction);
        particle.setAttribute('cx', position.x);
        particle.setAttribute('cy', position.y);
        particle.setAttribute('opacity', Math.min(1, fraction / .12, (1 - fraction) / .16));
      });
    }
    particlesLayer.setAttribute('visibility', 'visible');
    frame = requestAnimationFrame(tick);
  }
  function start() {
    if (frame !== undefined || motion.matches) return;
    for (const entry of paths) entry.length ??= entry.path.getTotalLength();
    play.disabled = true;
    pause.disabled = false;
    frame = requestAnimationFrame(tick);
  }
  play.addEventListener('click', start);
  pause.addEventListener('click', pausePlayback);
  restart.addEventListener('click', () => {
    pausePlayback();
    elapsed = 0;
    start();
  });
  for (const button of [play, pause, restart]) button.classList.add('anatomy-motion-control');
  pausePlayback();
  controls.append(play, pause, restart, visibilityControl('anatomical labels', labels, labelKey),
    visibilityControl('directional arrows', arrows));
  viewer.append(stage, legend, labelKey, controls, notice);
}

function mountPhaseControls({ config, point, viewer, stage, svg, prefix }) {
  const controls = document.createElement('div');
  controls.className = 'anatomy-controls';
  controls.setAttribute('role', 'group');
  controls.setAttribute('aria-label', 'Ventilation playback');
  const play = control('Play');
  const pause = control('Pause');
  const restart = control('Restart');
  const arrowsButton = control('Hide arrows');
  const notice = document.createElement('p');
  notice.className = 'anatomy-reduced-motion';
  notice.textContent = 'Animation is disabled while reduced motion is enabled.';
  const layers = config.phases.map((phase, index) => {
    const colors = config.groups[phase.group];
    const { label, rect, sheen, name } = annotationLabel(phase, colors, point, prefix);
    label.classList.add('anatomy-phase-label');
    label.append(rect, sheen, name);
    const arrows = svgElement('g', { class: 'anatomy-phase-arrows' });
    for (const points of phase.arrows) {
      arrows.append(svgElement('polyline', {
        points: points.map(point).join(' '), class: 'anatomy-arrow', stroke: colors.arrow,
        'marker-end': `url(#${prefix}-arrow-${phase.group})`
      }));
    }
    const airflow = svgElement('g', { visibility: 'hidden' });
    airflow.style.setProperty('--particle-glow', colors.arrow);
    const paths = phase.paths.map(spec => {
      const path = svgElement('path', { d: curvedPath(spec.points.map(point)), fill: 'none' });
      const particles = Array.from({ length: phase.particles.count }, () =>
        svgElement('circle', { r: phase.particles.radius, fill: colors.arrow, class: 'anatomy-phase-particle', opacity: 0 })
      );
      airflow.append(path, ...particles);
      return { spec, path, particles };
    });
    svg.append(arrows, airflow, label);
    const start = config.phases.slice(0, index).reduce((total, previous) => total + previous.duration + previous.pauseAfter, 0);
    return { phase, label, arrows, airflow, paths, start };
  });
  const last = layers.at(-1);
  const cycle = last.start + last.phase.duration + last.phase.pauseAfter;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame;
  let elapsed = 0;
  let previousTime;
  let arrowsVisible = true;

  function render(time) {
    for (const { phase, start, label, arrows, airflow, paths } of layers) {
      const progress = (time - start) / phase.duration;
      const active = progress >= 0 && progress < 1;
      label.classList.toggle('is-active', active);
      arrows.classList.toggle('is-active', active);
      airflow.setAttribute('visibility', active ? 'visible' : 'hidden');
      if (!active) continue;
      for (const { spec, path, length, particles } of paths) {
        particles.forEach((particle, index) => {
          const fraction = (progress - index * phase.particles.spacing - spec.from) / (spec.to - spec.from);
          const opacity = fraction < 0 || fraction >= 1 ? 0 : Math.min(
            1, spec.fadeIn ? fraction / .2 : 1, spec.fadeOut ? (1 - fraction) / .27 : 1
          );
          particle.setAttribute('opacity', opacity);
          if (opacity === 0) return;
          const position = path.getPointAtLength(fraction * length);
          particle.setAttribute('cx', position.x);
          particle.setAttribute('cy', position.y);
        });
      }
    }
  }

  function pausePlayback() {
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = previousTime = undefined;
    play.disabled = false;
    pause.disabled = true;
  }

  function tick(now) {
    if (!viewer.isConnected || motion.matches) {
      pausePlayback();
      render(-1);
      return;
    }
    elapsed = (elapsed + now - (previousTime ?? now)) % cycle;
    previousTime = now;
    render(elapsed);
    frame = requestAnimationFrame(tick);
  }

  function start() {
    if (frame !== undefined || motion.matches) return;
    for (const { paths } of layers) {
      for (const entry of paths) entry.length ??= entry.path.getTotalLength();
    }
    play.disabled = true;
    pause.disabled = false;
    frame = requestAnimationFrame(tick);
  }

  play.addEventListener('click', start);
  pause.addEventListener('click', pausePlayback);
  restart.addEventListener('click', () => {
    pausePlayback();
    elapsed = 0;
    start();
  });
  arrowsButton.addEventListener('click', () => {
    arrowsVisible = !arrowsVisible;
    arrowsButton.textContent = arrowsVisible ? 'Hide arrows' : 'Show arrows';
    for (const { arrows } of layers) arrows.classList.toggle('is-hidden', !arrowsVisible);
  });
  for (const button of [play, pause, restart]) button.classList.add('anatomy-motion-control');
  pausePlayback();
  controls.append(play, pause, restart, arrowsButton);
  viewer.append(stage, controls, notice);
}
