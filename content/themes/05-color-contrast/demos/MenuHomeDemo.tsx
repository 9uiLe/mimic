import { useState } from "react";

type DemoMode = "before" | "after";
type Distribution = "heavy" | "none" | "balanced";

export default function MenuHomeDemo() {
  const [mode, setMode] = useState<DemoMode>("after");
  const [dist, setDist] = useState<Distribution>("balanced");

  return (
    <div className="demo" data-demo-id="menu-home" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="pair"
        role="tablist"
        aria-label="献立ホームの表示切替"
      >
        <button type="button" role="tab" aria-selected={mode === "before"} onClick={() => setMode("before")}>
          Before（アクセント過多）
        </button>
        <button type="button" role="tab" aria-selected={mode === "after"} onClick={() => setMode("after")}>
          After（60-30-10）
        </button>
      </div>
      {mode === "after" ? (
        <div
          className="segmented"
          data-layout="row"
          data-coupling="pair"
          role="tablist"
          aria-label="色の配分"
        >
          {(
            [
              ["heavy", "アクセント過多"],
              ["none", "アクセントなし"],
              ["balanced", "60-30-10"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={dist === value}
              onClick={() => setDist(value)}
            >
              {label}
            </button>
          ))}
        </div>
      ) : null}
      <div data-axis="twin-comparison" data-coupling="pair">
        <MenuPanel panel="before" dist="heavy" />
        <MenuPanel panel="after" dist={mode === "after" ? dist : "balanced"} />
      </div>
      <p className="demo-note" data-salience="supporting">
        60-30-10 では背景が広く、カードが控えめに分かれ、保存ボタンと選択中チップだけがアクセントになります。過多では主操作が埋もれ、なしではどこを押すか色から読み取れません。
      </p>
    </div>
  );
}

function MenuPanel({ panel, dist }: { panel: DemoMode; dist: Distribution }) {
  const before = panel === "before";
  const heavy = before || dist === "heavy";
  const none = !before && dist === "none";

  const bg = heavy ? "var(--color-accent-soft)" : "var(--color-bg-subtle)";
  const cardBg = heavy ? "var(--color-accent)" : none ? "var(--color-bg-elevated)" : "var(--color-bg-elevated)";
  const cardInk = heavy ? "var(--color-on-accent)" : "var(--color-ink)";
  const chipSelected = !none;

  return (
    <div
      className="preview-card"
      data-demo-panel={panel}
      data-spacing-exempt={before ? "before-demo" : undefined}
      data-crap-exempt={before ? "before-demo" : undefined}
      data-crap-scope={before ? undefined : ""}
      data-coupling="group"
      data-inset="group"
      style={{ background: bg }}
    >
      <p data-salience="primary">今週の献立</p>
      <div data-layout="row" data-coupling="pair">
        {["すべて", "和食", "時短"].map((label, idx) => (
          <button
            key={label}
            type="button"
            className={chipSelected && idx === 1 ? "cta-primary" : "cta-secondary"}
            style={{ flex: 1 }}
          >
            {label}
          </button>
        ))}
      </div>
      <article
        data-coupling="atom"
        data-inset="group"
        style={{
          background: cardBg,
          color: cardInk,
          border: "1px solid var(--color-line)",
          borderRadius: "var(--radius-md)",
        }}
      >
        <p data-salience="primary">鮭のムニエル</p>
        <p data-salience="secondary">豚汁</p>
        <p data-salience="metadata">25分 · 2人分</p>
      </article>
      <button type="button" className={none ? "cta-secondary" : "cta-primary"}>
        献立を保存する
      </button>
      <p className="muted" data-salience="metadata">
        帯は面積の目安。左から背景（ベース）、カード（サブ）、アクセントの順です。
      </p>
    </div>
  );
}