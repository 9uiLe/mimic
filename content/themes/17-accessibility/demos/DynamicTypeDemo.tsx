import { useState } from "react";

type TypeScale = "100" | "135" | "175";
type DemoMode = "before" | "after";

export default function DynamicTypeDemo() {
  const [scale, setScale] = useState<TypeScale>("135");
  const [mode, setMode] = useState<DemoMode>("after");
  const mult = scale === "100" ? 1 : scale === "135" ? 1.35 : 1.75;
  const titleSize = `${Math.round(14 * mult)}px`;
  const subSize = `${Math.round(12 * mult)}px`;
  const stacked = scale === "175";
  const showBefore = mode === "before";

  return (
    <div className="demo" data-demo-id="dynamic-type" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="アクセシビリティデモの表示切替"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => setMode("before")}
        >
          Before（固定高さ・切り捨て）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => setMode("after")}
        >
          After（最小高さ・折り返し）
        </button>
      </div>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="文字サイズ"
      >
        {(
          [
            ["100", "標準 100%"],
            ["135", "大 135%"],
            ["175", "特大 175%"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={scale === value}
            onClick={() => setScale(value)}
          >
            {label}
          </button>
        ))}
      </div>
      {showBefore ? (
        <div
          className="a11y-panel"
          data-coupling="pair"
          data-inset="group"
          data-spacing-exempt="before-demo"
          data-typography-exempt="before-demo"
          data-crap-exempt="before-demo"
        >
          <p className="text-danger" data-salience="supporting">
            Before: 固定高さ（height: 48px）＋ 1行切り捨て
          </p>
          <div className="plan-row clipped" data-layout="row">
            <span style={{ fontSize: titleSize }}>年額プレミアムプラン（20%お得）</span>
            <span style={{ fontSize: subSize }}>¥9,800/年</span>
          </div>
          {scale !== "100" ? (
            <p className="text-danger" data-salience="supporting">
              文字拡大で上下が見切れ、プラン名も省略されて内容が判読できません。
            </p>
          ) : null}
          <p className="demo-note" data-salience="supporting">
            読み上げ Before:
            「年額プレミアムプラン…」「¥9,800/年」「ボタン」と分かれ、何のボタンか分かりにくい。
          </p>
        </div>
      ) : (
        <div
          className="a11y-panel"
          data-coupling="pair"
          data-inset="group"
          data-typography-exempt="dynamic-type-demo"
        >
          <p className="text-success" data-salience="supporting">
            After: 最小高さ（min-height）＋ 拡大時は縦積みと折り返し
          </p>
          <div className={`plan-row ${stacked ? "stacked" : ""}`} data-layout="row">
            <span style={{ fontSize: titleSize }}>年額プレミアムプラン（20%お得）</span>
            <span style={{ fontSize: subSize }}>¥9,800/年</span>
          </div>
          <p className="demo-note" data-salience="supporting">
            読み上げ After:
            「年額プレミアムプラン、20%お得、9,800円/年、ボタン。ダブルタップでプランを選択します」と1フォーカスで完結します。
          </p>
        </div>
      )}
      <p className="demo-note" data-salience="supporting">
        iOS の文字サイズ設定（Dynamic Type）を切り替えてみてください。135% や
        175%（アクセシビリティ特大サイズ）にした瞬間、固定高さ・1行切り捨ての UI
        は破綻します。下段の VoiceOver 読み上げ差も確認しましょう。
      </p>
    </div>
  );
}
