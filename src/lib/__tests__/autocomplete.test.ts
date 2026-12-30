import { describe, it, expect, vi, afterEach } from "vitest";
import { fetchAutocompleteSuggestions } from "../autocomplete";

describe("fetchAutocompleteSuggestions", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("prioritizes matching search history and merges deduplicated Wikipedia suggestions", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ["thor", ["Thor", "Thor (film)", "Thor: Ragnarok"]],
      })
    );

    const results = await fetchAutocompleteSuggestions("thor", [
      "Thor: Love and Thunder",
      "kyoto in spring",
      "thor",
    ]);

    expect(results).toEqual([
      "Thor: Love and Thunder",
      "thor",
      "Thor (film)",
      "Thor: Ragnarok",
    ]);
  });

  it("returns local history matches gracefully when network fetch fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Offline")));
    const results = await fetchAutocompleteSuggestions("kyoto", ["kyoto in spring"]);
    expect(results).toEqual(["kyoto in spring"]);
  });
});
