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
      formatter = forAllSystems (
        system:
        let
          pkgs = import nixpkgs { inherit system; };
        in
        pkgs.nixfmt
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
            pkgs.playwright-driver.browsers
            pkgs.chromium
          ];
        in
        {
          default = pkgs.mkShellNoCC {
            packages = shared;
          };
          verification = pkgs.mkShellNoCC (
            {
              packages = shared ++ linuxVerify;
              PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD = "1";
              PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS = "true";
            }
            // pkgs.lib.optionalAttrs pkgs.stdenv.hostPlatform.isLinux {
              PLAYWRIGHT_BROWSERS_PATH = "${pkgs.playwright-driver.browsers}";
              CHROMIUM_PATH = "${pkgs.chromium}/bin/chromium";
            }
          );
        }
      );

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
    };
}
