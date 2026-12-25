# mimic

mimic は、デザインを言語化しにくいエンジニアと、その人が使う AI が、画面を見て「何が問題か・なぜか・どう直すか・どこまで機械で守れるか」を判断するための学習サイトです。

正本は `content/` だけです。GitHub Pages の解説ページも、`/agent/` の機械可読ガードレールも、同じ正本から生成します。

## 人が読む

- 学習ハブ: `/`
- テーマ: `/themes/<slug>/`
- プラットフォーム入口: `/platforms/{web-desktop,web-mobile,ios,android}/`
- ガードレール: `/guardrails/`
- 用語集: `/glossary/`

各テーマは4本柱（Before / After デモ、用語、課題とメカニズム、機械検知の可否）と、4レーン（Web PC / Web モバイル / iOS / Android）を持ちます。対象外のレーンは理由付きで明示します。

現在の公開パイロットは 01 視覚的階層、09 親指ゾーン、17 アクセシビリティ、18 マルチプラットフォーム、37 制約ベースレイアウトです。残り33テーマはカリキュラムに登録済みで、本文は準備中です。

## AI が読む

リポジトリ直下の `AGENTS.md` が入口です。生成物は Pages の `/agent/` に出します。

- `/agent/llms.txt`
- `/agent/rules.json`
- `/agent/web-desktop.md` ほかプラットフォーム別 markdown

生成物は git にコミットしません。

## 開発

Bun・検査・ビルドは Nix 環境で実行します。

```bash
nix develop path:. --command bun install
nix develop path:. --command bun run quality:check
nix develop path:. --command bun run quality:test
nix develop path:. --command bun run build:site
nix develop path:.#verification --command bun run design:gate
```

`quality:check` はスキーマ、4本柱、4レーン網羅、参照整合、型、Biome を見ます。`design:gate` は `/mimic/` ベースでデスクトップ 1280px とモバイル 390px の描画、axe-core、デモ操作を見ます。

## 構成

| 場所 | 役割 |
| --- | --- |
| `content/` | 正本（カリキュラム、用語、テーマ、ルール、出典、トークン） |
| `schema/` | 型と Zod スキーマ |
| `site/` | Astro の表示層。内容は持たない |
| `tools/` | 検証、トークン生成、AI 出力生成、描画検査 |
| `tests/` | 検証器と生成のテスト |
