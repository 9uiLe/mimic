import type { GuardrailRule } from "../../../schema/guardrail";

export const rules: GuardrailRule[] = [
  {
    id: "perf-cls-budget",
    themeId: "56",
    title: "ページ／フローの CLS が 0.1 を超えない（画像・非同期枠に寸法またはスケルトンがある）",
    platforms: ["web-desktop", "web-mobile"],
    detect: "possible",
    autofix: "partial",
    threshold: {
      "web-desktop": "CLS ≤ 0.1（Lighthouse / field data）",
      "web-mobile": "CLS ≤ 0.1",
    },
    tools: {
      "web-desktop": ["bun run design:gate", "Lighthouse CI"],
      "web-mobile": ["Playwright layout shift 計測"],
      ios: ["XCTest スナップショット差分"],
      android: ["Compose UI Test 高さ固定"],
    },
    rationale:
      "impact fraction をゼロに近づける寸法指定は Lint と E2E で検証できる。スケルトン形状の心理的一致は人が見る。",
    sourceIds: ["web-vitals-cls", "mdn-layout-instability"],
  },
  {
    id: "perf-optimistic-rollback-test",
    themeId: "56",
    title: "楽観更新 API が失敗したときクライアント状態が必ず更新前に戻る",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "impossible",
    threshold: {
      "web-desktop": "onError で S === S0 をユニットテスト",
      "web-mobile": "同上",
      ios: "throw 時に @Published が previous へ",
      android: "API 失敗で StateFlow が previous へ",
    },
    tools: {
      "web-desktop": ["Vitest / RTL", "MSW 失敗モック"],
      "web-mobile": ["同上"],
      ios: ["XCTest async throw"],
      android: ["JUnit + MockWebServer"],
    },
    rationale: "ロールバック漏れは決定的にテストできる。楽観適用の可否は業務リスク判断。",
    sourceIds: ["nng-response-times", "web-vitals-cls"],
  },
  {
    id: "perf-media-intrinsic-size",
    themeId: "56",
    title: "img / 広告 / 埋め込みに width・height または aspect-ratio が指定されている",
    platforms: ["web-desktop", "web-mobile"],
    detect: "possible",
    autofix: "partial",
    tools: {
      "web-desktop": ["HTML Lint", "design:gate"],
      "web-mobile": ["同上"],
      ios: ["固定 frame + AsyncImage placeholder"],
      android: ["Modifier.aspectRatio / heightIn"],
    },
    rationale: "未確保領域への挿入は CLS の主因。寸法欠落は静的に拾える。",
    sourceIds: ["web-vitals-cls", "wcag-reflow"],
  },
  {
    id: "perf-inp-interaction-latency",
    themeId: "56",
    title: "主要インタラクションの入力遅延が 200ms（INP 良好帯）を大きく超えない",
    platforms: ["web-desktop", "web-mobile"],
    detect: "possible",
    autofix: "partial",
    threshold: {
      "web-desktop": "INP p75 ≤ 200ms 目標",
      "web-mobile": "INP p75 ≤ 200ms 目標",
    },
    tools: {
      "web-desktop": ["CrUX / RUM", "Playwright tracing"],
      "web-mobile": ["同上"],
      ios: ["MetricKit Hang Rate"],
      android: ["Firebase Performance"],
    },
    rationale: "400ms 超はドハティ閾値を超える。計測は可能だが改善優先度は人が決める。",
    sourceIds: ["nng-response-times", "web-vitals-cls"],
  },
];
