const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

export const focusablesOf = (root: HTMLElement) => Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE));

export function trapTarget(dialog: HTMLElement, active: Element | null, shiftKey: boolean): HTMLElement | null {
  const focusables = focusablesOf(dialog);
  if (focusables.length === 0) return dialog;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (!active || !dialog.contains(active) || active === dialog) return shiftKey ? last : first;
  if (shiftKey && active === first) return last;
  if (!shiftKey && active === last) return first;
  return null;
}

export function restoreFocus(origin: HTMLElement | null) {
  if (origin && origin.isConnected) origin.focus();
  else focusFallback();
}

function focusFallback() {
  const target = document.querySelector<HTMLElement>("main h1") ?? document.querySelector<HTMLElement>("main");
  if (!target) return;
  if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
  target.focus();
}
