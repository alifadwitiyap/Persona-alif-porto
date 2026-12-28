export function inkStampTransition(element: HTMLElement, progress: number, reducedMotion = false): void {
  if (reducedMotion) { element.style.clipPath = 'none'; element.style.opacity = '1'; return; }
  const seed = Math.abs(Math.sin(progress * 999));
  element.style.setProperty('--ink-seed', seed.toFixed(3));
  element.style.clipPath = `circle(${Math.min(100, 18 + seed * 110)}% at ${30 + seed * 40}% ${35 + seed * 25}%)`;
}

export function evidencePulse(card: HTMLElement, target: HTMLElement, reducedMotion = false): () => void {
  if (reducedMotion) return () => undefined;
  const pulse = document.createElement('span'); pulse.className = 'evidence-pulse'; pulse.setAttribute('aria-hidden', 'true');
  const start = card.getBoundingClientRect(); const end = target.getBoundingClientRect();
  pulse.style.setProperty('--pulse-x', `${end.left - start.left}px`); pulse.style.setProperty('--pulse-y', `${end.top - start.top}px`); card.appendChild(pulse);
  const timer = window.setTimeout(() => pulse.remove(), 520); return () => { window.clearTimeout(timer); pulse.remove(); };
}

export function sevenBeatTypography(heading: HTMLElement, chapterIndex: number, reducedMotion = false): () => void {
  const letters = [...heading.querySelectorAll<HTMLElement>('[data-beat-letter]')];
  if (reducedMotion || letters.length === 0) return () => undefined;
  letters.forEach((letter, index) => { letter.style.transition = 'transform 480ms cubic-bezier(.2,.8,.2,1), opacity 480ms ease'; letter.style.transform = `translate3d(${((index + chapterIndex) % 7 - 3) * 5}px, ${((index + chapterIndex) % 7 - 3) * 3}px, 0)`; letter.style.opacity = '0.55'; });
  const timer = window.setTimeout(() => letters.forEach((letter) => { letter.style.transform = ''; letter.style.opacity = ''; }), 40); return () => window.clearTimeout(timer);
}

export function bindRedactedWildcardInteraction(root: ParentNode = document): () => void {
  const targets = [...root.querySelectorAll<HTMLElement>('[data-redacted-wildcard]')];
  const activate = (target: HTMLElement, event: Event): void => {
    if (event instanceof KeyboardEvent && event.key !== 'Enter' && event.key !== ' ') return;
    const index = Number(target.dataset.wildcardIndex || 0);
    target.dispatchEvent(new CustomEvent('redacted-wildcard-activate', { bubbles: true, detail: { index: Number.isFinite(index) ? index : 0 } }));
  };
  const cleanups = targets.map((target) => { target.tabIndex = target.tabIndex < 0 ? 0 : target.tabIndex; const click = (event: Event) => activate(target, event); const key = (event: Event) => activate(target, event); target.addEventListener('click', click); target.addEventListener('keydown', key); return () => { target.removeEventListener('click', click); target.removeEventListener('keydown', key); }; });
  return () => cleanups.forEach((cleanup) => cleanup());
}

