export function initDepthFocus(root: ParentNode = document) {
  const items = [...root.querySelectorAll<HTMLElement>('[data-depth-focus]')];
  const enter = () => document.body.dataset.depthFocus = 'active'; const leave = () => delete document.body.dataset.depthFocus;
  items.forEach((item) => { item.addEventListener('focusin', enter); item.addEventListener('mouseenter', enter); item.addEventListener('focusout', leave); item.addEventListener('mouseleave', leave); });
  return () => { items.forEach((item) => { item.removeEventListener('focusin', enter); item.removeEventListener('mouseenter', enter); item.removeEventListener('focusout', leave); item.removeEventListener('mouseleave', leave); }); };
}
