let scrollLockCount = 0;
let previousOverflow = "";
let previousPaddingRight = "";

/**
 * Reference-counted scroll lock for modal dialogs. Compensates for desktop
 * scrollbar width so opening/closing viewers does not shift layout.
 */
export function lockBodyScroll(): () => void {
  if (typeof document === "undefined" || typeof window === "undefined") {
    return () => {};
  }

  const body = document.body;
  const docEl = document.documentElement;

  if (scrollLockCount === 0) {
    previousOverflow = body.style.overflow;
    previousPaddingRight = body.style.paddingRight;

    const scrollbarWidth = Math.max(0, window.innerWidth - docEl.clientWidth);
    body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      const computedPadding = parseFloat(window.getComputedStyle(body).paddingRight || "0") || 0;
      body.style.paddingRight = `${computedPadding + scrollbarWidth}px`;
    }
  }

  scrollLockCount += 1;
  let released = false;

  return () => {
    if (released) return;
    released = true;

    scrollLockCount = Math.max(0, scrollLockCount - 1);
    if (scrollLockCount === 0) {
      body.style.overflow = previousOverflow;
      body.style.paddingRight = previousPaddingRight;
    }
  };
}

export function resetScrollLockForTests(): void {
  scrollLockCount = 0;
  if (typeof document !== "undefined") {
    document.body.style.overflow = "";
    document.body.style.paddingRight = "";
  }
}

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(", ");

export function getFocusableElements(container: HTMLElement | null): HTMLElement[] {
  if (!container) return [];
  const candidates = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
  return candidates.filter((el) => {
    if (el.hasAttribute("disabled") || el.getAttribute("aria-hidden") === "true") {
      return false;
    }
    if (el.closest("[aria-hidden='true']")) {
      return false;
    }
    return true;
  });
}

/**
 * Trap Tab / Shift+Tab navigation inside a modal dialog container.
 */
export function trapFocusKeyDown(event: KeyboardEvent, container: HTMLElement | null): void {
  if (event.key !== "Tab" || !container) return;

  const focusables = getFocusableElements(container);
  if (focusables.length === 0) {
    event.preventDefault();
    container.focus();
    return;
  }

  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  const active = document.activeElement as HTMLElement | null;

  if (event.shiftKey) {
    if (!active || active === first || !container.contains(active)) {
      event.preventDefault();
      last.focus();
    }
  } else if (!active || active === last || !container.contains(active)) {
    event.preventDefault();
    first.focus();
  }
}

export function safeRestoreFocus(element: HTMLElement | null | undefined): void {
  if (!element || !element.isConnected) return;
  try {
    element.focus({ preventScroll: true });
  } catch {
    element.focus();
  }
}
