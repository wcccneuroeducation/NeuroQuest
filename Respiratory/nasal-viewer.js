export function mountNasalViewer({ config, point, viewer, stage, svg, prefix,
  svgElement, control, annotationLabel, curvedPath }) {
  const { nasal: model } = config;
  const html = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  const group = (name, className = 'anatomy-controls') => {
    const node = html('div', undefined, className);
    node.setAttribute('role', 'group');
    node.setAttribute('aria-label', name);
    return node;
  };
  const modes = group('Nasal cavity viewing mode', 'anatomy-controls nasal-segments');
  const options = group('Air conditioning process', 'anatomy-controls nasal-segments');
  const choices = group('Nasal structures', 'anatomy-choices');
  const controls = group('Nasal animation controls');
  const play = control('Play');
  const pause = control('Pause');
  const restart = control('Restart');
  const toggleLabels = control('Hide labels');
  const toggleArrows = control('Hide directional arrows');
  const detail = html('p', undefined, 'anatomy-detail');
  detail.setAttribute('role', 'status');
  const detailTitle = html('strong', undefined, 'anatomy-detail-title');
  const detailText = html('span');
  detail.append(detailTitle, detailText);
  const legend = html('ul', undefined, 'anatomy-flow-legend');
  legend.setAttribute('aria-label', 'Animation colours');
  legend.setAttribute('role', 'list');
  const colourNote = html('p', model.legendNote, 'nasal-colour-note');
  const motionNote = html('p', 'Animation is disabled while reduced motion is enabled.', 'anatomy-reduced-motion');
  const anatomyLayer = svgElement('g');
  const airflowLayer = svgElement('g', { visibility: 'hidden' });
  const directionLayer = svgElement('g', { class: 'anatomy-diffusion-arrows' });
  const heatLayer = svgElement('g', { class: 'nasal-heat', visibility: 'hidden' });
  svg.append(directionLayer, heatLayer, airflowLayer, anatomyLayer);

  let selected;
  let labelsVisible = true;
  let arrowsVisible = true;
  let mode;
  let activeOption;
  let frame;
  let elapsed = 0;
  let previous;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const entries = config.structures.map(structure => {
    const colors = config.groups[structure.group];
    const { label, rect, sheen, name, x, y, w, h } = annotationLabel(structure, colors, point, prefix);
    const [cx, cy] = point(structure.target);
    const from = [cx > x + w / 2 ? x + w : x, y + h / 2];
    label.classList.add('anatomy-static-labels');
    label.append(svgElement('polyline', {
      points: [from, [cx, cy]].join(' '), class: 'anatomy-arrow',
      stroke: colors.arrow, 'marker-end': `url(#${prefix}-arrow-${structure.group})`
    }), rect, sheen, name);
    const hotspot = svgElement('circle', { cx, cy, r: 11, class: 'anatomy-hotspot', stroke: colors.border });
    const button = control(structure.label);
    button.style.setProperty('--anatomy-accent', colors.border);
    for (const target of [hotspot, button]) target.addEventListener('click', () => {
      selected = selected === structure ? undefined : structure;
      renderAnatomy();
    });
    anatomyLayer.append(label, hotspot);
    choices.append(button);
    return { structure, label, hotspot, button };
  });

  function renderAnatomy() {
    for (const { structure, label, hotspot, button } of entries) {
      const active = selected === structure;
      label.classList.toggle('is-hidden', !active || !labelsVisible);
      hotspot.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    }
    updateDetail(selected?.label, selected?.description ?? mode.description,
      selected ? config.groups[selected.group].border : '');
  }
  function updateDetail(title, text, accent) {
    detailTitle.hidden = !title;
    detailTitle.textContent = title ?? '';
    detailText.textContent = text;
    detail.style.setProperty('--anatomy-detail-accent', accent);
  }

  for (const points of model.arrows) {
    directionLayer.append(svgElement('path', {
      d: curvedPath(points.map(point), .18), stroke: model.colours.air,
      'marker-end': `url(#${prefix}-arrow-air)`
    }));
  }
  for (const points of model.heatSurfaces) {
    heatLayer.append(svgElement('path', { d: curvedPath(points.map(point), .18), stroke: model.colours.mucosa }));
  }
  const routes = Object.entries(model.paths).flatMap(([stream, paths]) => paths.map(spec => {
    const path = svgElement('path', { d: curvedPath(spec.points.map(point), .18), fill: 'none' });
    const colour = model.colours[{ air: 'air', vapour: 'vapour', filter: 'contaminant' }[stream]];
    const particles = Array.from({ length: spec.count ?? model.particlesPerPath }, () => {
      const particle = svgElement('circle', {
        r: spec.radius, fill: colour, opacity: 0, class: 'anatomy-phase-particle'
      });
      particle.style.setProperty('--particle-glow', colour);
      return particle;
    });
    airflowLayer.append(path, ...particles);
    return { stream, spec, path, particles };
  }));

  function pausePlayback() {
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = previous = undefined;
    play.disabled = false;
    pause.disabled = true;
  }
  function reset() {
    pausePlayback();
    elapsed = 0;
    airflowLayer.setAttribute('visibility', 'hidden');
    heatLayer.setAttribute('visibility', 'hidden');
  }
  function tick(now) {
    if (!viewer.isConnected || motion.matches) {
      reset();
      return;
    }
    elapsed += now - (previous ?? now);
    previous = now;
    const warming = activeOption.id === 'warming';
    airflowLayer.setAttribute('visibility', 'visible');
    heatLayer.setAttribute('visibility', warming ? 'visible' : 'hidden');
    if (warming) heatLayer.setAttribute('opacity', .22 + .12 * Math.sin(Math.PI * elapsed / model.duration) ** 2);
    for (const { stream, spec, path, length, particles } of routes) {
      const visible = activeOption.streams.includes(stream);
      particles.forEach((particle, index) => {
        if (!visible) {
          particle.setAttribute('opacity', 0);
          return;
        }
        const hold = spec.hold ?? 0;
        const age = ((elapsed / model.duration * spec.speed + spec.offset + index / particles.length) % 1) * (1 + hold);
        const progress = interpolateTiming(Math.min(age, 1), spec.timing);
        const position = path.getPointAtLength(length * progress);
        const fade = Math.min(1, age / .14, (1 + hold - age) / .18);
        particle.setAttribute('cx', position.x);
        particle.setAttribute('cy', position.y);
        particle.setAttribute('opacity', fade * (spec.grow ? .38 + .62 * progress : 1));
        if (spec.grow) particle.setAttribute('r', spec.radius * (.65 + .35 * progress));
        if (stream === 'air') {
          const { from, to } = model.temperature;
          const mix = Math.max(0, Math.min((progress - from) / (to - from), 1));
          const colour = warming ? mixColour(model.colours.cool, model.colours.warm, mix) : model.colours.air;
          particle.setAttribute('fill', colour);
          particle.style.setProperty('--particle-glow', colour);
        }
      });
    }
    frame = requestAnimationFrame(tick);
  }
  function start() {
    if (frame !== undefined || motion.matches || !activeOption.streams) return;
    for (const route of routes) route.length ??= route.path.getTotalLength();
    play.disabled = true;
    pause.disabled = false;
    frame = requestAnimationFrame(tick);
  }
  play.addEventListener('click', start);
  pause.addEventListener('click', pausePlayback);
  restart.addEventListener('click', () => { reset(); start(); });
  toggleLabels.addEventListener('click', () => {
    labelsVisible = !labelsVisible;
    toggleLabels.textContent = labelsVisible ? 'Hide labels' : 'Show labels';
    renderAnatomy();
  });
  toggleArrows.addEventListener('click', () => {
    arrowsVisible = !arrowsVisible;
    toggleArrows.textContent = arrowsVisible ? 'Hide directional arrows' : 'Show directional arrows';
    directionLayer.classList.toggle('is-hidden', !arrowsVisible);
  });

  function activate(next) {
    reset();
    activeOption = next;
    const anatomy = mode.id === 'anatomy';
    for (const button of [play, pause, restart, toggleArrows]) button.hidden = anatomy;
    toggleLabels.hidden = !anatomy;
    choices.hidden = !anatomy;
    legend.hidden = colourNote.hidden = anatomy;
    motionNote.classList.toggle('nasal-anatomy-only', anatomy);
    anatomyLayer.classList.toggle('is-hidden', !anatomy);
    directionLayer.classList.toggle('is-hidden', anatomy || !arrowsVisible);
    if (anatomy) {
      renderAnatomy();
    } else {
      legend.replaceChildren(...next.legend.map(([key, text]) => {
        const item = html('li', text);
        item.style.setProperty('--key-colour', model.colours[key]);
        return item;
      }));
      updateDetail(next.title, next.description, '');
    }
  }
  function addModeButtons(container, items, select) {
    const buttons = items.map(item => {
      const button = control(item.title);
      button.addEventListener('click', () => {
        buttons.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
        select(item);
      });
      return button;
    });
    container.replaceChildren(...buttons);
    buttons[0].setAttribute('aria-pressed', 'true');
  }
  function setMode(next) {
    mode = next;
    options.hidden = !next.options;
    if (next.options) addModeButtons(options, next.options, activate);
    activate(next.options?.[0] ?? next);
  }
  for (const button of [play, pause, restart]) button.classList.add('anatomy-motion-control');
  controls.append(play, pause, restart, toggleLabels, toggleArrows);
  viewer.append(modes, options, stage, controls, choices, legend, colourNote, detail, motionNote);
  addModeButtons(modes, model.modes, setMode);
  setMode(model.modes[0]);
}

function interpolateTiming(fraction, timing) {
  if (!timing || fraction === 0) return fraction;
  const end = timing.findIndex(([time]) => time >= fraction);
  const [startTime, startDistance] = timing[end - 1];
  const [endTime, endDistance] = timing[end];
  return startDistance + (endDistance - startDistance) * (fraction - startTime) / (endTime - startTime);
}

function mixColour(from, to, fraction) {
  const rgb = [1, 3, 5].map(index => {
    const a = parseInt(from.slice(index, index + 2), 16);
    const b = parseInt(to.slice(index, index + 2), 16);
    return Math.round(a + (b - a) * fraction);
  });
  return `rgb(${rgb.join(', ')})`;
}
