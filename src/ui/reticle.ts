export function initReticle() {
  if (matchMedia('(pointer: coarse)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  const reticle = document.createElement('span'); reticle.className = 'reticle'; reticle.setAttribute('aria-hidden', 'true'); document.body.append(reticle);
  const move = (event: PointerEvent) => { reticle.style.left = `${event.clientX}px`; reticle.style.top = `${event.clientY}px`; };
  const over = (event: Event) => { if ((event.target as Element).closest('a,button,[data-dossier-id]')) reticle.classList.add('is-target'); };
  const out = (event: Event) => { if ((event.target as Element).closest('a,button,[data-dossier-id]')) reticle.classList.remove('is-target'); };
  addEventListener('pointermove', move); addEventListener('pointerover', over); addEventListener('pointerout', out); return () => { removeEventListener('pointermove', move); removeEventListener('pointerover', over); removeEventListener('pointerout', out); reticle.remove(); };
}
