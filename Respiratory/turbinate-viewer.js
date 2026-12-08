const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));

export function mountTurbinateViewer({ config, point, viewer, stage, svg, defs, prefix,
  svgElement, control, annotationLabel, curvedPath }) {
  const model = config.turbinateFlow;
  const html = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  const buttonGroup = (name, className = 'anatomy-controls') => {
    const node = html('div', undefined, className);
    node.setAttribute('role', 'group');
    node.setAttribute('aria-label', name);
    return node;
  };
  const presets = buttonGroup('Relative airflow setting', 'anatomy-controls nasal-segments');
  const controls = buttonGroup('Airflow playback');
  const hotspotChoices = buttonGroup('Local airflow behaviours', 'anatomy-choices');
  const playback = [control('Play'), control('Pause'), control('Restart')];
  const [play, pause, restart] = playback;
  const detail = html('div', undefined, 'anatomy-detail');
  const title = html('strong', undefined, 'anatomy-detail-title');
  const description = html('div');
  detail.setAttribute('role', 'status');
  detail.append(title, description);
  const notice = html('p', 'Animation is disabled while reduced motion is enabled.', 'anatomy-reduced-motion');
  const settingNote = html('p', 'Airflow settings are relative and illustrative.', 'nasal-colour-note');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const labels = svgElement('g', { class: 'anatomy-static-labels' });
  for (const structure of config.structures) {
    const colors = config.groups[structure.group];
    const { label, rect, sheen, name, x, y, w, h } = annotationLabel(structure, colors, point, prefix);
    const [cx, cy] = point(structure.target);
    const from = [cx > x + w / 2 ? x + w : x, y + h / 2];
    label.append(svgElement('polyline', {
      points: [from, [cx, cy]].join(' '), class: 'anatomy-arrow', stroke: colors.arrow,
      'marker-end': `url(#${prefix}-arrow-${structure.group})`
    }), rect, sheen, name);
    labels.append(label);
  }
  const labelKey = html('ul', undefined, 'anatomy-label-key');
  labelKey.setAttribute('aria-label', 'Anatomical labels');
  labelKey.setAttribute('role', 'list');
  for (const structure of config.structures) {
    const item = html('li', structure.label);
    item.style.setProperty('--key-colour', config.groups[structure.group].border);
    labelKey.append(item);
  }

  const flow = svgElement('g', { visibility: 'hidden' });
  const arrows = svgElement('g', { class: 'anatomy-diffusion-arrows' });
  const hotspots = svgElement('g', { class: 'is-hidden' });
  svg.append(arrows, flow, labels, hotspots);
  const trailLayers = [];
  const laneIds = model.routes.map(({ clip }, index) => {
    const id = prefix + '-lane-' + index;
    const mask = svgElement('clipPath', { id });
    mask.append(svgElement('polygon', { points: clip.map(point).join(' ') }));
    defs.append(mask);
    return id;
  });
  for (const arrow of model.arrows) {
    arrows.append(svgElement('path', {
      d: curvedPath(arrow.points.map(point), .18), stroke: model.colour,
      'clip-path': `url(#${laneIds[arrow.route]})`, 'marker-end': `url(#${prefix}-arrow-air)`
    }));
  }
  const clippings = laneIds.map(id => {
    const clip = svgElement('g', { 'clip-path': `url(#${id})` });
    flow.append(clip);
    return clip;
  });
  function buildRoute(spec, lane, index, loop) {
    const path = svgElement('path', { d: curvedPath(spec.points.map(point), .18), fill: 'none' });
    const trailLayer = svgElement('g', {
      stroke: model.colour, 'stroke-width': model.trail.width, 'stroke-linecap': 'round'
    });
    trailLayers.push(trailLayer);
    const densityKey = loop ? 'eddies' : 'density';
    const count = Math.max(...model.presets.map(preset => preset[densityKey][index]));
    const particles = Array.from({ length: count }, (_, i) => {
      const dot = svgElement('circle', { r: model.radius, fill: model.colour, class: 'anatomy-phase-particle' });
      dot.style.setProperty('--particle-glow', model.colour);
      const trail = Array.from({ length: model.trail.segments }, () => svgElement('line'));
      trailLayer.append(...trail);
      return { dot, trail, phase: (i * .61803398875 + index * .19) % 1 };
    });
    clippings[lane].append(path, trailLayer, ...particles.map(particle => particle.dot));
    return { spec, path, loop, particles, densityKey, index };
  }
  const routes = [
    ...model.routes.map((spec, index) => buildRoute(spec, index, index, false)),
    ...model.eddies.map((spec, index) => buildRoute(spec, spec.route, index, true))
  ];

  let selectedHotspot;
  hotspotChoices.hidden = true;
  const spots = model.hotspots.map((spot, index) => {
    const [cx, cy] = point(spot.at);
    const mark = svgElement('circle', { cx, cy, r: spot.radius / 2, stroke: model.colour, class: 'anatomy-hotspot' });
    const ring = svgElement('circle', { cx, cy, r: spot.radius, stroke: model.colour, class: 'turbinate-spot-ring is-hidden' });
    const button = control(spot.title);
    const select = () => {
      selectedHotspot = selectedHotspot === index ? undefined : index;
      updateDetail();
    };
    mark.addEventListener('click', select);
    button.addEventListener('click', select);
    hotspots.append(ring, mark);
    hotspotChoices.append(button);
    return { ...spot, mark, ring, button };
  });

  let preset = model.presets.find(item => item.id === model.defaultPreset);
  let current = preset;
  let frame;
  let previous;
  let trailsVisible = true;
  const presetButtons = model.presets.map(item => {
    const button = control(item.title);
    button.setAttribute('aria-pressed', String(item === preset));
    button.addEventListener('click', () => {
      preset = item;
      presetButtons.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
      updateDetail();
    });
    presets.append(button);
    return button;
  });
  function updateDetail() {
    spots.forEach(({ mark, ring, button }, index) => {
      const active = selectedHotspot === index;
      mark.classList.toggle('is-active', active);
      ring.classList.toggle('is-hidden', !active);
      button.setAttribute('aria-pressed', String(active));
    });
    const selected = spots[selectedHotspot] ?? preset;
    title.textContent = selected.title;
    description.replaceChildren(...selected.description.map(text => html('p', text)));
  }
  function pausePlayback() {
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = previous = undefined;
    pause.disabled = true;
    play.disabled = false;
  }
  function tick(now) {
    if (!viewer.isConnected || motion.matches) {
      pausePlayback();
      flow.setAttribute('visibility', 'hidden');
      return;
    }
    const dt = Math.min(50, now - (previous ?? now));
    previous = now;
    const ease = 1 - Math.exp(-dt / model.transitionMs);
    const toward = (value, target) => value + (target - value) * ease;
    current = {
      speed: toward(current.speed, preset.speed), mix: toward(current.mix, preset.mix),
      trail: toward(current.trail, preset.trail),
      density: current.density.map((value, i) => toward(value, preset.density[i])),
      eddies: current.eddies.map((value, i) => toward(value, preset.eddies[i]))
    };
    const highlightedEddy = spots[selectedHotspot]?.eddy;
    for (const route of routes) {
      const count = Math.max(current[route.densityKey][route.index], route.loop && highlightedEddy === route.index ? 1 : 0);
      for (const [index, particle] of route.particles.entries()) {
        const localSpeed = route.loop ? route.spec.speed : speedAt(route.spec.velocity, particle.phase);
        const advance = dt / model.period * current.speed * localSpeed;
        particle.phase = (particle.phase + advance) % 1;
        const phase = particle.phase;
        const availability = clamp(count - index);
        const fade = route.loop ? 1 : clamp(Math.min(phase / .07, (1 - phase) / .10));
        const opacity = availability * fade;
        particle.dot.setAttribute('opacity', opacity);
        particle.trail.forEach((line, i) => line.setAttribute('opacity', opacity * .46 * (1 - i / particle.trail.length)));
        if (opacity < .004) continue;
        const pointAt = fraction => {
          const t = route.loop ? (fraction + 1) % 1 : clamp(fraction);
          const distance = route.length * t;
          const p = route.path.getPointAtLength(distance);
          if (route.loop) return p;
          const wobble = Math.sin(t * 42 + index * 2.4 + route.index) * Math.sin(Math.PI * t) * current.mix;
          return { x: p.x + wobble * .42, y: p.y + wobble };
        };
        let position = pointAt(phase);
        particle.dot.setAttribute('cx', position.x);
        particle.dot.setAttribute('cy', position.y);
        if (!trailsVisible) continue;
        particle.trail.forEach((line, i) => {
          const tail = pointAt(phase - current.trail * localSpeed * (i + 1) / particle.trail.length);
          line.setAttribute('x1', position.x);
          line.setAttribute('y1', position.y);
          line.setAttribute('x2', tail.x);
          line.setAttribute('y2', tail.y);
          position = tail;
        });
      }
    }
    flow.setAttribute('visibility', 'visible');
    frame = requestAnimationFrame(tick);
  }
  function start() {
    if (frame !== undefined || motion.matches) return;
    for (const route of routes) route.length ??= route.path.getTotalLength();
    play.disabled = true;
    pause.disabled = false;
    frame = requestAnimationFrame(tick);
  }
  play.addEventListener('click', start);
  pause.addEventListener('click', pausePlayback);
  restart.addEventListener('click', () => {
    pausePlayback();
    for (const route of routes) {
      route.particles.forEach((particle, i) => { particle.phase = (i * .61803398875 + route.index * .19) % 1; });
    }
    current = preset;
    flow.setAttribute('visibility', 'hidden');
    start();
  });

  function toggleButton(name, initial, onChange) {
    let shown = initial;
    const button = control((shown ? 'Hide ' : 'Show ') + name);
    button.addEventListener('click', () => {
      shown = !shown;
      button.textContent = (shown ? 'Hide ' : 'Show ') + name;
      onChange(shown);
    });
    return button;
  }
  controls.append(...playback,
    toggleButton('anatomical labels', true, shown => {
      labels.classList.toggle('is-hidden', !shown);
      labelKey.hidden = !shown;
    }),
    toggleButton('flow trails', true, shown => {
      trailsVisible = shown;
      for (const layer of trailLayers) layer.classList.toggle('is-hidden', !shown);
    }),
    toggleButton('directional arrows', true, shown => arrows.classList.toggle('is-hidden', !shown)),
    toggleButton('airflow hotspots', false, shown => {
      hotspots.classList.toggle('is-hidden', !shown);
      hotspotChoices.hidden = !shown;
      if (!shown) selectedHotspot = undefined;
      updateDetail();
    })
  );
  for (const button of playback) button.classList.add('anatomy-motion-control');
  pausePlayback();
  updateDetail();
  viewer.append(presets, settingNote, stage, controls, labelKey, hotspotChoices, detail, notice);
}

function speedAt(profile, phase) {
  const index = profile.findIndex(([position]) => position >= phase);
  if (index <= 0) return profile[0][1];
  const [from, initial] = profile[index - 1];
  const [to, final] = profile[index];
  return initial + (final - initial) * (phase - from) / (to - from);
}
