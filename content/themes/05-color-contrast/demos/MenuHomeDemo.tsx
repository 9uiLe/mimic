import { useState } from "react";

type DemoMode = "before" | "after";
type Distribution = "heavy" | "none" | "balanced";

export default function MenuHomeDemo() {
  const [mode, setMode] = useState<DemoMode>("after");
  const [dist, setDist] = useState<Distribution>("balanced");
  const [note, setNote] = useState(
    "チップと保存ボタンをタップして、色の役割の違いを確かめてください。",
  );
  const [chip, setChip] = useState(1);

  return (
    <div className="demo" data-demo-id="menu-home" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="pair"
        role="tablist"
        aria-label="献立ホームの表示切替"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => {
            setMode("before");
            setNote("Before では画面全体がアクセント色で埋まり、主操作が埋もれます。");
          }}
        >
          Before（アクセント過多）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => {
            setMode("after");
            setNote("チップと保存ボタンをタップして、色の役割の違いを確かめてください。");
          }}
        >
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
              onClick={() => {
                setDist(value);
                setNote(`配分を「${label}」に切り替えました。帯の面積比も確認してください。`);
              }}
            >
              {label}
            </button>
          ))}
        </div>
      ) : null}
      <MenuPanel
        panel={mode}
        dist={mode === "before" ? "heavy" : dist}
        chip={chip}
        onChip={setChip}
        onNote={setNote}
      />
      <p
        className="status"
        data-coupling="atom"
        data-inset="pair"
        data-salience="supporting"
        aria-live="polite"
      >
        {note}
      </p>
      <p className="demo-note" data-salience="supporting">
        60-30-10
        では背景が広く、カードが控えめに分かれ、保存ボタンと選択中チップだけがアクセントになります。過多では主操作が埋もれ、なしではどこを押すか色から読み取れません。
      </p>
    </div>
  );
}

function ProportionBand({ heavy, none }: { heavy: boolean; none: boolean }) {
  const base = heavy ? "var(--color-accent-soft)" : "var(--color-bg-subtle)";
  const card = heavy
    ? "var(--color-accent)"
    : none
      ? "var(--color-line)"
      : "var(--color-bg-elevated)";
  const accent = none ? "var(--color-line-strong)" : "var(--color-accent)";

  return (
    <div
      data-layout="row"
      data-coupling="atom"
      aria-hidden="true"
      style={{
        height: "0.75rem",
        borderRadius: "var(--radius-sm)",
        overflow: "hidden",
        border: "1px solid var(--color-line)",
      }}
    >
      <span style={{ flex: "6 0 0", background: base }} />
      <span style={{ flex: "3 0 0", background: card }} />
      <span style={{ flex: "1 0 0", background: accent }} />
    </div>
  );
}

function MenuPanel({
  panel,
  dist,
  chip,
  onChip,
  onNote,
}: {
  panel: DemoMode;
  dist: Distribution;
  chip: number;
  onChip: (index: number) => void;
  onNote: (text: string) => void;
}) {
  const before = panel === "before";
  const heavy = before || dist === "heavy";
  const none = !before && dist === "none";

  const bg = heavy ? "var(--color-accent-soft)" : "var(--color-bg-subtle)";
  const cardBg = heavy
    ? "var(--color-accent)"
    : none
      ? "var(--color-bg-subtle)"
      : "var(--color-bg-elevated)";
  const cardInk = heavy ? "var(--color-on-accent)" : "var(--color-ink)";
  const chipAccent = !none;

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
      <ProportionBand heavy={heavy} none={none} />
      <p data-salience="primary">今週の献立</p>
      <div data-layout="row" data-coupling="pair">
        {["すべて", "和食", "時短"].map((label, idx) => (
          <button
            key={label}
            type="button"
            className={chipAccent && chip === idx ? "cta-primary" : "cta-secondary"}
            style={{ flex: 1 }}
            onClick={() => {
              onChip(idx);
              onNote(
                `「${label}」チップを選択しました。${chipAccent ? "選択中だけアクセント色になります。" : "アクセントが無いので選択状態が色では伝わりません。"}`,
              );
            }}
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
          border: none ? "1px dashed var(--color-line)" : "1px solid var(--color-line)",
          borderRadius: "var(--radius-md)",
        }}
      >
        <p data-salience="primary">鮭のムニエル</p>
        <p data-salience="secondary">豚汁</p>
        <p data-salience="metadata">25分 · 2人分</p>
      </article>
      <button
        type="button"
        className={none ? "cta-secondary" : "cta-primary"}
        onClick={() =>
          onNote(
            none
              ? "保存ボタンは副次スタイルのまま。アクセントが無いと主操作が見つけにくいです。"
              : "「献立を保存する」をタップしました。これだけが強いアクセント色です。",
          )
        }
      >
        献立を保存する
      </button>
      <p className="muted" data-salience="metadata">
        帯は面積の目安。左から背景（約60%）、カード（約30%）、アクセント（約10%）です。
      </p>
    </div>
  );
}
