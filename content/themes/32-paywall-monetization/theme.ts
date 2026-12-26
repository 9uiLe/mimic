import type { CompleteTheme } from "../../../schema/theme";

export const theme = {
  id: "32",
  slug: "32-paywall-monetization",
  status: "complete",
  category: "research-strategy-ai",
  title: { ja: "課金・ペイウォール・解約フローの設計", en: "Paywall & Monetization" },
  summary:
    "無料トライアル、プラン比較、解約までの流れを、利用者が条件を理解して自分で選べる形に設計する方法を学ぶ。",
  tldr: {
    lead: "課金画面の役割は、押し込むことではなく、いつ・いくら・何のために払うかを納得できる形で示すこと",
    body: "ペイウォールは価値の説明、価格と期間、更新条件、やめ方をひとつの流れとして設計する。条件を隠して得た登録は返金・問い合わせ・低評価・審査指摘につながる。解約しやすさは信頼の一部。",
  },
  sharedPrinciples: [
    "トライアル開始前に更新日・更新後金額・解約すれば請求されないことを示す。",
    "プラン比較は同じ単位で並べ、換算と実請求額を一致させる。",
    "解約入口を登録場所から見つけやすく、確認は必要最小回数に収める。",
    "引き止めは断る選択肢を同等に明確にしたうえでの追加選択肢として設計する。",
  ],
  termIds: [
    "paywall",
    "free-trial-auto-renewal",
    "price-anchoring",
    "cancellation-flow",
    "retention-offer",
    "involuntary-churn",
  ],
  demos: [
    {
      id: "paywall-trial",
      title: "具体例：ペイウォールと解約の Before / After",
      caption:
        "あいまいなトライアルと解約迷路（Before）と、請求タイムラインと正直な解約（After）を操作で比較できます。",
      file: "demos/PaywallDemo.tsx",
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    },
  ],
  mechanism: {
    problem:
      "更新日や金額が見えないトライアル、比較しにくいプラン、たどり着けない解約は、短期売上を守るように見えて返金・低評価・不信を生む。",
    cognitiveOrStructural:
      "目の前の「無料」は強く感じられ、将来の請求は想像しにくい。解約のたびに引き止めが出ると疲労による継続が起きる。",
    whyItSolves:
      "「今日・5日目・7日目」のタイムラインと同条件のプラン比較、解約影響の事前説明と1回確認で、本人の意思どおりに終われる。",
    practicalPrinciples:
      "登録から解約までを一本の体験として設計し、解約率だけでなく返金率・問い合わせ理由・再登録率を見る。",
  },
  engineering: {
    conclusion: "表示項目の欠落と手順の長さは検査できるが、納得できる説明かどうかは判断できない。",
    detectability: "partial",
    autofix: "partial",
    checks: [
      {
        target: "価格・期間・更新条件の表示漏れ",
        detect: "possible",
        autofix: "partial",
        tools: ["UI テスト", "商品情報からの文案生成"],
        notes: "StoreKit displayPrice を唯一の情報源にできる。",
      },
      {
        target: "表示価格とストア商品価格の不一致",
        detect: "possible",
        autofix: "possible",
        tools: ["StoreKit テスト", "Play Billing テスト"],
        notes: "自動同期で防げる。",
      },
      {
        target: "解約までの画面数・タップ数",
        detect: "possible",
        autofix: "impossible",
        tools: ["E2E フロー計測"],
        notes: "妥当な回数は設計判断。",
      },
      {
        target: "価値の説明が利用者の目的に合っているか",
        detect: "impossible",
        autofix: "impossible",
        tools: ["ユーザーテスト"],
        notes: "誰が何のために払うかの理解が必要。",
      },
    ],
    rootCauses: [
      "分かりやすい説明は利用者の状況によって変わる。",
      "引き止めが親切か圧力かは文言の強さと繰り返しの印象で決まる。",
      "正当な確認画面があるため画面数だけでは悪いとは限らない。",
    ],
    realisticApproach:
      "ストア商品から条件文案を生成し、解約フローの深さを E2E で上限監視する。説明の質はレビューとテストで守る。",
  },
  platformEngineering: {
    "web-desktop": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Playwright", "Stripe / Paddle 統合テスト"],
      impossibleReason: "サブスク文言の誤解は法域と利用者の経験に依存する。",
      guardrails: [
        "チェックアウト直前に更新日と税込価格を再表示する。",
        "解約リンクをアカウント設定のトップレベルに置く。",
      ],
      codeExample: {
        language: "html",
        title: "更新条件の明示",
        source: `<aside aria-labelledby="trial-terms">
  <h2 id="trial-terms">7日間無料トライアル</h2>
  <p>7日目に ¥600 / 月で自動更新。それ以前に解約すれば請求されません。</p>
</aside>`,
      },
    },
    "web-mobile": {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Playwright 390px", "決済フロー E2E"],
      impossibleReason: "狭い画面で折りたたんだ条件が見落とされるリスクは UX 判断。",
      guardrails: ["価格と更新日を CTA の直上に置く。", "解約は 44px 以上のボタンで提供する。"],
      codeExample: {
        language: "css",
        title: "CTA 直上の条件テキスト",
        source: `.trial-cta { display: flex; flex-direction: column; gap: var(--space-8); }
.trial-terms { font-size: var(--type-body-2-size); }`,
      },
    },
    ios: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["StoreKit 2", "XCUITest", "スナップショット"],
      impossibleReason: "システム購入シート前のカスタム説明の十分さは人が判断する。",
      guardrails: [
        "TrialTerms を Product.displayPrice から組み立てる。",
        "解約は設定アプリとアプリ内管理の両方から同等に到達できるようにする。",
      ],
      codeExample: {
        language: "swift",
        title: "TrialTermsBuilder",
        source: `struct TrialTerms: Equatable {
  let trialDays: Int
  let renewalPrice: String
  let periodLabel: String
}

enum TrialTermsBuilder {
  static func make(from product: Product) -> TrialTerms? {
    guard let sub = product.subscription,
          let offer = sub.introductoryOffer,
          offer.paymentMode == .freeTrial else { return nil }
    let days = offer.period.value
  return TrialTerms(trialDays: days, renewalPrice: product.displayPrice,
    periodLabel: sub.subscriptionPeriod.unit == .year ? "年" : "月")
  }
}`,
      },
    },
    android: {
      status: "applies",
      detect: "partial",
      autofix: "partial",
      tools: ["Play Billing Library", "Espresso", "Compose UI Test"],
      impossibleReason: "Play の地域別価格表示と説明の整合は運用判断が必要。",
      guardrails: [
        "Google Play 購入画面の前に同等の条件をアプリ内で見せる。",
        "解約は Play のサブスク管理とアプリ内から同じ階層で案内する。",
      ],
      codeExample: {
        language: "kotlin",
        title: "購入前タイムライン UI",
        source: `@Composable
fun TrialTimeline(trialDays: Int, price: String) {
  Text("今日：無料で開始")
  Text("\${trialDays - 2}日目：終了前リマインド")
  Text("\${trialDays}日目：$price で自動更新")
}`,
      },
    },
  },
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "applies",
      principles: [
        "価格表と FAQ を同じ画面内でスクロールなく比較できるようにする。",
        "解約はアカウント設定の明確なリンクから 2 クリック以内を目安にする。",
      ],
      constraints: [
        "hover だけの細い解約リンクは避ける。",
        "通貨と税込表示を決済プロバイダと一致させる。",
      ],
      interactions: [
        "キーボードでプラン選択と解約まで完了できる。",
        "領収書と更新予定日をメールとアカウントで再確認できる。",
      ],
      detectionNotes: "Playwright で CTA 近傍の条件テキストの有無を検査する。",
      sourceIds: ["nng-heuristics", "ftc-dark-patterns"],
    },
    "web-mobile": {
      status: "applies",
      role: "core",
      principles: [
        "縦長ペイウォールでも更新条件を CTA より上に固定表示する。",
        "解約迷路のような多段モーダルを作らない。",
      ],
      constraints: [
        "App Store / Play 課金に誘導する場合もアプリ内で条件を先に示す。",
        "引き止めオファーを拒否しづらい色だけにしない。",
      ],
      interactions: [
        "一時停止と解約を同じ階層のボタンで選べる。",
        "解約確認は影響説明と 1 回の確定で完結させる。",
      ],
      detectionNotes: "390px E2E で解約タップ数を計測する。",
      sourceIds: ["apple-hig-in-app-purchase", "google-play-billing"],
    },
    ios: {
      status: "applies",
      role: "core",
      principles: [
        "App Store サブスク表示要件を満たすカスタムペイウォールを先に見せる。",
        "管理は設定アプリとアプリ内の両方から辿れるようにする。",
      ],
      constraints: [
        "StoreKit シートは価格の正本だが、利用者はシート前に理解したい。",
        "Offer code とトライアル条件を混同させない。",
      ],
      interactions: [
        "還元インセンティブより解約理由の理解を優先する確認画面を挟む。",
        "Family Sharing の影響を解約前に説明する。",
      ],
      detectionNotes: "XCUITest で管理画面から解約確定までの深さを測る。",
      sourceIds: ["apple-subscription-storekit", "apple-hig-in-app-purchase"],
    },
    android: {
      status: "applies",
      role: "core",
      principles: [
        "Play のサブスクポリシーに沿った価格・期間・解約案内を購入前に表示する。",
        "解約と一時停止を同じ管理画面に並べる。",
      ],
      constraints: [
        "外部決済と Play 課金の条件表示を混在させない。",
        "地域価格の差を説明しないまま比較しない。",
      ],
      interactions: [
        "Play 管理画面への deep link をアプリ内から提供する。",
        "引き止めは「解約する」と同視覚重みのボタンで断れる。",
      ],
      detectionNotes: "Billing テストと UI テストで価格一致とフロー深さを監視する。",
      sourceIds: ["google-play-billing", "material-3-dialogs"],
    },
  },
  checklist: [
    "トライアル開始ボタンの近くに、更新日・更新後金額・解約すれば請求されないことが書かれているか。",
    "解約の入口は登録した場所から迷わずたどり着け、確認は必要な回数に収まっているか。",
    "プラン比較は同じ単位で比べられ、換算と実請求額が一致しているか。",
  ],
  relatedThemeIds: ["31", "33", "12", "08"],
  sourceIds: ["apple-subscription-storekit", "google-play-billing", "apple-hig-in-app-purchase"],
} satisfies CompleteTheme;
