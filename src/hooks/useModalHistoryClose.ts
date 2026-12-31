import { useCallback, useEffect, useRef } from "react";

const MODAL_HISTORY_STATE_KEY = "__ariserModal";
let fallbackSequence = 0;

function createModalHistoryId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `ariser-modal-${crypto.randomUUID()}`;
  }
  return `ariser-modal-${Date.now().toString(36)}-${(++fallbackSequence).toString(36)}`;
}

function readModalHistoryId(state: unknown): string | null {
  if (!state || typeof state !== "object") return null;
  const value = (state as Record<string, unknown>)[MODAL_HISTORY_STATE_KEY];
  return typeof value === "string" ? value : null;
}

// Track an in-flight programmatic history.back() so a modal opened immediately
// afterward waits for the queued popstate before pushing its own entry.
let pendingBackPromise: Promise<void> | null = null;
let pendingClosingModalId: string | null = null;

function enqueueModalHistoryBack(expectedModalId: string): void {
  if (typeof window === "undefined") return;
  pendingClosingModalId = expectedModalId;
  pendingBackPromise = new Promise<void>((resolve) => {
    let settled = false;
    const settle = () => {
      if (settled) return;
      settled = true;
      window.removeEventListener("popstate", handlePop);
      window.clearTimeout(timeoutId);
      pendingBackPromise = null;
      pendingClosingModalId = null;
      resolve();
    };
    const handlePop = () => {
      if (readModalHistoryId(window.history.state) !== expectedModalId) {
        settle();
      }
    };
    const timeoutId = window.setTimeout(settle, 80);
    window.addEventListener("popstate", handlePop);
    window.history.back();
    if (readModalHistoryId(window.history.state) !== expectedModalId) {
      settle();
    }
  });
}

/**
 * Pushes a same-URL history entry while a modal is mounted so browser back or
 * mobile swipe-back dismisses the modal instead of leaving the page.
 * Uses a microtask check on unmount cleanup so React StrictMode remounts do not
 * prematurely navigate back, while still cleaning up orphaned entries on real unmounts.
 */
export function useModalHistoryClose() {
  const modalIdRef = useRef<string | null>(null);
  const backCloseRef = useRef<(() => void) | null>(null);
  const isEffectActiveRef = useRef(false);
  const hasPushedHistoryRef = useRef(false);
  const closedByPopstateRef = useRef(false);
  const consumedRef = useRef(false);

  const bindBackClose = useCallback((handler: () => void) => {
    backCloseRef.current = handler;
  }, []);

  const consumeHistoryOnClose = useCallback(() => {
    if (consumedRef.current) return;
    consumedRef.current = true;
    const modalId = modalIdRef.current;
    if (typeof window === "undefined" || !modalId) return;
    if (
      hasPushedHistoryRef.current &&
      !closedByPopstateRef.current &&
      readModalHistoryId(window.history.state) === modalId
    ) {
      hasPushedHistoryRef.current = false;
      enqueueModalHistoryBack(modalId);
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (consumedRef.current || closedByPopstateRef.current) return;

    isEffectActiveRef.current = true;
    let cancelled = false;

    const handlePopState = (event: PopStateEvent) => {
      if (consumedRef.current || closedByPopstateRef.current) return;
      if (readModalHistoryId(event.state) !== modalIdRef.current) {
        closedByPopstateRef.current = true;
        hasPushedHistoryRef.current = false;
        backCloseRef.current?.();
      }
    };

    const mountHistoryEntry = () => {
      if (
        cancelled ||
        !isEffectActiveRef.current ||
        consumedRef.current ||
        closedByPopstateRef.current
      ) {
        return;
      }
      if (!modalIdRef.current) {
        modalIdRef.current = createModalHistoryId();
      }
      const modalId = modalIdRef.current;
      const currentState =
        window.history.state && typeof window.history.state === "object"
          ? (window.history.state as Record<string, unknown>)
          : {};

      if (readModalHistoryId(currentState) !== modalId) {
        window.history.pushState(
          { ...currentState, [MODAL_HISTORY_STATE_KEY]: modalId },
          "",
          window.location.href
        );
      }
      hasPushedHistoryRef.current = true;
      window.addEventListener("popstate", handlePopState);
    };

    if (
      pendingBackPromise &&
      pendingClosingModalId &&
      readModalHistoryId(window.history.state) === pendingClosingModalId
    ) {
      pendingBackPromise.then(mountHistoryEntry);
    } else {
      mountHistoryEntry();
    }

    return () => {
      cancelled = true;
      isEffectActiveRef.current = false;
      window.removeEventListener("popstate", handlePopState);
      queueMicrotask(() => {
        if (!isEffectActiveRef.current) {
          consumeHistoryOnClose();
        }
      });
    };
  }, [consumeHistoryOnClose]);

  return { consumeHistoryOnClose, bindBackClose };
}
