import { useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

type DemoMode = "before" | "after";

const LAYERS = [
  {
    id: "tokens",
    label: "Layer 1: Design Tokens（直書き色・余白を型で禁止）",
    leak: "直書き色・謎余白",
  },
  {
    id: "lint",
    label: "Layer 2: Lint / A11y CI（コントラスト・ラベル検査）",
    leak: "コントラスト・ラベル欠落",
  },
  {
    id: "vrt",
    label: "Layer 3: Visual Regression（Dark/XL文字スナップショット）",
    leak: "Dark/XL で崩壊",
  },
  {
    id: "critique",
    label: "Layer 4: Design Critique（目的整合・AIスロップ排除）",
    leak: "AIスロップ・目的ズレ",
  },
  {
    id: "telemetry",
    label: "Layer 5: Telemetry（本番の離脱・ガードレール監視）",
    leak: "離脱・レイジタップ悪化",
  },
] as const;

export default function QualityLayersDemo() {
  const [mode, setMode] = useState<DemoMode>("before");
  const [enabled, setEnabled] = useState<Record<string, boolean>>({
    tokens: true,
    lint: true,
    vrt: true,
    critique: true,
    telemetry: true,
  });
  const humanOnly = mode === "before";

  const leaks = humanOnly
    ? LAYERS.map((l) => l.leak)
    : LAYERS.filter((l) => !enabled[l.id]).map((l) => l.leak);

  return (
    <Layout.DemoRoot demoId="quality-layers" state={mode}>
      <Content.Segmented label="品質システムの切替">
        <button
          type="button"
          role="tab"
          aria-selected={humanOnly}
          onClick={() => setMode("before")}
        >
          Before（属人目視のみ）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!humanOnly}
          onClick={() => setMode("after")}
        >
          After（5層品質システム）
        </button>
      </Content.Segmented>
      {!humanOnly ? (
        <Surface.Field gap="pair" inset="group">
          <legend>レイヤーのオン・オフ</legend>
          <Layout.Row gap="atom">
            {LAYERS.map((layer) => (
              <Content.Switch key={layer.id}>
                <input
                  type="checkbox"
                  role="switch"
                  aria-checked={enabled[layer.id]}
                  checked={enabled[layer.id]}
                  onChange={(e) => setEnabled((s) => ({ ...s, [layer.id]: e.target.checked }))}
                />
                {layer.label}
              </Content.Switch>
            ))}
          </Layout.Row>
        </Surface.Field>
      ) : null}
      <Surface.Preview
        gap="group"
        hook="a11y-panel"
        data-spacing-exempt={humanOnly ? "before-demo" : undefined}
      >
        <p className="demo-kicker">本番へ流出する欠陥</p>
        {leaks.length ? (
          <ul>
            {leaks.map((leak) => (
              <li key={leak} className="text-danger">
                {leak}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-success">機械層で崩壊を弾き、人間は目的整合と批評に集中できます。</p>
        )}
      </Surface.Preview>
      <Content.Caption salience="supporting">
        Before（属人的な目視頼み）と
        After（5層の品質システム）を切り替え、各レイヤーのトグルをオン・オフして「どの層が外れると、どの欠陥が本番へ流出するか」を確かめてください。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
