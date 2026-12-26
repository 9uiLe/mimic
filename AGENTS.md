# AGENTS.md

mimic の正本は `content/` です。人向け GitHub Pages と AI 向け出力は、同じ正本から生成します。生成物はコミットしません。

## AI が先に読むもの

公開後は次を読んでください。

- `/mimic/agent/llms.txt`
- `/mimic/agent/rules.json`
- `/mimic/agent/web-desktop.md`
- `/mimic/agent/web-mobile.md`
- `/mimic/agent/ios.md`
- `/mimic/agent/android.md`

ローカルでは `bun run build` のあと `site/dist/agent/` に同じファイルが出ます。

## CRAP Domain Model

Contrast / Repetition / Alignment / Proximity は場当たりの CSS ではなく、ドメイン原始型の決定的な射影です。

`content/` → CRAP Domain IR → Layout Compiler → GitHub Pages UI / AI 向け出力 / Mechanical CRAP Invariant Gate

- Proximity: `coupling` は子同士の gap、`inset` は枠内 padding。段階は atom 4 / pair 8 / group 16 / cluster 24 / section 32。入れ子では innerGap < outerGap。
- Contrast: `SalienceTier` は focal / primary / secondary / supporting / metadata。1画面・1セクションの focal は最大1つ。字組みはコンパイラが4役割へ射影する。
- Alignment: `AxisContract` は reading-spine / twin-comparison / lane-matrix / formula-table。
- Repetition: Archetype と固定スロット順。兄弟インスタンスは同じ構造契約を守る。

ページテンプレートに `--space-*`、font-size、整列の直書きは置きません。

## 検査

Bun・TypeScript・Playwright は Nix 環境のものを使います。

```bash
nix develop path:. --command bun install
nix develop path:. --command bun run quality:check
nix develop path:. --command bun run quality:test
nix develop path:.#verification --command bun run design:gate
```

実装済みテーマは、4本柱（デモ、用語、課題とメカニズム、機械検知）と4レーン（Web PC / Web モバイル / iOS / Android）が欠けているとビルドが失敗します。対象外レーンは理由を明示します。カリキュラムは11フェーズ・50テーマです。

## 余白スケール

`padding` / `margin` / `gap` / `row-gap` / `column-gap` とコンポーネント間の余白は、0 または **4, 8, 16, 24, 32 px** だけを使います。トークンは `--space-4` から `--space-32` です。`auto` は `margin-inline: auto` のような水平中央揃えに限ります。`rem` やスケール外の px は使いません。

静的検査は `bun run quality:check`、描画後の計測は `bun run design:gate` が落とします。Before デモが崩れた余白を意図して見せる場合だけ `data-spacing-exempt="before-demo"` を使えます。アプリシェル、ページ、After デモでは使えません。

## コンパクト4役割タイポグラフィ

UI の字組みは次の4役割だけを使います。サイズは **24, 18, 15, 12 px**、ウェイトは **400, 600, 700** です。

- `heading-1`: 24px / 1.25 / 700 / -0.02em（ページ主見出し、`focal`）
- `heading-2`: 18px / 1.35 / 600 / -0.01em（セクション・カード見出し、`primary`）
- `body-1`: 15px / 1.65 / 400 / 0em（主本文、`secondary`）。読み物ブロックは `--measure-body: 40em`（600px）
- `body-2`: 12px / 1.5 / 400 / 0.01em（補助・メタ・ラベル・キャプション、`supporting` / `metadata`）

インラインコードとコードブロックは `--font-mono` で body-2 のサイズを使います。トークンは `--type-h1-*` から `--type-body-2-*` です。

静的検査は `tools/typography-check.ts`、描画後の計測は `bun run design:gate` が落とします。許可される除外は閉じた union です。`before-demo` は Before デモ、`dynamic-type-demo` は文字サイズデモ、`hierarchy-demo` は階層デモのプレビューだけです。アプリシェルとページでは使えません。
