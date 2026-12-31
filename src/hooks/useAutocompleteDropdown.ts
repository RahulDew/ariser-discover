import { useCallback, useEffect, useRef, useState } from "react";
import { fetchAutocompleteSuggestions } from "../lib/autocomplete";

interface UseAutocompleteOptions {
  query: string;
  searchHistory: string[];
  disabled?: boolean;
  delayMs?: number;
}

/**
 * Shared debounced autocomplete hook with AbortController cancellation and
 * cleanup-safe dropdown blur timers.
 */
export function useAutocompleteDropdown({
  query,
  searchHistory,
  disabled = false,
  delayMs = 180,
}: UseAutocompleteOptions) {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const blurTimerRef = useRef<number | undefined>(undefined);
  const historyRef = useRef(searchHistory);
  historyRef.current = searchHistory;
  const historyKey = searchHistory.join("\u0001");

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed || disabled) {
      setSuggestions((prev) => (prev.length === 0 ? prev : []));
      return;
    }

    const controller = new AbortController();
    const timerId = window.setTimeout(async () => {
      const next = await fetchAutocompleteSuggestions(
        trimmed,
        historyRef.current,
        controller.signal
      );
      if (!controller.signal.aborted) {
        setSuggestions(next);
      }
    }, delayMs);

    return () => {
      window.clearTimeout(timerId);
      controller.abort();
    };
  }, [query, historyKey, disabled, delayMs]);

  useEffect(() => {
    return () => {
      if (blurTimerRef.current !== undefined) {
        window.clearTimeout(blurTimerRef.current);
      }
    };
  }, []);

  const handleInputFocus = () => {
    if (blurTimerRef.current !== undefined) {
      window.clearTimeout(blurTimerRef.current);
      blurTimerRef.current = undefined;
    }
    setShowDropdown(true);
  };

  const handleInputBlur = () => {
    if (blurTimerRef.current !== undefined) {
      window.clearTimeout(blurTimerRef.current);
    }
    blurTimerRef.current = window.setTimeout(() => {
      setShowDropdown(false);
      blurTimerRef.current = undefined;
    }, 180);
  };

  const closeDropdown = useCallback(() => {
    if (blurTimerRef.current !== undefined) {
      window.clearTimeout(blurTimerRef.current);
      blurTimerRef.current = undefined;
    }
    setShowDropdown(false);
  }, []);

  return {
    suggestions,
    showDropdown,
    handleInputFocus,
    handleInputBlur,
    closeDropdown,
  };
}
