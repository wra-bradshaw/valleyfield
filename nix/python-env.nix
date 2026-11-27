# Shared Python environment for the Valleyfield Star font toolchain:
# fontTools (variable-font assembly), brotli (WOFF2), picosvg (SVG
# simplification + stroke expansion). Used by the devShell and by
# ./valleyfield-star.nix. nixpkgs pins every version, so regeneration
# is reproducible and offline-safe.
{ python3 }:

python3.withPackages (ps: [ ps.fonttools ps.brotli ps.picosvg ])
