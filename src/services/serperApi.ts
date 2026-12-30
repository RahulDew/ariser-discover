const SERPER_BASE_URL = "https://google.serper.dev";

export interface SerperExtraOptions {
  location?: string;
  ll?: string;
}

/**
 * Construct an endpoint-aware Serper request body for standard search, media,
 * maps, and places endpoints.
 */
export function buildSerperRequestPayload(
  q: string,
  type = "search",
  page = 1,
  hl = "en",
  gl = "us",
  tbs = "anytime",
  options?: SerperExtraOptions
): Record<string, unknown> {
  if (type === "places") {
    const payload: Record<string, unknown> = { q, hl, gl };
    if (options?.location?.trim()) payload.location = options.location.trim();
    return payload;
  }

  if (type === "maps") {
    const payload: Record<string, unknown> = { q, hl, gl };
    if (options?.location?.trim()) payload.location = options.location.trim();
    if (options?.ll?.trim()) payload.ll = options.ll.trim();
    if (page > 1) payload.page = page;
    return payload;
  }

  const tbsValue =
    tbs === "24h"
      ? "qdr:d"
      : tbs === "week"
      ? "qdr:w"
      : tbs === "month"
      ? "qdr:m"
      : tbs === "year"
      ? "qdr:y"
      : undefined;

  return {
    q,
    num: 10,
    page,
    hl,
    gl,
    ...(tbsValue ? { tbs: tbsValue } : {}),
  };
}

/**
 * Perform a Google Search query using Serper.dev.
 * Supports localization, maps/places payloads, and concurrent batch requests.
 */
export const fetchSerperResults = async (
  q: string,
  type = "search",
  page = 1,
  hl = "en",
  gl = "us",
  tbs = "anytime",
  batch = false,
  options?: SerperExtraOptions
) => {
  const apiKey = import.meta.env.VITE_SERPER_KEY;

  if (!apiKey) {
    throw new Error("Serper API Key is not configured. Please add VITE_SERPER_KEY to your .env file.");
  }

  const queries = batch
    ? q.split(/,|\n/).map((s) => s.trim()).filter(Boolean)
    : [q];

  const activeQueries = queries.length > 0 ? queries : [q];
  const endpoint = `${SERPER_BASE_URL}/${type === "search" ? "search" : type}`;

  const payload = batch
    ? activeQueries.map((query) =>
        buildSerperRequestPayload(query, type, page, hl, gl, tbs, options)
      )
    : buildSerperRequestPayload(q, type, page, hl, gl, tbs, options);

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "X-API-KEY": apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    if (response.status === 403 || response.status === 429) {
      throw new Error("QUOTA_EXCEEDED");
    }
    throw new Error(`API error: ${response.status} ${response.statusText}`);
  }

  return response.json();
};

export interface SerperWebpageResponse {
  url?: string;
  title?: string;
  text?: string;
  markdown?: string;
  metadata?: Record<string, string>;
  jsonld?: unknown;
  credits?: number;
}

/**
 * Scrape a URL using Serper's /webpage endpoint with Markdown, metadata, and JSON-LD enabled.
 */
export const fetchSerperWebpage = async (
  url: string
): Promise<SerperWebpageResponse> => {
  const apiKey = import.meta.env.VITE_SERPER_KEY;

  if (!apiKey) {
    throw new Error("Serper API Key is not configured.");
  }

  const response = await fetch(`${SERPER_BASE_URL}/webpage`, {
    method: "POST",
    headers: {
      "X-API-KEY": apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ url, includeMarkdown: true }),
  });

  if (!response.ok) {
    if (response.status === 403 || response.status === 429) {
      throw new Error("QUOTA_EXCEEDED");
    }
    throw new Error(`Webpage scrape failed: ${response.status} ${response.statusText}`);
  }

  return response.json();
};
