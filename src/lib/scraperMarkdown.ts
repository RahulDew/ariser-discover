import type { SerperWebpageResponse } from "../services/serperApi";
import { getHostname, normalizeScrapeUrl, stripMarkdownInline } from "./scraperHero";

export interface OutlineHeading {
  id: string;
  level: 1 | 2 | 3;
  text: string;
}

export interface ExtractedLink {
  label: string;
  href: string;
  domain: string;
  isExternal: boolean;
}

export interface ExtractedMediaImage {
  src: string;
  alt: string;
}

export interface ReaderStats {
  wordCount: number;
  readTimeMins: number;
  headingCount: number;
  linkCount: number;
  imageCount: number;
  tableCount: number;
}

/** Generate unique heading anchor IDs consistently across TOC and Markdown components. */
export function assignHeadingId(text: string, seenIds: Map<string, number>): string {
  const base =
    text
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .slice(0, 64) || "section";
  const count = (seenIds.get(base) ?? 0) + 1;
  seenIds.set(base, count);
  return count === 1 ? base : `${base}-${count}`;
}

/** Extract ordered H1-H3 headings outside fenced code blocks for Table of Contents navigation. */
export function parseMarkdownOutline(markdown?: string): OutlineHeading[] {
  if (!markdown) return [];
  const headings: OutlineHeading[] = [];
  const seenIds = new Map<string, number>();
  let inCodeFence = false;

  for (const rawLine of markdown.split("\n")) {
    const line = rawLine.trim();
    if (/^```/.test(line)) {
      inCodeFence = !inCodeFence;
      continue;
    }
    if (inCodeFence) continue;
    const match = line.match(/^(#{1,3})\s+(.+)$/);
    if (!match) continue;
    const level = match[1].length as 1 | 2 | 3;
    const cleanText = stripMarkdownInline(match[2]).replace(/\s+#+\s*$/, "").trim();
    if (!cleanText || cleanText.length < 2 || cleanText.length > 110) continue;

    headings.push({
      id: assignHeadingId(cleanText, seenIds),
      level,
      text: cleanText,
    });
  }

  return headings;
}

/** Extract deduplicated meaningful HTTP(S) links from Markdown, skipping image badges and footnote markers. */
export function extractMarkdownLinks(markdown: string | undefined, baseUrl: string): ExtractedLink[] {
  if (!markdown) return [];
  const normalizedBase = normalizeScrapeUrl(baseUrl);
  const baseHost = getHostname(normalizedBase);
  const seen = new Set<string>();
  const results: ExtractedLink[] = [];

  const linkRegex = /(?<!!)\[([^\]]+?)\]\(([^\s)"]+)(?:\s+"[^"]*")?\)/g;
  let match: RegExpExecArray | null;
  while ((match = linkRegex.exec(markdown)) !== null) {
    if (match[1].includes("![")) continue;
    const rawLabel = stripMarkdownInline(match[1]);
    let resolvedHref = match[2].replace(/&amp;/g, "&");
    if (!rawLabel || rawLabel.length < 2 || /^(\[\d+\]|\d+|edit)$/i.test(rawLabel)) continue;

    try {
      const parsed = new URL(resolvedHref, normalizedBase);
      if (parsed.hash && parsed.pathname === new URL(normalizedBase).pathname && !parsed.search) {
        continue;
      }
      resolvedHref = parsed.toString();
    } catch {
      continue;
    }

    if (!/^https?:\/\//i.test(resolvedHref) || seen.has(resolvedHref)) continue;
    seen.add(resolvedHref);

    const domain = getHostname(resolvedHref);
    results.push({
      label: rawLabel.slice(0, 90),
      href: resolvedHref,
      domain,
      isExternal: domain !== baseHost && !domain.endsWith(`.${baseHost}`),
    });
  }

  return results;
}

/** Extract unique non-SVG HTTP(S) image URLs referenced inside Markdown content. */
export function extractMarkdownImages(
  markdown: string | undefined,
  baseUrl: string,
  heroImageUrl?: string
): ExtractedMediaImage[] {
  if (!markdown) return [];
  const normalizedBase = normalizeScrapeUrl(baseUrl);
  const seen = new Set<string>(heroImageUrl ? [heroImageUrl] : []);
  const images: ExtractedMediaImage[] = [];

  const imgRegex = /!\[([^\]]*)\]\(([^\s)"]+)(?:\s+"[^"]*")?\)/g;
  let match: RegExpExecArray | null;
  while ((match = imgRegex.exec(markdown)) !== null) {
    const alt = match[1]?.trim() || "Extracted webpage visual";
    let src = match[2].replace(/&amp;/g, "&");
    if (src.startsWith("data:") || /\.svg(\?|$)/i.test(src)) continue;
    try {
      src = new URL(src, normalizedBase).toString();
    } catch {
      continue;
    }
    if (!/^https?:\/\//i.test(src) || seen.has(src)) continue;
    seen.add(src);
    images.push({ src, alt });
    if (images.length >= 24) break;
  }

  return images;
}

/** Derive crisp key insights directly from prose paragraphs, stripping citations and cookie boilerplate. */
export function extractKeyInsights(
  data: SerperWebpageResponse | undefined,
  heroDescription: string
): string[] {
  const sourceText = data?.markdown || data?.text || "";
  if (!sourceText) return [];

  const candidates = sourceText
    .split(/\n{2,}|\n/)
    .map((line) =>
      stripMarkdownInline(line)
        .replace(/\s*\[\s*\d+\s*\]/g, "")
        .replace(/\s{2,}/g, " ")
        .trim()
    )
    .filter((line) => {
      if (line.length < 55 || line.length > 360) return false;
      if (/^(#|[-=*|]{3,}|A (demonstration|screenshot|photo|diagram|graphic|image))/i.test(line)) {
        return false;
      }
      if (/cookie|privacy policy|accept all|sign in to|subscribe now|javascript is disabled/i.test(line)) {
        return false;
      }
      if (heroDescription && line.toLowerCase().includes(heroDescription.toLowerCase().slice(0, 40))) {
        return false;
      }
      return /[.!?]["”']?$/.test(line) && line.split(/\s+/).length >= 9;
    });

  return Array.from(new Set(candidates)).slice(0, 3);
}

/** Compute accurate reading time, word count, and structural density counts. */
export function computeReaderStats(
  data: SerperWebpageResponse | undefined,
  headingCount: number,
  linkCount: number,
  imageCount: number
): ReaderStats {
  const body = data?.text || stripMarkdownInline(data?.markdown || "");
  const words = body.trim() ? body.trim().split(/\s+/).length : 0;
  const tableMatches = data?.markdown?.match(/^\s*\|[\s:-]+\|/gm);
  return {
    wordCount: words,
    readTimeMins: Math.max(1, Math.round(words / 210)),
    headingCount,
    linkCount,
    imageCount,
    tableCount: tableMatches ? tableMatches.length : 0,
  };
}
