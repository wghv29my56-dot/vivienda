(() => {
  const desktop = matchMedia('(min-width: 721px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const scripts = new Map(window.MOTION_GUIONES.map(scene => [scene.id, {...scene, visual: window.MOTION_ESCENAS.get(scene.id)}]));
  const figure = document.createElement('figure');
  figure.className = 'measure-motion';
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 380;
  canvas.setAttribute('aria-hidden', 'true');
  const caption = document.createElement('figcaption');
  figure.append(canvas, caption);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let detail, game;
  let current, frame = null, started, visible = true;

  function draw(ms) {
    window.drawMeasureMotion(ctx, current.visual, ms);
  }
  function stop() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
  }
  function allowPlayback() {
    return current && figure.isConnected && visible && !document.hidden &&
      !game?.hidden && desktop.matches && !document.querySelector('dialog[open]');
  }
  function tick(now) {
    frame = null;
    if (!allowPlayback()) return;
    started ??= now;
    draw((now-started)%6200);
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    stop();
    started = undefined;
    if (!allowPlayback()) return;
    if (reduced.matches) draw(5300);
    else frame = requestAnimationFrame(tick);
  }
  function mount() {
    const key = detail?.querySelector('h3 [data-info^="measure:"]')?.dataset.info.slice(8);
    const scene = scripts.get(key);
    if (!scene || !desktop.matches || !game || game.hidden) {
      figure.remove();
      current = undefined;
      stop();
      return;
    }
    if (current === scene && figure.isConnected) return;
    current = scene;
    caption.textContent = scene.shots.map(shot => shot.text).join(' → ');
    detail.querySelector('.measure-description').after(figure);
    draw(reduced.matches ? 5300 : 0);
    sync();
  }
  const selection = new MutationObserver(mount);
  const state = new MutationObserver(() => { mount(); sync(); });
  function bind() {
    selection.disconnect();
    state.disconnect();
    detail = document.getElementById('detail');
    game = document.getElementById('game');
    if (detail) selection.observe(detail, {childList:true});
    if (game) state.observe(game, {attributes:true, attributeFilter:['hidden']});
    document.querySelectorAll('dialog').forEach(dialog => {
      state.observe(dialog, {attributes:true, attributeFilter:['open']});
    });
    mount();
    sync();
  }
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(figure);
  desktop.addEventListener('change', mount);
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('simulator:render', bind);
  bind();
})();
