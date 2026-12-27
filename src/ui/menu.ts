export type Chapter = { id: string; label: string; target?: string };

export function initMenu(menu: HTMLElement, chapters: Chapter[], options: { onNavigate?: (chapter: Chapter) => void } = {}) {
  const trigger = document.querySelector<HTMLElement>('[data-menu-trigger]');
  const items = chapters.map((chapter) => { const button = document.createElement('button'); button.type = 'button'; button.className = 'editorial-menu__item'; button.textContent = chapter.label; button.dataset.chapter = chapter.id; button.addEventListener('click', () => { options.onNavigate?.(chapter); close(); }); menu.querySelector('[data-menu-list]')?.append(button); return button; });
  let active = 0; let returnFocus: HTMLElement | null = null;
  const open = () => { returnFocus = document.activeElement as HTMLElement; menu.hidden = false; trigger?.setAttribute('aria-expanded', 'true'); active = 0; items[0]?.focus(); };
  const close = () => { menu.hidden = true; trigger?.setAttribute('aria-expanded', 'false'); returnFocus?.focus(); };
  trigger?.addEventListener('click', open);
  document.addEventListener('keydown', (event) => { if (event.key.toLowerCase() === 'm' && !['INPUT','TEXTAREA'].includes((event.target as HTMLElement).tagName)) { event.preventDefault(); menu.hidden ? open() : close(); } if (menu.hidden) return; if (event.key === 'Escape') close(); if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); active = (active + (event.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length; items[active]?.focus(); } if (event.key === 'Enter') (document.activeElement as HTMLElement)?.click(); });
  return { open, close };
}
