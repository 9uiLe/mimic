import { useState } from "react";

type DemoMode = "before" | "after";

const MESSAGES = [
  { kind: "success", text: "同期が完了しました", icon: "✓", label: "完了" },
  { kind: "warning", text: "保存容量が残りわずかです", icon: "!", label: "注意" },
  { kind: "danger", text: "アップロードに失敗しました", icon: "✕", label: "失敗" },
] as const;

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
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => setMode("before")}
        >
          Before（飾りの色）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => setMode("after")}
        >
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
      <StatusPanel panel={mode} semantic={semantic} />
      <p className="demo-note" data-salience="supporting">
        意味を持つ色では完了・注意・失敗が慣習的な色とアイコンで区別されます。飾りの色では失敗が青系、完了が黄色系のように、意味と色が結びつきません。
      </p>
    </div>
  );
}

function statusColor(
  kind: (typeof MESSAGES)[number]["kind"],
  before: boolean,
  semantic: boolean,
): string {
  if (before) {
    if (kind === "success") return "var(--color-accent)";
    if (kind === "warning") return "var(--color-warning)";
    return "var(--color-line-strong)";
  }
  if (!semantic) return "var(--color-ink-secondary)";
  if (kind === "success") return "var(--color-success)";
  if (kind === "warning") return "var(--color-warning)";
  return "var(--color-danger)";
}

function StatusPanel({ panel, semantic }: { panel: DemoMode; semantic: boolean }) {
  const before = panel === "before";
  const useSemantic = !before && semantic;

  return (
    <div
      className="preview-card"
      data-demo-panel={panel}
      data-spacing-exempt={before ? "before-demo" : undefined}
      data-crap-scope={before ? undefined : ""}
      data-coupling="group"
      data-inset="group"
    >
      {MESSAGES.map((msg) => (
        <div
          key={msg.text}
          className="status"
          data-coupling="atom"
          data-inset="pair"
          style={{
            display: "flex",
            gap: "var(--space-8)",
            alignItems: "flex-start",
            color: statusColor(msg.kind, before, semantic),
            background: before ? "var(--color-bg-subtle)" : undefined,
          }}
        >
          {before ? (
            <>
              <span aria-hidden="true">●</span>
              <span data-salience="secondary">{msg.text}</span>
            </>
          ) : useSemantic ? (
            <>
              <span aria-hidden="true">{msg.icon}</span>
              <span data-salience="metadata">{msg.label}</span>
              <span data-salience="secondary">{msg.text}</span>
            </>
          ) : (
            <>
              <span aria-hidden="true">●</span>
              <span data-salience="secondary">{msg.text}</span>
            </>
          )}
        </div>
      ))}
    </div>
  );
}
