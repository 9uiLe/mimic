import { useState } from "react";

type DemoMode = "before" | "after";
type Axis = "h" | "e" | "a" | "r" | "t";

type AxisSpec = {
  goal: string;
  signal: string;
  metric: string;
  guardrail: string;
};

const AXIS_SPECS = {
  h: {
    goal: "通知がうるさくなく、必要な情報だけ気持ちよく届く",
    signal: "アプリ内満足度が高く、通知OFFや低評価レビューが増えない",
    metric: "CSAT（5段階満足度）・OS通知オプトアウト率",
    guardrail: "通知OFF率が +1.5% 以上悪化したら即ロールバック",
  },
  e: {
    goal: "ユーザーが日常的に自分の意思で記事やレシピを探しに戻る",
    signal: "週あたりの能動的な検索・保存アクションが増える",
    metric: "WAU あたりの平均保存数・週3日以上アクティブ率",
    guardrail: "プッシュ経由の5秒未満離脱（誤タップ）を除外して集計し、深度の水増しを防ぐ",
  },
  a: {
    goal: "新しい「フォルダ整理」機能を既存ユーザーが迷わず使い始める",
    signal: "リリース後14日以内に初回フォルダ作成を完了する",
    metric: "アクティブユーザーのうち初回フォルダ作成完了率",
    guardrail: "作成画面を開いたのに完了せず離脱する率（作成ドロップ率）+2% 超で停止",
  },
  r: {
    goal: "一度保存したユーザーが翌週・翌月も繰り返し活用する",
    signal: "初回利用から7日後・30日後も戻ってきて保存一覧を開く",
    metric: "Day 7 / Day 30 リテンション率（コホート別）",
    guardrail: "アンインストール率の急増がないか同時監視し、継続を水増しする施策を拒否",
  },
  t: {
    goal: "目的の項目を迷わず・素早く・エラーなく見つけて完了できる",
    signal: "検索から目的画面到達までの時間が短く、やり直しが少ない",
    metric: "タスク完了率・中央値所要時間（Time on Task）・エラー率",
    guardrail: "完了率が上がっても誤操作による取り消し（Undo）が増えていないか",
  },
} satisfies Record<Axis, AxisSpec>;

export default function HeartMetricsDemo() {
  const [mode, setMode] = useState<DemoMode>("before");
  const [axis, setAxis] = useState<Axis>("t");
  const vanity = mode === "before";
  const spec = AXIS_SPECS[axis];

  return (
    <div className="demo" data-demo-id="heart-metrics" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="指標設計の切替"
      >
        <button type="button" role="tab" aria-selected={vanity} onClick={() => setMode("before")}>
          Before（PV・CTR単独追い）
        </button>
        <button type="button" role="tab" aria-selected={!vanity} onClick={() => setMode("after")}>
          After（HEART 設計）
        </button>
      </div>
      {!vanity ? (
        <div
          className="segmented"
          data-layout="row"
          data-coupling="group"
          role="tablist"
          aria-label="HEART 軸"
        >
          {(
            [
              ["h", "H 満足"],
              ["e", "E 深度"],
              ["a", "A 導入"],
              ["r", "R 継続"],
              ["t", "T 成功"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={axis === value}
              onClick={() => setAxis(value)}
            >
              {label}
            </button>
          ))}
        </div>
      ) : null}
      <div
        className="a11y-panel"
        data-coupling="group"
        data-inset="group"
        data-spacing-exempt={vanity ? "before-demo" : undefined}
      >
        <p className="demo-kicker">施策：ホームのおすすめ通知とフォルダ整理</p>
        {vanity ? (
          <>
            <p className="text-danger">起動数 +32%、PV +45% — 数値だけ見ると大成功に見える。</p>
            <p className="demo-note">
              しかし通知を1日5回に増やし未読バッジを固定すると、2週間後に通知OFFとアンインストールが急増（グッドハートの罠）。
            </p>
          </>
        ) : (
          <>
            <p className="text-success">
              Goal → Signal → Metric + Guardrail（{axis.toUpperCase()} 軸）
            </p>
            <ul>
              <li>Goal：{spec.goal}</li>
              <li>Signal：{spec.signal}</li>
              <li>Metric：{spec.metric}</li>
              <li>Guardrail：{spec.guardrail}</li>
            </ul>
          </>
        )}
      </div>
      <p className="demo-note" data-salience="supporting">
        Before（虚栄の指標の罠）と After（HEART + ガードレール設計）を切り替え、5つの軸それぞれで
        Goal → Signal → Metric → Guardrail がどう接続されるか確認してください。
      </p>
    </div>
  );
}
