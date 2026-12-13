# 描画の検査

デザイナーでなくても AI と見た目を作るための、再実行できる検査です。対象は説明、アプリやウェブの画面、ランディング、図、スライドです。説明資料だけを見ません。

固定課題は `verification/tasks.json` と `verification/tasks/<id>/` です。見出しとボタンは `block-heading` で、部品を一度に一つだけ見ます。各課題は `index.html` と `source.json` を持ちます。`source.json` の数値は三桁以上の整数にします。画面の三桁以上の数字は、その元データと過不足なく一致させます。

注釈は `data-role="note"` を付け、14px 前後にします。見出しと本文は 16px 以上です。18px 未満の文字のコントラストは 4.5 以上、18px 以上は 3 以上です。太字でも 18px 未満の基準は下げません。幅 390px で横にはみ出さないようにします。

マージ前に、次を通します。Chrome か Chromium が必要です。Linux の Nix シェル `verification` は Chromium を足します。

```sh
nix develop path:.#verification --command bun run design:gate
```

同じ課題で、指定した Git の版と作業ツリーを描き、両方のスクリーンショットと合否を `output/verification-compare/latest/` に残します。

```sh
nix develop path:.#verification --command bun run design:compare
```

合格は、数字が合い、切れておらず、文字が小さくなく、コントラストが足り、重なっておらず、狭い幅ではみ出さない、という意味です。目的に合うことや、凡庸でないことは見ません。

余白が 4px 刻みかは `scripts/verification/spacing.ts` で調べられます。この実験は上の六検査に入っておらず、マージ条件ではありません。
