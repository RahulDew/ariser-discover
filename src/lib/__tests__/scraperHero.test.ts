import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { normalizeScrapeUrl, resolveScrapeHero, extractStructuredFacts } from "../scraperHero";
import { fetchSerperWebpage } from "../../services/serperApi";

describe("scraperHero & Serper webpage client", () => {
  beforeEach(() => {
    vi.stubEnv("VITE_SERPER_KEY", "test-serper-key");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("sends includeMarkdown: true in fetchSerperWebpage requests", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ markdown: "# Hello", text: "Hello", credits: 2 }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const res = await fetchSerperWebpage("https://example.com/article");
    expect(res.credits).toBe(2);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://google.serper.dev/webpage",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ url: "https://example.com/article", includeMarkdown: true }),
      })
    );
  });

  it("normalizes bare domains and picks richest page title, description, and portrait flag", () => {
    expect(normalizeScrapeUrl("en.wikipedia.org/wiki/Thor")).toBe("https://en.wikipedia.org/wiki/Thor");

    const hero = resolveScrapeHero(
      {
        metadata: {
          title: "IMDb, an Amazon company",
          "og:title": "Thor (2011) ⭐ 7.0 | Action, Fantasy",
          "og:description": "1h 55m | PG-13",
          description: "Thor: Directed by Kenneth Branagh. With Chris Hemsworth and Anthony Hopkins.",
          "og:site_name": "IMDb",
          "og:image": "https://example.com/poster.jpg",
          "og:image:width": "812",
          "og:image:height": "1200",
        },
      },
      "https://www.imdb.com/title/tt0800369/"
    );

    expect(hero.title).toBe("Thor (2011) ⭐ 7.0 | Action, Fantasy");
    expect(hero.description).toContain("Kenneth Branagh");
    expect(hero.quickBadge).toBe("1h 55m | PG-13");
    expect(hero.isPortrait).toBe(true);
  });

  it("parses Schema.org JSON-LD entities into readable structured facts", () => {
    const facts = extractStructuredFacts({
      "@type": "Movie",
      director: { "@type": "Person", name: "Kenneth Branagh" },
      publisher: { "@type": "Organization", name: "Marvel Studios" },
      datePublished: "2011-05-02T00:00:00Z",
      aggregateRating: { ratingValue: "7.0", bestRating: "10", ratingCount: 910000 },
      review: {
        author: { name: "Critic" },
        name: "Mythic scale",
        reviewBody: "Branagh brings Shakespearean weight to Asgard.",
      },
    });

    expect(facts?.entityTypes).toEqual(["Movie"]);
    expect(facts?.authors).toContain("Kenneth Branagh");
    expect(facts?.rating?.value).toBe("7.0");
    expect(facts?.review?.headline).toBe("Mythic scale");
  });
});
