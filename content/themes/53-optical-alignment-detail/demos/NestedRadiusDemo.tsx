import { useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

type NestMode = "before" | "after";
export default function NestedRadiusDemo() {
  const [nestMode, setNestMode] = useState<NestMode>("after");
  const [outerRadius, setOuterRadius] = useState(24);
  const [padding, setPadding] = useState(12);
  const innerRadius = nestMode === "after" ? Math.max(0, outerRadius - padding) : outerRadius;
  return (
    <Layout.DemoRoot
      demoId="nested-radius"
      demoState={nestMode}
      theme="53-optical-alignment-detail"
    >
      <Content.Segmented label="入れ子角丸の比較">
        <button
          type="button"
          role="tab"
          aria-selected={nestMode === "before"}
          onClick={() => setNestMode("before")}
        >
          Before（内外同じ角丸）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={nestMode === "after"}
          onClick={() => setNestMode("after")}
        >
          After（R_in = R_out - padding）
        </button>
      </Content.Segmented>
      <Surface.Preview gap={"cluster"} className="nested-radius-stage">
        <Layout.Stack className="nested-radius-controls" gap={"pair"}>
          {/* biome-ignore lint/a11y/noLabelWithoutControl: kit Field/Slider renders the native control */}
          <label className="nested-radius-field">
            <span data-salience="secondary">外側の角丸 R_out：{outerRadius}px</span>
            <Content.Slider
              min={8}
              max={36}
              value={outerRadius}
              aria-label="外側の角丸"
              onChange={(event) => setOuterRadius(Number(event.target.value))}
            />
          </label>
          {/* biome-ignore lint/a11y/noLabelWithoutControl: kit Field/Slider renders the native control */}
          <label className="nested-radius-field">
            <span data-salience="secondary">内側余白 padding：{padding}px</span>
            <Content.Slider
              min={4}
              max={24}
              value={padding}
              aria-label="内側余白"
              onChange={(event) => setPadding(Number(event.target.value))}
            />
          </label>
        </Layout.Stack>
        <div
          className="nested-radius-outer"
          data-outer={String(outerRadius)}
          data-pad={String(padding)}
          data-nest={nestMode}
          data-spacing-exempt="preview-demo"
          style={{ borderRadius: outerRadius, padding }}
        >
          <div className="nested-radius-inner" style={{ borderRadius: `${innerRadius}px` }}>
            <p data-salience="primary">内側の要素（R_in = {innerRadius}px）</p>
            <p data-salience="secondary">
              {nestMode === "after"
                ? "角の曲がり始めが同心円になり、四隅の余白幅が均一に保たれます。"
                : "内外の半径が同じため、四隅だけ余白が太く膨らんで不自然に見えます。"}
            </p>
          </div>
        </div>
      </Surface.Preview>
      <Content.Caption salience="secondary">
        外側の角丸（R_out）と内側余白（padding）を動かしてみてください。Before（内外同じ角丸）では四隅の隙間が不自然に太くなることが分かります。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
