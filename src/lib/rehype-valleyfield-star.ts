interface HastText {
  type: "text";
  value: string;
}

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

type HastNode = HastText | HastElement | { type: string };

const SKIP_TAGS = new Set([
  "code",
  "pre",
  "script",
  "style",
  "title",
  "textarea",
  "svg",
]);

const VALLEYFIELD_RE = /\b(Valleyfield)(?!\s*✴)/g;

function hasStarClass(node: HastElement): boolean {
  const cls = node.properties?.className;
  if (Array.isArray(cls)) return cls.includes("font-star");
  if (typeof cls === "string") return cls.split(/\s+/).includes("font-star");
  return false;
}

function transformChildren(parent: HastRoot | HastElement): void {
  const nextChildren: HastNode[] = [];

  for (const child of parent.children) {
    if (
      child.type === "text" &&
      "value" in child &&
      typeof child.value === "string"
    ) {
      const value = child.value;
      VALLEYFIELD_RE.lastIndex = 0;
      if (!VALLEYFIELD_RE.test(value)) {
        nextChildren.push(child);
        continue;
      }

      VALLEYFIELD_RE.lastIndex = 0;
      let lastIndex = 0;
      for (const match of value.matchAll(VALLEYFIELD_RE)) {
        const index = match.index ?? 0;
        const end = index + match[0].length;

        if (end > lastIndex) {
          nextChildren.push({
            type: "text",
            value: value.slice(lastIndex, end),
          });
        }

        nextChildren.push({
          type: "element",
          tagName: "span",
          properties: {
            ariaHidden: "true",
            className: ["font-star", "not-italic"],
          },
          children: [{ type: "text", value: "\u202F✴" }],
        });
        lastIndex = end;
      }

      if (lastIndex < value.length) {
        nextChildren.push({
          type: "text",
          value: value.slice(lastIndex),
        });
      }
    } else if (
      child.type === "element" &&
      "tagName" in child &&
      typeof child.tagName === "string" &&
      Array.isArray(child.children)
    ) {
      const element = child as HastElement;
      if (!SKIP_TAGS.has(element.tagName) && !hasStarClass(element)) {
        transformChildren(element);
      }
      nextChildren.push(element);
    } else {
      nextChildren.push(child);
    }
  }

  parent.children = nextChildren;
}

export function rehypeValleyfieldStar() {
  return (tree: unknown) => {
    transformChildren(tree as HastRoot);
  };
}
