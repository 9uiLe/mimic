import type { GlossaryTerm } from "../../schema/theme.ts";

export const glossary = [
  {
    id: "visual-hierarchy",
    ja: "視覚的階層",
    en: "Visual Hierarchy",
    definition:
      "要素の大きさ・太さ・色・余白の差を使って、情報の重要度と読む順番を視覚的に示す設計原則。",
    related: ["focal-point", "scannability", "typographic-scale"],
    sourceIds: ["nng-hierarchy", "material-structure"],
  },
  {
    id: "focal-point",
    ja: "フォーカルポイント",
    en: "Focal Point",
    definition: "画面を開いた瞬間に最初に視線が着地する主役要素。1画面に1つ明確に置くのが基本。",
    related: ["visual-hierarchy"],
    sourceIds: ["nng-hierarchy"],
  },
  {
    id: "scannability",
    ja: "スキャナビリティ",
    en: "Scannability",
    definition: "文章を精読しなくても、流し読みだけで要点を素早く拾える度合い。",
    related: ["visual-hierarchy"],
    sourceIds: ["nng-hierarchy"],
  },
  {
    id: "typographic-scale",
    ja: "タイポグラフィックスケール",
    en: "Typographic Scale",
    definition: "見出し・本文・注釈などの文字サイズを一定の比率で体系化した段階設計。",
    related: ["visual-hierarchy"],
    sourceIds: ["apple-hig-type"],
  },
  {
    id: "squint-test",
    ja: "スクイントテスト",
    en: "Squint Test",
    definition:
      "目を細めたり画面をぼかしたりして、文字が読めない状態でも最重要要素とボタンが判別できるか確かめる手法。",
    related: ["visual-hierarchy", "preattentive"],
    sourceIds: ["nng-hierarchy"],
  },
  {
    id: "preattentive",
    ja: "前注意的処理",
    en: "Pre-attentive Processing",
    definition:
      "意識して文字を読む前（約0.2秒以下）に、脳が大きさ・明度差・色・位置を自動グループ化する視覚処理。",
    related: ["visual-hierarchy"],
    sourceIds: ["nng-hierarchy"],
  },
  {
    id: "thumb-zone",
    ja: "親指ゾーン",
    en: "Thumb Zone",
    definition:
      "片手で端末を持ったとき、親指が届く範囲を到達しやすさで分けた領域。Steven Hoober の観察調査で広く知られる。",
    related: ["reachability", "fat-finger"],
    sourceIds: ["hoober-hold"],
  },
  {
    id: "reachability",
    ja: "リーチアビリティ",
    en: "Reachability",
    definition: "片手操作で画面上の要素へ届きやすいかという性質。iPhone の機能名としても使われる。",
    related: ["thumb-zone"],
    sourceIds: ["apple-hig-layout", "hoober-hold"],
  },
  {
    id: "bottom-sheet",
    ja: "ボトムシート",
    en: "Bottom Sheet",
    definition:
      "画面下部からせり上がるパネル。選択肢や補助操作を、親指の届く位置にまとめて出せる。",
    related: ["thumb-zone", "sticky-cta"],
    sourceIds: ["material-3", "apple-hig"],
  },
  {
    id: "sticky-cta",
    ja: "下部固定アクション",
    en: "Sticky Bottom CTA",
    definition: "主要なボタンを画面下部に固定し、スクロール位置に関係なく押せるようにする配置。",
    related: ["thumb-zone"],
    sourceIds: ["apple-hig-layout"],
  },
  {
    id: "fat-finger",
    ja: "ファットフィンガー問題",
    en: "Fat Finger Problem",
    definition:
      "指先は接触面積が広く、狙った位置とずれることがある問題。タップ領域の大きさと間隔の設計に関わる。",
    related: ["touch-target"],
    sourceIds: ["wcag-target-size", "hoober-hold"],
  },
  {
    id: "touch-target",
    ja: "タップ領域",
    en: "Touch Target",
    definition:
      "操作を受け付ける当たり判定の大きさ。WCAG 2.2 は最小 24×24 CSS px、iOS は 44×44 pt、Android は 48×48 dp を目安にする。",
    related: ["fat-finger"],
    sourceIds: ["wcag-target-size", "apple-hig-a11y", "android-a11y"],
  },
  {
    id: "wcag",
    ja: "WCAG",
    en: "Web Content Accessibility Guidelines",
    definition:
      "アクセシビリティの国際標準。知覚可能・操作可能・理解可能・堅牢の4原則（POUR）と達成基準（A / AA / AAA）を定める。",
    related: ["contrast-ratio", "dynamic-type"],
    sourceIds: ["wcag-22"],
  },
  {
    id: "dynamic-type",
    ja: "Dynamic Type",
    en: "Dynamic Type",
    definition:
      "iOS のシステム文字サイズ設定に応じてアプリのフォントとレイアウトを自動伸縮させる仕組み。固定値フォントや固定高さはこれを破壊する。",
    related: ["font-scale", "wcag"],
    sourceIds: ["apple-hig-type", "wcag-resize-text"],
  },
  {
    id: "voiceover",
    ja: "VoiceOver",
    en: "VoiceOver",
    definition:
      "iOS 標準の画面読み上げ機能。label・value・traits・hint とフォーカス順序を適切に構造化する必要がある。",
    related: ["talkback", "semantic-group"],
    sourceIds: ["apple-hig-a11y"],
  },
  {
    id: "talkback",
    ja: "TalkBack",
    en: "TalkBack",
    definition:
      "Android 標準の画面読み上げ機能。contentDescription と Role、フォーカス順を設計する。",
    related: ["voiceover"],
    sourceIds: ["android-a11y", "android-compose-a11y"],
  },
  {
    id: "contrast-ratio",
    ja: "カラーコントラスト比",
    en: "Contrast Ratio",
    definition:
      "文字色と背景色の輝度比。WCAG AA では通常テキスト 4.5:1 以上、大きな文字や UI 部品は 3:1 以上が求められる。",
    related: ["wcag"],
    sourceIds: ["wcag-contrast"],
  },
  {
    id: "semantic-group",
    ja: "セマンティックグルーピング",
    en: "Accessibility Combine",
    definition:
      "カード内の複数テキストを1つの読み上げ単位にまとめ、スクリーンリーダーのスワイプ回数を減らす手法。",
    related: ["voiceover", "talkback"],
    sourceIds: ["apple-hig-a11y", "android-compose-a11y"],
  },
  {
    id: "curb-cut",
    ja: "カーブカット効果",
    en: "Curb-Cut Effect",
    definition:
      "車椅子用スロープがベビーカー利用者にも恩恵をもたらすように、アクセシビリティ対応が全員の UX を底上げする現象。",
    related: ["wcag"],
    sourceIds: ["wcag-22"],
  },
  {
    id: "font-scale",
    ja: "フォントスケール",
    en: "Font Scale",
    definition:
      "Android のシステム文字サイズ設定。固定 sp 以外の高さ指定は拡大時に文字切れを起こす。",
    related: ["dynamic-type"],
    sourceIds: ["android-a11y"],
  },
  {
    id: "multi-platform",
    ja: "マルチプラットフォーム設計",
    en: "Multi-Platform Design",
    definition:
      "iOS・Android・Web など複数環境にまたがるプロダクトで、共通化と環境最適化の境界を設計する考え方。",
    related: ["platform-conventions", "adaptive-ui"],
    sourceIds: ["apple-hig", "material-3"],
  },
  {
    id: "hig",
    ja: "Human Interface Guidelines",
    en: "Human Interface Guidelines",
    definition:
      "Apple が定める iOS / macOS 向け設計指針。明瞭さ、敬意、奥行き、エッジスワイプなどの操作文法を規定する。",
    related: ["platform-conventions"],
    sourceIds: ["apple-hig"],
  },
  {
    id: "material-design-3",
    ja: "Material Design 3",
    en: "Material Design 3",
    definition:
      "Google が定める Android 向け設計体系。FAB、Top App Bar、Navigation Bar などのコンポーネント文法を持つ。",
    related: ["platform-conventions"],
    sourceIds: ["material-3"],
  },
  {
    id: "platform-conventions",
    ja: "プラットフォーム慣習",
    en: "Platform Conventions",
    definition:
      "ユーザーが普段使っている OS やブラウザから学習済みの操作パターン（戻るジェスチャー、日付ピッカーなど）。",
    related: ["jakobs-law", "uncanny-valley-ui"],
    sourceIds: ["nng-jakob", "apple-hig-ios"],
  },
  {
    id: "jakobs-law",
    ja: "ヤコブの法則",
    en: "Jakob's Law",
    definition:
      "ユーザーはほとんどの時間を他のサイトやアプリで過ごすため、慣れた操作と同じ動きを期待する、という経験則。",
    related: ["platform-conventions"],
    sourceIds: ["nng-jakob"],
  },
  {
    id: "uncanny-valley-ui",
    ja: "UIの不気味の谷",
    en: "Uncanny Valley in UI",
    definition:
      "ネイティブっぽく見えるのに微妙に標準と挙動が違うことで、ユーザーが違和感や不信感を覚える現象。",
    related: ["platform-conventions"],
    sourceIds: ["apple-hig", "material-3"],
  },
  {
    id: "adaptive-ui",
    ja: "アダプティブ UI",
    en: "Adaptive UI",
    definition:
      "画面サイズだけでなく、OS・入力デバイス・アクセシビリティ設定に応じて最適な部品へ切り替える設計手法。",
    related: ["multi-platform", "breakpoints"],
    sourceIds: ["material-breakpoints"],
  },
  {
    id: "constraint-layout",
    ja: "制約ベースレイアウト",
    en: "Constraint-Based Layout",
    definition:
      "要素の位置を座標で指定せず、親子・兄弟の関係と余白の制約から配置を計算する仕組み。Auto Layout、Flexbox、Compose の制約がこれに当たる。",
    related: ["hug-fill", "reflow"],
    sourceIds: ["apple-hig-layout", "mdn-container"],
  },
  {
    id: "hug-fill",
    ja: "Hug / Fill",
    en: "Hug / Fill",
    definition:
      "Hug は内容の大きさに合わせ、Fill は親の残り幅を埋める寸法の決め方。Fixed は内容で変わらない数値固定。",
    related: ["constraint-layout"],
    sourceIds: ["apple-hig-layout"],
  },
  {
    id: "reflow",
    ja: "リフロー",
    en: "Reflow",
    definition:
      "利用できる幅が変わったとき、横並びを縦積みに変えるなど配置そのものを組み替えること。WCAG 1.4.10 でも求められる。",
    related: ["breakpoints", "constraint-layout"],
    sourceIds: ["wcag-reflow"],
  },
  {
    id: "breakpoints",
    ja: "ブレークポイント",
    en: "Breakpoints",
    definition:
      "レイアウトを切り替える境目の幅。Material 3 では Compact など5段階、iOS では Size Class で大まかに分けることが多い。",
    related: ["reflow", "adaptive-ui"],
    sourceIds: ["material-breakpoints", "android-window-size"],
  },
  {
    id: "safe-area",
    ja: "セーフエリア",
    en: "Safe Area",
    definition:
      "ノッチ、ホームインジケータ、ブラウザ UI、キーボードに内容や操作が隠れないよう確保する領域。",
    related: ["constraint-layout"],
    sourceIds: ["apple-hig-layout"],
  },
] as const satisfies readonly GlossaryTerm[];
