<!-- ai-knowledge:begin -->
変更の目的と確認結果を短く説明する。共有設定 example-v1
<!-- ai-knowledge:end -->

このRepositoryは、UIデザインの知識（`knowledge/`）と、それを使ってUIを改善する手順を提供する。

変更時は `nix develop path:. --command bun run quality:check`・`nix develop path:. --command bun run quality:test` を実行する。Bun・Python・TypeScriptはNix環境のものを使い、手元に入っている版では検査やテストを実行しない。
