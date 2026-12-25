type Modal = {node: HTMLElement; close: () => void};
const stack: Modal[] = [];
const background = new Map<HTMLElement, boolean>();
let previousOverflow = '';
const selector = 'button:not(:disabled),a[href],input:not(:disabled):not([type="hidden"]),select:not(:disabled),textarea:not(:disabled),summary,[tabindex]:not([tabindex="-1"])';
function controls(node: HTMLElement) {
  return [...node.querySelectorAll<HTMLElement>(selector)].filter(el => el.getClientRects().length && !el.closest('[hidden],[inert],[aria-hidden="true"]'));
}
function isolate() {
  for (const [node, inert] of background) node.inert = inert;
  background.clear();
  let branch = stack.at(-1)?.node;
  while (branch && branch !== document.body) {
    const parent = branch.parentElement;
    if (!parent) break;
    for (const sibling of parent.children) if (sibling !== branch && sibling instanceof HTMLElement) {
      background.set(sibling, sibling.inert);
      sibling.inert = true;
    }
    branch = parent;
  }
}
/** Keep background content out of both keyboard and screen-reader navigation. */
export function activateModal(node: HTMLElement, close: () => void) {
  const previous = document.activeElement as HTMLElement | null;
  if (!stack.length) {previousOverflow = document.body.style.overflow; document.body.style.overflow = 'hidden';}
  const modal = {node, close};
  const descendant = stack.findIndex(item => node.contains(item.node));
  if (descendant < 0) stack.push(modal); else stack.splice(descendant, 0, modal);
  const tabIndex = node.getAttribute('tabindex');
  if (tabIndex === null) node.tabIndex = -1;
  isolate();
  (controls(node)[0] ?? node).focus();
  function key(event: KeyboardEvent) {
    if (stack.at(-1) !== modal || event.defaultPrevented) return;
    if (event.key === 'Escape') {event.preventDefault(); event.stopPropagation(); modal.close(); return;}
    if (event.key !== 'Tab') return;
    const all = controls(node), first = all[0], last = all.at(-1);
    if (!first) {event.preventDefault(); node.focus(); return;}
    if (!node.contains(document.activeElement) || document.activeElement === node ||
      event.shiftKey && document.activeElement === first || !event.shiftKey && document.activeElement === last) {
      event.preventDefault(); (event.shiftKey ? last! : first).focus();
    }
  }
  function keepFocus(event: FocusEvent) {
    if (stack.at(-1) === modal && !node.contains(event.target as Node)) (controls(node)[0] ?? node).focus();
  }
  document.addEventListener('keydown', key);
  document.addEventListener('focusin', keepFocus);
  return () => {
    const wasTop = stack.at(-1) === modal;
    document.removeEventListener('keydown', key);
    document.removeEventListener('focusin', keepFocus);
    const index = stack.indexOf(modal);
    if (index !== -1) stack.splice(index, 1);
    isolate();
    if (!stack.length) document.body.style.overflow = previousOverflow;
    if (tabIndex === null) node.removeAttribute('tabindex');
    if (wasTop) {
      const next = stack.at(-1);
      if (previous?.isConnected && !previous.closest('[inert]') && (!next || next.node.contains(previous))) previous.focus();
      else if (next) (controls(next.node)[0] ?? next.node).focus();
    }
  };
}
