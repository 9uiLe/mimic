# 見出しの視覚変数の出典と説明の範囲

本項目の版は[本文](../KNOWLEDGE.md)で確認します。以下を2026年12月14日に確認しました。本文の変数の並びはMimicによる編集であり、一つの資料の分類ではありません。

| 本文の主張 | 出典と該当箇所 | 範囲・留意点 |
| --- | --- | --- |
| 見出しはレベルに応じた大きさにし、書籍の例では本文9ポイントに対し10、12、14ポイントがある。15〜20%ずつ増やす方法もある。明朝とゴシックが通常で、拡大時に太さを上げることがある。横組の大・中見出しは中央そろえが多い。短い見出しのアキ組はレベルの表示そのものではない。 | [W3C JLREQ、2020-08-11 §4.1.3](https://www.w3.org/TR/2020/NOTE-jlreq-20200811/#font_selection_and_font_size_of_heading) | 主な対象は一般書籍。ポイント数と中央そろえをUIの既定にしない。 |
| 漢字・仮名は原則ベタ組。本文はベタ組が最も読みやすい。大きい見出しでは詰め組の例がある。 | [W3C JLREQ、2020-08-11 §2.1.3](https://www.w3.org/TR/2020/NOTE-jlreq-20200811/#principles_of_arrangement_of_kanji_and_kana_characters) | 日本語組版の配置原則。SF Proのトラッキング表とは別の対象。 |
| 折り返した見出しや副題は、一体に見えるよう行間や空きを狭くする。別行見出しの直後に本文を続ける。小見出しでは前を一行空ける処理がある。 | [W3C JLREQ、2020-08-11 §4.1.1](https://www.w3.org/TR/2020/NOTE-jlreq-20200811/#types_of_headings)、[§4.1.6](https://www.w3.org/TR/2020/NOTE-jlreq-20200811/#processing_of_gyoudori) | 行取りを含む書籍の配置。UIの行高トークンの指定ではない。 |
| 細い太さは特に小さい文字で避け、RegularからBoldを優先する。太さ・大きさ・色で階層を表す。書体を増やしすぎない。Large既定のHeadline、Title、Large Titleのサイズ・太さ・行送り。SF Proのサイズ別トラッキング。 | [Apple Human Interface Guidelines — Typography](https://developer.apple.com/design/human-interface-guidelines/typography.md) | iOS、iPadOS、tvOS、visionOS、watchOSの指針を含む。Largeの表はiOSとiPadOSの既定コンテンツサイズ。macOSはDynamic Typeの対象外。掲載値は他環境の最小値ではない。 |
| display、headline、title、body、labelの役割。見出し系は行高約1.2倍、本文系は約1.5倍。日本語は行を高くする言語群。文字色はon-surfaceが既定。大きい文字3:1、小さい文字4.5:1。 | [Material Design 3 — Applying type](https://m3.material.io/styles/typography/applying-type) | Material 3の指針。約1.2倍は目安で、下のトークンの比と一致しない段がある。 |
| 確認したWebトークンでは、title large 1.375rem／1.75rem、headline small 1.5rem／2rem、headline medium 1.75rem／2.25rem、headline large 2rem／2.5rem、display large 3.5625rem／4rem。headlineの字間は0、display largeは-0.015625rem。baselineの太さはregular。 | [material-webのtypescale、ファイル内のVersion 34.0.21](https://github.com/material-components/material-web/blob/main/tokens/versions/latest/sass/_md-sys-typescale.scss) | `main`上の生成トークン。強調用スタイルの数値はこのファイルには無かった。16pxを1remとしたときのpx換算はWebの一般的なルートサイズであり、トークン自身はremで記されている。 |
| 強調用スタイルはより高い太さで、見出しや選択に使う。部品の既定はbaseline。重い書体は字間を広げる調整が要ることがある。ごく細い太さと、小さいサイズの過度な太さに注意する。 | [Material Design 3 — Type scale tokens](https://m3.material.io/styles/typography/type-scale-tokens)、[Editorial treatments](https://m3.material.io/styles/typography/editorial-treatments) | 強調用の具体的な太さの数値は、確認したトークンファイルからは採っていない。 |
| 通常文字は4.5:1、大きな文字は3:1。大きな文字は18ポイント以上、または14ポイント以上の太字。比は明暗で計算し、色相は読みの成績にほぼ効かない。閾値は丸めない。細い書体は指定より薄く見えることがある。 | [WCAG 2.2、2024-12-12、SC 1.4.3](https://www.w3.org/TR/2024/REC-WCAG22-20241212/#contrast-minimum)、[Understanding SC 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) | WebコンテンツのLevel AA。Understandingは規範ではない。ptとpxの対応はUnderstandingの注。見本の各色の比は、この式をそのsRGB値に適用した計算である。 |
| 文書の見出しは、階層を増やしすぎず、中央揃えより前後の空きで強調し、太字はイタリックより読みやすい、とする実務上のパラメータ。拡大は小さい増分で足りる、という立場。 | [Butterick’s Practical Typography — Headings](https://practicaltypography.com/headings.html) | 主に文書組版。UIのTitleやLarge Titleの段差を否定する実験結果ではない。 |

見本の16、20、24、28、34px、太さ300〜700、字間-1〜8px、行間倍率1.05〜1.8、直後の空き8〜56pxは、上の資料の範囲にまたがる段階であり、資料が推奨した一組の値ではありません。白地との比が約2.5:1の#A3A3A3は、基準を下回る段階を見せるための値です。字形は Noto Sans JP（Sans 2.004 のサブセット可変フォント）と Noto Serif JP（Serif 2.003 のサブセット可変フォント）から輪郭化しています。フォントファイル自体は収録せず、SIL Open Font License のフォントを生成時に使っています。

ゴシックはUI的で明朝は落ち着いて見える、色相で緊急さが生じる、彩度でブランドのアクセントに見える、行頭と中央の使い分けの印象、直後の空きのどこで節が分かれて見えるか、同じ書体で600と700の差が小さいことがある、という記述は経験則です。出典の主張ではありません。

[見本](../examples/specimens.md)はMimicが変数定義から生成した作例です。原典の図の転載でも、読みやすさの測定でもありません。

[本文に戻る](../KNOWLEDGE.md)
