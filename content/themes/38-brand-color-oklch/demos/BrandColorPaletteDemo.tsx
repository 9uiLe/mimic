import { useState } from "react";

type Mode = "before" | "after";
type RoleFocus = "surface" | "accent" | "destructive" | "none";

const RATIO_PARTS_BEFORE = [
  { label: "ブランド背景", pct: 34, part: "0" as const },
  { label: "ブランドの面", pct: 33, part: "1" as const },
  { label: "ブランド操作", pct: 33, part: "2" as const },
];

const RATIO_PARTS_AFTER = [
  { label: "土台 60%", pct: 60, part: "0" as const },
  { label: "面 30%", pct: 30, part: "1" as const },
  { label: "強調 10%", pct: 10, part: "2" as const },
];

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
        data-coupling="group"
        role="tablist"
        aria-label="配色の比較"
      >
        <button type="button" role="tab" aria-selected={before} onClick={() => setMode("before")}>
          Before（彩度過多・均等配分）
        </button>
        <button type="button" role="tab" aria-selected={!before} onClick={() => setMode("after")}>
          After（60-30-10・Tinted Neutrals）
        </button>
      </div>
      {!before ? (
        <div
          className="segmented"
          data-layout="row"
          data-coupling="group"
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
  return (
    <div
      className="phone-frame brand-recipe-phone"
      data-brand-mode={before ? "before" : "after"}
      data-role-focus={roleFocus}
      data-spacing-exempt={before ? "before-demo" : undefined}
      data-typography-exempt={before ? "before-demo" : undefined}
      data-crap-exempt={before ? "before-demo" : undefined}
    >
      <div className="brand-recipe-header">
        <div className={before ? "brand-recipe-header-text-before" : undefined}>
          <p className="muted" data-salience="metadata">
            レシピ
          </p>
          <p data-salience="primary">今週の献立</p>
        </div>
      </div>
      <div className="brand-recipe-body" data-coupling="group" data-inset="group">
        {[
          { title: "鶏むね肉の香味だれ", time: "調理時間 20分", tag: "人気" },
          { title: "鮭ときのこのホイル焼き", time: "調理時間 25分", tag: "新着" },
        ].map((item) => (
          <article
            key={item.title}
            className="brand-recipe-card"
            data-coupling="pair"
            data-inset="group"
          >
            <span className="badge brand-recipe-chip" data-salience="metadata">
              {item.tag}
            </span>
            <p data-salience="primary">{item.title}</p>
            <p className="muted" data-salience="secondary">
              {item.time}
            </p>
          </article>
        ))}
        <span className="cta-primary brand-recipe-cta-primary">調理を始める</span>
        <div className="brand-recipe-actions" data-layout="row" data-coupling="pair">
          <span className="cta-secondary brand-recipe-cta-secondary">保存</span>
          <span className="cta-flat brand-recipe-cta-flat">{before ? "共有" : "削除"}</span>
        </div>
      </div>
    </div>
  );
}

function RatioBar({ before }: { before: boolean }) {
  const parts = before ? RATIO_PARTS_BEFORE : RATIO_PARTS_AFTER;

  return (
    <div
      className="brand-ratio-phone"
      data-brand-mode={before ? "before" : "after"}
      data-coupling="pair"
      data-inset="group"
      data-crap-exempt={before ? "before-demo" : undefined}
      data-typography-exempt={before ? "before-demo" : undefined}
    >
      <p className="muted" data-salience="metadata">
        {before ? "配色比率：およそ 33-33-33" : "配色比率：60-30-10"}
      </p>
      <div className="brand-ratio-track" data-layout="row" aria-hidden="true">
        {parts.map((part) => (
          <div
            key={part.part}
            className="brand-ratio-segment"
            data-ratio-part={part.part}
            style={{ width: `${part.pct}%` }}
          >
            <span className="muted brand-ratio-segment-label" data-salience="metadata">
              {part.pct}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

const TONE_STEPS = ["50", "300", "500", "700", "950"] as const;

function TonalStrip() {
  return (
    <div data-coupling="pair" data-inset="group">
      <p className="muted" data-salience="metadata">
        トーナルランプ（OKLCH color-mix の目安）
      </p>
      <div className="brand-tone-track" data-layout="row">
        {TONE_STEPS.map((step) => (
          <div key={step} className="brand-tone-step" data-tone-step={step} title={step}>
            <span className="muted brand-tone-step-label" data-salience="metadata">
              {step}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
