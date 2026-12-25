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

## 検査

Bun・TypeScript・Playwright は Nix 環境のものを使います。

```bash
nix develop path:. --command bun install
nix develop path:. --command bun run quality:check
nix develop path:. --command bun run quality:test
nix develop path:.#verification --command bun run design:gate
```

実装済みテーマは、4本柱（デモ、用語、課題とメカニズム、機械検知）と4レーン（Web PC / Web モバイル / iOS / Android）が欠けているとビルドが失敗します。対象外レーンは理由を明示します。
