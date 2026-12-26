import { useState } from "react";

type DemoMode = "before" | "after";

const SETTINGS = [
  { group: "通知", label: "プッシュ通知", value: "オン" },
  { group: "通知", label: "メール通知", value: "オフ" },
  { group: "表示", label: "ダークモード", value: "システム" },
  { group: "表示", label: "文字サイズ", value: "標準" },
];

const GROUPS = ["通知", "表示"] as const;

export default function SettingsListDemo() {
  const [mode, setMode] = useState<DemoMode>("after");
  const [grouped, setGrouped] = useState(true);

  return (
    <div className="demo" data-demo-id="settings-list" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="pair"
        role="tablist"
        aria-label="設定リストの表示切替"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => setMode("before")}
        >
          Before（等間隔の4行）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => setMode("after")}
        >
          After（近接でグループ化）
        </button>
      </div>
      {mode === "after" ? (
        <label className="toggle">
          <input
            type="checkbox"
            checked={grouped}
            onChange={(event) => setGrouped(event.target.checked)}
          />
          グループ化（近接＋見出し）をオンにする
        </label>
      ) : null}
      <SettingsPanel panel={mode} grouped={mode === "after" ? grouped : false} />
      <p className="demo-note" data-salience="supporting">
        オフのときは4項目が等間隔に並び、1つの長いリストに見えます。オンにすると、近い項目同士が「通知」「表示」というまとまりとして読めます。
      </p>
    </div>
  );
}

function SettingsPanel({ panel, grouped }: { panel: DemoMode; grouped: boolean }) {
  const before = panel === "before";
  const showGroups = !before && grouped;

  return (
    <article
      className="plan-card"
      data-demo-panel={panel}
      data-spacing-exempt={before ? "before-demo" : undefined}
      data-crap-exempt={before ? "before-demo" : undefined}
      data-crap-scope={before ? undefined : ""}
      data-coupling={showGroups ? "cluster" : "group"}
      data-inset="group"
    >
      {showGroups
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
