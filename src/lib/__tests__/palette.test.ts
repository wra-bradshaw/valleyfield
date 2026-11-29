import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it } from "node:test";
import { PALETTE } from "../palette.ts";

describe("PALETTE <-> tokens.css parity", () => {
  const tokensCss = readFileSync(
    resolve(import.meta.dirname, "../../styles/tokens.css"),
    "utf8",
  );

  function extractCssToken(name: string): string | undefined {
    const match = tokensCss.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]+);`));
    return match?.[1]?.toLowerCase();
  }

  it("matches every color scale token in tokens.css", () => {
    const scales = [
      "pine",
      "sage",
      "mint",
      "crimson",
      "ochre",
      "spruce",
    ] as const;

    for (const scale of scales) {
      for (const [step, hex] of Object.entries(PALETTE[scale])) {
        const tokenName = `--color-${scale}-${step}`;
        assert.equal(
          extractCssToken(tokenName),
          hex.toLowerCase(),
          `${tokenName} in tokens.css must match PALETTE.${scale}[${step}]`,
        );
      }
    }
  });

  it("matches --color-hero-sky in tokens.css", () => {
    assert.equal(
      extractCssToken("--color-hero-sky"),
      PALETTE.heroSky.toLowerCase(),
    );
  });
});
