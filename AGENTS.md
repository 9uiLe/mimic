# AGENTS.md

このリポジトリの正本は `content/` です。人向けページも AI 向けガードレールも、そこから生成します。生成物を手で直さないでください。

## AI が先に読むもの

GitHub Pages が公開されているときは、次を読みます。

- https://9uile.github.io/mimic/agent/llms.txt
- https://9uile.github.io/mimic/agent/rules.json
- 対象プラットフォームの markdown
  - https://9uile.github.io/mimic/agent/web-desktop.md
  - https://9uile.github.io/mimic/agent/web-mobile.md
  - https://9uile.github.io/mimic/agent/ios.md
  - https://9uile.github.io/mimic/agent/android.md

ローカルでは `nix develop path:. --command bun run generate:agent` のあと `site/public/agent/` を読みます。

指摘はルール ID（例: `touch-target-min`）で行い、該当テーマページへリンクします。

## 変更時の検査

Bun・TypeScript は Nix 環境のものを使います。

```bash
nix develop path:. --command bun run quality:check
nix develop path:. --command bun run quality:test
```

画面やランディングを変えたら、マージ前に次を通します。

```bash
nix develop path:. --command bun run build:site
nix develop path:.#verification --command bun run design:gate
```

旧と新の比較は `nix develop path:.#verification --command bun run design:compare` です。検査を弱めて速くしないでください。

## 書いてはいけないこと

- 4本柱や4レーンを欠いたままテーマを `complete` にしない
- 対象外レーンを黙って省略しない。理由を書く
- 出典 URL を捏造しない
- `site/dist` や `site/public/agent` をコミットしない
