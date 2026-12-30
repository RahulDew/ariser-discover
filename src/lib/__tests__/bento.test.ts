import { describe, it, expect } from "vitest";
import {
  parseValidDimensions,
  getImageBentoVariant,
  getImageBentoSpanClasses,
  getVideoBentoVariant,
  getVideoBentoSpanClasses,
  buildStableResultKeys,
} from "../bento";

describe("bento layout utilities", () => {
  it("validates positive numeric dimensions before computing ratios", () => {
    expect(parseValidDimensions(undefined, 600)).toBeNull();
    expect(parseValidDimensions(0, 600)).toBeNull();
    expect(parseValidDimensions(-200, 600)).toBeNull();
    expect(parseValidDimensions(Number.NaN, 600)).toBeNull();

    const valid = parseValidDimensions(1600, 900);
    expect(valid).not.toBeNull();
    expect(valid?.ratio).toBeCloseTo(16 / 9);
  });

  it("assigns deterministic Bento variants and clamped responsive span classes", () => {
    expect(
      getImageBentoVariant({ imageWidth: 1200, imageHeight: 900 }, 0)
    ).toBe("featured");
    expect(
      getImageBentoVariant({ imageWidth: 1600, imageHeight: 800 }, 1)
    ).toBe("wide");
    expect(
      getImageBentoVariant({ imageWidth: 600, imageHeight: 1000 }, 1)
    ).toBe("tall");

    expect(getImageBentoSpanClasses("featured")).toBe("col-span-2 row-span-2");
    expect(getImageBentoSpanClasses("wide")).toContain("sm:col-span-2");
    expect(getImageBentoSpanClasses("tall")).toBe("col-span-1 row-span-2");
    expect(getImageBentoSpanClasses("standard")).toBe("col-span-1 row-span-1");

    expect(getVideoBentoSpanClasses(getVideoBentoVariant(0))).toContain(
      "sm:col-span-2"
    );
  });

  it("produces unique stable keys even with duplicate link + imageUrl entries", () => {
    const keys = buildStableResultKeys(
      [
        { link: "https://a.com", imageUrl: "https://img/1.jpg" },
        { link: "https://a.com", imageUrl: "https://img/1.jpg" },
        { link: "https://b.com", imageUrl: "https://img/2.jpg" },
      ],
      (x) => `${x.link}|${x.imageUrl}`
    );

    expect(keys).toEqual([
      "https://a.com|https://img/1.jpg",
      "https://a.com|https://img/1.jpg#1",
      "https://b.com|https://img/2.jpg",
    ]);
  });
});
