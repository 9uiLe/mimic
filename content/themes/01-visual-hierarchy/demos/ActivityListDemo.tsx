import { useState } from "react";

type DemoMode = "before" | "after";

const ITEMS = [
  {
    title: "PR #142 がマージされました",
    body: "iOS のタブ切り替えアニメーションの遅延を修正し、60fps を維持できるようにしました。",
    time: "3分前",
  },
  {
    title: "デザインレビューのコメントが2件あります",
    body: "オンボーディング画面のスキップ導線が弱いため、配置の見直しを提案しています。",
    time: "28分前",
  },
  {
    title: "CI ビルドが成功しました",
    body: "main ブランチの全テスト（184件）が 2分14秒 で完了しました。",
    time: "2時間前",
  },
];

export default function ActivityListDemo() {
  const [mode, setMode] = useState<DemoMode>("after");

  return (
    <div className="demo" data-demo-id="activity-list" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="pair"
        role="tablist"
        aria-label="通知リストの表示切替"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => setMode("before")}
        >
          Before（フラット）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => setMode("after")}
        >
          After（3段階階層）
        </button>
      </div>
      <div data-axis="twin-comparison" data-coupling="pair">
        <ActivityPanel panel="before" hierarchical={false} />
        <ActivityPanel panel="after" hierarchical={true} />
      </div>
      <p className="demo-note" data-salience="supporting">
        Before
        では1件のタイトル・本文・日時が同じ声量で並ぶため、上から順に文字を追う負荷がかかります。After
        ではタイトルだけを目で拾い、興味がある項目だけ本文を読む流れが自然に生まれます。
      </p>
    </div>
  );
}

function ActivityPanel({ panel, hierarchical }: { panel: DemoMode; hierarchical: boolean }) {
  const before = panel === "before";
  return (
    <ul
      className="activity-list"
      data-demo-panel={panel}
      data-spacing-exempt={before ? "before-demo" : undefined}
      data-typography-exempt={before ? "before-demo" : undefined}
      data-crap-exempt={before ? "before-demo" : undefined}
    >
      {ITEMS.map((item) => (
        <li key={item.title} data-coupling="atom" data-inset="group">
          <div className="activity-head" data-layout="row">
            <strong data-salience={hierarchical ? "primary" : "supporting"}>{item.title}</strong>
            <span data-salience={hierarchical ? "metadata" : "supporting"}>{item.time}</span>
          </div>
          <p data-salience="secondary">{item.body}</p>
        </li>
      ))}
    </ul>
  );
}
