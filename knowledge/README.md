# 知識の入口

デジタルUIに関するデザインの知識・概念・思想・哲学を、一つにつき一つのディレクトリに置きます。この索引と、本文から独立した[意味付き関係グラフ](../relations/README.md)から必要な概念を探せます。

[グラフのJSON](../relations/graph.json)は概念と根拠付きの関係、[関係型の語彙](../relations/vocabulary.json)は型・向き・推移規則の正本です。AIは階層・依存・関連などの意味を区別して自由に索引し、目的に応じて読む順序と範囲を決めます。固定の読書順序や必読の概念集合はありません。人向けには[Pagesの関係グラフ](https://9uile.github.io/mimic/graph/)を用意します。

概念の定義と説明は各本文、原典と主張の対応は各 `references/sources.md` にあります。グラフは本文の説明を置き換えません。関係の未記載は、無関係であることを意味しません。

知識を成果物へ適用した記録や、満たすべき状態を扱うときは、本文から独立した[適用契約](https://github.com/9uiLe/mimic/blob/main/contracts/README.md)を参照します。人向け説明、AI向け利用手順、機械可読な基準を用意しています。現在は構造・判定規則と説明例であり、全概念の形式化や評価器の実装を完了したものではありません。

製品全体のUI/UXを判断するときは、同じ入口から、案件の目的・対象範囲・設計判断台帳へ進みます。必要な判断を先に記録し、使う知識や契約を対応付けます。用意済みの契約やデザインシステムだけで判断対象を限定しません。

この知識を使って説明するAIは、[説明に図を添える判断](../guideline/README.md#説明に図を添える判断)に従い、関係をたどる問いや傾向を見比べる問いには図を添えます。図の形・色・配置・大きさ・線種が何を表すかを決めるときは[図の見た目に意味を持たせる](../guideline/README.md#図の見た目に意味を持たせる)に従い、背景となる出典の説明は[視覚変数と意味の対応](visual-encoding/KNOWLEDGE.md)で読みます。

設計に使う知識を選ぶときは、[設計判断に使う知識を選ぶ原則](../guideline/README.md#設計判断に使う知識を選ぶ原則)から、いま決めたい問いに合う本文へ進む。

UIの違和感から調べるときは[困り方から調べる索引](../agent/symptoms.md)を使います。改善の相談から結果の確認までは[AI向けの共通手順](../agent/README.md)を参照できます。

## 読む本文

| ID | 正本 | 説明すること |
| --- | --- | --- |
| `ecological-interface-design` | [Ecological Interface Design](ecological-interface-design/KNOWLEDGE.md) | 作業領域の制約をインターフェースに表す設計枠組み |
| `external-representations` | [外的表象](external-representations/KNOWLEDGE.md) | 外部環境に表された情報と、頭の中の処理との関係 |
| `conceptual-models` | [概念モデル](conceptual-models/KNOWLEDGE.md) | 構成要素を結び、仕組みや動作を理解する枠組み |
| `grouping` | [グルーピング](grouping/KNOWLEDGE.md) | 意味上の分類、近接によるまとまり、名称や見出しの役割 |
| `visual-hierarchy` | [視覚的な優先順位](visual-hierarchy/KNOWLEDGE.md) | 相対的な強調、内容の階層、業務上の優先度の違い |
| `lightness-and-luminance` | [明度と相対輝度](lightness-and-luminance/KNOWLEDGE.md) | 色の明るさに関する表現と、コントラスト計算に使う量の違い |
| `color-contrast` | [色コントラスト](color-contrast/KNOWLEDGE.md) | 前景・背景の組み合わせと、文字・UIの識別に関する条件 |
| `design-tokens` | [Design Token](design-tokens/KNOWLEDGE.md) | 設計上の意図と値を、名前・参照・役割で共有する仕組み |
| `ai-slop` | [AI Slop](ai-slop/KNOWLEDGE.md) | 批評語の用法、UIへの射程、不要要素と画一化の違い |
| `aesthetic-and-minimalist-design` | [Aesthetic and Minimalist Design](aesthetic-and-minimalist-design/KNOWLEDGE.md) | 必要情報を保ち、不要な要素との競合を減らすUXヒューリスティック |
| `typography` | [Typography](typography/KNOWLEDGE.md) | 日本語と英数字を含む文字の形・組み方、役割、拡大への対応 |
| `layout-spacing` | [レイアウトの余白](layout-spacing/KNOWLEDGE.md) | コンポーネント・グループ・セクション間の間隔と、尺度・情報密度の関係 |
| `alignment-and-grids` | [整列とグリッド](alignment-and-grids/KNOWLEDGE.md) | 列・行・共通の基準線による配置と、余白の量との違い |
| `color-context` | [色の文脈と相互作用](color-context/KNOWLEDGE.md) | 周囲との関係で色を見る考え方と、色の値や計算比との違い |
| `ui-layering` | [UIのレイヤー構造](ui-layering/KNOWLEDGE.md) | 重なり順・不透明度・影による見え方と、視覚的な強調との違い |
| `human-centered-design` | [人間中心設計](human-centered-design/KNOWLEDGE.md) | 利用者の目的と文脈を理解し、評価と反復を通じて設計する立場 |
| `user-journeys` | [ユーザージャーニー](user-journeys/KNOWLEDGE.md) | 利用前後の出来事、接点、関係者を通して体験を捉えること |
| `information-architecture` | [情報アーキテクチャ](information-architecture/KNOWLEDGE.md) | 情報や機能の定義・関係・分類・命名と、ナビゲーションとの違い |
| `interaction-design` | [インタラクションデザイン](interaction-design/KNOWLEDGE.md) | 利用者の行為とシステムの応答、画面の役割、状態と遷移の関係 |
| `system-status-visibility` | [システム状態の可視性](system-status-visibility/KNOWLEDGE.md) | 状態と成否を、作業に合う場所とタイミングで伝えること |
| `error-recovery` | [エラーからの回復](error-recovery/KNOWLEDGE.md) | 問題に気づき、理解し、作業を続けられるようにすること |
| `design-systems` | [デザインシステム](design-systems/KNOWLEDGE.md) | 原則・パターン・部品・指針を共有し、適用と更新を扱う仕組み |
| `usability-testing` | [ユーザビリティテスト](usability-testing/KNOWLEDGE.md) | 利用者が課題を試す際の観察と、設計上の仮定を確かめること |
| `scenario-based-design` | [シナリオに基づくデザイン](scenario-based-design/KNOWLEDGE.md) | 人の活動の物語を設計作業の主要な表現として使う考え方 |
| `goal-directed-design` | [Goal-Directed Design](goal-directed-design/KNOWLEDGE.md) | 利用者の目標とシナリオから要求・製品の構成を考える方法 |
| `reflective-conversation` | [設計状況との省察的な対話](reflective-conversation/KNOWLEDGE.md) | 設計の変更と結果の読み取りを通じて問題や意図を考え直す過程 |
| `sketches-and-prototypes` | [スケッチとプロトタイプ](sketches-and-prototypes/KNOWLEDGE.md) | 表現物の性質と、探索・具体化・検査などの意図による区別 |
| `visual-style` | [UIの視覚的なスタイル](visual-style/KNOWLEDGE.md) | 視覚表現の組み合わせ、目的との関係、統一感と表現の幅 |
| `double-diamond` | [Double Diamond](double-diamond/KNOWLEDGE.md) | 問題と解決案の探索と絞り込みを、四つの活動で表すプロセス |
| `user-research` | [ユーザーリサーチ](user-research/KNOWLEDGE.md) | 利用者の行動・目標・文脈を調べ、設計判断の根拠を得る活動 |
| `user-needs` | [ユーザーニーズ](user-needs/KNOWLEDGE.md) | 利用者が達成する必要のあることと、特定の解決案との違い |
| `user-stories` | [ユーザーストーリーと受入条件](user-stories/KNOWLEDGE.md) | 利用者の必要に対応する仕事と、成果を確認する条件の表現 |
| `heart-framework` | [HEARTと目標・シグナル・指標](heart-framework/KNOWLEDGE.md) | 利用体験の目標から、兆候と測定指標を考える枠組み |
| `ios-branding` | [iOSにおけるブランド表現](ios-branding/KNOWLEDGE.md) | iOSの慣れた操作と、内容・文字・動きによる製品の個性との関係 |
| `liquid-glass` | [Liquid Glass](liquid-glass/KNOWLEDGE.md) | Appleの素材が表す層、背景への適応、操作に応じた動き |
| `app-icons` | [アプリアイコン](app-icons/KNOWLEDGE.md) | ブランド側の狙いとストア素材の役割分担、擬人化・対比・クロップとOSの制約 |
| `functional-icons` | [製品内の機能アイコン](functional-icons/KNOWLEDGE.md) | 操作や状態を伝える記号、線・塗り・斜線のバリエーションと状態間の動き |
| `edge-to-edge` | [Edge-to-Edge](edge-to-edge/KNOWLEDGE.md) | システムUIの背後まで広げる描画と、Android・iPhoneで内容や操作を保護する配置 |
| `c4-model` | [C4モデルとアーキテクチャ図](c4-model/KNOWLEDGE.md) | システムの境界・構成・配置を、抽象度と責務をそろえて伝える方法 |
| `uml` | [UMLによる構造と振る舞いの図](uml/KNOWLEDGE.md) | 構造・やり取り・処理・状態を描き分けるモデリング言語と図の用途 |
| `data-flow-diagrams` | [データフロー図（DFD）](data-flow-diagrams/KNOWLEDGE.md) | 処理・保存先・外部実体の間を流れるデータと、制御フローとの違い |
| `entity-relationship-diagrams` | [ER図とデータの関連](entity-relationship-diagrams/KNOWLEDGE.md) | エンティティ間の関係、多重度・任意性、概念・論理・物理モデルの違い |
| `statistical-charts` | [統計グラフによる比較・推移・分布の表現](statistical-charts/KNOWLEDGE.md) | 開発・性能評価での図種の選び方と、数量・分布・測定条件の読み取り |
| `visual-encoding` | [視覚変数と意味の対応](visual-encoding/KNOWLEDGE.md) | 位置・長さ・明るさ・色相・形などの見た目と、量・順序・分類の情報との対応 |
| `mental-models` | [メンタルモデルの形成と修正](mental-models/KNOWLEDGE.md) | 既有知識、因果推論、自己説明、比較と転移、理解の自己評価 |
| `cognitive-load` | [認知負荷と既有知識](cognitive-load/KNOWLEDGE.md) | 学習中の処理負担と、既有知識によって変わる説明の役割 |
| `multimedia-learning` | [マルチメディア学習](multimedia-learning/KNOWLEDGE.md) | 言葉と図の統合、事前学習、配置・分割、動きの条件 |
| `explanation-design` | [理解を支える説明の選択と忠実さ](explanation-design/KNOWLEDGE.md) | 比較対象に応じた説明、忠実さと説明範囲、検証の負担 |
| `heading-visual-variables` | [見出しの視覚変数](heading-visual-variables/KNOWLEDGE.md) | 見出しの大きさ、太さ、字間、行間、書体、色、揃え、直後の空きを動かしたときの印象 |
| `body-text-visual-variables` | [本文の視覚変数](body-text-visual-variables/KNOWLEDGE.md) | 見出しと前後の段落に挟んだ本文の大きさ、行間、行長、書体を動かしたときの印象 |
| `emphasis-figure-visual-variables` | [強調する数字と記号の視覚変数](emphasis-figure-visual-variables/KNOWLEDGE.md) | 説明とラベルの隣の数字や印の大きさ、太さ、色を動かしたときの印象 |
| `status-visual-variables` | [状態表示の視覚変数](status-visual-variables/KNOWLEDGE.md) | 一覧の行の中の状態語の太さと文字色を動かしたときの印象 |
| `button-visual-variables` | [ボタンの視覚変数](button-visual-variables/KNOWLEDGE.md) | 説明文の下のボタンの地、角、空き、文字の太さを動かしたときの印象 |
| `list-table-visual-variables` | [一覧と表の視覚変数](list-table-visual-variables/KNOWLEDGE.md) | 見出しと一文に挟んだ表の行間と文字の大きさを動かしたときの印象 |
| `grouping-separator-visual-variables` | [まとまりの区切りの視覚変数](grouping-separator-visual-variables/KNOWLEDGE.md) | 並んだ三つの塊のあいだの空き、線、面の内側を動かしたときの印象 |

各 `KNOWLEDGE.md` と、そこから参照する補足資料が正本です。この索引だけを読んで、個別の本文を参照済みとは扱いません。

## 参照する前に

`KNOWLEDGE.md` 先頭の `id`・`title`・`version`・`scope` を確認し、説明に使う本文と必要な出典・補足を読みます。構造化した関係は本文メタデータへ重複して持たず、`relations/` を参照します。

具体的なUIの文字スタイルを示すときは、[利用ガイドのTypographyの提示方針](../guideline/README.md#uiのtypographyを具体的に示すとき)を参照します。

使う概念の定義、背景、対象範囲、関連概念との違いを本文で読みます。出典の主張に触れるときは、本文から `references/sources.md` と原典の該当箇所へ進みます。`examples/` は説明用の例として読み、出典による効果の実証や案件への採用案と区別します。必要な知識がない場合は、その不足を明記します。

実際に読めた本文と版を確認します。本文を取得できなかった場合に参照済みとは報告しません。知識の説明と、個別UIでの適用・検証を区別します。

## 複数の概念から読む

[「システムを理解するための情報提示」](../topics/system-understanding.md)は、メンタルモデルの形成、処理負担、説明の内容と形式を調べる案内です。
AIが何を見せ、何を後に回すかを考える際に、研究の知見と説明用の作例を区別して参照できます。

[「開発資料の図とグラフを選ぶ」](../topics/development-diagrams.md)は、アーキテクチャ・振る舞い・データ・性能の問いから、図の用途と作り方を調べる案内です。各本文の出典と、架空の注文システムを使った説明例へ進めます。

横断的な案内は[「プロダクトデザインの進め方と定義」](../topics/product-design.md)、[「シナリオから機能と画面構成を考える」](../topics/scenario-to-screen.md)、[「プロダクト全体のUI設計」](../topics/product-ui-design.md)、[「判断材料の選定」](../topics/decision-material-selection.md)、[「色の知識」](../topics/color.md)、[「AI Slopに関する知識」](../topics/ai-slop.md)です。案内は個別概念の本文や出典を取り込んだ全文ではありません。使う概念の `KNOWLEDGE.md` へ進みます。

「判断材料の選定」からは、UIの文字・画像・ボタンの情報の多さ、必要性、重要度、目立ち方の関係を説明する知識へ進めます。

製品UIの設計では、主要操作や注目点にアクセントカラーを割り当てます。具体的なUI色を提示するときは、色とは独立した[Design Tokenの本文](design-tokens/KNOWLEDGE.md)と[色への適用例](design-tokens/examples/color-presentation.md)を読み、[利用ガイドの色の提示方針](../guideline/README.md#uiの色を具体的に示すとき)に従います。
