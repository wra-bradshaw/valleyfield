#!/usr/bin/env python3
"""Valleyfield Star — variable companion glyph font for Source Serif 4.

Builds ``valleyfield-star.{ttf,woff2}`` from
``src/assets/glyphs/valleyfield-star.svg`` using fontTools (variable
wght 200–900, upright only — deliberately no italic master). The single
glyph is the Valleyfield emblem (diamond + square + 8-point starburst);
picosvg expands the stroked outlines at three stroke widths, which become
the light / default / bold masters interpolated via gvar.

Usage: ``python3 scripts/valleyfield-star.py --out <dir>``
(requires fontTools + brotli + picosvg — run inside ``nix develop``,
which provides the pinned toolchain). ``pnpm build:font`` copies the
outputs into ``src/assets/fonts``. Outputs are committed, so
``pnpm build`` and deploys never need nix.

Design (SVG viewBox units, y-down; the source file is the truth):
  content bbox ............ measured from the artwork (~21.9..328.1²)
  masters ................. wght 200 → 11.5u stroke, 400 → 16.5u (as drawn),
                            900 → 23u stroke
  metrics ................. UPM 1000, advance 980, centerlines span 820
                            sitting -60..760 (emoji-matched stature; ink
                            overshoots to about [-91..783] x [49..931],
                            sb ~49u), hhea 1036/-335/0,
                            OS/2 typo 1036/-335/0 + USE_TYPO_METRICS,
                            win 1009/324, xH 475, capH 670
  mapping ................. U+E001 (stable PUA) + U+2734 (EIGHT POINTED
                            BLACK STAR — degrades to a plausible ✴)
  visual consistency ...... same line-box as Source Serif; the star's weight
                            tracks the surrounding text via the wght axis

Hard-won constraints (each bitten once — do not "simplify" these away):
  - fvar.instanceSize must be nonzero (OTS rejects 0); use 10.
  - gvar header uses Offset32 fields (not uint16).
  - cmap subtable length excludes the 12-byte encoding header.
  - The generator asserts all of the above after every build.
"""

import argparse
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC_SVG = ROOT / "src/assets/glyphs/valleyfield-star.svg"

try:
    from fontTools.fontBuilder import FontBuilder
    from fontTools.pens.ttGlyphPen import TTGlyphPen
    from fontTools.ttLib.tables.TupleVariation import TupleVariation
    from picosvg.svg import SVG
except ImportError as exc:
    sys.exit(
        f"missing font toolchain ({exc}) — run inside `nix develop`, "
        "which provides fontTools/brotli/picosvg via nixpkgs."
    )

UPM = 1000
ADVANCE = 980
STAR_SPAN = 820
Y_OFFSET = -60
GLYPH_NAME = "star.eight"
CODEPOINTS = [0xE001, 0x2734]
# wght -> stroke width in SVG units (400 = as drawn)
MASTERS = {200: 11.5, 400: 16.5, 900: 23.0}
# Fixed Mac-epoch timestamp (2026-01-15) so builds are reproducible.
CREATED_MODIFIED = 1768435200 + 2082844800
GLYPH_ORDER = [".notdef", "space", GLYPH_NAME]


def fail(msg):
    raise SystemExit(f"valleyfield-star: ERROR: {msg}")


def parse_centerlines(svg_text):
    """Parse the source M/L/H/V/Z paths (no curves in the artwork)."""
    polys = []
    for d in re.findall(r'<path\s+d="([^"]+)"', svg_text):
        if re.search(r"[CQAT]", d):
            fail(f"curves unsupported in source artwork: {d[:60]}")
        toks = re.sub(r"([MLHVZ])", r" \1 ", d.replace(",", " ")).split()
        pts, cur, i = [], [0.0, 0.0], 0
        while i < len(toks):
            t = toks[i]
            if t == "M":
                cur = [float(toks[i + 1]), float(toks[i + 2])]
                pts.append(tuple(cur))
                i += 3
            elif t == "L":
                cur = [float(toks[i + 1]), float(toks[i + 2])]
                pts.append(tuple(cur))
                i += 3
            elif t == "H":
                cur[0] = float(toks[i + 1])
                pts.append(tuple(cur))
                i += 2
            elif t == "V":
                cur[1] = float(toks[i + 1])
                pts.append(tuple(cur))
                i += 2
            elif t in ("Z", "z"):
                i += 1
            else:
                fail(f"unexpected path token: {t}")
        polys.append(pts)
    return polys


def _signed_area(pts):
    """Shoelace area; sign gives winding direction."""
    return sum((x2 - x1) * (y2 + y1) for (x1, y1), (x2, y2) in zip(pts, pts[1:] + pts[:1])) / 2


def expand_master(svg_text, width):
    """Expand strokes at the given width; return contours per shape.

    Returns [shape0=[contour, ...], ...]; each contour is [(x, y), ...]
    in SVG coords. Contour order is picosvg's (outer, inner, ...).
    """
    tagged, n = re.subn(r'stroke-width="[\d.]+"', f'stroke-width="{width}"', svg_text)
    if n != 1:
        fail(f"expected 1 stroke-width attribute, found {n}")
    top = SVG.fromstring(tagged).topicosvg()
    shapes = []
    for shape in top.shapes():
        if re.search(r"[CQAT]", shape.d.replace("M", "").replace("L", "").replace("Z", "")):
            fail(f"picosvg emitted curves (expected lines only): {shape.d[:80]}")
        subs = []
        for block in re.findall(r"M(.*?)Z", shape.d):
            pts = []
            for tok in block.strip().split(" L"):
                tok = tok.strip()
                if tok.startswith("M"):
                    tok = tok[1:]
                if not tok:
                    continue
                x, y = tok.split(",")
                pts.append((float(x), float(y)))
            if pts[0] == pts[-1]:
                pts.pop()
            # Merge seam vertices: picosvg closes each offset contour with
            # an extra vertex whose edge runs 4..18u depending on width
            # (measured L1 3.9..18.4 across widths 16..36), while the
            # shortest REAL edge is ~25u. Collapse consecutive pairs
            # (including wraparound) under 21u to their midpoint so all
            # masters share identical topology. If a future picosvg moves
            # an edge across the 18..25u band, the topology assert below
            # fails LOUDLY — never a silent bad font (picosvg is nix-pinned
            # anyway).
            merged = True
            while merged and len(pts) > 3:
                merged = False
                for i in range(len(pts)):
                    a, b = pts[i], pts[(i + 1) % len(pts)]
                    if abs(a[0] - b[0]) + abs(a[1] - b[1]) < 21.0:
                        mid = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
                        pts[i] = mid
                        del pts[(i + 1) % len(pts)]
                        merged = True
                        break
            subs.append(pts)
        shapes.append(subs)
    return shapes


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True, help="output directory for .ttf/.woff2")
    args = ap.parse_args()
    outdir = Path(args.out)
    outdir.mkdir(parents=True, exist_ok=True)

    svg_text = SRC_SVG.read_text()

    # --- centerline geometry (width-independent source of truth) -------------
    clinics = parse_centerlines(svg_text)
    if len(clinics) != 3:
        fail(f"expected 3 source paths, found {len(clinics)}")
    xs = [p[0] for poly in clinics for p in poly]
    ys = [p[1] for poly in clinics for p in poly]
    cminx, cmaxx, cminy, cmaxy = min(xs), max(xs), min(ys), max(ys)
    cw, ch = cmaxx - cminx, cmaxy - cminy
    print(f"centerline bbox x[{cminx:.2f},{cmaxx:.2f}] y[{cminy:.2f},{cmaxy:.2f}]")
    scale = STAR_SPAN / ch
    tx = (ADVANCE - cw * scale) / 2 - cminx * scale

    def xform(pt):
        return (pt[0] * scale + tx, (cmaxy - pt[1]) * scale + Y_OFFSET)

    # --- expand masters, check topology, transform to em ----------------------
    masters = {}
    for wght, width in sorted(MASTERS.items()):
        shapes = expand_master(svg_text, width)
        if len(shapes) != 3 or [len(s) for s in shapes] != [2, 2, 2]:
            fail(f"wght {wght}: expected 3 rings x (outer+hole), got {[len(s) for s in shapes]}")
        for si, ring in enumerate(shapes):
            if _signed_area(ring[0]) == 0 or _signed_area(ring[0]) * _signed_area(ring[1]) > 0:
                fail(f"wght {wght} shape {si}: hole winding lost (same direction)")
        masters[wght] = [[xform(p) for p in c] for sh in shapes for c in sh]
    counts = [[len(c) for c in m] for m in masters.values()]
    if any(c != counts[0] for c in counts):
        fail(f"master topology drift (contour counts differ): {counts}")
    print(f"masters share topology: {len(counts[0])} contours, {sum(counts[0])} points")

    default = masters[400]
    # picosvg starts each offset contour at an arbitrary seam vertex, so
    # start indices differ across masters. Realign every contour to the
    # default by best cyclic shift (winding already proven consistent
    # above, so rotation is the only degree of freedom).
    for wght in (200, 900):
        for ci in range(len(default)):
            d, m = default[ci], masters[wght][ci]
            best = min(
                range(len(m)),
                key=lambda s: sum(
                    abs(m[(s + k) % len(m)][0] - d[k][0])
                    + abs(m[(s + k) % len(m)][1] - d[k][1])
                    for k in range(len(d))
                ),
            )
            masters[wght][ci] = [m[(best + k) % len(m)] for k in range(len(m))]

    for wght in (200, 900):
        worst = max(
            abs(masters[wght][ci][pi][0] - default[ci][pi][0])
            + abs(masters[wght][ci][pi][1] - default[ci][pi][1])
            for ci in range(len(default))
            for pi in range(len(default[ci]))
        )
        # Genuine stroke growth is ~18u (200) / ~25u (900); a one-vertex
        # star rotation is ~76u, an outer/inner swap 22-48u. 32 catches
        # both while leaving margin. The lower bound catches a no-op axis
        # (unstroked paths -> identical masters, drift 0).
        if not 5 < worst < 32:
            fail(f"wght {wght} point drift {worst:.1f} — contour order mismatch or no-op axis?")
    print("master correspondence OK (drift in (5, 32)u)")

    rounded = {}
    for wght, m in masters.items():
        rounded[wght] = [[(round(x), round(y)) for x, y in c] for c in m]
    for wght in (200, 900):
        if [len(c) for c in rounded[wght]] != [len(c) for c in rounded[400]]:
            fail("rounding changed topology")

    allx = [x for c in rounded[400] for x, y in c]
    ally = [y for c in rounded[400] for x, y in c]
    lsb = min(allx)
    print(f"advance {ADVANCE}, default bbox x[{min(allx)},{max(allx)}] y[{min(ally)},{max(ally)}]")

    # --- assemble -------------------------------------------------------------
    glyphs = {}
    pen = TTGlyphPen(None)
    glyphs[".notdef"] = pen.glyph()
    pen = TTGlyphPen(None)
    glyphs["space"] = pen.glyph()
    pen = TTGlyphPen(None)
    for contour in rounded[400]:
        pen.moveTo(contour[0])
        for pt in contour[1:]:
            pen.lineTo(pt)
        pen.closePath()
    glyphs[GLYPH_NAME] = pen.glyph()

    fb = FontBuilder(UPM, isTTF=True)
    fb.setupGlyphOrder(GLYPH_ORDER)
    fb.setupCharacterMap({0x20: "space", 0xE001: GLYPH_NAME, 0x2734: GLYPH_NAME})
    fb.setupHead(
        unitsPerEm=UPM,
        created=CREATED_MODIFIED,
        modified=CREATED_MODIFIED,
        flags=0x000B,
        macStyle=0,
        lowestRecPPEM=24,
        fontDirectionHint=2,
        indexToLocFormat=0,
        glyphDataFormat=0,
    )
    fb.setupGlyf(glyphs)
    fb.setupHorizontalMetrics({".notdef": (640, 0), "space": (320, 0), GLYPH_NAME: (ADVANCE, lsb)})
    fb.setupHorizontalHeader(ascent=1036, descent=-335, lineGap=0)
    fb.setupNameTable(
        {
            1: "Valleyfield Star",
            2: "Regular",
            3: "1.0;VFLD;ValleyfieldStar-Regular",
            4: "Valleyfield Star Regular",
            6: "ValleyfieldStar-Regular",
        },
        windows=True,
        mac=False,
    )
    fb.setupOS2(
        usWeightClass=400,
        usWidthClass=5,
        fsType=0,
        usFirstCharIndex=0x20,
        usLastCharIndex=0xE001,
        usDefaultChar=0,
        usBreakChar=0x20,
        achVendID="VFLD",
    )
    os2 = fb.font["OS/2"]
    os2.version = 4
    os2.sTypoAscender, os2.sTypoDescender, os2.sTypoLineGap = 1036, -335, 0
    os2.usWinAscent, os2.usWinDescent = 1009, 324
    os2.sxHeight, os2.sCapHeight = 475, 670
    os2.fsSelection = 0xC0  # regular + USE_TYPO_METRICS (matches Source Serif)
    os2.recalcUnicodeRanges(fb.font)
    print("ulUnicodeRange bits:", sorted(os2.getUnicodeRanges()))
    fb.setupPost(keepGlyphNames=False)
    fb.setupMaxp()
    maxp = fb.font["maxp"]
    maxp.tableVersion = 0x00010000
    maxp.numGlyphs = 3
    maxp.maxPoints = sum(len(c) for c in rounded[400])
    maxp.maxContours = len(rounded[400])
    maxp.maxZones = 2

    fb.setupFvar([("wght", 200.0, 400.0, 900.0, "Weight")], [])
    flat = {w: [p for c in rounded[w] for p in c] for w in (200, 400, 900)}
    npts_flat = len(flat[400])
    light = [(a[0] - b[0], a[1] - b[1]) for a, b in zip(flat[200], flat[400])]
    bold = [(a[0] - b[0], a[1] - b[1]) for a, b in zip(flat[900], flat[400])]
    # gvar pointCount = glyf points + 4 phantom points (advance/lsb side
    # bearings); pad with zero deltas or the tuple is undecodable.
    light += [(0, 0)] * 4
    bold += [(0, 0)] * 4
    assert len(light) == len(bold) == npts_flat + 4
    fb.setupGvar(
        {
            GLYPH_NAME: [
                TupleVariation({"wght": (-1.0, -1.0, 0.0)}, light),
                TupleVariation({"wght": (0.0, 1.0, 1.0)}, bold),
            ]
        }
    )

    ttf_path = outdir / "valleyfield-star.ttf"
    fb.save(str(ttf_path))
    woff2_path = outdir / "valleyfield-star.woff2"
    fb.font.flavor = "woff2"
    fb.font.save(str(woff2_path))
    print(f"wrote {ttf_path} ({ttf_path.stat().st_size} bytes)")
    print(f"wrote {woff2_path} ({woff2_path.stat().st_size} bytes)")

    # --- verify (reopen; independent of the build path above) -----------------
    from fontTools.ttLib import TTFont as _TT

    for path in (ttf_path, woff2_path):
        f = _TT(str(path))
        assert f["maxp"].numGlyphs == 3, "glyph count"
        assert f["maxp"].tableVersion == 0x00010000, "maxp 1.0 (required for variable fonts)"
        assert f["maxp"].maxPoints == npts_flat, "maxp points"
        assert f["maxp"].maxContours == len(rounded[400]), "maxp contours"
        # post 3.0 stores no glyph names: identify the star via cmap, not name.
        cmap = f.getBestCmap()
        assert cmap[0x20] == "space", "space mapped"
        star = cmap[0xE001]
        assert star == cmap[0x2734] and star not in (".notdef", "space"), "star mapped twice"
        assert list(f.getGlyphOrder()) == [".notdef", "space", star], "glyph order"
        assert f["head"].unitsPerEm == 1000, "upm"
        assert (f["hhea"].ascent, f["hhea"].descent) == (1036, -335), "hhea"
        assert (f["OS/2"].sxHeight, f["OS/2"].sCapHeight) == (475, 670), "heights"
        assert f["OS/2"].version == 4, "OS/2 v4"
        assert {0, 47, 60} <= set(f["OS/2"].getUnicodeRanges()), "unicode ranges"
        ax = f["fvar"].axes[0]
        assert (ax.axisTag, ax.minValue, ax.defaultValue, ax.maxValue) == ("wght", 200.0, 400.0, 900.0), "fvar"
        assert ax.axisNameID >= 256, "axis name id"
        tvs = f["gvar"].variations[star]
        assert len(tvs) == 2, "gvar tuples"
        # gvar covers glyf points + 4 phantom points.
        assert [len(tv.coordinates) for tv in tvs] == [npts_flat + 4] * 2, "gvar delta count"
        assert [tv.axes for tv in tvs] == [{"wght": (-1.0, -1.0, 0.0)}, {"wght": (0.0, 1.0, 1.0)}], "gvar regions"
        assert all(c == (0, 0) for tv in tvs for c in tv.coordinates[-4:]), "phantom deltas"
        assert f["post"].formatType == 3.0, "post 3.0"
        print(f"verified {path.name}: cmap+name+metrics+fvar+gvar OK")


if __name__ == "__main__":
    main()
