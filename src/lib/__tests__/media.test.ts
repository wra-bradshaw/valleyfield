import assert from "node:assert/strict";
import { resolve } from "node:path";
import { describe, it } from "node:test";
import { readImageWidth } from "../build/image-dimensions.ts";
import { clampResponsiveWidths } from "../media.ts";

describe("clampResponsiveWidths", () => {
  const candidates = [480, 640, 768, 1200, 1536] as const;

  it("keeps candidates unchanged when naturalWidth exceeds max candidate", () => {
    assert.deepEqual(
      clampResponsiveWidths(candidates, 4000),
      [480, 640, 768, 1200, 1536],
    );
  });

  it("clamps and appends naturalWidth when smaller than max candidate", () => {
    assert.deepEqual(
      clampResponsiveWidths(candidates, 999),
      [480, 640, 768, 999],
    );
  });

  it("does not duplicate naturalWidth when it matches a candidate", () => {
    assert.deepEqual(clampResponsiveWidths(candidates, 768), [480, 640, 768]);
  });

  it("returns [naturalWidth] when smaller than all candidates", () => {
    assert.deepEqual(clampResponsiveWidths(candidates, 316), [316]);
  });
});

describe("readImageWidth", () => {
  it("reads natural JPEG width from repository assets", () => {
    const imgPath = resolve(
      import.meta.dirname,
      "../../assets/images/events-coach-house-upstairs.jpg",
    );
    const width = readImageWidth(imgPath);
    assert.equal(typeof width, "number");
    assert.ok((width ?? 0) > 0);
  });

  it("returns undefined for missing files", () => {
    assert.equal(readImageWidth("/nonexistent/file.jpg"), undefined);
  });
});
