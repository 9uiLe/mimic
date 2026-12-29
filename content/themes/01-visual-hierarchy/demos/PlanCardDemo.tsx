import { useState } from "react";

type DemoMode = "before" | "after";

export default function PlanCardDemo() {
  const [mode, setMode] = useState<DemoMode>("after");
  const [squint, setSquint] = useState(false);
  const [useSize, setUseSize] = useState(true);
  const [useWeight, setUseWeight] = useState(true);
  const [useContrast, setUseContrast] = useState(true);
  const [useSpacing, setUseSpacing] = useState(true);

  return (
    <div className="demo" data-demo-id="plan-card" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="プラン確認カードの表示切替"
      >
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
          role="switch"
          aria-checked={squint}
          checked={squint}
          onChange={(event) => setSquint(event.target.checked)}
        />
        スクイントテスト（画面をぼかして確認）
      </label>
      <PlanCardPanel
        panel={mode}
        squint={squint}
        sizeOn={mode === "after" && useSize}
        weightOn={mode === "after" && useWeight}
        contrastOn={mode === "after" && useContrast}
        spacingOn={mode === "after" && useSpacing}
      />
      {mode === "after" ? (
        <fieldset className="demo-vars" data-coupling="pair" data-inset="group">
          <legend>4つの変数を個別にオン・オフして試す</legend>
          <label className="toggle">
            <input
              type="checkbox"
              role="switch"
              aria-checked={useSize}
              checked={useSize}
              onChange={(event) => setUseSize(event.target.checked)}
            />
            サイズ差（価格を大きく、注釈を小さく）
          </label>
          <label className="toggle">
            <input
              type="checkbox"
              role="switch"
              aria-checked={useWeight}
              checked={useWeight}
              onChange={(event) => setUseWeight(event.target.checked)}
            />
            ウェイト差（価格と主CTAを太字に）
          </label>
          <label className="toggle">
            <input
              type="checkbox"
              role="switch"
              aria-checked={useContrast}
              checked={useContrast}
              onChange={(event) => setUseContrast(event.target.checked)}
            />
            濃淡・コントラスト（主CTAを塗りつぶし、補足を薄く）
          </label>
          <label className="toggle">
            <input
              type="checkbox"
              role="switch"
              aria-checked={useSpacing}
              checked={useSpacing}
              onChange={(event) => setUseSpacing(event.target.checked)}
            />
            余白（意味の塊ごとに間隔を空ける）
          </label>
        </fieldset>
      ) : null}
      <p className="demo-note" data-salience="supporting">
        スクイントテストをオンにすると差が一目瞭然です。Before
        は全体が均質な灰色の塊に見えますが、After
        は文字が読めなくても「価格」と「開始ボタン」の位置が瞬時にわかります。
      </p>
    </div>
  );
}

function PlanCardPanel({
  panel,
  squint,
  sizeOn,
  weightOn,
  contrastOn,
  spacingOn,
}: {
  panel: DemoMode;
  squint: boolean;
  sizeOn: boolean;
  weightOn: boolean;
  contrastOn: boolean;
  spacingOn: boolean;
}) {
  const before = panel === "before";
  return (
    <article
      className="plan-card"
      data-demo-panel={panel}
      data-spacing-exempt={before ? "before-demo" : undefined}
      data-typography-exempt={before ? "before-demo" : "hierarchy-demo"}
      data-crap-exempt={before ? "before-demo" : undefined}
      data-crap-scope={before ? undefined : ""}
      data-coupling="atom"
      data-inset={spacingOn ? "group" : "pair"}
      style={{ filter: squint ? "blur(4px)" : "none" }}
    >
      <p data-salience={sizeOn ? "metadata" : "supporting"}>Pro プラン（月額）</p>
      <p
        data-salience={sizeOn ? "focal" : "supporting"}
        data-polarity={contrastOn ? "neutral" : undefined}
        style={{ fontWeight: weightOn ? 700 : 400 }}
      >
        ¥1,200 / 月
      </p>
      <p data-salience="secondary">
        クラウド同期・無制限プロジェクト・チーム共有が使えます。いつでも解約できます。
      </p>
      <div>
        <button
          type="button"
          className={contrastOn ? "cta-primary" : "cta-flat"}
          data-demo-intentional="preview"
        >
          Pro プランを開始する
        </button>
        <button
          type="button"
          className={contrastOn ? "cta-secondary" : "cta-flat"}
          data-demo-intentional="preview"
        >
          今はスキップする
        </button>
      </div>
      <p data-salience={sizeOn ? "metadata" : "supporting"}>
        7日間の無料トライアル後、自動更新されます。
      </p>
    </article>
  );
}
