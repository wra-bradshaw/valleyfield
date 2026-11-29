import { dirname, resolve } from "node:path";
import { clampResponsiveWidths, PROSE_IMAGE } from "../media";
import { readImageWidth } from "./image-dimensions";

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

function isLocalRelativeImage(src: string): boolean {
  return (
    !src.startsWith("/") &&
    !src.startsWith("http://") &&
    !src.startsWith("https://") &&
    !src.startsWith("data:")
  );
}

function safeDecodeUri(value: string): string {
  try {
    return decodeURI(value);
  } catch {
    return value;
  }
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
        ? readImageWidth(resolve(baseDir, safeDecodeUri(props.src as string)))
        : undefined;

      if (naturalWidth === undefined) {
        props.width = PROSE_IMAGE.maxWidth;
        props.widths = [...PROSE_IMAGE.markdownWidths];
        props.sizes = PROSE_IMAGE.sizes;
      } else if (naturalWidth > PROSE_IMAGE.minWidth) {
        props.width = Math.min(PROSE_IMAGE.maxWidth, naturalWidth);
        props.widths = clampResponsiveWidths(
          PROSE_IMAGE.markdownWidths,
          naturalWidth,
        );
        props.sizes = PROSE_IMAGE.sizes;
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
