{
  description = "Mimic development and quality-check environment";

  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixpkgs-unstable";

  outputs = { nixpkgs, ... }:
    let
      systems = [ "aarch64-darwin" "x86_64-linux" ];
      forAllSystems = nixpkgs.lib.genAttrs systems;
    in
    {
      devShells = forAllSystems (system:
        let
          pkgs = import nixpkgs { inherit system; };
          shared = [ pkgs.bun pkgs.python3 ];
          browser = pkgs.lib.optionals pkgs.stdenv.isLinux [ pkgs.chromium ];
        in {
          default = pkgs.mkShellNoCC {
            packages = shared;
          };
          verification = pkgs.mkShellNoCC {
            packages = shared ++ browser;
          };
        });
    };
}
