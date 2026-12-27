export function initCaseGallery(root: HTMLElement, options: { reducedMotion?: boolean } = {}) {
  const track = root.querySelector<HTMLElement>('[data-gallery-track]');
  if (!track) return () => {};
  if (options.reducedMotion || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return () => {};
  const update = () => { const max = Math.max(0, track.scrollWidth - root.clientWidth); const progress = Math.min(1, window.scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)); track.style.transform = `translate3d(${-max * progress}px,0,0)`; };
  addEventListener('scroll', update, { passive: true }); update(); return () => removeEventListener('scroll', update);
}
