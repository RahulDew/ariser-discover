import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useAutocompleteDropdown } from "../useAutocompleteDropdown";

vi.mock("../../lib/autocomplete", () => ({
  fetchAutocompleteSuggestions: vi.fn(async (q: string) => [`${q} result`]),
}));

describe("useAutocompleteDropdown", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("debounces fetches and clears suggestions when disabled", async () => {
    const { result, rerender } = renderHook(
      ({ query, disabled }) =>
        useAutocompleteDropdown({ query, searchHistory: ["thor"], disabled }),
      { initialProps: { query: "thor", disabled: false } }
    );

    await act(async () => {
      vi.advanceTimersByTime(190);
      await Promise.resolve();
    });
    expect(result.current.suggestions).toEqual(["thor result"]);

    rerender({ query: "https://example.com", disabled: true });
    expect(result.current.suggestions).toEqual([]);
  });

  it("cancels pending blur close timer when input regains focus", () => {
    const { result } = renderHook(() =>
      useAutocompleteDropdown({ query: "", searchHistory: [], disabled: true })
    );

    act(() => result.current.handleInputFocus());
    expect(result.current.showDropdown).toBe(true);

    act(() => result.current.handleInputBlur());
    act(() => {
      vi.advanceTimersByTime(100);
      result.current.handleInputFocus();
      vi.advanceTimersByTime(150);
    });
    expect(result.current.showDropdown).toBe(true);
  });
});
