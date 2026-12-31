import { useCallback, useEffect, useRef } from "react";

const MODAL_HISTORY_STATE_KEY = "__ariserModal";
let nextModalHistoryId = 0;

function readModalHistoryId(state: unknown): string | null {
  if (!state || typeof state !== "object") return null;
  const value = (state as Record<string, unknown>)[MODAL_HISTORY_STATE_KEY];
  return typeof value === "string" ? value : null;
}

export interface UseModalHistoryCloseOptions {
  /** Called when browser back (`popstate`) closes the modal. */
  onBackClose: () => void;
}

export interface UseModalHistoryCloseReturn {
  /**
   * Pops the synthetic modal history entry when the modal closes via UI
   * controls (Close button, Escape, backdrop, or swipe-to-dismiss).
   */
  consumeHistoryOnClose: () => void;
}

/**
 * Pushes a same-URL history entry while a modal is mounted so browser back or
 * mobile swipe-back dismisses the modal instead of leaving the page.
 * Avoids calling `history.back()` inside effect cleanup so React StrictMode
 * remounts do not trigger premature `popstate` closures.
 */
export function useModalHistoryClose({
  onBackClose,
}: UseModalHistoryCloseOptions): UseModalHistoryCloseReturn {
  const modalIdRef = useRef<string | null>(null);
  if (modalIdRef.current === null) {
    modalIdRef.current = `ariser-modal-${++nextModalHistoryId}`;
  }

  const onBackCloseRef = useRef(onBackClose);
  const hasPushedHistoryRef = useRef(false);
  const closedByPopstateRef = useRef(false);
  const consumedRef = useRef(false);

  useEffect(() => {
    onBackCloseRef.current = onBackClose;
  }, [onBackClose]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const modalId = modalIdRef.current;
    if (!modalId || consumedRef.current || closedByPopstateRef.current) return;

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

    const handlePopState = (event: PopStateEvent) => {
      if (consumedRef.current || closedByPopstateRef.current) return;
      const nextState = event.state ?? window.history.state;
      if (readModalHistoryId(nextState) !== modalId) {
        closedByPopstateRef.current = true;
        hasPushedHistoryRef.current = false;
        onBackCloseRef.current();
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  const consumeHistoryOnClose = useCallback(() => {
    if (consumedRef.current) return;
    consumedRef.current = true;
    if (typeof window === "undefined") return;
    if (
      hasPushedHistoryRef.current &&
      !closedByPopstateRef.current &&
      readModalHistoryId(window.history.state) === modalIdRef.current
    ) {
      hasPushedHistoryRef.current = false;
      window.history.back();
    }
  }, []);

  return { consumeHistoryOnClose };
}
