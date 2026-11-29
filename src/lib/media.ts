export const IMAGE_FORMATS = ["avif", "webp"] as const;
export const IMAGE_FALLBACK_FORMAT = "jpeg" as const;

export const PROSE_IMAGE = {
  minWidth: 480,
  maxWidth: 768,
  widths: [480, 640, 768, 1200, 1536] as readonly number[],
  markdownWidths: [480, 768, 1200, 1536] as readonly number[],
  sizes: "(max-width: 835px) 92vw, 768px",
  defaultQuality: 65,
} as const;

export const HERO_IMAGE = {
  widths: [640, 1024, 1440, 1920, 2560, 3200] as readonly number[],
  portraitWidths: [480, 768, 1080, 1440] as readonly number[],
  defaultWidths: [640, 1024, 1440, 1920] as readonly number[],
  defaultPortraitWidths: [480, 640, 768, 1080] as readonly number[],
  portraitMedia: "(max-width: 640px) and (orientation: portrait)",
  sizes: "100vw",
  quality: { avif: 65, webp: 84, jpeg: 86 },
} as const;

export const BLOG_COVER_IMAGE = {
  width: 960,
  height: 720,
  widths: [480, 720, 960] as readonly number[],
  sizes: "(max-width: 544px) calc(100vw - 40px), 496px",
} as const;

export const DAY_NIGHT_VIDEO = {
  width: 1440,
  height: 1080,
  posterWidth: 960,
  posterFormat: "webp" as const,
  label:
    "Slow day-to-night time-lapse of the historic Valleyfield hop kiln and sandstone Coach House",
  sources: [
    {
      src: "/video/day-night-1440.webm",
      type: 'video/webm; codecs="av01.0.08M.08"',
      media: "(min-width: 768px)",
    },
    {
      src: "/video/day-night-960.webm",
      type: 'video/webm; codecs="av01.0.04M.08"',
    },
    {
      src: "/video/day-night-960.mp4",
      type: "video/mp4",
    },
  ],
} as const;

/**
 * Clamps candidate responsive widths to an image's natural width so Astro
 * never upscales or emits duplicate widths during compile-time optimization.
 */
export function clampResponsiveWidths(
  candidates: readonly number[],
  naturalWidth: number,
): number[] {
  const maxCandidate = candidates[candidates.length - 1];
  const clamped = candidates.filter((width) => width <= naturalWidth);
  if (
    maxCandidate !== undefined &&
    naturalWidth < maxCandidate &&
    clamped[clamped.length - 1] !== naturalWidth
  ) {
    clamped.push(naturalWidth);
  }
  return clamped.length > 0 ? clamped : [naturalWidth];
}
