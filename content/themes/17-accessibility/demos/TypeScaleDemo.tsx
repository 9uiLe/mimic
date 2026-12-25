import { useState } from "react";

export const demoContract = {
  id: "a11y-type-scale",
  states: ["before", "after"] as const,
};

type Scale = "100" | "135" | "175";

export default function TypeScaleDemo() {
  const [scale, setScale] = useState<Scale>("100");
  const [mode, setMode] = useState<"before" | "after">("before");
  const mult = scale === "100" ? 1 : scale === "135" ? 1.35 : 1.75;
  const titleSize = Math.round(14 * mult);
  const subSize = Math.round(12 * mult);
  const stacked = scale === "175";
  const showBefore = mode === "before";

  return (
    <div className="demo" data-demo-id="a11y-type-scale" data-demo-state={mode}>
      <fieldset className="demo-toolbar" aria-label="文字サイズ">
        {(["100", "135", "175"] as const).map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={scale === value}
            onClick={() => setScale(value)}
          >
            {value === "100" ? "標準 100%" : value === "135" ? "大 135%" : "特大 175%"}
          </button>
        ))}
      </fieldset>
      <fieldset className="demo-toolbar" aria-label="実装切替">
        <button type="button" aria-pressed={mode === "before"} onClick={() => setMode("before")}>
          Before（固定高さ）
        </button>
        <button type="button" aria-pressed={mode === "after"} onClick={() => setMode("after")}>
          After（最小高さ＋折り返し）
        </button>
      </fieldset>
      {showBefore ? (
        <div className="a11y-panel">
          <p className="text-danger">Before: 固定高さ（height: 48px）＋ 1行切り捨て</p>
          <div className="plan-row plan-row-fixed">
            <span style={{ fontSize: titleSize, fontWeight: 650 }}>
              年額プレミアムプラン（20%お得）
            </span>
            <span style={{ fontSize: subSize }}>¥9,800/年</span>
          </div>
          {scale !== "100" ? (
            <p className="text-danger">
              文字拡大で上下が見切れ、プラン名も省略されて内容が判読できません。
            </p>
          ) : null}
        </div>
      ) : (
        <div className="a11y-panel">
          <p className="text-ok">After: 最小高さ（minHeight: 44px）＋ 拡大時は縦積み＆折り返し</p>
          <div className={`plan-row ${stacked ? "plan-row-stack" : ""}`}>
            <span style={{ fontSize: titleSize, fontWeight: 650 }}>
              年額プレミアムプラン（20%お得）
            </span>
            <span style={{ fontSize: subSize }}>¥9,800/年</span>
          </div>
          <div className="sr-preview">
            <p>読み上げプレビュー比較</p>
            <p className="text-danger">
              Before（未設定）: 「年額プレミアムプラン…（スワイプ）¥9,800/年（スワイプ）ボタン」→
              3回スワイプが必要
            </p>
            <p className="text-ok">
              After（combine＋label）:
              「年額プレミアムプラン、20%お得、9,800円/年、ボタン。ダブルタップでプランを選択します」→
              1フォーカスで完結
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
