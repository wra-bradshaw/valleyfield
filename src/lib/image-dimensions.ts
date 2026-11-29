import { readFileSync } from "node:fs";

const PNG_MIN_BYTES = 24;
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47] as const;
const PNG_WIDTH_OFFSET = 16;

const WEBP_MIN_BYTES = 30;
const WEBP_VP8L_MIN_BYTES = 25;
const WEBP_DIMENSION_MASK = 0x3fff;

const JPEG_SOI_FIRST = 0xff;
const JPEG_SOI_SECOND = 0xd8;
const JPEG_MARKER_PREFIX = 0xff;
const JPEG_EOI_MARKER = 0xd9;
const JPEG_SOS_MARKER = 0xda;
const JPEG_SOF_RANGE_START = 0xc0;
const JPEG_SOF_RANGE_END = 0xcf;
const JPEG_NON_SOF_MARKERS = new Set([0xc4, 0xc8, 0xcc]);

function readPngWidth(buf: Buffer): number | undefined {
  if (buf.length < PNG_MIN_BYTES) return undefined;
  if (
    buf[0] !== PNG_SIGNATURE[0] ||
    buf[1] !== PNG_SIGNATURE[1] ||
    buf[2] !== PNG_SIGNATURE[2] ||
    buf[3] !== PNG_SIGNATURE[3]
  ) {
    return undefined;
  }
  return buf.readUInt32BE(PNG_WIDTH_OFFSET);
}

function readWebpWidth(buf: Buffer): number | undefined {
  if (
    buf.length < WEBP_MIN_BYTES ||
    buf.toString("ascii", 0, 4) !== "RIFF" ||
    buf.toString("ascii", 8, 12) !== "WEBP"
  ) {
    return undefined;
  }

  const chunk = buf.toString("ascii", 12, 16);
  if (chunk === "VP8 ") {
    return buf.readUInt16LE(26) & WEBP_DIMENSION_MASK;
  }
  if (chunk === "VP8L" && buf.length >= WEBP_VP8L_MIN_BYTES) {
    return (buf.readUInt32LE(21) & WEBP_DIMENSION_MASK) + 1;
  }
  if (chunk === "VP8X") {
    return buf.readUIntLE(24, 3) + 1;
  }
  return undefined;
}

function readJpegWidth(buf: Buffer): number | undefined {
  if (
    buf.length < 4 ||
    buf[0] !== JPEG_SOI_FIRST ||
    buf[1] !== JPEG_SOI_SECOND
  ) {
    return undefined;
  }

  let offset = 2;
  while (offset + 4 < buf.length) {
    if (buf[offset] !== JPEG_MARKER_PREFIX) break;
    while (offset < buf.length && buf[offset] === JPEG_MARKER_PREFIX) offset++;
    if (offset >= buf.length) break;

    const marker = buf.readUInt8(offset++);
    if (marker === JPEG_EOI_MARKER || marker === JPEG_SOS_MARKER) break;
    if (offset + 2 > buf.length) break;

    const segmentLength = buf.readUInt16BE(offset);
    const isStartOfFrame =
      marker >= JPEG_SOF_RANGE_START &&
      marker <= JPEG_SOF_RANGE_END &&
      !JPEG_NON_SOF_MARKERS.has(marker);

    if (isStartOfFrame) {
      return offset + 7 <= buf.length
        ? buf.readUInt16BE(offset + 5)
        : undefined;
    }

    offset += segmentLength;
  }

  return undefined;
}

/**
 * Reads natural pixel width from PNG, WebP, or JPEG file headers without
 * external dependencies so build-time Markdown images are never upscaled.
 */
export function readImageWidth(filePath: string): number | undefined {
  let buf: Buffer;
  try {
    buf = readFileSync(filePath);
  } catch {
    return undefined;
  }

  return readPngWidth(buf) ?? readWebpWidth(buf) ?? readJpegWidth(buf);
}
