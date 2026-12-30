import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { SearchTabs } from "../SearchTabs";

describe("SearchTabs", () => {
  it("renders all 8 tabs including Maps and Places and dispatches tab changes", () => {
    const onTabChange = vi.fn();
    const onFiltersChange = vi.fn();

    render(
      <SearchTabs
        type="search"
        onTabChange={onTabChange}
        hl="en"
        gl="us"
        tbs="anytime"
        batch={false}
        onFiltersChange={onFiltersChange}
      />
    );

    for (const label of ["All", "Images", "News", "Videos", "Maps", "Places", "Shopping", "Scholar"]) {
      expect(screen.getByRole("button", { name: new RegExp(label, "i") })).toBeInTheDocument();
    }

    fireEvent.click(screen.getByRole("button", { name: /Maps/i }));
    expect(onTabChange).toHaveBeenCalledWith("maps");

    fireEvent.click(screen.getByRole("button", { name: /Places/i }));
    expect(onTabChange).toHaveBeenCalledWith("places");
  });

  it("shows active filter indicator dot when non-default options are set and toggles drawer", () => {
    render(
      <SearchTabs
        type="search"
        onTabChange={vi.fn()}
        hl="hi"
        gl="in"
        tbs="anytime"
        batch={false}
        onFiltersChange={vi.fn()}
      />
    );

    expect(screen.getByLabelText("Active filters")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Options/i }));
    expect(screen.getByText(/Batch Search/i)).toBeInTheDocument();
  });
});
