import { describe, it, expect } from "vitest";
import {
  buildGoogleMapsDirectionsUrl,
  buildAppleMapsUrl,
  extractMapsViewportLl,
  hasValidCoordinates,
} from "../maps";
import { buildSerperRequestPayload } from "../../services/serperApi";

describe("maps utilities and Serper endpoint payloads", () => {
  it("builds Google Maps universal URLs with coordinates + placeId and falls back cleanly", () => {
    const withCoords = buildGoogleMapsDirectionsUrl({
      title: "Blue Bottle Coffee",
      address: "66 Mint St, San Francisco, CA",
      latitude: 37.7825,
      longitude: -122.4069,
      placeId: "ChIJ123abc",
    });

    const parsed = new URL(withCoords);
    expect(parsed.origin + parsed.pathname).toBe("https://www.google.com/maps/search/");
    expect(parsed.searchParams.get("api")).toBe("1");
    expect(parsed.searchParams.get("query")).toBe("37.7825,-122.4069");
    expect(parsed.searchParams.get("query_place_id")).toBe("ChIJ123abc");

    const fallback = buildGoogleMapsDirectionsUrl({
      title: "Local Bakery",
      address: "Austin, TX",
      latitude: 0,
      longitude: 0,
    });
    const parsedFallback = new URL(fallback);
    expect(parsedFallback.searchParams.get("api")).toBe("1");
    expect(parsedFallback.searchParams.get("query")).toBe("Local Bakery Austin, TX");
    expect(parsedFallback.searchParams.get("query_place_id")).toBeNull();
  });

  it("builds Apple Maps URLs with coordinates or text fallback", () => {
    expect(hasValidCoordinates(35.0116, 135.7681)).toBe(true);
    expect(hasValidCoordinates(95, 10)).toBe(false);

    const url = new URL(
      buildAppleMapsUrl({
        title: "Kyoto Cafe",
        latitude: 35.0116,
        longitude: 135.7681,
      })
    );
    expect(url.searchParams.get("ll")).toBe("35.0116,135.7681");
    expect(url.searchParams.get("q")).toBe("Kyoto Cafe");
  });

  it("omits unsupported tbs/num fields on places and maps endpoints and extracts ll anchor", () => {
    const placesPayload = buildSerperRequestPayload("coffee", "places", 2, "en", "us", "24h", {
      location: "Austin, TX",
    });
    expect(placesPayload).toEqual({ q: "coffee", hl: "en", gl: "us", location: "Austin, TX" });

    const mapsPayload = buildSerperRequestPayload("coffee", "maps", 2, "en", "us", "week", {
      ll: "@30.26,-97.74,14z",
    });
    expect(mapsPayload).toEqual({
      q: "coffee",
      hl: "en",
      gl: "us",
      ll: "@30.26,-97.74,14z",
      page: 2,
    });

    expect(
      extractMapsViewportLl({ places: [{ latitude: 30.26, longitude: -97.74 }] })
    ).toBe("@30.26,-97.74,14z");
  });
});
