export interface PlaceResult {
  position?: number;
  title?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  rating?: number;
  ratingCount?: number;
  category?: string;
  priceLevel?: string;
  phoneNumber?: string;
  website?: string;
  thumbnailUrl?: string;
  thumbnail?: string;
  openingHours?: Record<string, string> | string;
  hours?: string;
  placeId?: string;
  cid?: string;
}

export function hasValidCoordinates(
  latitude?: number | null,
  longitude?: number | null
): boolean {
  if (
    typeof latitude !== "number" ||
    typeof longitude !== "number" ||
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude)
  ) {
    return false;
  }
  if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
    return false;
  }
  if (latitude === 0 && longitude === 0) {
    return false;
  }
  return true;
}

/**
 * Build a Google Maps universal URL using URLSearchParams (`api=1` and
 * `query=lat,lng`, falling back to title + address, and attaching `query_place_id`
 * when a valid placeId is present).
 */
export function buildGoogleMapsDirectionsUrl(place: PlaceResult): string {
  const params = new URLSearchParams({ api: "1" });

  if (hasValidCoordinates(place.latitude, place.longitude)) {
    params.set("query", `${place.latitude},${place.longitude}`);
  } else {
    const textQuery = [place.title, place.address].filter(Boolean).join(" ").trim();
    params.set("query", textQuery || "Place");
  }

  if (typeof place.placeId === "string" && place.placeId.trim().length > 0) {
    params.set("query_place_id", place.placeId.trim());
  }

  return `https://www.google.com/maps/search/?${params.toString()}`;
}

/**
 * Build an Apple Maps universal URL with coordinates + label or text fallback.
 */
export function buildAppleMapsUrl(place: PlaceResult): string {
  const params = new URLSearchParams();
  const label = place.title?.trim() || place.address?.trim() || "Destination";

  if (hasValidCoordinates(place.latitude, place.longitude)) {
    params.set("ll", `${place.latitude},${place.longitude}`);
    params.set("q", label);
  } else {
    const textQuery = [place.title, place.address].filter(Boolean).join(" ").trim();
    params.set("q", textQuery || "Destination");
  }

  return `https://maps.apple.com/?${params.toString()}`;
}

export function formatMapsLlParam(
  latitude?: number,
  longitude?: number,
  zoom = 14
): string | undefined {
  if (!hasValidCoordinates(latitude, longitude)) return undefined;
  return `@${latitude},${longitude},${zoom}z`;
}

export function extractMapsViewportLl(data: any): string | undefined {
  if (!data || typeof data !== "object") return undefined;
  const paramLl = data?.searchParameters?.ll;
  if (typeof paramLl === "string" && paramLl.trim().startsWith("@")) {
    return paramLl.trim();
  }
  const firstPlace = Array.isArray(data?.places) ? data.places[0] : undefined;
  if (firstPlace) {
    return formatMapsLlParam(firstPlace.latitude, firstPlace.longitude);
  }
  return undefined;
}
