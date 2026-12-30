import React from "react";
import { describe, it, expect } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ShoppingResults } from "../ShoppingResults";
import { NewsResults } from "../NewsResults";

describe("ShoppingResults and NewsResults seamless overlays", () => {
  it("renders shopping cards with overlaid info hidden on hover and fallback on broken image", () => {
    render(
      <ShoppingResults
        data={{
          shopping: [
            {
              title: "Matcha Whisk Set",
              source: "Kyoto Craft",
              link: "https://shop.example.com/matcha",
              price: "$32",
              rating: 4.8,
              ratingCount: 120,
              returns: "30-day returns",
              imageUrl: "https://shop.example.com/whisk.jpg",
            },
          ],
        }}
        cardVariants={{}}
      />
    );

    const card = screen.getByRole("link", { name: /Matcha Whisk Set/i });
    expect(screen.getByText("4.8")).toBeInTheDocument();
    expect(screen.getByText("30-day returns")).toBeInTheDocument();
    const overlay = card.querySelector('[class*="from-black/90"]');
    expect(overlay).toBeInTheDocument();
    expect(overlay).toHaveClass("group-hover:opacity-0");

    const img = screen.getByRole("img", { name: "Matcha Whisk Set" });
    fireEvent.error(img);
    expect(screen.queryByRole("img", { name: "Matcha Whisk Set" })).not.toBeInTheDocument();
    expect(overlay).not.toHaveClass("group-hover:opacity-0");
  });

  it("renders news image cards with bottom gradient overlay hidden on hover and editorial text fallback when image missing", () => {
    render(
      <NewsResults
        data={{
          news: [
            {
              title: "Spring Lantern Festival Opens",
              source: "Kyoto Daily",
              date: "2h ago",
              snippet: "Thousands gather along the river paths.",
              link: "https://news.example.com/lanterns",
              imageUrl: "https://news.example.com/lantern.jpg",
            },
            {
              title: "Text-Only Transit Notice",
              source: "City Desk",
              date: "5h ago",
              snippet: "Additional weekend train departures announced.",
              link: "https://news.example.com/transit",
            },
          ],
        }}
        cardVariants={{}}
      />
    );

    const imageNewsCard = screen.getByRole("link", { name: /Spring Lantern Festival Opens/i });
    const overlay = imageNewsCard.querySelector('[class*="from-black/90"]');
    expect(overlay).toBeInTheDocument();
    expect(overlay).toHaveClass("group-hover:opacity-0");

    const textOnlyHeadline = screen.getByText("Text-Only Transit Notice");
    expect(textOnlyHeadline.closest("a")?.querySelector('img[alt="Text-Only Transit Notice"]')).toBeNull();
  });
});
