import { useState } from "react";

type DemoMode = "before" | "after";

const MESSAGES = [
  { kind: "success", text: "同期が完了しました", icon: "✓" },
  { kind: "warning", text: "保存容量が残りわずかです", icon: "!" },
  { kind: "danger", text: "アップロードに失敗しました", icon: "✕" },
];

export default function StatusColorDemo() {
  const [mode, setMode] = useState<DemoMode>("after");
  const [semantic, setSemantic] = useState(true);

  return (
    <div className="demo" data-demo-id="status-color" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="pair"
        role="tablist"
        aria-label="ステータス表示の切替"
      >
        <button type="button" role="tab" aria-selected={mode === "before"} onClick={() => setMode("before")}>
          Before（飾りの色）
        </button>
        <button type="button" role="tab" aria-selected={mode === "after"} onClick={() => setMode("after")}>
          After（意味を持つ色）
        </button>
      </div>
      {mode === "after" ? (
        <label className="toggle">
          <input
            type="checkbox"
            checked={semantic}
            onChange={(event) => setSemantic(event.target.checked)}
          />
          意味を持つ色（成功・警告・失敗）を使う
        </label>
      ) : null}
      <div data-axis="twin-comparison" data-coupling="pair">
        <StatusPanel panel="before" semantic={false} />
        <StatusPanel panel="after" semantic={semantic} />
      </div>
      <p className="demo-note" data-salience="supporting">
        意味を持つ色では完了・注意・失敗が慣習的な色とアイコンで区別されます。飾りの色では失敗が青系、完了が黄色系のように、意味と色が結びつきません。
      </p>
    </div>
  );
}

function StatusPanel({ panel, semantic }: { panel: DemoMode; semantic: boolean }) {
  const before = panel === "before";
  const useSemantic = !before && semantic;
  const palette = before
    ? ["#5b8def", "#e6b422", "#7c5cbf"]
    : ["var(--color-success)", "var(--color-warning)", "var(--color-danger)"];

  return (
    <div
      className="preview-card"
      data-demo-panel={panel}
      data-spacing-exempt={before ? "before-demo" : undefined}
      data-crap-scope={before ? undefined : ""}
      data-coupling="group"
      data-inset="group"
    >
      {MESSAGES.map((msg, idx) => (
        <div
          key={msg.text}
          className="status"
          data-coupling="atom"
          data-inset="pair"
          style={{
            display: "flex",
            gap: 8,
            alignItems: "flex-start",
            color: palette[idx],
            background: before ? "var(--color-bg-subtle)" : undefined,
          }}
        >
          <span aria-hidden="true">{useSemantic || before ? msg.icon : "●"}</span>
          <span data-salience="secondary">{msg.text}</span>
        </div>
      ))}
    </div>
  );
}