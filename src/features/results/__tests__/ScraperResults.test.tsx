import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ScraperResults } from "../ScraperResults";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to, search, ...rest }: any) => (
    <a href={`${to}?q=${encodeURIComponent(search?.q || "")}&scrape=${String(Boolean(search?.scrape))}`} {...rest}>
      {children}
    </a>
  ),
}));

const mockUseWebpageQuery = vi.fn();
vi.mock("../../../hooks/useWebpageQuery", () => ({
  useWebpageQuery: (...args: unknown[]) => mockUseWebpageQuery(...args),
}));

describe("ScraperResults Deep Reader dashboard", () => {
  beforeEach(() => {
    mockUseWebpageQuery.mockReset();
  });

  it("renders portrait hero, Markdown reader, Schema.org Facts tab, and Links tab without legacy brand copy", () => {
    mockUseWebpageQuery.mockReturnValue({
      isLoading: false,
      isError: false,
      data: {
        markdown: [
          "# Thor (2011)",
          "",
          "The arrogant warrior Thor is cast out of Asgard to live among humans on Earth.",
          "",
          "## Production",
          "",
          "Filming took place across [California](/wiki/California) and [New Mexico](https://example.com/nm).",
        ].join("\n"),
        text: "Thor is cast out of Asgard.",
        metadata: {
          title: "IMDb, an Amazon company",
          "og:title": "Thor (2011) ⭐ 7.0",
          "og:description": "1h 55m | PG-13",
          description: "Thor: Directed by Kenneth Branagh. With Chris Hemsworth.",
          "og:site_name": "IMDb",
          "og:image": "https://img.example.com/poster.jpg",
          "og:image:width": "812",
          "og:image:height": "1200",
        },
        jsonld: {
          "@type": "Movie",
          director: { name: "Kenneth Branagh" },
          aggregateRating: { ratingValue: "7.0", bestRating: "10" },
        },
      },
    });

    render(<ScraperResults url="https://www.imdb.com/title/tt0800369/" cardVariants={{}} />);

    expect(screen.getAllByText("Thor (2011) ⭐ 7.0").length).toBeGreaterThan(0);
    expect(screen.getByText("1h 55m | PG-13")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Production" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Article outline" })).toHaveTextContent("Production");
    expect(screen.queryByText(/Lumen parsed/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Facts & Schema/i }));
    expect(screen.getAllByText("Kenneth Branagh").length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole("button", { name: /Links & Media/i }));
    expect(screen.getByText("California")).toBeInTheDocument();
    expect(screen.getByText("New Mexico")).toBeInTheDocument();
  });
});
