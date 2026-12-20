/*
  Page scroll lock for overlays (chat panel, modals). It hides the page
  scrollbar, pads its width back so the layout doesn't jump, and tells
  the smooth-scroll driver (Lenis, which moves the page itself and would
  ignore overflow: hidden) to pause. Locks nest: the page unlocks when
  the last one is released.
*/
export const SCROLL_LOCK_EVENT = "scroll-lock-change";

let count = 0;
let saved = null;

export function isScrollLocked() {
  return count > 0;
}

export function lockScroll() {
  count += 1;
  if (count > 1) return;

  const html = document.documentElement;
  const { body } = document;
  const gap = window.innerWidth - html.clientWidth;

  saved = { html: html.style.overflow, body: body.style.overflow, pad: body.style.paddingRight };
  html.style.overflow = "hidden";
  body.style.overflow = "hidden";
  if (gap > 0) body.style.paddingRight = `${gap}px`;

  window.dispatchEvent(new CustomEvent(SCROLL_LOCK_EVENT, { detail: { locked: true } }));
}

export function unlockScroll() {
  if (count === 0) return;
  count -= 1;
  if (count > 0) return;

  const html = document.documentElement;
  const { body } = document;
  html.style.overflow = saved?.html ?? "";
  body.style.overflow = saved?.body ?? "";
  body.style.paddingRight = saved?.pad ?? "";
  saved = null;

  window.dispatchEvent(new CustomEvent(SCROLL_LOCK_EVENT, { detail: { locked: false } }));
}
