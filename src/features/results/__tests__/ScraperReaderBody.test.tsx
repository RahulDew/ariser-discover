import React from "react";
import { describe, it, expect } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ScraperReaderBody } from "../ScraperReaderBody";

describe("ScraperReaderBody GFM renderer", () => {
  it("renders headings with deterministic TOC anchors, GFM tables, safe same-tab links, and source toggle", () => {
    const md = [
      "# Main Overview",
      "",
      "Check [Wikipedia](/wiki/Thor) for details.",
      "",
      "| Cast | Role |",
      "| --- | --- |",
      "| Chris Hemsworth | Thor |",
    ].join("\n");

    render(
      <ScraperReaderBody
        markdown={md}
        baseUrl="https://en.wikipedia.org/wiki/Thor_(film)"
        stats={{ wordCount: 15, readTimeMins: 1, headingCount: 1, linkCount: 1, imageCount: 0, tableCount: 1 }}
        outline={[{ id: "main-overview", level: 1, text: "Main Overview" }]}
        expanded={false}
        onToggleExpanded={() => {}}
      />
    );

    const heading = screen.getByRole("heading", { name: "Main Overview" });
    expect(heading).toHaveAttribute("id", "main-overview");

    const wikiLink = screen.getByRole("link", { name: "Wikipedia" });
    expect(wikiLink).toHaveAttribute("href", "https://en.wikipedia.org/wiki/Thor");
    expect(wikiLink).not.toHaveAttribute("target", "_blank");

    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(screen.getByText("Chris Hemsworth")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Markdown/i }));
    expect(screen.getByText(/\| Cast \| Role \|/)).toBeInTheDocument();
  });
});
