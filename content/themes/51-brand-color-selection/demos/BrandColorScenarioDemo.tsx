import { useState } from "react";

type Scenario = "finance" | "recipe" | "creative";
type DemoMode = "before" | "after";

type Swatch = { label: string; tone: string };
type StepCard = { title: string; body: string; swatches: Swatch[] };

const SCENARIOS: Record<Scenario, { steps: StepCard[]; result: string }> = {
  finance: {
    steps: [
      {
        title: "1. ブランドパーソナリティ",
        body: "誠実・知的・堅実。色を見る前に、この3語から外れない色相だけを残す。",
        swatches: [],
      },
      {
        title: "2. 競合カラー監査",
        body: "同カテゴリは青・紺が密集している。信頼の期待に乗るため、空白の色ではなく同系の藍を選ぶ。",
        swatches: [
          { label: "競合A 青", tone: "comp-blue" },
          { label: "競合B 紺", tone: "comp-navy" },
          { label: "競合C 青緑", tone: "comp-teal" },
        ],
      },
      {
        title: "3. UI実用性テスト",
        body: "エラーの赤、警告の黄、成功の緑から 25° 以上離れているか。白文字が 4.5:1 以上か。アイコンが埋もれないか。",
        swatches: [
          { label: "エラー", tone: "error" },
          { label: "警告", tone: "warning" },
          { label: "成功", tone: "success" },
        ],
      },
      {
        title: "4. OKLCH の調整",
        body: "色相 258° を保ち、L 0.52、C 0.15 に落ち着かせる。純色のまま使わない。",
        swatches: [{ label: "確定 H258 L0.52 C0.15", tone: "finance-final" }],
      },
    ],
    result:
      "金融・B2B の確定候補は、藍の H 258°、L 0.52、C 0.15。カテゴリの安心感に乗りつつ、状態色とは分かれます。",
  },
  recipe: {
    steps: [
      {
        title: "1. ブランドパーソナリティ",
        body: "温かみ・親しみ・日常。冷たい青や鋭い紫は、この3語と合いにくい。",
        swatches: [],
      },
      {
        title: "2. 競合カラー監査",
        body: "料理アプリは赤とオレンジが密集しやすい。温かみは残し、純赤・純オレンジからずらしてテラコッタへ寄せる。",
        swatches: [
          { label: "競合A 赤", tone: "comp-red" },
          { label: "競合B 橙", tone: "comp-orange" },
          { label: "競合C 赤橙", tone: "comp-red-orange" },
        ],
      },
      {
        title: "3. UI実用性テスト",
        body: "純赤はエラーと衝突する。テラコッタは赤から色相を離し、白文字のコントラストも取りやすい。",
        swatches: [
          { label: "エラー", tone: "error" },
          { label: "警告", tone: "warning" },
          { label: "成功", tone: "success" },
        ],
      },
      {
        title: "4. OKLCH の調整",
        body: "色相 52°、L 0.55、C 0.14。温かみは残し、彩度だけを抑える。",
        swatches: [{ label: "確定 H52 L0.55 C0.14", tone: "recipe-final" }],
      },
    ],
    result:
      "レシピ・日常の確定候補は、テラコッタの H 52°、L 0.55、C 0.14。親しみは保ち、エラーの赤とは役割が分かれます。",
  },
  creative: {
    steps: [
      {
        title: "1. ブランドパーソナリティ",
        body: "先進・シャープ・個性。穏やかな緑や日常的な橙より、紫寄りの色相が合いやすい。",
        swatches: [],
      },
      {
        title: "2. 競合カラー監査",
        body: "創作ツールは青と紫が多い。青に寄せると埋もれるので、紫へ振って記憶に残す。",
        swatches: [
          { label: "競合A 青", tone: "comp-blue" },
          { label: "競合B 藍", tone: "comp-indigo" },
          { label: "競合C 青紫", tone: "comp-blue-violet" },
        ],
      },
      {
        title: "3. UI実用性テスト",
        body: "ネオンの紫は彩度が高く、長時間の画面で疲れる。状態色との色相差と、白文字のコントラストを確認する。",
        swatches: [
          { label: "エラー", tone: "error" },
          { label: "警告", tone: "warning" },
          { label: "成功", tone: "success" },
        ],
      },
      {
        title: "4. OKLCH の調整",
        body: "色相 305°、L 0.56、C 0.16。先進さは色相で出し、刺激は彩度で抑える。",
        swatches: [{ label: "確定 H305 L0.56 C0.16", tone: "creative-final" }],
      },
    ],
    result:
      "創作・AIツールの確定候補は、紫の H 305°、L 0.56、C 0.16。青の密集から離れ、ボタンとしても読めます。",
  },
};

export default function BrandColorScenarioDemo() {
  const [scenario, setScenario] = useState<Scenario>("finance");
  const [mode, setMode] = useState<DemoMode>("before");
  const current = SCENARIOS[scenario];

  return (
    <div
      className="demo"
      data-demo-id="brand-color-scenarios"
      data-demo-state={scenario}
      data-scenario-mode={mode}
    >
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
          onClick={() => {
            setScenario("finance");
            setMode("before");
          }}
        >
          金融・B2B（誠実・知的）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={scenario === "recipe"}
          onClick={() => {
            setScenario("recipe");
            setMode("after");
          }}
        >
          レシピ・日常（温かみ・親しみ）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={scenario === "creative"}
          onClick={() => {
            setScenario("creative");
            setMode("after");
          }}
        >
          創作・AIツール（先進・シャープ）
        </button>
      </div>
      <div className="preview-frame" data-preview-frame="" data-coupling="pair" data-inset="group">
        {current.steps.map((step) => (
          <article key={step.title} className="metric" data-inset="group">
            <p data-salience="primary">{step.title}</p>
            <p className="muted" data-salience="secondary">
              {step.body}
            </p>
            {step.swatches.length > 0 ? (
              <div className="brand-swatch-row" data-layout="row" data-coupling="atom">
                {step.swatches.map((swatch) => (
                  <span key={swatch.label} className="brand-swatch-item" data-salience="metadata">
                    <span
                      aria-hidden="true"
                      className="brand-mini-swatch"
                      data-brand-tone={swatch.tone}
                    />
                    {swatch.label}
                  </span>
                ))}
              </div>
            ) : null}
          </article>
        ))}
        <p className="muted" data-salience="supporting">
          {current.result}
        </p>
      </div>
    </div>
  );
}
