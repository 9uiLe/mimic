Android（Material 3）では DatePicker のカレンダーとキーボード入力切替を用途で出し分け、Slider は `steps` で量子化する。タッチターゲットは 48dp を下回らないようにし、現在値は `Text` に `fontFeatureSettings = "tnum"` を当てる。範囲日付は選択時に start/end を正規化し、エラー文言に頼らない。
