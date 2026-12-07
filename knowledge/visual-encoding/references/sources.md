# 視覚変数と意味の対応の出典

確認日: 2026-12-08。
視覚変数の研究から、本文の説明に使う資料を選んだ整理です。網羅的なレビューではありません。
資料ごとに確認できた範囲が異なります。論文の本文を読んだもの、出版社が公開する試し読みの章だけのもの、抄録だけのもの、著者のスライドだけのものを区別して記載します。
引用は確認した版のページを添えます。ページの数え方は資料ごとに記載します。

## 原典と対応する説明

### V1: 成分の水準と視覚変数

Bertin, J. (1983). *Semiology of Graphics: Diagrams, Networks, Maps*. University of Wisconsin Press.
仏語の原著は1967年。確認したのはEsri Pressの2010年版です。[出版社の書籍ページ](https://www.esri.com/en-us/esri-press/browse/semiology-of-graphics-diagrams-networks-maps)。

- 確認箇所: 出版社が公開する試し読みの章（第1部I「情報の分析」、本書p.15–39）だけ。視覚変数を扱う章（p.60–97）と、変数ごとの性質の一覧は確認していない。
- 支える説明:
  - 視覚変数の数は成分の数以上必要であること（p.28）。"The number of visual variables necessary for the representation is at least equal to the number of components in the information."
  - 視覚変数の水準と成分の水準（p.34）。"An order will not be perceptible if the variable is not ordered; a ratio will not be perceptible if the variable is not quantitative." 同じページの箇条書きに "The visual variables must have a level of organization at least equal to that of the components which they represent." とある。
  - 分類のカテゴリの扱い（p.36）。分類のカテゴリは等距離であり、図は "must not disturb this quality by highlighting a particular category or creating a priori groups of categories."
- 証拠: 実験ではなく、図の設計理論。
- 限界: 図・ネットワーク・地図を扱う書籍で、この項目では成分の水準に関する記述だけを確認した。1960年代の紙の図を前提とする。どの視覚変数が区別やまとまりに使えるか、順序を持つかという判定は試し読みの章に含まれない。この項目の本文で色相と明るさの使い分けを述べる箇所は、Bertinではなく[V5]〜[V7]による。

### V2: 表現力と効果の基準

Mackinlay, J. (1986). Automating the Design of Graphical Presentations of Relational Information.
*ACM Transactions on Graphics, 5*(2), 110–141. [DOI](https://doi.org/10.1145/22949.22950)。

- 確認箇所: ACMの公式版の本文で、表現力・効果の節（p.118–126）と図11・図14〜図16を確認した。ページは掲載誌のページ番号。
- 支える説明:
  - 表現力の条件（p.119）。"A set of facts is expressible in a language if it contains a sentence that (1) encodes all the facts in the set, (2) encodes only the facts in the set." 表現できない場合に、文が余計な誤った事実を表すことも述べる（p.118）。
  - 分類のデータを棒グラフにした例（図11、p.122–123）。"The lengths of the bars suggest an ordering on the vertical axis, as if the USA cars were longer or better than the other cars, which is not true for the Nation relation." 多くの人が棒の長さを順序や量の符号と受け取ること（p.122）と、国に順序があるという誤った事実を表すという結論（p.123）。
  - 面積と順序（p.126）。人は面積を順序の情報の符号として受け取ることが多いと述べる。
  - 量の順位（図14、p.125）。ClevelandとMcGillの順位として、位置、長さ、角度・傾き、面積、体積、色・密度を示す。図14の説明は "Cleveland and McGill empirically verified the basic properties of this ranking." と述べ、本文（p.124）は、この順位の基本的な性質を支える実験の証拠があると述べる。
  - 順序と分類への拡張（図15、p.124–125）。"Although this extension was developed using existing psychophysical results and various analyses of the different perceptual tasks, it has not been empirically verified."（p.124）。分類では包含が5番目、形が8番目、順序では包含が7番目。
- 証拠: 関係データの図を自動で設計するツールAPTの設計理論。人を対象にした実験を含まない。効果の基準は推測に基づく理論（conjectural theory）だと述べている（p.124）。
- 限界: 関係データの図（棒グラフ、散布図、接続図など）が対象で、1986年当時の紙と画面を前提とする。図15の順序と分類の順位は未検証の拡張で、順序の順位で彩度と色相を長さより上に置き、明度の項目を持たない。この項目の本文は、この順位表を色の使い分けの根拠にしない。図15で灰色にした欄はそのデータの種類に関係しない課題（"not relevant to these types of data"）を示すもので、不適切という判定ではない。

### V3: 量を読み取る知覚課題の順位

Cleveland, W. S., & McGill, R. (1984). Graphical Perception: Theory, Experimentation, and Application to the Development of Graphical Methods.
*Journal of the American Statistical Association, 79*(387), 531–554. [DOI](https://doi.org/10.1080/01621459.1984.10478080)。

- 確認箇所: 出版社の抄録だけ。論文の本文は確認していない。
- 支える説明: 図から量を読み取る基本的な知覚課題を、正確さによって順序付けたこと。図にはできるだけ上位の課題を使うという指針。
  - 抄録。"Graphs should employ elementary tasks as high in the ordering as possible."
  - 抄録。"The experiments validate these elements but also suggest that the set of elementary tasks should be expanded."
- 証拠: 理論と、参加者が図から量を判断する実験。順位の内容と課題の形式は、Mackinlay（[V2]、p.124–125）とHeerとBostock（[V4]、p.2–3）の記述から間接的に確認した。
- 限界: 参加者の人数・属性と実験の詳細は確認していない。対象は量の情報で、順序や分類には及ばない。1984年の統計図が対象。

### V4: 位置と長さの実験の再現

Heer, J., & Bostock, M. (2010). Crowdsourcing Graphical Perception: Using Mechanical Turk to Assess Visualization Design.
*CHI Conference on Human Factors in Computing Systems*, 203–212. [DOI](https://doi.org/10.1145/1753326.1753357)・[著者の研究室の本文PDF](https://idl.cs.washington.edu/files/2010-MTurk-CHI.pdf)。

- 確認箇所: 論文全体を通読した。この項目の本文で使うのは、実験1AのうちClevelandとMcGillの位置と長さの実験を再現した課題1〜5の結果だけ。ページは著者公開PDFの通し番号。
- 支える説明:
  - 再現の範囲（p.3）。課題1〜3は共通の尺度上の位置、課題4・5は長さで、元の実験の位置と長さの課題に対応する。ClevelandとMcGillの位置と角度の実験については "they used a different task format" と述べ、位置と長さの結果と直接は比べられないとする。
  - 結果（p.3）。"Types 4 and 5 are more accurate than in the original study, but position encoding still significantly outperformed length encoding."
- 証拠: Amazon Mechanical Turkでの実験。380×380ピクセルの図ごとに50人が、2つの印のうち小さいほうが大きいほうの何パーセントかを推定した（p.3）。
- 限界: 量の割合を推定する課題に限る。参加者の表示環境は統制できない（p.1、p.5）。角度と面積の課題は元の実験の再現ではないため、この項目の本文では使わない。分類・まとまり・形・線種は扱っていない。

### V5: 計算機の表示から見た視覚変数

Carpendale, M. S. T. (2003). *Considering Visual Variables as a Basis for Information Visualisation* (Research Report 2001-693).
Department of Computer Science, University of Calgary. [DOI](https://doi.org/10.11575/prism/30495)。

- 確認箇所: 位置・大きさ・形・明度・色・向き・きめ・テクスチャの節を通読した。文字が埋め込まれていないPDFのため、ページの画像で読んだ。ページはPDFの通し番号。
- 支える説明:
  - 大きさ（p.8）。"a change in size will automatically be read as either more or less"
  - 形（p.9–10）。形は部分的に区別やまとまりに使え、量や順序は表さない。意味については "the link between the shape and the intended meaning must be explicit"（p.10）。
  - 明度と色相（p.10–15）。明度は順序を表せるが量は表せない。色相は区別やまとまりに使えるが、順序も量も表せない。虹色の尺度の例で "The immediate visual interpretation follows changes in value instead of changes in hue."（p.15）。
- 証拠: Bertinの視覚変数を計算機の表示に合わせて解釈し直した整理。実験を含まない。
- 限界: 変数ごとの判定はCarpendale自身の解釈で、Bertinの一覧表の再現ではない。連想的（associative）という語の使い方はBertinと異なる（p.5）。Bertinの該当章を確認していないため、両者の一致は確かめていない。

### V6: 表現力・効果とチャネルの順位

Munzner, T. (2014). *Visualization Analysis and Design*. CRC Press. 第5章「Marks and Channels」。
[著者の書籍ページ](https://www.cs.ubc.ca/~tmm/vadbook/)・[著者が公開するスライド](https://www.cs.ubc.ca/~tmm/talks/vad/VAD-2021.pdf)。

- 確認箇所: 書籍の本文は確認していない。著者が公開するスライドの該当箇所だけ。スライド番号はPDFの通し番号。
- 支える説明:
  - 表現力と効果（スライド143）。"expressiveness: match channel type to data type"、"effectiveness: some channels are better than others"。
  - チャネルの順位（スライド144–148）。順序のある属性向け（magnitude channels）と分類向け（identity channels）に分け、分類向けは空間の領域、色相、動き、形の順に挙げる。
  - まとまり（スライド149）。まとまりを表す方法として、包含、接続、近さ、類似を挙げる。
  - 色の分解（スライド322）。明るさ（luminance）と彩度は "ordered can show magnitude"、色相は "categorical can show identity" とする。
- 証拠: 教科書の内容をまとめたスライド。実験ではない。
- 限界: スライドは要点の断片で、書籍の定義文ではない。順位の根拠となった研究と結果の対応は、スライドからは特定できない。

### V7: 意味から連想される色と、色相・明るさの役割

Lin, S., Fortuna, J., Kulkarni, C., Stone, M., & Heer, J. (2013). Selecting Semantically-Resonant Colors for Data Visualization.
*Computer Graphics Forum, 32*(3pt4), 401–410. [DOI](https://doi.org/10.1111/cgf.12127)・[著者の研究室の本文PDF](https://vis.stanford.edu/files/2013-SemanticColor-EuroVis.pdf)。

- 確認箇所: 論文の本文を閲覧。Introduction、2つの実験の参加者と方法、Discussion。ページは著者公開PDFの通し番号（全10ページ）。
- 支える説明:
  - 研究の前提（p.1）。"Appropriate hues help us recognize and discriminate categories. Gradations of luminance or saturation support ordinal and (to a lesser degree) quantitative comparisons."
  - 色の連想の由来（p.1）。連想は物の見た目、よく使われる比喩、言語や文化の慣習に由来しうると述べる。
  - 実験（p.6、p.8）。米国在住の参加者が分類を色分けした棒グラフで値を比べる課題に答えた。比較の基準は、Tableau 20の色を順に割り当てた配色（ordered）である（p.6、Table 1）。
  - 効果の大きさ（p.7、p.8）。連想される色の割り当ては応答を速くし、その効果は果物・野菜のような具体的なカテゴリで大きかった（p.7、4.1.1）。実験1の考察は "Across categories, semantically-resonant assignment had a small but significant effect on response times." と述べ、Cohen's dは約0.15〜0.17、平均の短縮はおよそ1秒で、ブランドや飲料のカテゴリでは小さいか、ほぼ効果がなかった（約0.25秒）とする（p.8、4.2）。
  - 原因（p.9）。"Our crowdsourced experiments show that semantically-resonant colors can lower response times, but do not establish the cause(s) of this improvement." 凡例を見る回数が減るという説明は、今後確かめる仮説として挙げている。
- 証拠: Amazon Mechanical Turkでの比較実験。実験1は米国在住の144人、実験2は302人。主な測定は応答時間。
- 限界: 前提の文は先行研究に基づく説明で、この論文の実験結果ではない。参加者は米国在住で、課題は棒グラフの読み取りに限る。

### V8: 図が使うページの性質と印

Tversky, B. (2011). Visualizing Thought. *Topics in Cognitive Science, 3*(3), 499–535. [DOI](https://doi.org/10.1111/j.1756-8765.2010.01113.x)。

- 確認箇所: 出版社の抄録だけ。論文の本文は確認していない。
- 支える説明: 図はページ上の近さや場所と、点・線・矢印・箱などの印を使って意味を伝えること。抄録は、図が言葉と異なり "they use properties of the page (e.g., proximity and place: center, horizontal/up-down, vertical/left-right) and the marks on it (e.g., dots, lines, arrows, boxes, blobs, likenesses, symbols) to convey meanings" と述べる。
- 証拠: 日常の視覚的なコミュニケーションの分析に基づく論考。
- 限界: 抄録からは個々の対応を確かめた研究の条件や対象は分からない。

### V9: 書字方向と、上と量の対応

Tversky, B., Kugelmass, S., & Winter, A. (1991). Cross-cultural and developmental trends in graphic productions.
*Cognitive Psychology, 23*(4), 515–557. [DOI](https://doi.org/10.1016/0010-0285%2891%2990005-9)。

- 確認箇所: 出版社の抄録だけ。論文の本文は確認していない。
- 支える説明:
  - 書字方向の影響は時間の表現だけに現れ、英語の話者では左から右、アラビア語の話者では右から左が多く、ヘブライ語の話者はその中間だったこと（抄録）。
  - 量と好み（抄録）。"For quantity and preference, all canonical directions except top-to-bottom were used approximately equally by all cultures and ages." 著者らはこの結果を、多い・良いを上に結び付ける普遍的な対応と関連付けている。
- 証拠: 英語・ヘブライ語・アラビア語を使う約1200人の子どもと大人が、空間・時間・量・好みの関係を図で表した。
- 限界: 3つの言語文化だけで、日本語は含まない。図を作る課題であり、図を読む速さや正確さを測ったものではない。

## 説明上の整理と未確認事項

本文の節の分け方と、資料どうしの対応付けは、本Repositoryの説明上の整理です。
色相は分類に、明るさは順序に向くという説明は、Carpendaleの解釈、Munznerのスライド、Linらの前提の文によります。Bertinの一覧表やMackinlayの順位表では確かめていません。
この項目の本文が述べるのは、データの属性を見た目の性質で表すことです。強調のための大きさや色の変更と、量の表現を同じ図で兼ねることについて、ここで引いた資料は述べていません。

次は確認していません。

- ClevelandとMcGillの論文の本文。
- Bertinの視覚変数の章（p.60–97）と、変数ごとの性質の一覧。
- Munznerの書籍の本文。
- Tversky（2011）とTversky・Kugelmass・Winter（1991）の論文の本文。
- 凡例を見なくても対応を読み取れるかを測った研究。
- 線種にどの意味を割り当てるかを論じた資料。

[本文に戻る](../KNOWLEDGE.md)
