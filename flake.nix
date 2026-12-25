{
  description = "Mimic development and quality-check environment";

  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixpkgs-unstable";

  outputs =
    { nixpkgs, ... }:
    let
      systems = [
        "aarch64-darwin"
        "x86_64-linux"
      ];
      forAllSystems = nixpkgs.lib.genAttrs systems;
    in
    {
      formatter = forAllSystems (system: (import nixpkgs { inherit system; }).nixfmt);

      checks = forAllSystems (
        system:
        let
          pkgs = import nixpkgs { inherit system; };
        in
        {
          nixfmt = pkgs.runCommand "mimic-nixfmt" { nativeBuildInputs = [ pkgs.nixfmt ]; } ''
            nixfmt --check ${./flake.nix}
            touch $out
          '';
        }
      );

      devShells = forAllSystems (
        system:
        let
          pkgs = import nixpkgs { inherit system; };
          shared = [
            pkgs.bun
            pkgs.biome
            pkgs.nixfmt
          ];
          linuxVerify = pkgs.lib.optionals pkgs.stdenv.hostPlatform.isLinux [
            pkgs.chromium
            pkgs.playwright-driver.browsers
            pkgs.noto-fonts
            pkgs.noto-fonts-cjk-sans
          ];
        in
        {
          default = pkgs.mkShellNoCC {
            packages = shared;
          };
          verification = pkgs.mkShellNoCC {
            packages = shared ++ linuxVerify;
            PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD = "1";
            PLAYWRIGHT_BROWSERS_PATH = pkgs.lib.optionalString pkgs.stdenv.hostPlatform.isLinux "${pkgs.playwright-driver.browsers
            }";
            CHROMIUM_PATH = pkgs.lib.optionalString pkgs.stdenv.hostPlatform.isLinux "${pkgs.chromium}/bin/chromium";
          };
        }
      );
    };
}
