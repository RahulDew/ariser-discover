import { describe, it, expect, beforeEach } from "vitest";
import {
  lockBodyScroll,
  resetScrollLockForTests,
  getFocusableElements,
  trapFocusKeyDown,
  safeRestoreFocus,
} from "../a11y";

describe("a11y helpers", () => {
  beforeEach(() => {
    resetScrollLockForTests();
    document.body.innerHTML = "";
  });

  it("locks and restores body scroll with reference counting and idempotent cleanup", () => {
    document.body.style.overflow = "auto";

    const unlock1 = lockBodyScroll();
    expect(document.body.style.overflow).toBe("hidden");

    const unlock2 = lockBodyScroll();
    expect(document.body.style.overflow).toBe("hidden");

    // Calling unlock1 twice should not decrement past lock2
    unlock1();
    unlock1();
    expect(document.body.style.overflow).toBe("hidden");

    unlock2();
    expect(document.body.style.overflow).toBe("auto");
  });

  it("collects enabled visible focusable elements and traps Tab navigation", () => {
    const dialog = document.createElement("div");
    dialog.tabIndex = -1;

    const btnPrev = document.createElement("button");
    btnPrev.textContent = "Prev";
    const btnDisabled = document.createElement("button");
    btnDisabled.disabled = true;
    const link = document.createElement("a");
    link.href = "https://example.com";
    link.textContent = "Open";

    dialog.append(btnPrev, btnDisabled, link);
    document.body.appendChild(dialog);

    const focusables = getFocusableElements(dialog);
    expect(focusables).toEqual([btnPrev, link]);

    link.focus();
    const forwardEvent = new KeyboardEvent("keydown", { key: "Tab", cancelable: true });
    trapFocusKeyDown(forwardEvent, dialog);
    expect(forwardEvent.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(btnPrev);

    const backwardEvent = new KeyboardEvent("keydown", {
      key: "Tab",
      shiftKey: true,
      cancelable: true,
    });
    trapFocusKeyDown(backwardEvent, dialog);
    expect(backwardEvent.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(link);
  });

  it("safely restores focus only when element remains connected", () => {
    const trigger = document.createElement("button");
    document.body.appendChild(trigger);
    safeRestoreFocus(trigger);
    expect(document.activeElement).toBe(trigger);

    const detached = document.createElement("button");
    safeRestoreFocus(detached);
    expect(document.activeElement).toBe(trigger);
  });
});
