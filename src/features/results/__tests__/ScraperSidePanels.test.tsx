import React from "react";
import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { SchemaAndMetaPanel, LinksAndMediaPanel } from "../ScraperSidePanels";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to, search, ...rest }: any) => (
    <a href={`${to}?q=${encodeURIComponent(search?.q || "")}&scrape=${String(Boolean(search?.scrape))}`} {...rest}>
      {children}
    </a>
  ),
}));

describe("ScraperSidePanels", () => {
  it("renders Schema.org structured facts and filtered HTML metadata", () => {
    render(
      <SchemaAndMetaPanel
        facts={{
          entityTypes: ["Movie"],
          authors: ["Kenneth Branagh"],
          publisher: "Marvel Studios",
          publishedDate: "May 2, 2011",
          rating: { value: "7.0", best: "10", count: 910000 },
          attributes: [{ label: "Genre", value: "Action, Fantasy" }],
          review: { author: "Critic", headline: "Bold epic", body: "Mythic scale." },
        }}
        meta={{
          "og:type": "video.movie",
          "og:title": "Skipped Duplicate",
        }}
      />
    );

    expect(screen.getByText("Movie")).toBeInTheDocument();
    expect(screen.getByText("Kenneth Branagh")).toBeInTheDocument();
    expect(screen.getByText("7.0 / 10")).toBeInTheDocument();
    expect(screen.getByText("Bold epic")).toBeInTheDocument();
    expect(screen.getByText("video.movie")).toBeInTheDocument();
    expect(screen.queryByText("Skipped Duplicate")).not.toBeInTheDocument();
  });

  it("filters extracted links cleanly and offers 1-click Deep Read links", () => {
    render(
      <LinksAndMediaPanel
        links={[
          { label: "Asgard", href: "https://en.wikipedia.org/wiki/Asgard", domain: "en.wikipedia.org", isExternal: false },
          { label: "IMDb Page", href: "https://www.imdb.com/title/tt0800369/", domain: "imdb.com", isExternal: true },
        ]}
        images={[{ src: "https://img.example.com/poster.jpg", alt: "Poster" }]}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "external" }));
    expect(screen.queryByText("Asgard")).not.toBeInTheDocument();
    expect(screen.getByText("IMDb Page")).toBeInTheDocument();

    const readLink = screen.getByRole("link", { name: /Read/i });
    expect(readLink.getAttribute("href")).toContain("scrape=true");
  });
});
