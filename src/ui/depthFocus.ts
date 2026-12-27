export function initDepthFocus(root: ParentNode = document) {
  const items = [...root.querySelectorAll<HTMLElement>('[data-depth-focus]')];
  const enter = () => { document.body.dataset.depthFocus = 'active'; };
  const leave = (event: FocusEvent) => {
    if (event.relatedTarget instanceof Node && items.some((item) => item.contains(event.relatedTarget as Node))) return;
    delete document.body.dataset.depthFocus;
  };
  const leaveHover = () => {
    if (!items.some((candidate) => candidate.matches(':hover'))) delete document.body.dataset.depthFocus;
  };
  items.forEach((item) => {
    item.addEventListener('focusin', enter);
    item.addEventListener('mouseenter', enter);
    item.addEventListener('focusout', leave);
    item.addEventListener('mouseleave', leaveHover);
  });
  return () => { items.forEach((item) => { item.removeEventListener('focusin', enter); item.removeEventListener('mouseenter', enter); item.removeEventListener('focusout', leave); item.removeEventListener('mouseleave', leaveHover); }); };
}
