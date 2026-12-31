import React, { StrictMode } from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useModalHistoryClose } from "../useModalHistoryClose";

describe("useModalHistoryClose", () => {
  beforeEach(() => {
    window.history.replaceState(
      { __TSR_index: 2, __TSR_key: "search-key" },
      "",
      "/search?q=kyoto"
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("pushes a modal history entry preserving existing state and calls onBackClose on popstate", () => {
    const pushSpy = vi.spyOn(window.history, "pushState");
    const backSpy = vi.spyOn(window.history, "back").mockImplementation(() => {});
    const onBackClose = vi.fn();

    const { result } = renderHook(() => useModalHistoryClose({ onBackClose }));

    expect(pushSpy).toHaveBeenCalledTimes(1);
    expect(window.history.state).toMatchObject({
      __TSR_index: 2,
      __TSR_key: "search-key",
    });
    expect(typeof window.history.state.__ariserModal).toBe("string");

    // Simulate browser back popping the modal entry
    const previousState = { __TSR_index: 2, __TSR_key: "search-key" };
    window.history.replaceState(previousState, "", "/search?q=kyoto");
    act(() => {
      window.dispatchEvent(new PopStateEvent("popstate", { state: previousState }));
    });

    expect(onBackClose).toHaveBeenCalledTimes(1);

    // Finalizing close after popstate must not pop history a second time
    act(() => {
      result.current.consumeHistoryOnClose();
    });
    expect(backSpy).not.toHaveBeenCalled();
  });

  it("consumes the pushed history entry exactly once when closed via UI controls", () => {
    const backSpy = vi.spyOn(window.history, "back").mockImplementation(() => {});
    const onBackClose = vi.fn();

    const { result } = renderHook(() => useModalHistoryClose({ onBackClose }));

    act(() => {
      result.current.consumeHistoryOnClose();
      result.current.consumeHistoryOnClose();
    });

    expect(backSpy).toHaveBeenCalledTimes(1);
    expect(onBackClose).not.toHaveBeenCalled();
  });

  it("is resilient to React StrictMode double invocation", () => {
    const pushSpy = vi.spyOn(window.history, "pushState");
    const backSpy = vi.spyOn(window.history, "back").mockImplementation(() => {});
    const onBackClose = vi.fn();

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <StrictMode>{children}</StrictMode>
    );

    const { result } = renderHook(() => useModalHistoryClose({ onBackClose }), {
      wrapper,
    });

    expect(pushSpy).toHaveBeenCalledTimes(1);
    expect(backSpy).not.toHaveBeenCalled();
    expect(onBackClose).not.toHaveBeenCalled();

    const previousState = { __TSR_index: 2, __TSR_key: "search-key" };
    window.history.replaceState(previousState, "", "/search?q=kyoto");
    act(() => {
      window.dispatchEvent(new PopStateEvent("popstate", { state: previousState }));
    });

    expect(onBackClose).toHaveBeenCalledTimes(1);
    act(() => {
      result.current.consumeHistoryOnClose();
    });
    expect(backSpy).not.toHaveBeenCalled();
  });
});
