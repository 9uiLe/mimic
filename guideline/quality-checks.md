# 変更の根拠と品質検査

機械検査の成功は、仕様や命名の意味を採用したことにはなりません。知識本文の意味と根拠は[運用方針](README.md)に従います。

## 確定した検査条件

数値・対象・限定した禁止名・除外理由の正本は [.quality/policy.json](../.quality/policy.json)、既存違反の基準は [.quality/baseline.json](../.quality/baseline.json) です。検査の振る舞いは `scripts/quality/` と `tests/quality_*_test.py` が定めます。

名前が業務上の役割を表すか、接頭辞を足しただけでないか、他言語の識別子や業務仕様が正しいかは、人が差分で確認します。コードとテストしか根拠がない説明は「現状の記録」とし、「確定」に書き換えません。

## 案内の件数と版

件数や版を文書へ転記せず、定義元へ案内します。概念の一覧は `scripts/pages-catalog.ts` の `conceptIds`、版は各本文の先頭が定義元です。転記の一部は `scripts/quality/document_references.py` が拒否しますが、別の言い換えや参照先の意味はレビューで確認します。

## 基準と検査条件を変えるとき

改善や改名で既存違反が減ったら `bun run quality:ratchet` で基準を縮小し、その差分もステージします。数値の緩和、対象の削減、例外の追加、比較元の変更は通常の更新として通さず、根拠と影響を別にレビューします。`quality:check` が出力する検査設定・基準・hook・CI・テストの変更は、`git diff <比較元> -- <対象>` で確認します。

変更したコードと根拠・検証方法の対応は [.quality/change-contracts.json](../.quality/change-contracts.json) に置きます。対応の存在は機械検査し、内容の正しさは別にレビューします。テストを変えるときは[テストの根拠と故障検出](test-evidence.md)に従います。

## 手元での実行

```sh
nix develop path:. --command bun run setup:hooks
nix develop path:. --command bun run quality:check
nix develop path:. --command bun run quality:test
nix develop path:. --command bun run test:effectiveness
nix develop path:. --command bun run verify
```

## 取り込み保護

ローカルhookは迂回でき、候補側が変更できるworkflowだけではworkflow自体の弱体化を防げません。`main`の取り込み保護で `Repository Quality / repository-quality` を必須チェックにし、検査条件・workflowの変更を独立したレビュー対象にする設定は、組織の権限で行います。担当者は未確定です。リモートへのpush、PR作成、取り込み保護の変更は、差分・検査結果を提示した後の許可対象です。
