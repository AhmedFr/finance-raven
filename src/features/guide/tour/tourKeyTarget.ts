const TYPING_TAGS = ["INPUT", "TEXTAREA", "SELECT"];

export function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return TYPING_TAGS.includes(target.tagName) || target.isContentEditable || target.getAttribute("contenteditable") === "true";
}
