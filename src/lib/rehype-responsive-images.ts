import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

interface HastElement {
  type: "element";
  tagName: string;
  properties?: Record<string, unknown>;
  children: HastNode[];
}

interface HastRoot {
  type: "root";
  children: HastNode[];
}

type HastNode = HastElement | { type: string; children?: HastNode[] };

interface VFileLike {
  path?: string;
}

const PROSE_MIN_WIDTH = 480;
const PROSE_MAX_WIDTH = 768;
const PROSE_WIDTHS = [PROSE_MIN_WIDTH, PROSE_MAX_WIDTH, 1200, 1536];
const PROSE_SIZES = "(max-width: 835px) 92vw, 768px";

/**
 * Reads natural pixel width from JPEG, PNG, or WebP headers without external
 * dependencies so Markdown images are never upscaled or duplicated at build.
 */
function readImageWidth(filePath: string): number | undefined {
  let buf: Buffer;
  try {
    buf = readFileSync(filePath);
  } catch {
    return undefined;
  }

  // PNG: 8-byte signature, IHDR chunk width at offset 16 (big-endian uint32)
  if (
    buf.length >= 24 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return buf.readUInt32BE(16);
  }

  // WebP: RIFF....WEBP
  if (
    buf.length >= 30 &&
    buf.toString("ascii", 0, 4) === "RIFF" &&
    buf.toString("ascii", 8, 12) === "WEBP"
  ) {
    const chunk = buf.toString("ascii", 12, 16);
    if (chunk === "VP8 " && buf.length >= 30) {
      return buf.readUInt16LE(26) & 0x3fff;
    }
    if (chunk === "VP8L" && buf.length >= 25) {
      const bits = buf.readUInt32LE(21);
      return (bits & 0x3fff) + 1;
    }
    if (chunk === "VP8X" && buf.length >= 30) {
      return buf.readUIntLE(24, 3) + 1;
    }
  }

  // JPEG: scan SOF markers (0xC0..0xCF excluding 0xC4, 0xC8, 0xCC)
  if (buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    let offset = 2;
    while (offset + 4 < buf.length) {
      if (buf[offset] !== 0xff) break;
      while (offset < buf.length && buf[offset] === 0xff) offset++;
      if (offset >= buf.length) break;
      const marker = buf.readUInt8(offset++);
      if (marker === 0xd9 || marker === 0xda) break;
      if (offset + 2 > buf.length) break;
      const length = buf.readUInt16BE(offset);
      if (
        marker >= 0xc0 &&
        marker <= 0xcf &&
        marker !== 0xc4 &&
        marker !== 0xc8 &&
        marker !== 0xcc
      ) {
        if (offset + 7 <= buf.length) {
          return buf.readUInt16BE(offset + 5);
        }
        break;
      }
      offset += length;
    }
  }

  return undefined;
}

function isLocalRelativeImage(src: string): boolean {
  return (
    !src.startsWith("/") &&
    !src.startsWith("http://") &&
    !src.startsWith("https://") &&
    !src.startsWith("data:")
  );
}

function walk(node: HastRoot | HastNode, baseDir: string | undefined): void {
  if (
    node.type === "element" &&
    "tagName" in node &&
    node.tagName === "img" &&
    node.properties &&
    typeof node.properties.src === "string" &&
    isLocalRelativeImage(node.properties.src)
  ) {
    const props = node.properties;
    if (props.width == null && props.widths == null) {
      const naturalWidth = baseDir
        ? readImageWidth(resolve(baseDir, decodeURI(props.src as string)))
        : undefined;

      if (naturalWidth === undefined || naturalWidth > PROSE_MAX_WIDTH) {
        props.width = PROSE_MAX_WIDTH;
        props.widths = PROSE_WIDTHS;
        props.sizes = PROSE_SIZES;
      } else if (naturalWidth > PROSE_MIN_WIDTH) {
        props.width = naturalWidth;
        props.widths = [PROSE_MIN_WIDTH, naturalWidth];
        props.sizes = PROSE_SIZES;
      }
    }
  }

  if ("children" in node && Array.isArray(node.children)) {
    for (const child of node.children) {
      walk(child, baseDir);
    }
  }
}

export function rehypeResponsiveImages() {
  return (tree: unknown, file: VFileLike) => {
    const baseDir = file?.path ? dirname(file.path) : undefined;
    walk(tree as HastRoot, baseDir);
  };
}
