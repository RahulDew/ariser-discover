import React from "react";
import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { SearchHeader } from "../SearchHeader";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to, ...rest }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { to?: string }) => (
    <a href={typeof to === "string" ? to : "#"} {...rest}>
      {children}
    </a>
  ),
  useRouter: () => ({ navigate: vi.fn() }),
}));

describe("SearchHeader bottom floating dock", () => {
  it("renders a bottom floating search form, focuses on '/' shortcut, and toggles Scrape mode", () => {
    const setInputVal = vi.fn();
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
    const setScrapeMode = vi.fn();

    render(
      <SearchHeader
        type="search"
        inputVal="thor"
        setInputVal={setInputVal}
        onSubmit={onSubmit}
        scrapeMode={false}
        setScrapeMode={setScrapeMode}
      />
    );

    const dockForm = screen.getByRole("form", { name: /Floating search dock/i });
    expect(dockForm).toBeInTheDocument();

    const input = screen.getByDisplayValue("thor");
    fireEvent.keyDown(window, { key: "/" });
    expect(document.activeElement).toBe(input);

    fireEvent.click(screen.getByRole("button", { name: /Clear search query/i }));
    expect(setInputVal).toHaveBeenCalledWith("");

    fireEvent.click(screen.getByRole("button", { name: /Scrape$/i }));
    expect(setScrapeMode).toHaveBeenCalledWith(true);

    fireEvent.submit(dockForm);
    expect(onSubmit).toHaveBeenCalled();
  });
});
