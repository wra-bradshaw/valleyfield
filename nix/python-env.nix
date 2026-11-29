{ python3 }:

python3.withPackages (ps: [
  ps.fonttools
  ps.brotli
  ps.picosvg
])
