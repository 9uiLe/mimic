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
  const isAfter = mode === "after";

  return (
    <div className="demo" data-demo-id="activity-list" data-demo-state={mode}>
      <div className="segmented" role="tablist" aria-label="通知リストの表示切替">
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
      <ul className="activity-list">
        {ITEMS.map((item) => (
          <li
            key={item.title}
            style={{ padding: isAfter ? "var(--space-16)" : "var(--space-8) var(--space-16)" }}
          >
            <div className="activity-head">
              <strong
                style={{
                  fontSize: isAfter ? "0.95rem" : "0.875rem",
                  fontWeight: isAfter ? 650 : 400,
                }}
              >
                {item.title}
              </strong>
              <span
                style={{
                  fontSize: isAfter ? "0.75rem" : "0.875rem",
                  color: isAfter ? "var(--color-ink-tertiary)" : "var(--color-ink)",
                }}
              >
                {item.time}
              </span>
            </div>
            <p
              style={{
                fontSize: isAfter ? "0.82rem" : "0.875rem",
                color: isAfter ? "var(--color-ink-secondary)" : "var(--color-ink)",
              }}
            >
              {item.body}
            </p>
          </li>
        ))}
      </ul>
      <p className="demo-note">
        Before
        では1件のタイトル・本文・日時が同じ声量で並ぶため、上から順に文字を追う負荷がかかります。After
        ではタイトルだけを目で拾い、興味がある項目だけ本文を読む流れが自然に生まれます。
      </p>
    </div>
  );
}
