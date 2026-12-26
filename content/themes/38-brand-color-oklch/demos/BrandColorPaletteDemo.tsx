import { useState } from "react";

type Mode = "before" | "after";
type RoleFocus = "surface" | "accent" | "destructive" | "none";

function mix(brand: string, percent: number, other: string): string {
  return `color-mix(in oklch, ${brand} ${percent}%, ${other})`;
}

export default function BrandColorPaletteDemo() {
  const [mode, setMode] = useState<Mode>("before");
  const [roleFocus, setRoleFocus] = useState<RoleFocus>("none");
  const before = mode === "before";

  const note = before
    ? "Before では背景・ヘッダー・カード・バッジ・操作にブランド色が均等に広がり、「調理を始める」が他から浮かび上がりません。"
    : "After では土台 60%・ティント面 30%・ブランド強調 10% に抑え、状態色は別トークンです。下のトグルで surface / accent / destructive の役割を強調表示できます。";

  return (
    <div className="demo" data-demo-id="brand-color-palette" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="pair"
        role="tablist"
        aria-label="配色の比較"
      >
        <button type="button" role="tab" aria-selected={before} onClick={() => setMode("before")}>
          Before（彩度過多・均等配分）
        </button>
        <button type="button" role="tab" aria-selected={!before} onClick={() => setMode("after")}>
          After（60-30-10・トークン）
        </button>
      </div>
      {!before ? (
        <div
          className="segmented"
          data-layout="row"
          data-coupling="pair"
          role="tablist"
          aria-label="役割のハイライト"
        >
          {(
            [
              { id: "none" as const, label: "なし" },
              { id: "surface" as const, label: "surface" },
              { id: "accent" as const, label: "accent" },
              { id: "destructive" as const, label: "destructive" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={roleFocus === item.id}
              onClick={() => setRoleFocus(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      ) : null}
      <RecipeScreen before={before} roleFocus={before ? "none" : roleFocus} />
      <RatioBar before={before} />
      {!before ? <TonalStrip /> : null}
      <p className="demo-note" data-salience="supporting">
        <strong>
          {before ? "Before：ブランド色の均等配分" : "After：セマンティック役割と OKLCH ランプ"}
        </strong>
        {note}
      </p>
    </div>
  );
}

function RecipeScreen({ before, roleFocus }: { before: boolean; roleFocus: RoleFocus }) {
  const accent = "var(--color-accent)";
  const bg = "var(--color-bg)";
  const bgSubtle = "var(--color-bg-subtle)";
  const bgElevated = "var(--color-bg-elevated)";
  const ink = "var(--color-ink)";
  const inkSecondary = "var(--color-ink-secondary)";
  const onAccent = "var(--color-on-accent)";
  const line = "var(--color-line)";
  const danger = "var(--color-danger)";
  const dangerSoft = "var(--color-danger-soft)";

  const screenBg = before ? mix(accent, 62, bg) : bg;
  const headerBg = before ? mix(accent, 88, bg) : bg;
  const cardBg = before ? bgElevated : mix(accent, 6, bgSubtle);
  const chipBg = before ? bgElevated : mix(accent, 12, bg);
  const chipFg = before ? accent : accent;
  const cardSecondary = inkSecondary;
  const headerInk = ink;
  const headerMeta = inkSecondary;
  const titleInk = ink;
  const ctaPrimaryBg = before ? accent : undefined;
  const ctaPrimaryFg = onAccent;
  const subtleBtnBg = before ? bgElevated : undefined;
  const subtleBtnFg = before ? ink : undefined;

  const focusRing = (role: RoleFocus) =>
    roleFocus === role ? "0 0 0 2px var(--color-accent)" : "none";

  const headerTextPanel = before
    ? {
        background: bgElevated,
        borderRadius: "var(--radius-md)",
        padding: "var(--space-8)",
      }
    : undefined;

  return (
    <div
      className="phone-frame"
      data-spacing-exempt={before ? "before-demo" : undefined}
      data-typography-exempt={before ? "before-demo" : undefined}
      data-crap-exempt={before ? "before-demo" : undefined}
      style={{ background: screenBg, borderColor: line, maxWidth: "24rem", marginInline: "auto" }}
    >
      <div
        style={{
          padding: "var(--space-16)",
          background: headerBg,
          borderBottom: `1px solid ${before ? mix(accent, 70, bg) : line}`,
          boxShadow: focusRing("surface"),
        }}
      >
        <div style={headerTextPanel}>
          <p className="muted" data-salience="metadata" style={{ color: headerMeta }}>
            レシピ
          </p>
          <p data-salience="primary" style={{ color: headerInk }}>
            今週の献立
          </p>
        </div>
      </div>
      <div
        data-coupling="group"
        data-inset="group"
        style={{ display: "flex", flexDirection: "column", gap: "var(--space-8)" }}
      >
        {[
          { title: "鶏むね肉の香味だれ", time: "調理時間 20分", tag: "人気" },
          { title: "鮭ときのこのホイル焼き", time: "調理時間 25分", tag: "新着" },
        ].map((item) => (
          <article
            key={item.title}
            data-coupling="pair"
            data-inset="group"
            style={{
              background: cardBg,
              borderRadius: "var(--radius-lg)",
              border: before ? `3px solid ${accent}` : `1px solid ${line}`,
              boxShadow: focusRing("surface"),
            }}
          >
            <span
              className="badge"
              data-salience="metadata"
              style={{
                background: chipBg,
                color: chipFg,
                border: before ? `1px solid ${accent}` : "none",
              }}
            >
              {item.tag}
            </span>
            <p data-salience="primary" style={{ color: titleInk }}>
              {item.title}
            </p>
            <p className="muted" data-salience="secondary" style={{ color: cardSecondary }}>
              {item.time}
            </p>
          </article>
        ))}
        <span
          className="cta-primary"
          style={{
            width: "100%",
            boxShadow: focusRing("accent"),
            background: ctaPrimaryBg,
            color: before ? ctaPrimaryFg : undefined,
          }}
        >
          調理を始める
        </span>
        <div data-layout="row" data-coupling="pair" style={{ flexWrap: "wrap" }}>
          <span
            className="cta-secondary"
            style={{
              flex: "1 1 0",
              background: subtleBtnBg,
              color: subtleBtnFg,
              borderColor: before ? accent : undefined,
              borderWidth: before ? "2px" : undefined,
            }}
          >
            保存
          </span>
          <span
            className="cta-flat"
            style={{
              flex: "1 1 0",
              background: before ? subtleBtnBg : dangerSoft,
              color: before ? ink : danger,
              borderColor: before ? accent : danger,
              borderWidth: before ? "2px" : undefined,
              boxShadow: focusRing("destructive"),
            }}
          >
            {before ? "共有" : "削除"}
          </span>
        </div>
      </div>
    </div>
  );
}

function RatioBar({ before }: { before: boolean }) {
  const accent = "var(--color-accent)";
  const bg = "var(--color-bg)";
  const bgSubtle = "var(--color-bg-subtle)";

  const parts = before
    ? [
        { label: "ブランド背景", pct: 34, color: mix(accent, 62, bg) },
        { label: "ブランドの面", pct: 33, color: mix(accent, 40, bg) },
        { label: "ブランド操作", pct: 33, color: accent },
      ]
    : [
        { label: "土台 60%", pct: 60, color: bg },
        { label: "面 30%", pct: 30, color: mix(accent, 6, bgSubtle) },
        { label: "強調 10%", pct: 10, color: accent },
      ];

  return (
    <div
      data-coupling="pair"
      data-inset="group"
      data-crap-exempt={before ? "before-demo" : undefined}
      data-typography-exempt={before ? "before-demo" : undefined}
    >
      <p className="muted" data-salience="metadata">
        {before ? "配色比率：およそ 33-33-33" : "配色比率：60-30-10"}
      </p>
      <div
        data-layout="row"
        style={{
          height: "32px",
          borderRadius: "var(--radius-md)",
          overflow: "hidden",
          border: "1px solid var(--color-line)",
        }}
        aria-hidden="true"
      >
        {parts.map((part) => (
          <div
            key={part.label}
            style={{
              width: `${part.pct}%`,
              background: part.color,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <span
              className="muted"
              data-salience="metadata"
              style={{
                color: "var(--color-ink)",
                background: "var(--color-bg-elevated)",
                borderRadius: "var(--radius-sm)",
                padding: "0 var(--space-4)",
              }}
            >
              {part.pct}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

const TONES = [
  { step: "50", mix: 8 },
  { step: "300", mix: 46 },
  { step: "500", mix: 100 },
  { step: "700", mix: 68 },
  { step: "950", mix: 26 },
] as const;

function TonalStrip() {
  const accent = "var(--color-accent)";
  const bg = "var(--color-bg)";
  const ink = "var(--color-ink)";

  return (
    <div data-coupling="pair" data-inset="group">
      <p className="muted" data-salience="metadata">
        トーナルランプ（OKLCH color-mix の目安）
      </p>
      <div
        data-layout="row"
        style={{
          borderRadius: "var(--radius-md)",
          overflow: "hidden",
          border: "1px solid var(--color-line)",
        }}
      >
        {TONES.map((tone) => {
          const color =
            tone.step === "500"
              ? accent
              : tone.step === "700" || tone.step === "950"
                ? mix(accent, tone.mix, ink)
                : mix(accent, tone.mix, bg);
          return (
            <div
              key={tone.step}
              title={tone.step}
              style={{
                flex: "1 1 0",
                minHeight: "32px",
                background: color,
                display: "flex",
                alignItems: "flex-end",
                justifyContent: "center",
                paddingBottom: "var(--space-4)",
              }}
            >
              <span
                className="muted"
                data-salience="metadata"
                style={{
                  fontFamily: "var(--font-mono)",
                  background: "var(--color-bg-elevated)",
                  borderRadius: "var(--radius-sm)",
                  padding: "0 var(--space-4)",
                }}
              >
                {tone.step}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
