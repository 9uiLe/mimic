<!-- ai-knowledge:begin -->
変更の目的と確認結果を短く説明する。共有設定 example-v1
<!-- ai-knowledge:end -->

変更時は `nix develop path:. --command bun run quality:check`・`nix develop path:. --command bun run quality:test` を実行する。Bun・Python・TypeScriptはNix環境のものを使い、手元に入っている版では検査やテストを実行しない。

説明、画面、ランディング、図、スライドの固定課題を変えたら、マージ前に `nix develop path:.#verification --command bun run design:gate` を通す。旧と新の比較は `nix develop path:.#verification --command bun run design:compare`。検査を弱めて速くしない。
