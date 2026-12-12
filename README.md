# Mimic

Mimicは、デザインの専門用語を知らなくても、依頼者がAIと一緒に「誰が何をしようとして、どこでつまずいたか」を調べるためのデザイン知識と手順を提供します。観察と知識を根拠に変更の要否を選び、対象のUIで確かめます。利用者が目的を果たせたかは、その人の操作から判断します。

## AIとUIを改善する

Pluginの共通の入口は `mode` です。[Mimicの共通方針](https://github.com/9uiLe/mimic/blob/main/agent/mode.md)に沿って、依頼に合う原則とスキルを選びます。UI改善の `ui`、課題の言語化の `reframe`、知識を追加するPRを作る `contribute-knowledge` は、それぞれ単独でも使えます。利用者への知識の説明とMimicへの知識の追加は別の作業です。[スキルの選び方](plugins/README.md#目的に応じて選ぶ)を参照してください。

Claude CodeとCodexではMimicのPluginを呼び出し、「この設定画面、保存できたか分かりづらい」のように相談できます。Pluginの設定と呼び出し方は[導入ガイド](plugins/README.md)を参照してください。URLで使うときは、[AI向けの共通手順](https://raw.githubusercontent.com/9uiLe/mimic/refs/heads/main/agent/README.md)と対象のUIをAIに渡します。

共通手順では、AIが画面や実装を調べ、改善案を左右する前提を掘り下げ、関連知識を選びます。機械検査で確認できたことと、人が使ったときの結果は、それぞれの証拠から判断します。[困り方から調べる索引](agent/symptoms.md)・[保存の作例](agent/saving-example.md)

## 知識を読む

[知識の入口](knowledge/README.md)には概念の一覧と、本文から独立した[意味付き関係グラフ](relations/README.md)があります。AIは関係の型・向き・根拠を使って索引し、目的に応じて読む順序と範囲を決めます。

概念の説明は `knowledge/<概念ID>/KNOWLEDGE.md`、構造化した関係は `relations/graph.json`、関係型の意味は `relations/vocabulary.json` が正本です。説明に使う本文の版・対象範囲と必要な出典・例を確認します。索引やグラフだけを本文の代わりにしません。

[製品の設計判断と知識の適用契約](contracts/README.md)は、説明から独立した構造です。目的・文脈・対象範囲からUI/UXの判断を登録し、必要な知識と契約・確認を結び付けます。人向け説明、AI向け手順、機械可読な台帳・契約・評価記録を提供します。デザインシステムや契約がない判断も記録でき、評価器と形式化手法への変換器は未実装です。

[プロダクト全体のUI設計](topics/product-ui-design.md)は、必要な情報、情報構造、画面・遷移、共通の指針、確かめ方を関連付けて読むための案内です。

[開発資料の図とグラフ](topics/development-diagrams.md)は、アーキテクチャ・設計・データ・性能の説明に使う図を、目的と作成のポイントから選ぶ案内です。

[システムを理解するための情報提示](topics/system-understanding.md)は、人のメンタルモデルの形成と、AIが説明の内容・省略・形式を判断する際の知識への案内です。

## 人向けの閲覧

[GitHub Pages](https://9uile.github.io/mimic/) 向けの閲覧ページでは、仕事中の疑問から知識の候補を比較し、本文・出典・例へ進めます。知識の一覧と[関係を調べるページ](https://9uile.github.io/mimic/graph/)も用意し、知識どうしの関係の型・向き・根拠を読めます。調べ始めた疑問と選んだ知識を保ちながら、入口・本文・関係・出典を行き来できます。

## Repositoryの構成

| 場所 | 役割 |
| --- | --- |
| `agent/` | 外部AIが読む共通手順・困り方から調べる索引・保存の作例 |
| `plugins/` | Claude CodeとCodexの導入ガイドと共通の呼び出し口 |
| `knowledge/` | 概念ごとの本文・出典対応表・説明例 |
| `relations/` | 意味付き関係グラフ・関係型の語彙と利用案内 |
| `contracts/` | 製品の設計判断台帳・知識の適用契約・AI向け手順・機械可読形式と例 |
| `topics/` | 目的や題目に応じた横断的な案内 |
| `guideline/` | 利用・編集・表示・開発・品質検査の方針 |
| `design/` | 閲覧UIのDesign Tokenと、疑問から知識を探す案内 |
| `scripts/` | 正本からの生成と検査。単体ローカルプレビュー用CSSも保持 |
| `web/` | Pages閲覧UIの共通CSSと、共通操作・関係探索のJavaScript |
| `assets/` | Pagesで配布するフォント資産とライセンス |
| `tests/`・`.quality/` | 振る舞いの検査と、その条件・根拠 |
| `.github/` | GitHub Actionsの検査・公開処理 |
| `output/`・`_site/` | Git管理外の下書き・作業出力とPages生成物 |

概念のIDと本文の配置を保ち、知識の説明・関係の構造・閲覧表示をそれぞれの正本で管理します。詳しい境界は[知識の構造ガイド](guideline/knowledge-structure.md)に記載します。

## Repositoryの保守

内容・機能・運用を変更または点検するときは、以下を参照する。

- [Repositoryの方針と利用ガイド](guideline/README.md)
- [知識の構造ガイド](guideline/knowledge-structure.md)
- [閲覧UIのデザインシステム](guideline/design-system.md)
- [開発・公開ガイド](guideline/development.md)

## ライセンス

この Repository は [MITライセンス](LICENSE) で提供します。

参照先の資料と依存ライブラリには、それぞれの権利・ライセンス条件が適用されます。
