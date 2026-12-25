import { useState } from "react";

export const demoContract = {
  id: "plan-card",
  states: ["before", "after"] as const,
};

export default function PlanCardDemo() {
  const [mode, setMode] = useState<"before" | "after">("before");
  const [squint, setSquint] = useState(false);
  const [useSize, setUseSize] = useState(true);
  const [useWeight, setUseWeight] = useState(true);
  const [useContrast, setUseContrast] = useState(true);
  const [useSpacing, setUseSpacing] = useState(true);
  const isAfter = mode === "after";
  const sizeOn = isAfter && useSize;
  const weightOn = isAfter && useWeight;
  const contrastOn = isAfter && useContrast;
  const spacingOn = isAfter && useSpacing;

  return (
    <div className="demo" data-demo-id="plan-card" data-demo-state={mode}>
      <fieldset className="demo-toolbar" aria-label="表示切替">
        <button type="button" aria-pressed={mode === "before"} onClick={() => setMode("before")}>
          Before（全部同じ強さ）
        </button>
        <button type="button" aria-pressed={mode === "after"} onClick={() => setMode("after")}>
          After（階層あり）
        </button>
        <label className="demo-toggle">
          <input type="checkbox" checked={squint} onChange={(e) => setSquint(e.target.checked)} />
          スクイントテスト（画面をぼかして確認）
        </label>
      </fieldset>
      {isAfter ? (
        <fieldset className="demo-fieldset">
          <legend>4つの変数を個別にオン・オフして試す</legend>
          <label>
            <input
              type="checkbox"
              checked={useSize}
              onChange={(e) => setUseSize(e.target.checked)}
            />
            サイズ差
          </label>
          <label>
            <input
              type="checkbox"
              checked={useWeight}
              onChange={(e) => setUseWeight(e.target.checked)}
            />
            ウェイト差
          </label>
          <label>
            <input
              type="checkbox"
              checked={useContrast}
              onChange={(e) => setUseContrast(e.target.checked)}
            />
            濃淡・コントラスト
          </label>
          <label>
            <input
              type="checkbox"
              checked={useSpacing}
              onChange={(e) => setUseSpacing(e.target.checked)}
            />
            余白
          </label>
        </fieldset>
      ) : null}
      <article
        className="plan-card"
        style={{
          padding: spacingOn ? "1.25rem" : "0.85rem",
          filter: squint ? "blur(4px)" : "none",
        }}
      >
        <p
          style={{
            fontSize: sizeOn ? "0.75rem" : "0.9rem",
            fontWeight: weightOn ? 500 : 400,
            color: contrastOn ? "var(--color-text-tertiary)" : "var(--color-text)",
            marginBottom: spacingOn ? "0.4rem" : "0.25rem",
          }}
        >
          Pro プラン（月額）
        </p>
        <p
          style={{
            fontSize: sizeOn ? "1.75rem" : "0.9rem",
            fontWeight: weightOn ? 650 : 400,
            lineHeight: 1.25,
            marginBottom: spacingOn ? "0.65rem" : "0.25rem",
          }}
        >
          ¥1,200 / 月
        </p>
        <p
          style={{
            color: contrastOn ? "var(--color-text-secondary)" : "var(--color-text)",
            lineHeight: 1.6,
            marginBottom: spacingOn ? "1rem" : "0.4rem",
          }}
        >
          クラウド同期・無制限プロジェクト・チーム共有が使えます。いつでも解約できます。
        </p>
        <div style={{ display: "grid", gap: spacingOn ? "0.65rem" : "0.4rem" }}>
          <button
            type="button"
            className={contrastOn ? "cta-primary" : "cta-flat"}
            style={{ fontWeight: weightOn ? 650 : 400 }}
          >
            Pro プランを開始する
          </button>
          <button type="button" className={contrastOn ? "cta-tertiary" : "cta-flat"}>
            今はスキップする
          </button>
        </div>
        <p
          style={{
            marginTop: spacingOn ? "0.75rem" : "0.4rem",
            fontSize: sizeOn ? "0.7rem" : "0.9rem",
            color: contrastOn ? "var(--color-text-tertiary)" : "var(--color-text)",
          }}
        >
          7日間の無料トライアル後、自動更新されます。
        </p>
      </article>
      <p className="demo-note">
        スクイントテストをオンにすると差が一目瞭然です。Before は全体が均質な塊に見えますが、After
        は文字が読めなくても「価格」と「開始ボタン」の位置が瞬時にわかります。
      </p>
    </div>
  );
}
