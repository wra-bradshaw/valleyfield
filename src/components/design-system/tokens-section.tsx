import { PALETTE } from "@/lib/palette";
import { cn } from "@/lib/utils";
import { Section, Subsection } from "./section";

const paletteScales = [
  {
    name: "Pine",
    role: "Brand & ink",
    swatches: [
      ["50", "bg-pine-50 text-pine-950 border-border", PALETTE.pine[50]],
      ["100", "bg-pine-100 text-pine-950 border-border", PALETTE.pine[100]],
      ["200", "bg-pine-200 text-pine-950 border-border", PALETTE.pine[200]],
      ["300", "bg-pine-300 text-pine-950 border-border", PALETTE.pine[300]],
      ["400", "bg-pine-400 text-pine-950 border-border", PALETTE.pine[400]],
      ["500", "bg-pine-500 text-pine-950 border-border", PALETTE.pine[500]],
      [
        "600",
        "bg-pine-600 text-pine-950 border-transparent",
        PALETTE.pine[600],
      ],
      ["700", "bg-pine-700 text-pine-50 border-transparent", PALETTE.pine[700]],
      ["800", "bg-pine-800 text-pine-50 border-transparent", PALETTE.pine[800]],
      ["900", "bg-pine-900 text-pine-50 border-transparent", PALETTE.pine[900]],
      ["950", "bg-pine-950 text-pine-50 border-transparent", PALETTE.pine[950]],
    ],
  },
  {
    name: "Sage",
    role: "Canvas & neutrals",
    swatches: [
      ["0", "bg-sage-0 text-sage-950 border-border", PALETTE.sage[0]],
      ["50", "bg-sage-50 text-sage-950 border-border", PALETTE.sage[50]],
      ["100", "bg-sage-100 text-sage-950 border-border", PALETTE.sage[100]],
      ["200", "bg-sage-200 text-sage-950 border-border", PALETTE.sage[200]],
      ["300", "bg-sage-300 text-sage-950 border-border", PALETTE.sage[300]],
      ["400", "bg-sage-400 text-sage-950 border-border", PALETTE.sage[400]],
      [
        "500",
        "bg-sage-500 text-sage-950 border-transparent",
        PALETTE.sage[500],
      ],
      ["600", "bg-sage-600 text-sage-50 border-transparent", PALETTE.sage[600]],
      ["700", "bg-sage-700 text-sage-50 border-transparent", PALETTE.sage[700]],
      ["800", "bg-sage-800 text-sage-50 border-transparent", PALETTE.sage[800]],
      ["900", "bg-sage-900 text-sage-50 border-transparent", PALETTE.sage[900]],
      ["950", "bg-sage-950 text-sage-50 border-transparent", PALETTE.sage[950]],
    ],
  },
  {
    name: "Mint & Status",
    role: "Accent & status",
    swatches: [
      [
        "mint-500",
        "bg-mint-500 text-pine-950 border-transparent",
        PALETTE.mint[500],
      ],
      [
        "mint-600",
        "bg-mint-600 text-pine-950 border-transparent",
        PALETTE.mint[600],
      ],
      [
        "crimson-100",
        "bg-crimson-100 text-crimson-900 border-destructive-border",
        PALETTE.crimson[100],
      ],
      [
        "crimson-600",
        "bg-crimson-600 text-sage-50 border-transparent",
        PALETTE.crimson[600],
      ],
      [
        "ochre-100",
        "bg-ochre-100 text-ochre-800 border-warning-border",
        PALETTE.ochre[100],
      ],
      [
        "ochre-600",
        "bg-ochre-600 text-sage-50 border-transparent",
        PALETTE.ochre[600],
      ],
      [
        "spruce-100",
        "bg-spruce-100 text-spruce-800 border-info-border",
        PALETTE.spruce[100],
      ],
      [
        "spruce-600",
        "bg-spruce-600 text-sage-50 border-transparent",
        PALETTE.spruce[600],
      ],
    ],
  },
];

const semanticTokens = [
  ["bg-background text-foreground border-border", "background", "--background"],
  ["bg-card text-card-foreground border-border", "card", "--card"],
  ["bg-popover text-popover-foreground border-border", "popover", "--popover"],
  ["bg-muted text-muted-foreground border-border", "muted", "--muted"],
  [
    "bg-secondary text-secondary-foreground border-border",
    "secondary",
    "--secondary",
  ],
  [
    "bg-primary text-primary-foreground border-transparent",
    "primary",
    "--primary",
  ],
  ["bg-accent text-accent-foreground border-border", "accent", "--accent"],
  [
    "bg-destructive text-destructive-foreground border-transparent",
    "destructive",
    "--destructive",
  ],
  [
    "bg-success-subtle text-success-foreground border-success-border",
    "success-subtle",
    "--success-subtle",
  ],
  [
    "bg-warning-subtle text-warning-foreground border-warning-border",
    "warning-subtle",
    "--warning-subtle",
  ],
  [
    "bg-info-subtle text-info-foreground border-info-border",
    "info-subtle",
    "--info-subtle",
  ],
  ["bg-sidebar text-sidebar-foreground border-border", "sidebar", "--sidebar"],
] as const;

const structureTokens = [
  ["bg-border text-pine-950", "border", "--border"],
  ["bg-border-strong text-sage-950", "border-strong", "--border-strong"],
  ["bg-input text-sage-950", "input", "--input"],
  ["bg-input-hover text-sage-50", "input-hover", "--input-hover"],
  ["bg-ring text-sage-50", "ring", "--ring"],
  ["bg-scrim text-sage-950", "scrim", "--scrim"],
] as const;

const chartRamp = [
  ["chart-1", "Desktop", "bg-chart-1"],
  ["chart-2", "Mobile", "bg-chart-2"],
  ["chart-3", "Tablet", "bg-chart-3"],
  ["chart-4", "Warning", "bg-chart-4"],
  ["chart-5", "Info", "bg-chart-5"],
] as const;

function TokenSwatchCard({
  cls,
  label,
  cssVar,
  elevated,
}: {
  cls: string;
  label: string;
  cssVar: string;
  elevated?: boolean;
}) {
  return (
    <div className="flex min-w-0 flex-col border border-border-strong bg-card">
      <div
        className={cn(
          "flex h-14 items-end border-b border-border px-2.5 py-2 text-xs font-medium",
          cls,
          elevated && "shadow-overlay",
        )}
      >
        Aa
      </div>
      <div className="flex min-w-0 flex-col gap-0.5 px-2 py-2">
        <span className="truncate text-xs font-medium text-foreground">
          {label}
        </span>
        <code
          title={cssVar}
          className="block truncate font-mono text-xs leading-tight tabular-nums text-subtle-foreground"
        >
          {cssVar}
        </code>
      </div>
    </div>
  );
}

export function TokensSection() {
  return (
    <Section id="tokens" title="Tokens">
      <Subsection
        title="Semantic roles"
        className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-3"
      >
        {semanticTokens.map(([cls, label, cssVar]) => (
          <TokenSwatchCard
            key={label}
            cls={cls}
            label={label}
            cssVar={cssVar}
            elevated={label === "popover"}
          />
        ))}
      </Subsection>

      <Subsection
        title="Structure & focus"
        className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-3"
      >
        {structureTokens.map(([cls, label, cssVar]) => (
          <TokenSwatchCard
            key={label}
            cls={cls}
            label={label}
            cssVar={cssVar}
          />
        ))}
      </Subsection>

      <Subsection title="Chart ramp" className="flex-col items-stretch gap-2">
        <div className="flex flex-wrap gap-x-5 gap-y-2 border border-border-strong bg-card p-3">
          {chartRamp.map(([token, label, swatch]) => (
            <span
              key={token}
              className="flex items-center gap-2 text-xs text-muted-foreground"
            >
              <span
                className={cn(
                  "size-4 shrink-0 border border-border-strong",
                  swatch,
                )}
                aria-hidden="true"
              />
              <span className="font-mono text-xs tabular-nums text-foreground">
                {token}
              </span>
              <span>{label}</span>
            </span>
          ))}
        </div>
      </Subsection>

      <Subsection
        title="Primitive color scales"
        className="flex-col items-stretch gap-4"
      >
        {paletteScales.map((scale) => (
          <div key={scale.name} className="flex flex-col gap-2">
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="text-sm font-medium text-foreground">
                {scale.name}
              </span>
              <span className="text-xs text-muted-foreground">
                {scale.role}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
              {scale.swatches.map(([step, cls, hex]) => (
                <div
                  key={`${scale.name}-${step}`}
                  className="flex min-w-0 flex-col gap-1"
                >
                  <div
                    className={cn(
                      "flex h-10 items-center justify-center border text-xs font-medium tabular-nums",
                      cls,
                    )}
                  >
                    {step}
                  </div>
                  <span
                    title={hex}
                    className="truncate font-mono text-xs text-subtle-foreground"
                  >
                    {hex}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </Subsection>

      <Subsection title="Typography" className="flex-col items-stretch gap-3">
        <div className="grid gap-3 border border-border-strong bg-card p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
            <p className="text-3xl leading-tight font-normal sm:text-4xl">
              Display — H1
            </p>
            <code className="font-mono text-xs text-subtle-foreground">
              text-3xl → text-4xl · 400 · leading-tight
            </code>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
            <p className="text-xl leading-snug font-semibold sm:text-2xl">
              Heading — H2
            </p>
            <code className="font-mono text-xs text-subtle-foreground">
              text-xl → text-2xl · 600
            </code>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
            <p className="text-lg leading-snug font-semibold">
              Subheading — H3
            </p>
            <code className="font-mono text-xs text-subtle-foreground">
              text-lg · 600
            </code>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
            <p className="text-lg leading-relaxed">
              Lead — Opening paragraph under a title.
            </p>
            <code className="font-mono text-xs text-subtle-foreground">
              text-lg · 400 · leading-relaxed
            </code>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
            <p className="text-base">Body — New Norfolk, Tasmania.</p>
            <code className="font-mono text-xs text-subtle-foreground">
              text-base · 400
            </code>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm text-muted-foreground">
              Muted — Captions and secondary copy.
            </p>
            <code className="font-mono text-xs text-subtle-foreground">
              text-sm · 400 · muted
            </code>
          </div>
        </div>
      </Subsection>

      <Subsection
        title="Valleyfield star"
        className="flex-col items-stretch gap-3"
      >
        <div className="grid gap-3 border border-border-strong bg-card p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
            <p className="text-3xl leading-tight font-normal sm:text-4xl">
              Welcome to Valleyfield
              <span className="font-star not-italic" aria-hidden="true">
                {"\u202F\u2734"}
              </span>
            </p>
            <code className="font-mono text-xs text-subtle-foreground">
              U+2734 · 400 · headings &amp; wordmark
            </code>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
            <p className="text-xl leading-snug font-semibold sm:text-2xl">
              About Valleyfield
              <span className="font-star not-italic" aria-hidden="true">
                {"\u202F\u2734"}
              </span>
            </p>
            <code className="font-mono text-xs text-subtle-foreground">
              wght 200–900 · inherits weight
            </code>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
            <p className="text-lg text-muted-foreground italic">
              Italic Valleyfield
              <span className="font-star not-italic" aria-hidden="true">
                {"\u202F\u2734"}
              </span>{" "}
              stays upright
            </p>
            <code className="font-mono text-xs text-subtle-foreground">
              upright only · no synthesis
            </code>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-2">
            <p className="flex items-baseline gap-4">
              <span className="font-star text-2xl" aria-hidden="true">
                {"\u2734"}
              </span>
              <span className="font-star text-4xl" aria-hidden="true">
                {"\u2734"}
              </span>
              <span className="font-star text-5xl" aria-hidden="true">
                {"\u2734"}
              </span>
              <span className="font-star text-6xl" aria-hidden="true">
                {"\u2734"}
              </span>
              <span className="text-sm text-foreground">Ag</span>
            </p>
            <code className="font-mono text-xs text-subtle-foreground">
              2xl / 4xl / 5xl / 6xl
            </code>
          </div>
        </div>
      </Subsection>
    </Section>
  );
}
