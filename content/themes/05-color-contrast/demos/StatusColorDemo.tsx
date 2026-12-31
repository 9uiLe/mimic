import { useState } from "react";
import { Content, Inset, Layout, Surface } from "../../../demo-kit";

type StatusMode = "semantic" | "decorative";
const MESSAGES = [
  { kind: "success", text: "同期が完了しました", icon: "✓", label: "完了" },
  { kind: "warning", text: "保存容量が残りわずかです", icon: "!", label: "注意" },
  { kind: "danger", text: "アップロードに失敗しました", icon: "×", label: "失敗" },
] as const;
export default function StatusColorDemo() {
  const [mode, setMode] = useState<StatusMode>("semantic");
  return (
    <Layout.DemoRoot
      demoId="status-color"
      demoState={mode === "semantic" ? "after" : "before"}
      theme="05-color-contrast"
    >
      <Content.Segmented label="ステータス表示の切替">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "semantic"}
          onClick={() => setMode("semantic")}
        >
          意味を持つ色
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "decorative"}
          onClick={() => setMode("decorative")}
        >
          飾りの色
        </button>
      </Content.Segmented>
      <Surface.Preview gap={"pair"}>
        {MESSAGES.map((item) => (
          <Inset.Pad
            key={item.kind}
            className={
              mode === "semantic"
                ? `text-${item.kind === "danger" ? "danger" : item.kind === "success" ? "success" : "warning"}`
                : "text-accent"
            }
            inset={"pair"}
            gap={"atom"}
          >
            <span aria-hidden="true">{mode === "semantic" ? item.icon : "●"}</span> {item.label}：
            {item.text}
          </Inset.Pad>
        ))}
      </Surface.Preview>
      <Content.Caption salience="secondary">
        意味を持つ色では、完了・注意・失敗が、それぞれ慣習的な色とアイコンで区別されます。飾りの色では、失敗が青系、完了が黄色系のように、意味と色が結びつかず、読むまで状態がわかりません。色を増やすことより、1つの色がいつも同じ意味を持つことのほうが重要です。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
