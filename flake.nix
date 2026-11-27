{
  description = "valleyfield — Astro site deployed to Cloudflare Workers";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixpkgs-unstable";
    flake-utils.url = "github:numtide/flake-utils";
  };

  outputs = { self, nixpkgs, flake-utils }:
    flake-utils.lib.eachDefaultSystem (system:
      let
        pkgs = import nixpkgs { inherit system; };
        pythonEnv = pkgs.callPackage ./nix/python-env.nix { };
      in {
        devShells.default = pkgs.mkShell {
          packages = with pkgs; [
            nodejs_26
            pnpm
            typescript-language-server
            pythonEnv
          ];
        };

        # Hermetic, reproducible build of the Valleyfield Star companion
        # font. `nix build .#valleyfield-star` drops .ttf/.woff2 into
        # result/share/fonts/valleyfield-star/. Outputs are committed under
        # src/assets/fonts, so `pnpm build` never needs nix — this is only
        # for regenerating the font.
        packages.valleyfield-star = pkgs.callPackage ./nix/valleyfield-star.nix { inherit pythonEnv; };
      });
}
