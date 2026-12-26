# mimic

デザインを言語化しにくいエンジニアと、その人が使う AI が、画面を見て「何が問題か・なぜか・どう直すか・どこまで機械で守れるか」を判断するための学習サイトです。

公開サイト: https://9uile.github.io/mimic/

## 構成

| 場所 | 役割 |
| --- | --- |
| `content/` | 正本。カリキュラム、用語、出典、ガードレール、テーマ本文、デモ、ドメイン IR |
| `schema/` | 型と Zod スキーマ |
| `site/` | Astro の表示層。内容は持たない |
| `tools/` | 検証、トークン生成、Layout Compiler、AI 向け出力 |
| `tests/` | スキーマ・不変条件・描画検査 |

## 開発

Bun と検査は Nix の devShell で実行します。シェル定義は `flake.nix`（`default` / `verification`）、実行可能なスクリプトは `package.json` が正本です。エージェント向けの責任分担と設計判断の基準は `AGENTS.md` を参照してください。

```bash
nix develop path:. --command bun install
nix develop path:. --command bun run dev
```

その他の検証・ビルド・ゲートは `package.json` と `.github/workflows/ci.yml` を見てください。ブラウザ幾何検査など検証用シェルが必要な場合は `nix develop path:.#verification` を使います。

## ライセンス

[MIT](LICENSE)
