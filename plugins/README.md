# Claude CodeとCodexからMimicを使う

どちらのPluginも呼び出すたびに選んだスキルの手順・原則をMimicの `main` から読みます。索引・知識も同じ場所から取得します。読み取りに使えるWeb、GitHubまたはシェルの接続が必要です。Pluginの同梱ファイルは呼び出し口なので、知識の更新を取り込むための再インストールは不要です。新しいスキルの呼び出し口を取得するにはPluginを更新します。Pluginを使わない場合は、下表のリンク先と相談の対象をAIに渡します。

## 目的に応じて選ぶ

共通の入口は `mode` です。依頼に合う原則とスキルを選び、必要な作業だけを進めます。各スキルは独立して使えるため、目的が決まっていれば直接呼び出せます。表の順番で実行する必要はなく、他のスキルの出力も必須ではありません。

| スキル | 使う場面と返すもの |
| --- | --- |
| `mode` | [Mimicの共通方針](../agent/mode.md)。会話のデザイン作業に方針を適用し、依頼に合う原則とスキルを選ぶ |
| `ui` | [UI改善](https://raw.githubusercontent.com/9uiLe/mimic/refs/heads/main/agent/README.md)。対象を調べ、設計案・試作・実装と確認結果を返す |
| `reframe` | [課題の言語化](../agent/reframe.md)。意図、専門用語と平易な説明、範囲を保った依頼文を返す |
| `contribute-knowledge` | [知識への貢献](../agent/contribute-knowledge.md)。指定された不足を調査し、知識を追加・修正するPRを作る |
| `principle-ground-design-terms` | [知識を探す際の原則](../agent/principles/ground-design-terms.md)。利用者の言葉を観察と概念に対応づけ、原因の早合点や知識の見落としを防ぐ |

たとえば、`$reframe この画面がごちゃごちゃしている、という依頼を整理して`、`$contribute-knowledge この概念の不足を調査してMimicへ追加するPRを作って` のように依頼します。Claude Codeでは `/mimic:reframe` のように呼び出します。原則は該当する判断に適用するもので、独立した工程ではありません。

Plugin名でMimicを識別できるため、スキル名の `mimic-` は外しました。2.0.0から旧名 `mimic-ui` は `ui` になります。旧名の別名は残していません。保存してある呼び出し文も新しい名前に変更してください。Codexで同名のスキルが候補に出る場合は、Mimicのスキルを選びます。

UI相談で調べた知識はその相談の回答として利用者に返します。知識の不足が見つかったという理由だけで貢献スキルを起動せず、知識を追加するPRの作成・マージを待たずに回答やUI改善を進めます。知識への貢献は別に依頼されたときに行い、繰り返し利用することで知識と案内を改善します。

## Claude Code

Claude Codeのセッションで次のコマンドを実行します。

```text
/plugin marketplace add 9uiLe/mimic
/plugin install mimic@mimic-marketplace
/reload-plugins
```

対象のプロジェクトで、たとえば `/mimic:mode 設定画面で保存できたか分かりづらい` と入力します。UI改善を直接頼む場合は `/mimic:ui` を使います。Plugin自体の更新を自動化したい場合は、`/plugin` のMarketplacesで `mimic-marketplace` の自動更新を有効にできます。[Claude Code公式ガイド](https://code.claude.com/docs/en/discover-plugins)

## Codex

Plugin対応版のCodex CLIで、マーケットプレイスを登録してインストールします。

```sh
codex plugin marketplace add 9uiLe/mimic
codex plugin add mimic@mimic-marketplace
```

対象のプロジェクトでCodexを開き、たとえば `$mode 設定画面で保存できたか分かりづらい` と入力します。UI改善を直接頼む場合は `$ui` を使います。候補が表示される環境では一覧からMimicのスキルを選べます。CodexデスクトップのPluginsから使う場合は、Mimicマーケットプレイスを選び、Mimicをインストールします。配布元の更新は `codex plugin marketplace upgrade mimic-marketplace` で行えます。[CodexのPlugin配布ガイド](https://developers.openai.com/codex/plugins/build/)・[CLIリファレンス](https://developers.openai.com/codex/cli/reference/#codex-plugin)

## 参照の確認

[保存の作例](../agent/saving-example.md)に近い相談で呼び出し、索引を経てシステム状態とエラー回復の本文・版・出典を読めるかを確認します。参照先が更新されたら、新しい相談で同じPluginを呼び出し、更新後の版を読み取れるかを見ます。呼び出し時のネットワーク制限や読取権限は各環境に従います。
