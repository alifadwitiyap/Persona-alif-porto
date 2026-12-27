export function splitTextReveal(root: ParentNode = document, options: { reducedMotion?: boolean } = {}) {
  const nodes = [...root.querySelectorAll<HTMLElement>('[data-split-text]')];
  nodes.forEach((node) => {
    if (!node.dataset.splitReady) {
      const text = node.textContent ?? '';
      node.replaceChildren(...[...text].map((char) => { const span = document.createElement('span'); span.textContent = char === ' ' ? '\u00a0' : char; span.setAttribute('aria-hidden', 'true'); return span; }));
      node.dataset.splitReady = 'true';
      node.setAttribute('aria-label', text);
    }
    if (options.reducedMotion || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) node.classList.add('is-revealed');
  });
  return nodes;
}

export function initChoreography(root: ParentNode = document, options: { reducedMotion?: boolean } = {}) {
  const reduced = options.reducedMotion || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const sections = [...root.querySelectorAll<HTMLElement>('[data-chapter]')];
  if (reduced || !('IntersectionObserver' in window)) { sections.forEach((section) => section.classList.add('is-revealed')); return () => {}; }
  const observer = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add('is-revealed'); observer.unobserve(entry.target); } }), { threshold: .16 });
  sections.forEach((section) => observer.observe(section));
  return () => observer.disconnect();
}
