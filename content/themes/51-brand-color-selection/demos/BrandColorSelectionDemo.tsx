import { useState } from "react";

type Version = "before" | "after";
type Taste = "yellow" | "red";
type Scenario = "finance" | "recipe" | "creative";
type BrandPalette = "yellow-taste" | "red-taste" | "calibrated";
type StatusBadgeId = "error" | "warning" | "success";

const CHECKLIST = [
  "人格を形容詞3語に言語化したか",
  "競合のメイン色相を並べ、同系か空白かを決めたか",
  "白ラベルとのコントラストが 4.5:1 以上か",
  "エラー・警告・成功との色相差が 25° 以上か",
  "L 0.48〜0.62・C 0.12〜0.19 に収まるか",
  "60pt 前後のアイコンで埋もれないか",
];

type Rgb = { r: number; g: number; b: number };

function linearize(channel: number): number {
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

function relativeLuminanceFromRgb({ r, g, b }: Rgb): number {
  const rs = linearize(r / 255);
  const gs = linearize(g / 255);
  const bs = linearize(b / 255);
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function rgbToHex({ r, g, b }: Rgb): string {
  const byte = (value: number) => value.toString(16).padStart(2, "0");
  return `#${byte(r)}${byte(g)}${byte(b)}`;
}

function contrastFromRgb(bg: Rgb, fg: Rgb): number {
  const yBg = relativeLuminanceFromRgb(bg);
  const yFg = relativeLuminanceFromRgb(fg);
  const hi = Math.max(yBg, yFg);
  const lo = Math.min(yBg, yFg);
  return (hi + 0.05) / (lo + 0.05);
}

function fmt(n: number): string {
  return `${n.toFixed(1)}:1`;
}

type BrandCandidate = {
  name: string;
  L: number;
  C: number;
  H: number;
  palette: BrandPalette;
  swatch: Rgb;
  cta: { bg: Rgb; fg: Rgb };
};

const YELLOW_TASTE: BrandCandidate = {
  name: "好みの純黄",
  L: 0.93,
  C: 0.19,
  H: 102,
  palette: "yellow-taste",
  swatch: { r: 250, g: 204, b: 21 },
  cta: { bg: { r: 250, g: 204, b: 21 }, fg: { r: 17, g: 24, b: 39 } },
};

const RED_TASTE: BrandCandidate = {
  name: "好みの純赤",
  L: 0.63,
  C: 0.23,
  H: 27,
  palette: "red-taste",
  swatch: { r: 185, g: 28, b: 28 },
  cta: { bg: { r: 185, g: 28, b: 28 }, fg: { r: 255, g: 255, b: 255 } },
};

const CALIBRATED: BrandCandidate = {
  name: "調整したブランド色",
  L: 0.52,
  C: 0.15,
  H: 258,
  palette: "calibrated",
  swatch: { r: 61, g: 90, b: 154 },
  cta: { bg: { r: 61, g: 90, b: 154 }, fg: { r: 255, g: 255, b: 255 } },
};

const STATUS_BADGES: { label: string; status: StatusBadgeId }[] = [
  { label: "エラー", status: "error" },
  { label: "警告", status: "warning" },
  { label: "成功", status: "success" },
];

export default function BrandColorSelectionDemo() {
  const [version, setVersion] = useState<Version>("before");
  const [taste, setTaste] = useState<Taste>("yellow");
  const [scenario, setScenario] = useState<Scenario>("finance");
  const [checks, setChecks] = useState<boolean[]>(() => CHECKLIST.map(() => false));

  const before = version === "before";

  const toggleCheck = (index: number) => {
    setChecks((current) => current.map((value, i) => (i === index ? !value : value)));
  };

  return (
    <div className="demo" data-demo-id="brand-color-selection" data-demo-state={version}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="ブランド候補の比較"
      >
        <button
          type="button"
          role="tab"
          aria-selected={before}
          onClick={() => setVersion("before")}
        >
          Before（好みの純色）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!before}
          onClick={() => setVersion("after")}
        >
          After（手順で調整）
        </button>
      </div>
      {before ? (
        <div
          className="segmented"
          data-layout="row"
          data-coupling="group"
          role="tablist"
          aria-label="好みの色相"
        >
          <button
            type="button"
            role="tab"
            aria-selected={taste === "yellow"}
            onClick={() => setTaste("yellow")}
          >
            好みの純黄
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={taste === "red"}
            onClick={() => setTaste("red")}
          >
            好みの純赤
          </button>
        </div>
      ) : null}
      <BrandSimulator before={before} taste={taste} />
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="シナリオ"
      >
        <button
          type="button"
          role="tab"
          aria-selected={scenario === "finance"}
          onClick={() => setScenario("finance")}
        >
          金融・B2B
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={scenario === "recipe"}
          onClick={() => setScenario("recipe")}
        >
          レシピ・日常
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={scenario === "creative"}
          onClick={() => setScenario("creative")}
        >
          創作・AI
        </button>
      </div>
      <ScenarioBoard scenario={scenario} />
      {!before ? (
        <fieldset data-coupling="pair" data-inset="group" className="brand-check-fieldset">
          <legend data-salience="primary">制約チェックリスト（候補を落とす門）</legend>
          <ul className="plain-list" data-coupling="atom">
            {CHECKLIST.map((label, index) => (
              <li
                key={label}
                data-layout="row"
                style={{ alignItems: "center", gap: "var(--space-8)" }}
              >
                <input
                  id={`check-${index}`}
                  type="checkbox"
                  checked={checks[index]}
                  onChange={() => toggleCheck(index)}
                />
                <label htmlFor={`check-${index}`} data-salience="secondary">
                  {label}
                </label>
              </li>
            ))}
          </ul>
        </fieldset>
      ) : null}
    </div>
  );
}

function BrandSimulator({ before, taste }: { before: boolean; taste: Taste }) {
  const candidate = before ? (taste === "yellow" ? YELLOW_TASTE : RED_TASTE) : CALIBRATED;

  const bgHex = rgbToHex(candidate.cta.bg);
  const fgHex = rgbToHex(candidate.cta.fg);
  const ctaRatio = contrastFromRgb(candidate.cta.bg, candidate.cta.fg);
  const labelOk = ctaRatio >= 4.5;

  const note = before
    ? taste === "yellow"
      ? `CTA（${bgHex} / ${fgHex}）のコントラストは ${fmt(ctaRatio)}。警告の黄とも色相が重なりやすい候補です。`
      : `CTA（${bgHex} / ${fgHex}）のコントラストは ${fmt(ctaRatio)}。主要ボタンがエラー表示と同系に見える候補です。`
    : `手順後の CTA は ${fmt(ctaRatio)}。状態バッジと分離し、L ${candidate.L.toFixed(2)}・C ${candidate.C.toFixed(2)} に収めています。`;

  const badges = [...STATUS_BADGES, { label: "ブランド", status: "brand" as const }];

  return (
    <div
      data-coupling="group"
      data-inset="group"
      data-spacing-exempt={before ? "before-demo" : undefined}
      data-typography-exempt={before ? "before-demo" : undefined}
      data-crap-exempt={before ? "before-demo" : undefined}
    >
      <div data-layout="stack" data-coupling="pair">
        <div data-layout="row" data-coupling="atom" style={{ alignItems: "center" }}>
          <span
            aria-hidden="true"
            className="brand-swatch"
            data-brand-palette={candidate.palette}
          />
          <span data-salience="secondary">{candidate.name}</span>
        </div>
        <span className="muted" data-salience="metadata" style={{ fontFamily: "var(--font-mono)" }}>
          L {candidate.L.toFixed(2)} · C {candidate.C.toFixed(2)} · H {candidate.H}°
        </span>
      </div>
      <div
        className="preview-card"
        data-coupling="pair"
        data-inset="pair"
        style={{ background: "var(--color-bg-elevated)" }}
      >
        <p className="muted" data-salience="metadata">
          明るい面の CTA
        </p>
        <span
          className="cta-primary brand-cta"
          data-brand-palette={candidate.palette}
          style={{ width: "100%" }}
        >
          はじめる
        </span>
        <div data-layout="row" style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-8)" }}>
          {badges.map((badge) => (
            <span
              key={badge.label}
              className="badge brand-status-badge"
              data-salience="metadata"
              data-status={badge.status}
              data-brand-palette={badge.status === "brand" ? candidate.palette : undefined}
            >
              {badge.label}
            </span>
          ))}
        </div>
      </div>
      <p className="demo-note" data-salience="supporting">
        <strong>
          {labelOk ? "コントラスト 4.5:1 以上" : "コントラスト 4.5:1 未満 — 候補から外す"}
        </strong>
        {note}
      </p>
    </div>
  );
}

type StepCard = { title: string; body: string };

const SCENARIOS: Record<Scenario, { steps: StepCard[]; result: string }> = {
  finance: {
    steps: [
      {
        title: "1. ブランドパーソナリティ",
        body: "誠実・知的・堅実。冷たい紫や鋭い赤はこの3語と合いにくい。",
      },
      {
        title: "2. 競合カラー監査",
        body: "同カテゴリは青・紺が密集。信頼の期待に乗るため藍系を残す。",
      },
      { title: "3. UI実用性テスト", body: "状態色との色相差と白文字 4.5:1 を確認する。" },
      { title: "4. OKLCH の調整", body: "H 258°・L 0.52・C 0.15 に落ち着かせる。" },
    ],
    result: "金融・B2B の確定候補は藍 H 258°。カテゴリの安心感に乗りつつ状態色と分離できます。",
  },
  recipe: {
    steps: [
      {
        title: "1. ブランドパーソナリティ",
        body: "温かみ・親しみ・日常。冷たい青はこの3語と合いにくい。",
      },
      {
        title: "2. 競合カラー監査",
        body: "料理系は赤と橙が密集。テラコッタへずらして温かみを残す。",
      },
      { title: "3. UI実用性テスト", body: "純赤はエラーと衝突するため色相を離す。" },
      { title: "4. OKLCH の調整", body: "H 52°・L 0.55・C 0.14。" },
    ],
    result:
      "レシピ・日常の確定候補はテラコッタ H 52°。親しみを保ちエラーの赤とは役割が分かれます。",
  },
  creative: {
    steps: [
      { title: "1. ブランドパーソナリティ", body: "先進・シャープ・個性。紫寄りが合いやすい。" },
      { title: "2. 競合カラー監査", body: "創作ツールは青と紫が多い。紫へ振って記憶に残す。" },
      { title: "3. UI実用性テスト", body: "長時間画面での疲労と状態色との差を確認する。" },
      { title: "4. OKLCH の調整", body: "H 305°・L 0.56・C 0.16。" },
    ],
    result: "創作・AI の確定候補は紫 H 305°。青の密集から離れボタンとしても読めます。",
  },
};

function ScenarioBoard({ scenario }: { scenario: Scenario }) {
  const current = SCENARIOS[scenario];
  return (
    <div data-coupling="pair" data-inset="group">
      {current.steps.map((step) => (
        <article key={step.title} className="metric" data-inset="group">
          <p data-salience="primary">{step.title}</p>
          <p className="muted" data-salience="secondary">
            {step.body}
          </p>
        </article>
      ))}
      <p className="muted" data-salience="supporting">
        {current.result}
      </p>
    </div>
  );
}
