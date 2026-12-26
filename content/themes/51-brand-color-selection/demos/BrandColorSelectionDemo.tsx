import { useState } from "react";

type Version = "before" | "after";
type Taste = "yellow" | "red";
type Scenario = "finance" | "recipe" | "creative";

const CHECKLIST = [
  "人格を形容詞3語に言語化したか",
  "競合のメイン色相を並べ、同系か空白かを決めたか",
  "白ラベルとのコントラストが 4.5:1 以上か",
  "エラー・警告・成功との色相差が 25° 以上か",
  "L 0.48〜0.62・C 0.12〜0.19 に収まるか",
  "60pt 前後のアイコンで埋もれないか",
];

const INK_LUMA_LIGHT = 0.18;
const INK_LUMA_DARK = 0.93;
const LIGHT_FGCSS = "oklch(0.99 0.01 0)";
const DARK_FGCSS = "oklch(0.16 0.02 265)";

function linearize(c: number): number {
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function luminanceFromOklch(L: number, C: number, H: number): number {
  const hr = (H * Math.PI) / 180;
  const a = C * Math.cos(hr);
  const b = C * Math.sin(hr);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;
  const r = Math.min(1, Math.max(0, 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s));
  const g = Math.min(1, Math.max(0, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s));
  const bb = Math.min(1, Math.max(0, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s));
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(bb);
}

function contrastRatio(y1: number, y2: number): number {
  const hi = Math.max(y1, y2);
  const lo = Math.min(y1, y2);
  return (hi + 0.05) / (lo + 0.05);
}

function fmt(n: number): string {
  return `${n.toFixed(1)}:1`;
}

type SwatchPick = { name: string; L: number; C: number; H: number; css: string };

function foregroundOnBrand(pick: SwatchPick): {
  color: string;
  ratioLight: number;
  ratioDark: number;
} {
  const yBg = luminanceFromOklch(pick.L, pick.C, pick.H);
  const lightOnBg = contrastRatio(1, yBg);
  const darkOnBg = contrastRatio(INK_LUMA_LIGHT, yBg);
  const lightOnBgDarkInk = contrastRatio(INK_LUMA_DARK, yBg);
  const useLightFg = lightOnBg >= 4.5 && lightOnBg >= darkOnBg && lightOnBg >= lightOnBgDarkInk;
  const color = useLightFg ? LIGHT_FGCSS : DARK_FGCSS;
  const yFg = useLightFg ? 1 : INK_LUMA_LIGHT;
  return {
    color,
    ratioLight: contrastRatio(yFg, yBg),
    ratioDark: contrastRatio(useLightFg ? 1 : INK_LUMA_DARK, yBg),
  };
}

const CALIBRATED_BY_SCENARIO: Record<Scenario, SwatchPick> = {
  finance: {
    name: "調整したブランド色（金融）",
    L: 0.52,
    C: 0.15,
    H: 258,
    css: "oklch(0.52 0.15 258)",
  },
  recipe: {
    name: "調整したブランド色（レシピ）",
    L: 0.55,
    C: 0.14,
    H: 52,
    css: "oklch(0.55 0.14 52)",
  },
  creative: {
    name: "調整したブランド色（創作）",
    L: 0.56,
    C: 0.16,
    H: 305,
    css: "oklch(0.56 0.16 305)",
  },
};

export default function BrandColorSelectionDemo() {
  const [version, setVersion] = useState<Version>("after");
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
        data-coupling="pair"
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
          data-coupling="pair"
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
      <BrandSimulator before={before} taste={taste} scenario={scenario} />
      <div
        className="segmented"
        data-layout="row"
        data-coupling="pair"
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

function BrandSimulator({
  before,
  taste,
  scenario,
}: {
  before: boolean;
  taste: Taste;
  scenario: Scenario;
}) {
  const yellow: SwatchPick = {
    name: "好みの純黄",
    L: 0.93,
    C: 0.19,
    H: 102,
    css: "oklch(0.93 0.19 102)",
  };
  const red: SwatchPick = {
    name: "好みの純赤",
    L: 0.63,
    C: 0.23,
    H: 27,
    css: "oklch(0.63 0.23 27)",
  };
  const pick = before ? (taste === "yellow" ? yellow : red) : CALIBRATED_BY_SCENARIO[scenario];

  const fg = foregroundOnBrand(pick);
  const labelOk = fg.ratioLight >= 4.5 && fg.ratioDark >= 4.5;
  const noteRatio = Math.min(fg.ratioLight, fg.ratioDark);

  const note = before
    ? taste === "yellow"
      ? `CTA の実測コントラストは Light ${fmt(fg.ratioLight)} / Dark ${fmt(fg.ratioDark)}。警告の黄とも色相が重なりやすい候補です。`
      : `CTA の実測コントラストは Light ${fmt(fg.ratioLight)} / Dark ${fmt(fg.ratioDark)}。主要ボタンがエラー表示と同系に見える候補です。`
    : `手順後は Light ${fmt(fg.ratioLight)} / Dark ${fmt(fg.ratioDark)}。シナリオ ${scenario === "finance" ? "金融" : scenario === "recipe" ? "レシピ" : "創作"} の H ${pick.H}° で状態バッジと分離し、L ${pick.L.toFixed(2)}・C ${pick.C.toFixed(2)} に収めています。`;

  return (
    <div
      data-coupling="group"
      data-inset="group"
      data-crap-exempt={before ? "before-demo" : undefined}
    >
      <div data-layout="stack" data-coupling="pair">
        <div data-layout="row" data-coupling="atom" style={{ alignItems: "center" }}>
          <span
            aria-hidden="true"
            style={{
              width: "28px",
              height: "28px",
              borderRadius: "var(--radius-sm)",
              background: pick.css,
              border: "1px solid var(--color-line-strong)",
            }}
          />
          <span data-salience="secondary">{pick.name}</span>
        </div>
        <span className="muted" data-salience="metadata" style={{ fontFamily: "var(--font-mono)" }}>
          L {pick.L.toFixed(2)} · C {pick.C.toFixed(2)} · H {pick.H}°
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
          className="cta-primary"
          style={{
            width: "100%",
            background: pick.css,
            color: fg.color,
          }}
        >
          はじめる
        </span>
        <div data-layout="row" style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-8)" }}>
          {[
            { label: "エラー", color: "var(--color-danger)" },
            { label: "警告", color: "var(--color-warning)" },
            { label: "成功", color: "var(--color-success)" },
            { label: "ブランド", color: pick.css },
          ].map((badge) => (
            <span
              key={badge.label}
              className="badge"
              data-salience="metadata"
              style={{
                background: "var(--color-bg-elevated)",
                color: "var(--color-ink)",
                border: `1px solid color-mix(in oklch, ${badge.label === "ブランド" ? pick.css : badge.color} 35%, var(--color-line))`,
              }}
            >
              {badge.label}
            </span>
          ))}
        </div>
      </div>
      <p className="demo-note" data-salience="supporting">
        <strong>
          {labelOk
            ? `コントラスト 4.5:1 以上（実測 min ${fmt(noteRatio)}）`
            : `コントラスト 4.5:1 未満（min ${fmt(noteRatio)}）— 候補から外す`}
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
