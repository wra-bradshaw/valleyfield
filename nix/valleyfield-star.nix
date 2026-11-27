# Hermetic, reproducible build of the Valleyfield Star companion font
# (variable wght 200–900). `nix build .#valleyfield-star` drops
# valleyfield-star.{ttf,woff2} into result/. The outputs are committed
# under src/assets/fonts, so `pnpm build` and deploys never need nix —
# this is only for regenerating the font itself (`pnpm build:font`
# inside `nix develop` runs the same script).
{ lib, runCommand, pythonEnv }:

let
  src = lib.fileset.toSource {
    root = ../.;
    fileset = lib.fileset.unions [
      ../scripts/valleyfield-star.py
      ../src/assets/glyphs/valleyfield-star.svg
    ];
  };
in
runCommand "valleyfield-star-fonts"
{
  nativeBuildInputs = [ pythonEnv ];
  env.PYTHONDONTWRITEBYTECODE = "1";
}
''
  mkdir -p $out/share/fonts/valleyfield-star
  cd ${src}
  ${pythonEnv}/bin/python3 scripts/valleyfield-star.py --out $out/share/fonts/valleyfield-star
''
