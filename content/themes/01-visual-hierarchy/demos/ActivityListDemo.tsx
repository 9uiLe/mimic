import { useState } from "react";

export const demoContract = {
  id: "activity-list",
  states: ["before", "after"] as const,
};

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
  const [mode, setMode] = useState<"before" | "after">("before");
  const isAfter = mode === "after";

  return (
    <div className="demo" data-demo-id="activity-list" data-demo-state={mode}>
      <fieldset className="demo-toolbar" aria-label="表示切替">
        <button type="button" aria-pressed={mode === "before"} onClick={() => setMode("before")}>
          Before（フラット）
        </button>
        <button type="button" aria-pressed={mode === "after"} onClick={() => setMode("after")}>
          After（3段階階層）
        </button>
      </fieldset>
      <ul className="activity-list">
        {ITEMS.map((item) => (
          <li key={item.title} style={{ padding: isAfter ? "1rem 1.1rem" : "0.65rem 0.85rem" }}>
            <div className="activity-row">
              <strong
                style={{
                  fontWeight: isAfter ? 650 : 400,
                  fontSize: isAfter ? "0.95rem" : "0.9rem",
                }}
              >
                {item.title}
              </strong>
              <span
                style={{
                  fontSize: isAfter ? "0.75rem" : "0.9rem",
                  color: isAfter ? "var(--color-text-tertiary)" : "var(--color-text)",
                }}
              >
                {item.time}
              </span>
            </div>
            <p
              style={{
                margin: isAfter ? "0.4rem 0 0" : "0.15rem 0 0",
                color: isAfter ? "var(--color-text-secondary)" : "var(--color-text)",
                lineHeight: isAfter ? 1.6 : 1.4,
                fontSize: isAfter ? "0.85rem" : "0.9rem",
              }}
            >
              {item.body}
            </p>
          </li>
        ))}
      </ul>
      <p className="demo-note">
        Before ではタイトル・本文・日時が同じ声量で並びます。After
        ではタイトルだけを目で拾い、興味がある項目だけ本文を読む流れが自然に生まれます。
      </p>
    </div>
  );
}
