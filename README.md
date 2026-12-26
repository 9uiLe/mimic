# mimic

デザインを言語化しにくいエンジニアと、その人が使う AI が、画面を見て「何が問題か・なぜか・どう直すか・どこまで機械で守れるか」を判断するための学習サイトです。

公開サイト: https://9uile.github.io/mimic/

## 構成

| 場所 | 役割 |
| --- | --- |
| `content/` | 正本。カリキュラム、用語、出典、ガードレール、テーマ本文、デモ、CRAP Domain IR |
| `schema/` | 型と Zod スキーマ。CRAP 原始型を含む |
| `site/` | Astro の表示層。内容は持たない |
| `tools/` | 検証、トークン生成、Layout Compiler、AI 向け出力 |
| `tests/` | スキーマ・CRAP 不変条件・描画検査 |

11フェーズ・50テーマをカタログに登録しています。このリリースで4本柱・4レーンまで実装済みなのは次の5テーマです。

- 01 視覚的階層
- 09 モバイルのタッチ設計と親指ゾーン
- 17 アクセシビリティ
- 18 マルチプラットフォーム設計
- 37 制約ベースレイアウトとレスポンシブ設計

残り45テーマは準備中（planned）です。実装済みテーマはスキーマと検査で100%の完全性を要求します。

CRAP（近接・整列・反復・対比）はドメインモデルから Layout Compiler が CSS と data 属性へ射影します。静的検査と Playwright の幾何検査が不変条件を落とします。字組みは heading-1 / heading-2 / body-1 / body-2 の4役割に限定し、余白は 4/8/16/24/32 px です。

## 開発

Bun と検査は Nix 環境で実行します。

```bash
nix develop path:. --command bun install
nix develop path:. --command bun run quality:check
nix develop path:. --command bun run quality:test
nix develop path:. --command bun run build
nix develop path:.#verification --command bun run design:gate
```

ローカルプレビュー:

```bash
nix develop path:. --command bun run dev
```

## ライセンス

[MIT](LICENSE)
