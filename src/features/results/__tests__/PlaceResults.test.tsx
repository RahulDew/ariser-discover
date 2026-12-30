import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { PlaceResults } from "../PlaceResults";

describe("PlaceResults", () => {
  it("renders NoData when places array is empty", () => {
    render(<PlaceResults data={{ places: [] }} cardVariants={{}} resultType="maps" />);
    expect(screen.getByText(/No Map Results Available/i)).toBeInTheDocument();
  });

  it("renders place details without empty labels for omitted fields and creates safe external links", () => {
    render(
      <PlaceResults
        data={{
          places: [
            {
              title: "Ariser Roasters",
              address: "100 Main St, Kyoto",
              latitude: 35.0116,
              longitude: 135.7681,
              rating: 4.8,
              ratingCount: 320,
              priceLevel: "$$",
              category: "Cafe",
              website: "https://roasters.example.com",
              placeId: "ChIJxyz",
            },
            {
              title: "Minimal Spot",
            },
          ],
        }}
        cardVariants={{}}
        resultType="places"
      />
    );

    expect(screen.getByText("Ariser Roasters")).toBeInTheDocument();
    expect(screen.getByText("4.8")).toBeInTheDocument();
    expect(screen.getByText("(320)")).toBeInTheDocument();
    expect(screen.getByText("Cafe")).toBeInTheDocument();
    expect(screen.getByText("$$")).toBeInTheDocument();

    const directionsLinks = screen.getAllByRole("link", { name: /Directions/i });
    expect(directionsLinks[0]).toHaveAttribute("rel", "noopener noreferrer");
    expect(directionsLinks[0].getAttribute("href")).toContain("api=1");
    expect(directionsLinks[0].getAttribute("href")).toContain("query=35.0116%2C135.7681");
    expect(directionsLinks[0].getAttribute("href")).toContain("query_place_id=ChIJxyz");

    const appleLinks = screen.getAllByRole("link", { name: /Apple Maps/i });
    expect(appleLinks[0]).toHaveAttribute("rel", "noopener noreferrer");
    expect(appleLinks[0].getAttribute("href")).toContain("maps.apple.com");

    expect(screen.getByRole("link", { name: /Website/i })).toHaveAttribute(
      "href",
      "https://roasters.example.com"
    );
    expect(screen.getByText("Minimal Spot")).toBeInTheDocument();
    expect(screen.queryByText(/undefined/i)).not.toBeInTheDocument();
  });
});
