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
  lanes: {
    "web-desktop": {
      status: "applies",
      role: "applies",
    },
    "web-mobile": {
      status: "applies",
      role: "core",
    },
    ios: {
      status: "applies",
      role: "core",
    },
    android: {
      status: "applies",
      role: "core",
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
