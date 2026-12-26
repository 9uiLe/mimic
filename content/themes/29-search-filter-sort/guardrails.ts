export const rules = [
  {
    id: "zero-results-recovery-actions",
    themeId: "29",
    title: "検索 0 件画面には条件緩和または解除の具体的アクションを置く",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "impossible",
    tools: {
      "web-desktop": ["Playwright 空状態のボタン存在検査", "スナップショット回帰"],
      "web-mobile": ["Playwright 390px 空状態 CTA", "axe-core"],
      ios: ["XCUITest 空状態", "Accessibility Audit"],
      android: ["Compose UI Test", "Espresso 空状態"],
    },
    rationale:
      "CTA の有無は UI テストで検証できる。どの条件を先に緩めるかは検索ログと事業判断が必要。",
    sourceIds: ["nng-faceted-search", "baymard-zero-results"],
  },
  {
    id: "search-input-debounce",
    themeId: "29",
    title: "検索入力は 250ms 前後の debounce とリクエストキャンセルを共通化する",
    platforms: ["web-desktop", "web-mobile", "ios", "android"],
    detect: "possible",
    autofix: "possible",
    tools: {
      "web-desktop": ["ネットワークログの E2E", "SearchCoordinator の単体テスト"],
      "web-mobile": ["入力イベント間隔の計測"],
      ios: ["Combine debounce の契約テスト"],
      android: ["Kotlin Flow debounce の契約テスト"],
    },
    rationale:
      "過剰 API 呼び出しは計測とラッパーで抑えられる。最適な待ち時間は端末とネットワーク次第。",
    sourceIds: ["nng-site-search", "nng-faceted-search"],
  },
];
