import { useState } from "react";

export const demoContract = {
  id: "constraint-viewport",
  states: ["before", "after"] as const,
};

type Viewport = "se" | "std" | "wide";

const VIEWPORTS: Record<Viewport, { width: number; label: string }> = {
  se: { width: 320, label: "SE 320px相当" },
  std: { width: 390, label: "標準 390px相当" },
  wide: { width: 640, label: "広い画面 640px相当" },
};

export default function ConstraintDemo() {
  const [viewport, setViewport] = useState<Viewport>("se");
  const [mode, setMode] = useState<"before" | "after">("before");
  const before = mode === "before";
  const vp = VIEWPORTS[viewport];
  const stacked = !before && vp.width < 360;

  const note = before
    ? viewport === "se"
      ? "カード幅を 360px で固定しているため、320px の画面では右側がはみ出し、ボタンが途中で切れています。"
      : viewport === "std"
        ? "標準幅では、たまたま固定幅と画面が近く、大きな崩れは見えません。固定レイアウトの弱点は、想定外の幅で初めて現れます。"
        : "カード幅が 360px のままなので、広い画面では右側に大きな空白が残ります。"
    : viewport === "se"
      ? "カードは画面幅まで広がります（Fill）。横に収まらないため、ボタンは縦に積まれます。バッジは文字幅のまま（Hug）です。"
      : viewport === "std"
        ? "カードは画面幅まで広がります（Fill）。ボタンは横並びで収まり、タイトルは残りの幅を使います。"
        : "カードは読みやすい最大幅 560px までに抑え、中央に置いています。";

  return (
    <div className="demo" data-demo-id="constraint-viewport" data-demo-state={mode}>
      <fieldset className="demo-toolbar" aria-label="画面幅">
        {(Object.keys(VIEWPORTS) as Viewport[]).map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={viewport === key}
            onClick={() => setViewport(key)}
          >
            {VIEWPORTS[key].label}
          </button>
        ))}
      </fieldset>
      <fieldset className="demo-toolbar" aria-label="レイアウト切替">
        <button type="button" aria-pressed={mode === "before"} onClick={() => setMode("before")}>
          Before（固定幅）
        </button>
        <button type="button" aria-pressed={mode === "after"} onClick={() => setMode("after")}>
          After（Hug / Fill / Reflow）
        </button>
      </fieldset>
      <div className="scaled-frame" style={{ width: "100%", maxWidth: vp.width }}>
        <p className="frame-label">{vp.label}</p>
        <article
          className="plan-card"
          style={{
            width: before ? 360 : "100%",
            maxWidth: before ? undefined : 560,
            marginInline: before ? undefined : "auto",
          }}
        >
          <div className="plan-head" style={{ flexWrap: before ? "nowrap" : "wrap" }}>
            <h3
              style={{
                width: before ? 220 : "auto",
                flex: before ? "0 0 220px" : "1 1 auto",
                whiteSpace: before ? "nowrap" : "normal",
                overflow: before ? "hidden" : "visible",
                textOverflow: before ? "ellipsis" : "clip",
              }}
            >
              週末の作り置きプラン
            </h3>
            <span className="badge">人気</span>
          </div>
          <p>毎週の献立を自動で提案します。買い物リストもまとめて作れます。</p>
          <div className="plan-actions" style={{ flexDirection: stacked ? "column" : "row" }}>
            {stacked ? (
              <button type="button" className="cta-primary">
                このプランを始める
              </button>
            ) : null}
            <button type="button" style={{ width: before ? 110 : stacked ? "100%" : "auto" }}>
              あとで見る
            </button>
            {!stacked ? (
              <button
                type="button"
                className="cta-primary"
                style={{
                  width: before ? 210 : "auto",
                  flex: before ? "0 0 210px" : "1 1 auto",
                  overflow: "hidden",
                }}
              >
                このプランを始める
              </button>
            ) : null}
          </div>
        </article>
      </div>
      <p className="demo-note">
        <strong>
          {before ? "Before：固定幅・絶対座標の発想" : "After：Auto Layout・Hug / Fill / Reflow"}
        </strong>
        <br />
        {note}
      </p>
    </div>
  );
}
