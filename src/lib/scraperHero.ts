import type { SerperWebpageResponse } from "../services/serperApi";

export interface ScrapeHeroInfo {
  title: string;
  description: string;
  quickBadge: string;
  siteName: string;
  pageUrl: string;
  domain: string;
  imageUrl: string;
  imageAlt: string;
  isPortrait: boolean;
  imageWidth?: number;
  imageHeight?: number;
}

export interface StructuredFacts {
  entityTypes: string[];
  authors: string[];
  publisher?: string;
  publishedDate?: string;
  modifiedDate?: string;
  rating?: { value: string; best?: string; count?: number };
  priceLabel?: string;
  attributes: Array<{ label: string; value: string }>;
  review?: { author?: string; headline?: string; body: string; date?: string };
}

/** Normalize user-entered URL strings cleanly with an explicit https scheme fallback. */
export function normalizeScrapeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

/** Remove inline Markdown formatting while preserving plain readable labels. */
export function stripMarkdownInline(input: string): string {
  return input
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[`*_~]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function getHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function formatIsoDate(raw?: string): string | undefined {
  if (!raw || typeof raw !== "string") return undefined;
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return undefined;
  return parsed.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

function extractNames(val: unknown): string[] {
  if (!val) return [];
  if (typeof val === "string") return [val.trim()].filter(Boolean);
  if (Array.isArray(val)) return val.flatMap(extractNames);
  if (typeof val === "object" && "name" in val && typeof (val as any).name === "string") {
    return [(val as any).name.trim()].filter(Boolean);
  }
  return [];
}

function flattenJsonLdEntities(jsonld: unknown): Record<string, any>[] {
  if (!jsonld) return [];
  if (Array.isArray(jsonld)) return jsonld.flatMap(flattenJsonLdEntities);
  if (typeof jsonld !== "object") return [];
  const obj = jsonld as Record<string, any>;
  if (Array.isArray(obj["@graph"])) return obj["@graph"].flatMap(flattenJsonLdEntities);
  return [obj];
}

/** Resolve best available title, synopsis, quick subtitle badge, and hero image geometry. */
export function resolveScrapeHero(
  data: SerperWebpageResponse | undefined,
  fallbackUrl: string
): ScrapeHeroInfo {
  const normalizedFallback = normalizeScrapeUrl(fallbackUrl);
  const meta = data?.metadata || {};
  const pageUrl = meta["og:url"] || data?.url || normalizedFallback;
  const domain = getHostname(pageUrl || normalizedFallback);
  const primary = flattenJsonLdEntities(data?.jsonld)[0] || {};
  const h1Match = data?.markdown?.match(/^#\s+(.+)$/m);
  const h1Clean = h1Match ? stripMarkdownInline(h1Match[1]) : "";

  const candidates = [
    data?.title,
    meta["og:title"],
    meta["twitter:title"],
    typeof primary.headline === "string" ? primary.headline : "",
    typeof primary.name === "string" ? primary.name : "",
    h1Clean,
    meta["title"],
  ]
    .map((c) => (typeof c === "string" ? c.trim() : ""))
    .filter(Boolean);

  const descCandidates = [
    meta["description"],
    meta["og:description"],
    meta["twitter:description"],
    typeof primary.description === "string" ? primary.description : "",
  ]
    .map((d) => (typeof d === "string" ? d.trim() : ""))
    .filter(Boolean);

  // Pick richest unique description instead of truncated social taglines like "1h 55m | PG-13"
  const description = descCandidates.reduce((best, cur) => (cur.length > best.length ? cur : best), "");
  const ogDesc = meta["og:description"]?.trim() || "";
  const quickBadge = ogDesc && description && ogDesc !== description && ogDesc.length <= 42 ? ogDesc : "";

  const rawImg =
    meta["og:image"] ||
    meta["twitter:image"] ||
    (typeof primary.image === "string"
      ? primary.image
      : Array.isArray(primary.image) && typeof primary.image[0] === "string"
      ? primary.image[0]
      : primary.image?.url || "");

  const w = Number(meta["og:image:width"]);
  const h = Number(meta["og:image:height"]);
  const imageWidth = Number.isFinite(w) && w > 0 ? w : undefined;
  const imageHeight = Number.isFinite(h) && h > 0 ? h : undefined;

  return {
    title: candidates[0] || domain,
    description,
    quickBadge,
    siteName: meta["og:site_name"]?.trim() || domain,
    pageUrl,
    domain,
    imageUrl: typeof rawImg === "string" ? rawImg.trim() : "",
    imageAlt: meta["og:image:alt"]?.trim() || candidates[0] || domain,
    isPortrait: Boolean(imageWidth && imageHeight && imageHeight >= imageWidth),
    imageWidth,
    imageHeight,
  };
}

/** Convert Serper JSON-LD entities into readable Schema.org structured attribute cards. */
export function extractStructuredFacts(jsonld: unknown): StructuredFacts | null {
  const entities = flattenJsonLdEntities(jsonld);
  if (entities.length === 0) return null;

  const entityTypes = Array.from(
    new Set(
      entities.flatMap((e) => (Array.isArray(e["@type"]) ? e["@type"] : e["@type"] ? [String(e["@type"])] : []))
    )
  ).slice(0, 4);

  const primary = entities[0];
  const authors = Array.from(
    new Set([...extractNames(primary.author), ...extractNames(primary.director), ...extractNames(primary.creator)])
  ).slice(0, 4);

  const publisher = extractNames(primary.publisher || primary.brand)[0];
  const publishedDate = formatIsoDate(primary.datePublished || primary.dateCreated);
  const modifiedDate = formatIsoDate(primary.dateModified);

  const agg = primary.aggregateRating;
  const rating =
    agg && (agg.ratingValue || agg.score)
      ? {
          value: String(agg.ratingValue ?? agg.score),
          best: agg.bestRating ? String(agg.bestRating) : undefined,
          count: Number(agg.ratingCount || agg.reviewCount) || undefined,
        }
      : undefined;

  const offers = Array.isArray(primary.offers) ? primary.offers[0] : primary.offers;
  const priceLabel =
    offers?.price !== undefined ? `${offers.priceCurrency ? `${offers.priceCurrency} ` : ""}${offers.price}` : undefined;

  const attributes: Array<{ label: string; value: string }> = [];
  const pushAttr = (label: string, raw: unknown) => {
    const names = extractNames(raw);
    const val = names.length > 0 ? names.join(", ") : typeof raw === "string" ? raw.trim() : "";
    if (val) attributes.push({ label, value: val });
  };

  if (primary.genre) pushAttr("Genre", Array.isArray(primary.genre) ? primary.genre.join(", ") : primary.genre);
  if (primary.actor) pushAttr("Cast", extractNames(primary.actor).slice(0, 4).join(", "));
  if (primary.director) pushAttr("Director", primary.director);
  if (primary.inLanguage) pushAttr("Language", primary.inLanguage);
  if (primary.keywords && typeof primary.keywords === "string") {
    pushAttr("Keywords", primary.keywords.split(",").slice(0, 5).map((s) => s.trim()).join(", "));
  }
  if (typeof primary.sameAs === "string" && primary.sameAs.startsWith("http")) {
    attributes.push({ label: "Reference", value: primary.sameAs });
  }

  const rawReview = Array.isArray(primary.review) ? primary.review[0] : primary.review;
  const review =
    rawReview && typeof rawReview.reviewBody === "string" && rawReview.reviewBody.trim()
      ? {
          author: extractNames(rawReview.author)[0],
          headline: typeof rawReview.name === "string" ? rawReview.name.trim() : undefined,
          body: rawReview.reviewBody.trim(),
          date: formatIsoDate(rawReview.dateCreated || rawReview.datePublished),
        }
      : undefined;

  if (
    entityTypes.length === 0 &&
    authors.length === 0 &&
    !publisher &&
    !publishedDate &&
    !rating &&
    attributes.length === 0 &&
    !review
  ) {
    return null;
  }

  return { entityTypes, authors, publisher, publishedDate, modifiedDate, rating, priceLabel, attributes, review };
}
