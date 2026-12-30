import React from "react";
import { describe, it, expect } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { SiteFavicon } from "../SiteFavicon";

describe("SiteFavicon", () => {
  it("loads the Google favicon image for external domains and swaps to brand fallback on error", () => {
    const { container } = render(<SiteFavicon urlOrDomain="https://www.youtube.com/watch?v=123" />);
    const img = container.querySelector("img");
    expect(img).toBeInTheDocument();
    expect(img?.getAttribute("src")).toContain("youtube.com");

    fireEvent.error(img!);
    expect(container.querySelector("img")).not.toBeInTheDocument();
    expect(container.querySelector("svg")).toBeInTheDocument();
  });

  it("renders IMDb brand icon fallback cleanly when favicon fails", () => {
    const { container } = render(<SiteFavicon urlOrDomain="https://www.imdb.com/title/tt0800369/" />);
    fireEvent.error(container.querySelector("img")!);
    expect(container.querySelector("svg")).toBeInTheDocument();
  });
});
