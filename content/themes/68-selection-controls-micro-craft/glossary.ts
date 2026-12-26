import type { GlossaryTerm } from "../../../schema/glossary";

export const terms: GlossaryTerm[] = [
  { id: "selection-dead-zone", ja: "デッドゾーン", en: "Dead zone", definition: "チェックボックスとラベルの隙間など、押しても反応しない領域。", relatedIds: ["target-size"], themeIds: ["68", "44"] },
  { id: "switch-thumb-elongation", ja: "サム伸長", en: "Thumb elongation", definition: "押下中に Switch のつまみを横に約 1.22 倍伸ばす手応え。", relatedIds: ["target-size"], themeIds: ["68"] },
  { id: "checkbox-indeterminate-draw", ja: "中間状態の描画", en: "Indeterminate draw", definition: "一部選択を横線で示し、aria-checked=mixed で伝える。", relatedIds: ["selection-controls"], themeIds: ["68", "44"] },
  { id: "segmented-sliding-pill", ja: "スライディングピル", en: "Sliding pill", definition: "Segmented の背景を transform で移動し、太字幅を事前確保する。", relatedIds: ["selection-controls"], themeIds: ["68"] },
  { id: "first-line-control-align", ja: "1 行目揃え", en: "First-line alignment", definition: "複数行ラベルで印を 1 行目の中央に合わせる。", relatedIds: ["typography"], themeIds: ["68"] },
  { id: "optimistic-switch-rollback", ja: "楽観的更新とロールバック", en: "Optimistic rollback", definition: "Switch を先に切り替え、保存失敗時だけ元に戻す。", relatedIds: ["perceived-performance"], themeIds: ["68", "56"] },
  { id: "roving-radio-tab", ja: "ロービング tabindex", en: "Roving tabindex", definition: "ラジオグループで Tab は 1 止まり、矢印で移動する。", relatedIds: ["focus-visible-ring"], themeIds: ["68", "57"] },
  { id: "switch-track-inset", ja: "トラックの溝", en: "Switch track inset", definition: "オフトラックを透過縁と内側影でへこませる表面処理。", relatedIds: ["nested-card-radius"], themeIds: ["68", "64"] },
];