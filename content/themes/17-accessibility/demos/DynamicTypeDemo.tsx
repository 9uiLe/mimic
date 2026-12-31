import { useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

type TypeScale = "100" | "135" | "175";
type DemoMode = "before" | "after";
export default function DynamicTypeDemo() {
  const [scale, setScale] = useState<TypeScale>("135");
  const [mode, setMode] = useState<DemoMode>("before");
  const mult = scale === "100" ? 1 : scale === "135" ? 1.35 : 1.75;
  const titleSize = `${Math.round(14 * mult)}px`;
  const subSize = `${Math.round(12 * mult)}px`;
  const stacked = scale === "175";
  return (
    <Layout.DemoRoot demoId="dynamic-type" demoState={scale} data-a11y-mode={mode}>
      <Content.Segmented label="文字サイズ">
        <button
          type="button"
          role="tab"
          aria-selected={scale === "100"}
          onClick={() => {
            setScale("100");
            setMode("after");
          }}
        >
          標準 100%
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={scale === "135"}
          onClick={() => {
            setScale("135");
            setMode("before");
          }}
        >
          大 135%
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={scale === "175"}
          onClick={() => {
            setScale("175");
            setMode("before");
          }}
        >
          特大 175%
        </button>
      </Content.Segmented>

      <Surface.Preview
        data-spacing-exempt="before-demo"
        data-typography-exempt="before-demo"
        data-crap-exempt="before-demo"
        gap={"pair"}
        data-demo-panel="before"
        className="a11y-panel"
      >
        <p className="text-danger" data-salience="supporting">
          Before: 固定高さ（height: 48px）＋ 1行切り捨て
        </p>
        <Layout.Row className="plan-row clipped">
          <span style={{ fontSize: titleSize }}>年額プレミアムプラン（20%お得）</span>
          <span style={{ fontSize: subSize }}>¥9,800/年</span>
        </Layout.Row>
        {scale !== "100" ? (
          <p className="text-danger" data-salience="supporting">
            文字拡大で上下が見切れ、プラン名も省略されて内容が判読できません。
          </p>
        ) : null}
      </Surface.Preview>

      <Surface.Preview
        data-typography-exempt="dynamic-type-demo"
        gap={"pair"}
        data-demo-panel="after"
        className="a11y-panel"
      >
        <p className="text-success" data-salience="supporting">
          After: 最小高さ（min-height）＋ 拡大時は縦積みと折り返し
        </p>
        <Layout.Row className={`plan-row ${stacked ? "stacked" : ""}`}>
          <span style={{ fontSize: titleSize }}>年額プレミアムプラン（20%お得）</span>
          <span style={{ fontSize: subSize }}>¥9,800/年</span>
        </Layout.Row>
      </Surface.Preview>

      <Surface.Preview gap={"pair"} className="preview-card">
        <p data-salience="primary">VoiceOver 読み上げプレビュー比較</p>
        <p className="text-danger" data-salience="supporting">
          Before（未設定）: 「年額プレミアムプラン…（スワイプ）¥9,800/年（スワイプ）ボタン」→
          3回スワイプが必要で何のボタンか不明
        </p>
        <p className="text-success" data-salience="supporting">
          After（combine＋label）:
          「年額プレミアムプラン、20%お得、9,800円/年、ボタン。ダブルタップでプランを選択します」→
          1フォーカスで完結
        </p>
      </Surface.Preview>
    </Layout.DemoRoot>
  );
}
