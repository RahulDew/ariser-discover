import { describe, it, expect } from "vitest";
import {
  parseMarkdownOutline,
  extractMarkdownLinks,
  extractMarkdownImages,
  extractKeyInsights,
  computeReaderStats,
} from "../scraperMarkdown";

describe("scraperMarkdown extractors", () => {
  it("builds unique heading outline IDs while ignoring headings inside code blocks", () => {
    const md = [
      "# Main Title",
      "## Cast",
      "## [Cast](https://example.com/cast)",
      "```md",
      "# Code Sample Heading",
      "```",
    ].join("\n");

    const outline = parseMarkdownOutline(md);
    expect(outline).toEqual([
      { id: "main-title", level: 1, text: "Main Title" },
      { id: "cast", level: 2, text: "Cast" },
      { id: "cast-2", level: 2, text: "Cast" },
    ]);
  });

  it("extracts meaningful relative and external links while filtering citation markers and image wrappers", () => {
    const md = [
      "[![Poster](https://img.example.com/poster.jpg)](https://example.com/poster)",
      "Check [Kenneth Branagh](/wiki/Kenneth_Branagh) and [IMDb](https://www.imdb.com/title/tt0800369/) [1](https://example.com/ref1).",
      "![Diagram](https://img.example.com/diagram.png)",
      "![Logo](https://img.example.com/logo.svg)",
    ].join("\n");

    const links = extractMarkdownLinks(md, "https://en.wikipedia.org/wiki/Thor");
    expect(links.map((l) => l.href)).toEqual([
      "https://en.wikipedia.org/wiki/Kenneth_Branagh",
      "https://www.imdb.com/title/tt0800369/",
    ]);
    expect(links[0].isExternal).toBe(false);
    expect(links[1].isExternal).toBe(true);

    const images = extractMarkdownImages(md, "https://en.wikipedia.org/wiki/Thor", "https://img.example.com/poster.jpg");
    expect(images).toEqual([{ src: "https://img.example.com/diagram.png", alt: "Diagram" }]);
  });

  it("extracts clean prose insights and reader statistics from scraped markdown and text", () => {
    const md = [
      "Please accept all cookies to continue browsing.",
      "| Field | Value |",
      "| --- | --- |",
      "The film centers on Thor learning humility after being cast down from Asgard to New Mexico [1].",
    ].join("\n\n");

    const insights = extractKeyInsights({ markdown: md }, "");
    expect(insights).toEqual([
      "The film centers on Thor learning humility after being cast down from Asgard to New Mexico.",
    ]);

    const stats = computeReaderStats({ markdown: md }, 1, 2, 1);
    expect(stats.tableCount).toBe(1);
    expect(stats.wordCount).toBeGreaterThan(15);
  });
});
