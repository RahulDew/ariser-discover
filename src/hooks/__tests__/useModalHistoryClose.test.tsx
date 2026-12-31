import React, { StrictMode, useLayoutEffect } from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { useModalHistoryClose } from "../useModalHistoryClose";

function renderModalHistoryHook(
  onBackClose: () => void,
  wrapper?: React.ComponentType<{ children: React.ReactNode }>
) {
  return renderHook(
    () => {
      const api = useModalHistoryClose();
      const { bindBackClose } = api;
      useLayoutEffect(() => {
        bindBackClose(onBackClose);
      }, [bindBackClose, onBackClose]);
      return api;
    },
    wrapper ? { wrapper } : undefined
  );
}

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

  it("pushes a modal history entry preserving router state and closes on popstate including null event.state", () => {
    const pushSpy = vi.spyOn(window.history, "pushState");
    const backSpy = vi.spyOn(window.history, "back").mockImplementation(() => {});
    const onBackClose = vi.fn();

    const { result } = renderModalHistoryHook(onBackClose);

    expect(pushSpy).toHaveBeenCalledTimes(1);
    expect(window.history.state).toMatchObject({
      __TSR_index: 2,
      __TSR_key: "search-key",
    });
    expect(typeof window.history.state.__ariserModal).toBe("string");

    // Simulate browser back popping to an entry whose event.state is explicitly null
    act(() => {
      window.dispatchEvent(new PopStateEvent("popstate", { state: null }));
    });

    expect(onBackClose).toHaveBeenCalledTimes(1);

    // Finalizing close after popstate must not pop history a second time
    act(() => {
      result.current.consumeHistoryOnClose();
    });
    expect(backSpy).not.toHaveBeenCalled();
  });

  it("is resilient to React StrictMode double invocation and cleans up orphaned entries on real unmount", async () => {
    const pushSpy = vi.spyOn(window.history, "pushState");
    const backSpy = vi.spyOn(window.history, "back").mockImplementation(() => {});
    const onBackClose = vi.fn();

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <StrictMode>{children}</StrictMode>
    );

    const { unmount } = renderModalHistoryHook(onBackClose, wrapper);

    // Flush microtasks queued during StrictMode synthetic unmount
    await act(async () => {
      await Promise.resolve();
    });

    expect(pushSpy).toHaveBeenCalledTimes(1);
    expect(backSpy).not.toHaveBeenCalled();
    expect(onBackClose).not.toHaveBeenCalled();

    // Real unmount (e.g., parent list updates without finalizeClose) pops orphaned entry once
    unmount();
    await act(async () => {
      await Promise.resolve();
    });

    expect(backSpy).toHaveBeenCalledTimes(1);
  });

  it("waits for an in-flight async history.back() before pushing the next modal entry", async () => {
    const baseState = { __TSR_index: 2, __TSR_key: "search-key" };
    window.history.replaceState(baseState, "", "/search?q=kyoto");

    vi.spyOn(window.history, "back").mockImplementation(() => {
      window.setTimeout(() => {
        window.history.replaceState(baseState, "", "/search?q=kyoto");
        window.dispatchEvent(new PopStateEvent("popstate", { state: baseState }));
      }, 10);
    });

    const onBackClose1 = vi.fn();
    const hook1 = renderModalHistoryHook(onBackClose1);
    const modal1Id = window.history.state.__ariserModal;

    act(() => {
      hook1.result.current.consumeHistoryOnClose();
    });
    hook1.unmount();

    const onBackClose2 = vi.fn();
    renderModalHistoryHook(onBackClose2);

    await waitFor(() => {
      expect(typeof window.history.state.__ariserModal).toBe("string");
      expect(window.history.state.__ariserModal).not.toBe(modal1Id);
    });
    expect(onBackClose2).not.toHaveBeenCalled();
  });
});
