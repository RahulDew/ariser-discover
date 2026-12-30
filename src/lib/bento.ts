export type BentoVariant = "featured" | "wide" | "tall" | "standard";

export interface DimensionsResult {
  width: number;
  height: number;
  ratio: number;
}

/**
 * Validate raw width/height metadata before computing aspect ratios.
 */
export function parseValidDimensions(
  width?: number | null,
  height?: number | null
): DimensionsResult | null {
  if (
    typeof width !== "number" ||
    typeof height !== "number" ||
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width <= 0 ||
    height <= 0
  ) {
    return null;
  }

  return {
    width,
    height,
    ratio: width / height,
  };
}

const IMAGE_FALLBACK_PATTERN: BentoVariant[] = [
  "featured",
  "standard",
  "tall",
  "standard",
  "wide",
  "standard",
  "tall",
  "standard",
  "wide",
  "standard",
];

/**
 * Determine a deterministic Bento card variant for an image result based on
 * validated aspect ratio and editorial cadence.
 */
export function getImageBentoVariant(
  image: { imageWidth?: number; imageHeight?: number },
  index: number
): BentoVariant {
  const dims = parseValidDimensions(image.imageWidth, image.imageHeight);

  if (dims) {
    if (
      (index === 0 || index % 9 === 0) &&
      dims.width >= 500 &&
      dims.height >= 360 &&
      dims.ratio >= 0.85 &&
      dims.ratio <= 1.85
    ) {
      return "featured";
    }
    if (dims.ratio >= 1.48) {
      return "wide";
    }
    if (dims.ratio <= 0.78) {
      return "tall";
    }
    if (index % 7 === 2) {
      return "tall";
    }
    if (index % 8 === 5) {
      return "wide";
    }
    return "standard";
  }

  return IMAGE_FALLBACK_PATTERN[index % IMAGE_FALLBACK_PATTERN.length];
}

const VIDEO_BENTO_PATTERN: BentoVariant[] = [
  "featured",
  "standard",
  "standard",
  "wide",
  "standard",
  "standard",
  "wide",
  "standard",
];

export function getVideoBentoVariant(index: number): BentoVariant {
  return VIDEO_BENTO_PATTERN[index % VIDEO_BENTO_PATTERN.length];
}

/**
 * Responsive Tailwind span classes clamped per breakpoint:
 * - Mobile: 2 columns, occasional full-width featured tile
 * - Tablet (sm/md): 3 columns
 * - Desktop (lg/xl): 4–5 columns
 */
export function getImageBentoSpanClasses(variant: BentoVariant): string {
  switch (variant) {
    case "featured":
      return "col-span-2 row-span-2";
    case "wide":
      return "col-span-1 row-span-1 sm:col-span-2 sm:row-span-1";
    case "tall":
      return "col-span-1 row-span-2";
    case "standard":
    default:
      return "col-span-1 row-span-1";
  }
}

export function getVideoBentoSpanClasses(variant: BentoVariant): string {
  switch (variant) {
    case "featured":
      return "col-span-1 sm:col-span-2 lg:col-span-2";
    case "wide":
      return "col-span-1 sm:col-span-2 lg:col-span-2";
    case "tall":
    case "standard":
    default:
      return "col-span-1";
  }
}

/**
 * Generate unique, deterministic React keys from item metadata with duplicate-safe suffixes.
 */
export function buildStableResultKeys<T>(
  items: T[],
  getBaseKey: (item: T) => string
): string[] {
  const seen = new Map<string, number>();

  return items.map((item, idx) => {
    const raw = getBaseKey(item).trim() || `item-${idx}`;
    const count = seen.get(raw) ?? 0;
    seen.set(raw, count + 1);
    return count === 0 ? raw : `${raw}#${count}`;
  });
}
