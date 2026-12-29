import { useState } from "react";

type DemoMode = "before" | "after";

const MODE_LABELS = {
  before: "Before: 単純反転・同輝度",
  after: "After: 段階的エレベーション",
} satisfies Record<DemoMode, string>;

export default function DarkElevationDemo() {
  const [mode, setMode] = useState<DemoMode>("after");
  const isBefore = mode === "before";

  return (
    <div className="demo dark-elevation-demo" data-demo-id="dark-elevation" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="ダークモードのサーフェス戦略"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => setMode("before")}
        >
          {MODE_LABELS.before}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => setMode("after")}
        >
          {MODE_LABELS.after}
        </button>
      </div>

      <div
        className={`dark-elevation-stage${isBefore ? " is-before" : " is-elevated"}`}
        data-coupling="group"
        data-inset="group"
        data-typography-exempt={isBefore ? "before-demo" : undefined}
        data-spacing-exempt={isBefore ? "before-demo" : undefined}
      >
        <header className="dark-elevation-layer dark-elevation-layer-0">
          <span className="dark-elevation-label" data-salience="primary">
            Layer 0: Base Surface（背景）
          </span>
          <span className="dark-elevation-meta" data-salience="metadata">
            {isBefore ? "全層が同じ背景＋強い枠線なし" : "bg.base → bg.subtle → bg.elevated"}
          </span>
        </header>

        <section className="dark-elevation-layer dark-elevation-layer-1">
          <p className="dark-elevation-label" data-salience="primary">
            Layer 1: グループ領域（リスト・セクション）
          </p>
          <p className="dark-elevation-copy" data-salience={isBefore ? "primary" : "secondary"}>
            {isBefore
              ? "補助テキストまで primary と同じ強いコントラストにすると、目がチカチカして階層が潰れる。"
              : "補助テキストは secondary に落とし、背景を 1 段明るくすることで境界を静かに分離する。"}
          </p>

          <article className="dark-elevation-layer dark-elevation-layer-2">
            <div className="dark-elevation-card-head" data-layout="row" data-coupling="atom">
              <span className="dark-elevation-label" data-salience="primary">
                Layer 2: 浮き上がるカード / シート
              </span>
              <span
                className={`dark-elevation-pill${isBefore ? " is-muted" : " is-accent"}`}
                data-salience="supporting"
              >
                {isBefore ? "埋没" : "Elevated"}
              </span>
            </div>
            <p className="dark-elevation-copy" data-salience={isBefore ? "primary" : "secondary"}>
              {isBefore
                ? "暗い背景ではドロップシャドウが見えないため、影だけに頼るとカードが手前にあることが伝わらない。"
                : "手前にある面ほど輝度を上げる（Tonal Elevation）＋ 1px の控えめなボーダーで立体感を表現する。"}
            </p>
          </article>
        </section>

        <footer className="dark-elevation-summary" data-salience="metadata">
          <span>影の依存: {isBefore ? "高い（暗所で消失）" : "低い（面輝度で分離）"}</span>
          <span>
            文字階層: {isBefore ? "均一でハレーション" : "primary / secondary / tertiary"}
          </span>
        </footer>
      </div>
      <p className="demo-note" data-salience="supporting">
        3重のレイヤー（背景 → グループ →
        浮き上がるカード）を、単純なフラット反転と、段階的エレベーション設計で切り替えて比較してください。
      </p>
    </div>
  );
}
