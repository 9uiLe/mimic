import { useState } from "react";

const SETTINGS = [
  { group: "通知", label: "プッシュ通知", value: "オン" },
  { group: "通知", label: "メール通知", value: "オフ" },
  { group: "表示", label: "ダークモード", value: "システム" },
  { group: "表示", label: "文字サイズ", value: "標準" },
];

const GROUPS = ["通知", "表示"] as const;

export default function SettingsListDemo() {
  const [grouped, setGrouped] = useState(true);

  return (
    <div
      className="demo"
      data-demo-id="settings-list"
      data-demo-state={grouped ? "after" : "before"}
    >
      <label className="toggle">
        <input
          type="checkbox"
          role="switch"
          aria-checked={grouped}
          checked={grouped}
          onChange={(event) => setGrouped(event.target.checked)}
        />
        グループ化（近接＋見出し）をオンにする
      </label>
      <SettingsPanel grouped={grouped} />
      <p className="demo-note" data-salience="secondary">
        オフのときは4項目が等間隔に並び、1つの長いリストに見えます。オンにすると、近い項目同士が「通知」「表示」というまとまりとして読めます。
      </p>
      <p className="demo-note" data-salience="supporting">
        オフのときは4項目が等間隔に並び、1つの長いリストに見えます。オンにすると、近い項目同士が「通知」「表示」というまとまりとして読めます。区切り線を増やさなくても、余白だけで構造を伝えられるのが近接の強みです。
      </p>
    </div>
  );
}

function SettingsPanel({ grouped }: { grouped: boolean }) {
  return (
    <article
      className="plan-card"
      data-demo-panel={grouped ? "after" : "before"}
      data-crap-scope={grouped ? "" : undefined}
      data-coupling={grouped ? "cluster" : "group"}
      data-inset="group"
    >
      {grouped
        ? GROUPS.map((groupTitle) => (
            <div key={groupTitle} data-coupling="group" data-inset="pair">
              <p data-salience="metadata">{groupTitle}</p>
              {SETTINGS.filter((item) => item.group === groupTitle).map((item) => (
                <div key={item.label} data-layout="row" data-coupling="pair">
                  <span data-salience="secondary">{item.label}</span>
                  <span data-salience="metadata">{item.value}</span>
                </div>
              ))}
            </div>
          ))
        : SETTINGS.map((item) => (
            <div key={item.label} data-layout="row" data-coupling="pair">
              <span data-salience="secondary">{item.label}</span>
              <span data-salience="metadata">{item.value}</span>
            </div>
          ))}
    </article>
  );
}
