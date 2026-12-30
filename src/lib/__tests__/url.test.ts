import { describe, it, expect } from "vitest";
import { getHostname, isLikelyUrl, sanitizeHttpUrl } from "../url";

describe("url safety & domain utilities", () => {
  it("allows http/https URLs and rejects javascript:, data:, and empty inputs", () => {
    expect(sanitizeHttpUrl("https://example.com/path?a=1")).toBe("https://example.com/path?a=1");
    expect(sanitizeHttpUrl("http://example.com")).toBe("http://example.com/");
    expect(sanitizeHttpUrl("javascript:alert(1)")).toBeUndefined();
    expect(sanitizeHttpUrl("data:text/html,<script>alert(1)</script>")).toBeUndefined();
    expect(sanitizeHttpUrl("   ")).toBeUndefined();
    expect(sanitizeHttpUrl(null)).toBeUndefined();
  });

  it("extracts normalized hostnames cleanly across full URLs and bare domains", () => {
    expect(getHostname("https://www.IMDb.com/title/tt0800369/")).toBe("imdb.com");
    expect(getHostname("en.wikipedia.org/wiki/Thor")).toBe("en.wikipedia.org");
    expect(getHostname("")).toBe("");
  });

  it("distinguishes real domains from numeric version strings", () => {
    expect(isLikelyUrl("https://react.dev/blog")).toBe(true);
    expect(isLikelyUrl("apple.com")).toBe(true);
    expect(isLikelyUrl("en.wikipedia.org/wiki/Thor")).toBe(true);
    expect(isLikelyUrl("v19.2")).toBe(false);
    expect(isLikelyUrl("thor movie")).toBe(false);
  });
});
