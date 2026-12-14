# 本文の視覚変数の出典と説明の範囲

本項目の版は[本文](../KNOWLEDGE.md)で確認します。以下を2026年12月14日に確認しました。

| 本文の主張 | 出典と該当箇所 | 範囲・留意点 |
| --- | --- | --- |
| Bodyは既定で17ポイントのRegular、行送り22。細い太さは小さい文字で避ける。 | [Apple Human Interface Guidelines — Typography](https://developer.apple.com/design/human-interface-guidelines/typography.md) | iOSとiPadOSのLarge既定。他環境の最小値ではない。 |
| body largeは1rem、行高1.5rem、太さregular、字間0.03125rem。本文の行高の目安は約1.5倍。 | [material-webのtypescale、Version 34.0.21](https://github.com/material-components/material-web/blob/main/tokens/versions/latest/sass/_md-sys-typescale.scss)、[Applying type](https://m3.material.io/styles/typography/applying-type) | 確認したトークンと、Material 3の読みやすさの説明。1.5倍とトークンの比は一致する。 |
| 本文の漢字と仮名はベタ組が最も読みやすい。段落先頭の字下げは全角が原則。 | [W3C JLREQ、2020-08-11 §2.1.3](https://www.w3.org/TR/2020/NOTE-jlreq-20200811/#principles_of_arrangement_of_kanji_and_kana_characters)、[§3.5.1](https://www.w3.org/TR/2020/NOTE-jlreq-20200811/#line_head_indent_at_the_beginning_of_paragraphs) | 日本語の書籍組版。UIの段落を必ず一字下げにしない。 |
| 幅80字（CJKは40字）、行間1.5、段落間は行間の1.5倍などを、利用者が得られる手段。作者の初期値ではない。 | [WCAG 2.2、SC 1.4.8](https://www.w3.org/TR/2024/REC-WCAG22-20241212/#visual-presentation) | Level AAA。注1は、コンテンツがその値を使う必要はないと述べる。 |
| 大きな文字でなければ、文字と背景は4.5:1以上。 | [WCAG 2.2、SC 1.4.3](https://www.w3.org/TR/2024/REC-WCAG22-20241212/#contrast-minimum) | WebのLevel AA。16pxの本文は、およそ24pxの大きな文字には入らない。 |

明朝とゴシックの気分の差、段落間のどこで別の塊に見えるかは、経験則です。見本の数値は資料の範囲にまたがる段階であり、推奨の一組ではありません。

[本文に戻る](../KNOWLEDGE.md)
