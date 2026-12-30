import React from "react";
import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { WebResults } from "../WebResults";

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    children,
    to,
    search,
    ...rest
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { to?: string; search?: Record<string, unknown> }) => {
    const qs = search
      ? "?" +
        Object.entries(search)
          .map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`)
          .join("&")
      : "";
    return (
      <a href={typeof to === "string" ? `${to}${qs}` : "#"} {...rest}>
        {children}
      </a>
    );
  },
}));

describe("WebResults Quick Facts", () => {
  it("omits fabricated Quick Facts, PAA, and fake dates when Serper returns only organic items, and renders real site favicons and ratings", () => {
    render(
      <WebResults
        data={{
          organic: [
            {
              title: "Thor (2011) - IMDb",
              link: "https://www.imdb.com/title/tt0800369/",
              snippet: "The powerful but arrogant god Thor is cast out of Asgard to live amongst humans.",
              rating: 7.0,
              ratingCount: 910000,
            },
          ],
          peopleAlsoAsk: [{ question: "What was Thor the god of?" }],
        }}
        cardVariants={{}}
      />
    );

    expect(screen.queryByText("Quick Facts")).not.toBeInTheDocument();
    expect(screen.queryByText(/Updated recently|Published this year/i)).not.toBeInTheDocument();
    expect(screen.getByText("7")).toBeInTheDocument();
    expect(screen.getByText("(910,000)")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Deep Read/i })).toHaveAttribute(
      "href",
      expect.stringContaining("scrape=true")
    );
    expect(screen.getByRole("link", { name: /What was Thor the god of\?/i })).toBeInTheDocument();
  });

  it("renders a compact typographic Quick Facts header without any empty image placeholder when imageUrl is missing", () => {
    render(
      <WebResults
        data={{
          organic: [
            {
              title: "Arashiyama in Spring",
              link: "https://example.com/arashiyama",
              snippet: "Bamboo groves and cherry blossoms in western Kyoto.",
            },
          ],
          knowledgeGraph: {
            title: "Arashiyama (Kyoto)",
            type: "Neighborhood",
            description: "Tourist district on the western outskirts of Kyoto.",
            website: "https://arashiyama.example.jp/guide",
            descriptionSource: "Wikipedia",
            descriptionLink: "https://en.wikipedia.org/wiki/Arashiyama",
            attributes: {
              Location: "Kyoto, Japan",
            },
          },
        }}
        cardVariants={{}}
      />
    );

    expect(screen.queryByRole("img", { name: "Arashiyama (Kyoto)" })).not.toBeInTheDocument();
    expect(screen.getAllByRole("heading", { name: "Arashiyama (Kyoto)" }).length).toBeGreaterThan(0);
    expect(screen.getAllByText("Neighborhood").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Kyoto, Japan").length).toBeGreaterThan(0);
    expect(screen.getAllByText(/arashiyama\.example\.jp/i).length).toBeGreaterThan(0);
  });

  it("collapses broken Quick Facts images back into the typographic header cleanly on error", () => {
    render(
      <WebResults
        data={{
          organic: [
            {
              title: "Kyoto Overview",
              link: "https://example.com/kyoto",
              snippet: "Historic city in Kansai region.",
            },
          ],
          knowledgeGraph: {
            title: "Kyoto",
            type: "City",
            description: "Former imperial capital of Japan.",
            imageUrl: "https://broken.example.com/kyoto.jpg",
          },
        }}
        cardVariants={{}}
      />
    );

    const imgs = screen.getAllByRole("img", { name: "Kyoto" });
    expect(imgs.length).toBeGreaterThan(0);

    fireEvent.error(imgs[0]);
    expect(screen.queryByRole("img", { name: "Kyoto" })).not.toBeInTheDocument();
    expect(screen.getAllByRole("heading", { name: "Kyoto" }).length).toBeGreaterThan(0);
  });
});
