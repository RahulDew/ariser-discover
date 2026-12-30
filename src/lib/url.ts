const SAFE_HTTP_PROTOCOLS = new Set(["http:", "https:"]);

/** Restrict external URLs strictly to http(s) schemes so javascript:/data: links are neutralized. */
export function sanitizeHttpUrl(raw?: string | null): string | undefined {
  if (!raw || typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    return SAFE_HTTP_PROTOCOLS.has(parsed.protocol) ? parsed.toString() : undefined;
  } catch {
    return undefined;
  }
}

/** Extract normalized lowercase hostname without leading www. for favicons and domain labels. */
export function getHostname(raw?: string | null): string {
  if (!raw || typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";
  try {
    const normalized = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    return new URL(normalized).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return trimmed.replace(/^www\./, "").split("/")[0].toLowerCase();
  }
}

/** Detect valid HTTP(S) URLs or domain-like targets (while avoiding numeric decimals like v19.2). */
export function isLikelyUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (/^https?:\/\/\S+$/i.test(trimmed)) return true;
  if (trimmed.includes(" ")) return false;
  return /^([a-z0-9-]+\.)+[a-z]{2,}(\/\S*)?$/i.test(trimmed);
}
