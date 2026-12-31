import { useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

type DemoMode = "before" | "after";

export default function PlanCardDemo() {
  const [mode, setMode] = useState<DemoMode>("after");
  const [squint, setSquint] = useState(false);
  const [useSize, setUseSize] = useState(true);
  const [useWeight, setUseWeight] = useState(true);
  const [useContrast, setUseContrast] = useState(true);
  const [useSpacing, setUseSpacing] = useState(true);

  return (
    <Layout.DemoRoot demoId="plan-card" state={mode}>
      <Content.Segmented
        label="プラン確認カードの表示切替"
        value={mode}
        options={[
          { value: "before", label: "Before（全部同じ強さ）" },
          { value: "after", label: "After（階層あり）" },
        ]}
        onChange={setMode}
      />
      <Content.Switch
        label="スクイントテスト（画面をぼかして確認）"
        checked={squint}
        onChange={setSquint}
      />
      <PlanCardPanel
        panel={mode}
        squint={squint}
        sizeOn={mode === "after" && useSize}
        weightOn={mode === "after" && useWeight}
        contrastOn={mode === "after" && useContrast}
        spacingOn={mode === "after" && useSpacing}
      />
      {mode === "after" ? (
        <Surface.Field gap="pair" inset="group">
          <legend>4つの変数を個別にオン・オフして試す</legend>
          <Content.Switch
            label="サイズ差（価格を大きく、注釈を小さく）"
            checked={useSize}
            onChange={setUseSize}
          />
          <Content.Switch
            label="ウェイト差（価格と主CTAを太字に）"
            checked={useWeight}
            onChange={setUseWeight}
          />
          <Content.Switch
            label="濃淡・コントラスト（主CTAを塗りつぶし、補足を薄く）"
            checked={useContrast}
            onChange={setUseContrast}
          />
          <Content.Switch
            label="余白（意味の塊ごとに間隔を空ける）"
            checked={useSpacing}
            onChange={setUseSpacing}
          />
        </Surface.Field>
      ) : null}
      <Content.Caption salience="supporting">
        スクイントテストをオンにすると差が一目瞭然です。Before
        は全体が均質な灰色の塊に見えますが、After
        は文字が読めなくても「価格」と「開始ボタン」の位置が瞬時にわかります。
      </Content.Caption>
    </Layout.DemoRoot>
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
    <Surface.Preview
      as="article"
      gap="atom"
      panel={panel}
      hook="plan-card"
      data-spacing={spacingOn ? "on" : "off"}
      data-spacing-exempt={before ? "before-demo" : undefined}
      data-typography-exempt={before ? "before-demo" : "hierarchy-demo"}
      data-crap-exempt={before ? "before-demo" : undefined}
      data-crap-scope={before ? undefined : ""}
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
    </Surface.Preview>
  );
}
