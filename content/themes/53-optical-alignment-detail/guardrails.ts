import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "optical-nested-radius-formula",
    themeId: "53",
    title: "入れ子角丸で内側半径が R_outer − padding から大きく逸脱しない（同心角丸の維持）",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "partial",
    threshold: {
      "web-desktop": "computed innerRadius ≤ outerRadius、差分 ≈ padding（±1px）",
      "web-mobile": "同上",
      ios: "inner = max(0, outer − padding) を ConcentricCard で強制",
      android: "innerRadiusDp = (outer − padding).coerceAtLeast(0)",
    },
    tools: {
      "web-desktop": ["design:gate 計測", "CSS calc(var(--r-out) - var(--pad)) lint"],
      "web-mobile": ["Playwright 390px 計測"],
      ios: ["SwiftUI ContainerRelativeShape / ConcentricRectangle", "SwiftLint カスタム"],
      android: ["Compose Shape パラメータ検査"],
    },
    rationale:
      "同心角丸は式で一意に決まる。ラッパーコンポーネントに閉じ込めれば、四隅の余白膨らみを機械で防げる。",
    sourceIds: ["material-3", "apple-hig-layout"],
  },
  {
    id: "optical-single-harsh-shadow-ban",
    themeId: "53",
    title:
      "カードの単一・高不透明度 box-shadow / elevation 1層だけの濃い影を禁止し、多層 elevation トークンのみ許可",
    platforms: ["web-desktop", "web-mobile"],
    detect: "possible",
    autofix: "partial",
    tools: {
      "web-desktop": ["Stylelint custom shadow token", "design:gate"],
      "web-mobile": ["同上"],
    },
    rationale:
      "単一シャドウの濃さは Lint とトークンで検知できる。ダークモードでは影より面輝度差を優先する（テーマ27）。",
    sourceIds: ["material-3", "nng-visual-hierarchy"],
  },
  {
    id: "optical-continuous-corner-ios",
    themeId: "53",
    title:
      "iOS で主要サーフェスの角丸に RoundedRectangle(style: .circular) 単体を使わず .continuous を優先",
    platforms: ["ios"],
    detect: "possible",
    autofix: "partial",
    tools: {
      ios: ["SwiftLint custom（style: .circular 検出）"],
    },
    rationale: "連続曲率の選択は機械検知可能。美しさの最終判断はデザインレビューが要る。",
    sourceIds: ["apple-hig-layout"],
  },
  {
    id: "optical-asymmetric-glyph-offset-review",
    themeId: "53",
    title:
      "非対称 SVG・独自ロゴの光学重心オフセットは bounding-box 中央配置を禁止せず、200% 拡大レビューを必須にする",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "partial",
    autofix: "impossible",
    tools: {
      "web-desktop": ["Storybook オプティカルグリッドオーバーレイ", "手動 PR チェックリスト"],
      "web-mobile": ["実機スクリーンショットレビュー"],
      ios: ["Xcode Preview + グリッド"],
      android: ["Layout Inspector + レビュー"],
    },
    rationale:
      "面積重心の自動計算は可能だが、線幅や鋭角の強調までは視覚と一致しない。センス領域として人が確認する。",
    sourceIds: ["nng-heuristics", "apple-hig-layout"],
  },
];
