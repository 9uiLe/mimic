import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  {
    id: "optical-icon-keyline-grid",
    ja: "光学グリッド / キーライン",
    en: "Optical Grid / Keylines",
    definition:
      "24×24px の枠内に正方形・円・縦長・横長の基準ガイドを設け、形が違っても並んだときの視覚的な大きさを揃える設計図。",
    relatedIds: ["icon-stroke-weight-scale", "optical-icon-grid-24"],
    themeIds: ["54"],
  },
  {
    id: "icon-filled-outlined-states",
    ja: "Filled と Outlined の使い分け",
    en: "Filled vs Outlined Icon States",
    definition:
      "未選択を線画（Outlined）、選択中を塗り（Filled）にするなど、状態の差を色だけでなく形状密度でも伝えるルール。",
    relatedIds: ["icon-stroke-weight-scale"],
    themeIds: ["54"],
  },
  {
    id: "icon-stroke-weight-scale",
    ja: "アイコン線幅スケール",
    en: "Icon Stroke Weight Scale",
    definition:
      "同一ファミリー内で stroke-width を 1.5〜2px 帯に固定し、混在を防ぐ。Dynamic Type では SF Symbols がウェイトに追従する。",
    relatedIds: ["optical-icon-keyline-grid"],
    themeIds: ["54"],
  },
  {
    id: "media-aspect-object-fit",
    ja: "アスペクト比と object-fit",
    en: "Aspect Ratio & Object-fit",
    definition:
      "コンテナの縦横比（16:9, 4:3, 1:1）を固定し、画像を歪ませず cover / scaledToFill で切り抜く設計。",
    relatedIds: ["media-focal-point-crop", "media-inner-hairline"],
    themeIds: ["54"],
  },
  {
    id: "media-inner-hairline",
    ja: "インナーヘアライン境界",
    en: "Inner Hairline Border on Images",
    definition:
      "写真の縁に不透明度 6〜10% 程度の薄い内側 1px 枠線を引き、白背景の写真がライトモード背景に溶け込むのを防ぐ。",
    relatedIds: ["media-aspect-object-fit"],
    themeIds: ["54"],
  },
  {
    id: "media-focal-point-crop",
    ja: "焦点（フォーカルポイント）トリミング",
    en: "Focal Point Cropping",
    definition:
      "object-position やスマートクロップで、人物の顔など重要領域が切り抜きで欠けないよう焦点を指定する。商品・風景は人手確認が残る。",
    relatedIds: ["media-graceful-imagery-fallback"],
    themeIds: ["54"],
  },
  {
    id: "media-graceful-imagery-fallback",
    ja: "画像フォールバック",
    en: "Graceful Imagery Fallback",
    definition:
      "未設定・読み込み失敗時に壊れた画像アイコンを出さず、イニシャルやカテゴリ色のプレースホルダーへ自然に着地させる設計。",
    relatedIds: ["media-aspect-object-fit"],
    themeIds: ["54"],
  },
];
