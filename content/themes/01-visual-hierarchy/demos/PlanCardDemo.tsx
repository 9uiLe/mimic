import { useState } from "react";

type DemoMode = "before" | "after";

export default function PlanCardDemo() {
  const [mode, setMode] = useState<DemoMode>("after");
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
      <div className="segmented" role="tablist" aria-label="プラン確認カードの表示切替">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => setMode("before")}
        >
          Before（全部同じ強さ）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => setMode("after")}
        >
          After（階層あり）
        </button>
      </div>
      <label className="toggle">
        <input
          type="checkbox"
          checked={squint}
          onChange={(event) => setSquint(event.target.checked)}
        />
        スクイントテスト（画面をぼかして確認）
      </label>
      <article
        className="plan-card"
        style={{
          padding: spacingOn ? "var(--space-24)" : "var(--space-16)",
          filter: squint ? "blur(4px)" : "none",
        }}
      >
        <p
          style={{
            fontSize: sizeOn ? "0.75rem" : "0.875rem",
            fontWeight: weightOn ? 550 : 400,
            color: contrastOn ? "var(--color-ink-tertiary)" : "var(--color-ink)",
            marginBottom: spacingOn ? "var(--space-4)" : "var(--space-8)",
          }}
        >
          Pro プラン（月額）
        </p>
        <p
          style={{
            fontSize: sizeOn ? "1.75rem" : "0.875rem",
            fontWeight: weightOn ? 650 : 400,
            lineHeight: 1.25,
            marginBottom: "var(--space-8)",
          }}
        >
          ¥1,200 / 月
        </p>
        <p
          style={{
            color: contrastOn ? "var(--color-ink-secondary)" : "var(--color-ink)",
            marginBottom: spacingOn ? "var(--space-16)" : "var(--space-8)",
          }}
        >
          クラウド同期・無制限プロジェクト・チーム共有が使えます。いつでも解約できます。
        </p>
        <div style={{ display: "grid", gap: "var(--space-8)" }}>
          <button
            type="button"
            className={contrastOn ? "cta-primary" : "cta-flat"}
            style={{ fontWeight: weightOn ? 650 : 400, fontSize: sizeOn ? "0.95rem" : "0.875rem" }}
          >
            Pro プランを開始する
          </button>
          <button
            type="button"
            className={contrastOn ? "cta-secondary" : "cta-flat"}
            style={{ fontSize: sizeOn ? "0.8rem" : "0.875rem" }}
          >
            今はスキップする
          </button>
        </div>
        <p
          style={{
            marginTop: spacingOn ? "var(--space-16)" : "var(--space-8)",
            fontSize: sizeOn ? "0.7rem" : "0.875rem",
            color: contrastOn ? "var(--color-ink-tertiary)" : "var(--color-ink)",
          }}
        >
          7日間の無料トライアル後、自動更新されます。
        </p>
      </article>
      {isAfter ? (
        <fieldset className="demo-vars">
          <legend>4つの変数を個別にオン・オフして試す</legend>
          <label className="toggle">
            <input
              type="checkbox"
              checked={useSize}
              onChange={(event) => setUseSize(event.target.checked)}
            />
            サイズ差（価格を大きく、注釈を小さく）
          </label>
          <label className="toggle">
            <input
              type="checkbox"
              checked={useWeight}
              onChange={(event) => setUseWeight(event.target.checked)}
            />
            ウェイト差（価格と主CTAを太字に）
          </label>
          <label className="toggle">
            <input
              type="checkbox"
              checked={useContrast}
              onChange={(event) => setUseContrast(event.target.checked)}
            />
            濃淡・コントラスト（主CTAを塗りつぶし、補足を薄く）
          </label>
          <label className="toggle">
            <input
              type="checkbox"
              checked={useSpacing}
              onChange={(event) => setUseSpacing(event.target.checked)}
            />
            余白（意味の塊ごとに間隔を空ける）
          </label>
        </fieldset>
      ) : null}
      <p className="demo-note">
        スクイントテストをオンにすると差が一目瞭然です。Before
        は全体が均質な灰色の塊に見えますが、After
        は文字が読めなくても「価格」と「開始ボタン」の位置が瞬時にわかります。
      </p>
    </div>
  );
}
