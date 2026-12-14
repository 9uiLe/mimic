# 見出しの変数見本

## 何を固定しているか

各図は、見出しが節の境目に置かれた小さな塊です。直前は次の2行、直後は次の4行で、この本文は全段階で同じです。

先週は確認が後回しになり、共有が金曜に寄った。
今週は、始める前に順番を決めておく。

月曜の朝に、未完了の項目だけを取り出す。
担当が空いているものは、その場で名前を書く。
金曜の夕方に、終わったものと残ったものを分ける。
残ったものは、次の週の最初に戻す。

見出しの既定は、大きさ24px、太さ600、字間0、色#1A1A1A、Noto Sans JP です。図ごとに、見出しの一つの変数だけを変えます。行間の図だけ、見出しを「未完了を月曜の朝に並べ」「担当が空ならその場で決める」の二行にしています。

字形は Noto Sans JP と Noto Serif JP の可変フォントから輪郭にしているので、開く環境のフォントには依存しません。入力は同じディレクトリの `variables.json` です。リポジトリのルートで次を実行すると、同じSVGを再生成します。フォントのパスは `NOTO_SANS_JP` と `NOTO_SERIF_JP` です。

```sh
python3 scripts/outline-specimens.py knowledge/heading-visual-variables/examples/variables.json
```

見本は説明用の作例です。読み速度や好みの測定ではありません。

## 図

文字の大きさ。本文の大きさは固定です。

![見出しを16pxにし、前後の本文は16pxのままにした塊](./font-size-16.svg)

[16pxの見本を開く](./font-size-16.svg)

![見出しを20pxにし、前後の本文は16pxのままにした塊](./font-size-20.svg)

[20pxの見本を開く](./font-size-20.svg)

![見出しを24pxにし、前後の本文は16pxのままにした塊](./font-size-24.svg)

[24pxの見本を開く](./font-size-24.svg)

![見出しを28pxにし、前後の本文は16pxのままにした塊](./font-size-28.svg)

[28pxの見本を開く](./font-size-28.svg)

![見出しを34pxにし、前後の本文は16pxのままにした塊](./font-size-34.svg)

[34pxの見本を開く](./font-size-34.svg)

太さ。本文は400のままです。

![見出しの太さを300にし、前後の本文は400のままにした塊](./font-weight-300.svg)

[太さ300の見本を開く](./font-weight-300.svg)

![見出しの太さを400にし、前後の本文は400のままにした塊](./font-weight-400.svg)

[太さ400の見本を開く](./font-weight-400.svg)

![見出しの太さを600にし、前後の本文は400のままにした塊](./font-weight-600.svg)

[太さ600の見本を開く](./font-weight-600.svg)

![見出しの太さを700にし、前後の本文は400のままにした塊](./font-weight-700.svg)

[太さ700の見本を開く](./font-weight-700.svg)

字間。本文の字間は0のままです。

![見出しの字間を-1pxにし、前後の本文はベタ組のままにした塊](./letter-spacing-m1.svg)

[字間-1pxの見本を開く](./letter-spacing-m1.svg)

![見出しの字間を0にし、前後の本文もベタ組にした塊](./letter-spacing-0.svg)

[字間0の見本を開く](./letter-spacing-0.svg)

![見出しの字間を2pxにし、前後の本文はベタ組のままにした塊](./letter-spacing-2.svg)

[字間2pxの見本を開く](./letter-spacing-2.svg)

![見出しの字間を8pxにし、前後の本文はベタ組のままにした塊](./letter-spacing-8.svg)

[字間8pxの見本を開く](./letter-spacing-8.svg)

折り返した見出しの行間。数値は、次の行のベースラインまでの倍率です。

![二行の見出しの行間を1.05にし、前後の本文の行間は固定した塊](./line-height-105.svg)

[行間1.05の見本を開く](./line-height-105.svg)

![二行の見出しの行間を1.2にし、前後の本文の行間は固定した塊](./line-height-12.svg)

[行間1.2の見本を開く](./line-height-12.svg)

![二行の見出しの行間を1.5にし、前後の本文の行間は固定した塊](./line-height-15.svg)

[行間1.5の見本を開く](./line-height-15.svg)

![二行の見出しの行間を1.8にし、前後の本文の行間は固定した塊](./line-height-18.svg)

[行間1.8の見本を開く](./line-height-18.svg)

書体。本文はゴシックのままです。

![見出しをゴシックにし、前後の本文もゴシックにした塊](./typeface-gothic.svg)

[ゴシックの見本を開く](./typeface-gothic.svg)

![見出しを明朝にし、前後の本文はゴシックのままにした塊](./typeface-mincho.svg)

[明朝の見本を開く](./typeface-mincho.svg)

明度。本文の色は固定です。

![見出しを#141414にし、前後の本文の色は固定した塊](./lightness-141414.svg)

[#141414の見本を開く](./lightness-141414.svg)

![見出しを#4A4A4Aにし、前後の本文の色は固定した塊](./lightness-4a4a4a.svg)

[#4A4A4Aの見本を開く](./lightness-4a4a4a.svg)

![見出しを#767676にし、前後の本文の色は固定した塊](./lightness-767676.svg)

[#767676の見本を開く](./lightness-767676.svg)

![見出しを#A3A3A3にし、前後の本文の色は固定した塊](./lightness-a3a3a3.svg)

[#A3A3A3の見本を開く](./lightness-a3a3a3.svg)

色相。いずれも暗い色です。

![見出しを無彩色にし、前後の本文の色は固定した塊](./hue-1c1c1c.svg)

[無彩色の見本を開く](./hue-1c1c1c.svg)

![見出しを青にし、前後の本文の色は固定した塊](./hue-1a2744.svg)

[青の見本を開く](./hue-1a2744.svg)

![見出しを赤にし、前後の本文の色は固定した塊](./hue-3a1a1a.svg)

[赤の見本を開く](./hue-3a1a1a.svg)

![見出しを緑にし、前後の本文の色は固定した塊](./hue-143028.svg)

[緑の見本を開く](./hue-143028.svg)

彩度。本文の色は固定です。

![見出しを彩度のない灰色にし、前後の本文の色は固定した塊](./saturation-2e2e2e.svg)

[彩度なしの見本を開く](./saturation-2e2e2e.svg)

![見出しを弱い青にし、前後の本文の色は固定した塊](./saturation-16325c.svg)

[弱い青の見本を開く](./saturation-16325c.svg)

![見出しを強い青にし、前後の本文の色は固定した塊](./saturation-0a3a8c.svg)

[強い青の見本を開く](./saturation-0a3a8c.svg)

揃え。本文は行頭のままです。

![見出しを行頭にそろえ、前後の本文も行頭にした塊](./alignment-start.svg)

[行頭の見本を開く](./alignment-start.svg)

![見出しを中央にそろえ、前後の本文は行頭のままにした塊](./alignment-middle.svg)

[中央の見本を開く](./alignment-middle.svg)

![見出しを行末にそろえ、前後の本文は行頭のままにした塊](./alignment-end.svg)

[行末の見本を開く](./alignment-end.svg)

見出しと直後の本文との空き。直前との空きは固定です。

![見出しの直後を8pxにし、直前の本文との空きは固定した塊](./following-gap-8.svg)

[直後8pxの見本を開く](./following-gap-8.svg)

![見出しの直後を18pxにし、直前の本文との空きは固定した塊](./following-gap-18.svg)

[直後18pxの見本を開く](./following-gap-18.svg)

![見出しの直後を32pxにし、直前の本文との空きは固定した塊](./following-gap-32.svg)

[直後32pxの見本を開く](./following-gap-32.svg)

![見出しの直後を56pxにし、直前の本文との空きは固定した塊](./following-gap-56.svg)

[直後56pxの見本を開く](./following-gap-56.svg)

主張と出典の対応は[出典](../references/sources.md)、変数の説明は[本文](../KNOWLEDGE.md)にあります。
