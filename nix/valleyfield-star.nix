{
  lib,
  runCommand,
  pythonEnv,
}:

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
