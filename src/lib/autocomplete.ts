/**
 * Fetch search suggestions by combining local search history matches with
 * CORS-enabled Wikipedia OpenSearch suggestions (avoiding blocked endpoints).
 */
export async function fetchAutocompleteSuggestions(
  rawQuery: string,
  searchHistory: string[] = [],
  signal?: AbortSignal
): Promise<string[]> {
  const query = rawQuery.trim();
  if (!query) return [];

  const lower = query.toLowerCase();
  const seen = new Set<string>();
  const combined: string[] = [];

  const pushUnique = (candidate: string) => {
    const clean = candidate.trim();
    if (!clean) return;
    const key = clean.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    combined.push(clean);
  };

  for (const item of searchHistory) {
    if (item.toLowerCase().includes(lower)) {
      pushUnique(item);
    }
    if (combined.length >= 4) break;
  }

  try {
    const res = await fetch(
      `https://en.wikipedia.org/w/api.php?action=opensearch&limit=7&namespace=0&format=json&origin=*&search=${encodeURIComponent(query)}`,
      { signal }
    );
    if (res.ok) {
      const payload = await res.json();
      if (Array.isArray(payload?.[1])) {
        for (const title of payload[1]) {
          if (typeof title === "string") pushUnique(title);
          if (combined.length >= 7) break;
        }
      }
    }
  } catch {
    // Ignore abort errors or offline network restrictions gracefully
  }

  return combined.slice(0, 7);
}
