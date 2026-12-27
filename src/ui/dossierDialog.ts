export type DossierItem = { id: string; name: string; description: string; repoUrl?: string; homepage?: string; proof?: string[]; outcome?: string };
export function initDossierDialog(dialog: HTMLDialogElement | HTMLElement, items: DossierItem[]) {
  const panel = dialog.querySelector<HTMLElement>('[data-dossier-body]') ?? dialog;
  const close = () => { if (dialog instanceof HTMLDialogElement) dialog.close(); else dialog.hidden = true; };
  dialog.querySelector('[data-dossier-close]')?.addEventListener('click', close);
  dialog.addEventListener('click', (event) => { if (event.target === dialog) close(); });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') close(); });
  document.querySelectorAll<HTMLElement>('[data-dossier-id]').forEach((trigger) => trigger.addEventListener('click', () => { const item = items.find((entry) => entry.id === trigger.dataset.dossierId); if (!item) return; panel.replaceChildren(); const title = document.createElement('h2'); title.textContent = item.name; const copy = document.createElement('p'); copy.textContent = item.description; panel.append(title, copy); if (item.outcome) { const outcome = document.createElement('p'); outcome.textContent = item.outcome; panel.append(outcome); } const link = item.repoUrl ?? item.homepage; if (link) { const anchor = document.createElement('a'); anchor.href = link; anchor.textContent = link; anchor.target = '_blank'; anchor.rel = 'noopener'; panel.append(anchor); } if (dialog instanceof HTMLDialogElement) dialog.showModal(); else dialog.hidden = false; dialog.querySelector<HTMLElement>('[data-dossier-close]')?.focus(); }));
  return { close };
}
