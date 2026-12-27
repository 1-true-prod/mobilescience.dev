(() => {
  const panel = document.querySelector('.art');
  const control = panel.querySelector('.motion-control');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const ns = 'http://www.w3.org/2000/svg';
  const drawing = document.createElementNS(ns, 'svg');
  drawing.setAttribute('class', 'drawing');
  drawing.setAttribute('viewBox', '-18.5 -14 609 504');
  drawing.setAttribute('aria-hidden', 'true');
  drawing.setAttribute('fill', 'none');
  drawing.setAttribute('stroke', '#2045ed');
  drawing.setAttribute('stroke-width', '1.55');

  const frames = Array.from({ length: 44 }, (_, i) => {
    const t = i / 43;
    const rect = document.createElementNS(ns, 'rect');
    const opacity = 0.74 + 0.22 * Math.cos(2 * Math.PI * t);
    const attrs = { x: -88, y: -162, width: 176, height: 324, rx: 33, opacity };
    for (const [key, value] of Object.entries(attrs)) rect.setAttribute(key, value);
    drawing.append(rect);
    const transform = drawing.createSVGTransform();
    rect.transform.baseVal.appendItem(transform);
    return { t, transform };
  });

  // Keep the ends close to the original silhouette. The center twists more.
  function position(t, phase, amplitude = 1) {
    const edge = Math.sin(Math.PI * (t - 0.5));
    const bend = Math.sin(Math.PI * t) ** 2;
    const wave = phase - 5.2 * t;
    const ripple = 2 * phase - 7.3 * t;
    const x = 290 + 125 * edge + amplitude * (3 * Math.sin(phase) + 15 * bend * Math.cos(wave));
    const y = 242 - 57 * edge + amplitude * (9 * Math.sin(wave) + 12 * bend * Math.sin(ripple));
    const angle = -57 + 102 * t + amplitude * (5.5 * Math.cos(wave) + bend * (16 * Math.sin(wave) + 5 * Math.sin(ripple)));
    return { x, y, angle };
  }

  const matrix = drawing.createSVGMatrix();
  function draw(ms) {
    const phase = (ms % 11200) / 11200 * 2 * Math.PI;
    const fade = Math.min(1, ms / 1550);
    const amplitude = fade * fade * (3 - 2 * fade);
    for (const { t, transform } of frames) {
      const { x, y, angle } = position(t, phase, amplitude);
      const radians = angle * Math.PI / 180;
      matrix.a = matrix.d = Math.cos(radians);
      matrix.b = Math.sin(radians);
      matrix.c = -matrix.b;
      matrix.e = x;
      matrix.f = y;
      transform.setMatrix(matrix);
    }
  }

  let elapsed = 0;
  let previous = null;
  let request = 0;
  let visible = false;
  let paused = preference.matches;
  function tick(now) {
    if (previous !== null) elapsed += Math.min(now - previous, 64);
    previous = now;
    draw(elapsed);
    request = requestAnimationFrame(tick);
  }
  function update() {
    cancelAnimationFrame(request);
    previous = null;
    control.classList.toggle('paused', paused);
    control.setAttribute('aria-label', paused ? 'Resume animation' : 'Pause animation');
    if (!paused && visible && !document.hidden) request = requestAnimationFrame(tick);
  }
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  });
  control.addEventListener('click', () => {
    paused = !paused;
    update();
  });
  preference.addEventListener('change', () => {
    paused = preference.matches;
    if (paused) draw(elapsed = 0);
    update();
  });
  document.addEventListener('visibilitychange', update);
  draw(0);
  panel.querySelector('img').replaceWith(drawing);
  control.hidden = false;
  update();
  visibility.observe(panel);
})();
