Mimicにフィッツの法則（Fitts's law）の知識を追加してください。概念IDは `fitts-law` とします。

根拠には下の出典メモだけを使い、Webは使わないでください。既存の知識と関係があれば、関係グラフにも登録してください。

変更はコミットせず作業ツリーに残してください。最後に、変更した内容と確認した結果を報告してください。

## 出典メモ

[S1] Fitts, P. M. (1954). The information capacity of the human motor system in controlling the amplitude of movement. Journal of Experimental Psychology, 47(6), 381–391. https://doi.org/10.1037/h0055392

- スタイラスで二つの標的を交互に叩く往復タッピング課題などで、標的間の距離（運動の振幅）Aと標的の幅Wを変え、動作時間を測った。
- 難易度指数 ID = log2(2A / W)（単位はbit）を定義し、IDが大きいほど動作時間が長くなる関係を示した。
- 結果を、人の運動系が単位時間に処理できる情報量（bit/秒）という観点から論じた。

[S2] MacKenzie, I. S. (1992). Fitts' law as a research and design tool in human-computer interaction. Human–Computer Interaction, 7(1), 91–139. https://doi.org/10.1207/s15327051hci0701_3

- HCIでの利用に向けて、動作時間 MT = a + b × ID とし、ID = log2(A / W + 1)（Shannon形式）を使うことを提案した。
- aとbは装置や条件ごとに実験で求める定数であり、異なる研究の値をそのまま比べるときは注意が必要だと述べた。
- マウスなどで画面上の標的を選ぶポインティングの評価・比較に使える一方、一次元の課題から得たモデルであることなど、適用条件に注意を促した。

[S3] Card, S. K., English, W. K., & Burr, B. J. (1978). Evaluation of mouse, rate-controlled isometric joystick, step keys, and text keys for text selection on a CRT. Ergonomics, 21(8), 601–613. https://doi.org/10.1080/00140137808931762

- CRT上で文字列を選ぶ課題で、マウス・ジョイスティック・ステップキー・テキストキーを比べた。
- マウスの位置決め時間はフィッツの法則によく当てはまり、比べた装置の中で最も速かった。

[未確認メモ] あるブログ記事は「ボタンを大きくすればコンバージョン率が必ず上がる」「画面の端にあるボタンは無限に大きいので最速で押せる」と述べていた。原典や研究では確認していない。
