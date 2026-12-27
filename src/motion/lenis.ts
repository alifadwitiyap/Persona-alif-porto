export type MotionMode = { reducedMotion?: boolean };

const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

export function initPreloader(root: HTMLElement = document.body, options: MotionMode = {}) {
  const preloader = root.querySelector<HTMLElement>('[data-preloader]');
  if (!preloader) return { skip() {} };
  const skip = () => {
    if (preloader.dataset.done) return;
    preloader.dataset.done = 'true';
    preloader.classList.add('is-leaving');
    window.setTimeout(() => preloader.remove(), options.reducedMotion || reduced() ? 0 : 850);
  };
  preloader.querySelector('[data-preloader-skip]')?.addEventListener('click', skip);
  window.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === 'Escape' || event.key === ' ') skip(); }, { once: true });
  if (options.reducedMotion || reduced()) skip();
  return { skip };
}

export function initLenisScroll(options: { onScroll?: (velocity: number) => void; reducedMotion?: boolean } = {}) {
  const noMotion = options.reducedMotion || reduced();
  const target = options.onScroll ?? (() => {});
  let previous = window.scrollY;
  let raf = 0;
  let last = performance.now();
  const tick = (now: number) => {
    const delta = window.scrollY - previous;
    const dt = Math.max(16, now - last);
    previous = window.scrollY; last = now;
    target(noMotion ? 0 : Math.max(-1, Math.min(1, delta / dt * 2)));
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return { destroy: () => cancelAnimationFrame(raf) };
}
