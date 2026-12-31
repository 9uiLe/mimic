import { useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

type LayoutMode = "before" | "after";
type Viewport = "se" | "std" | "wide";
const VIEWPORTS: Record<
  Viewport,
  {
    width: number;
    label: string;
  }
> = {
  se: { width: 320, label: "SE 320px相当" },
  std: { width: 390, label: "標準 390px相当" },
  wide: { width: 640, label: "iPad・横向き 640px相当" },
};
export default function ConstraintCardDemo() {
  const [viewport, setViewport] = useState<Viewport>("se");
  const [layout, setLayout] = useState<LayoutMode>("before");
  const vp = VIEWPORTS[viewport];
  const before = layout === "before";
  const stacked = !before && vp.width < 360;
  const note = before
    ? viewport === "se"
      ? "カード幅を 360px で固定しているため、320px の画面では右側がはみ出し、ボタンが途中で切れています。"
      : viewport === "std"
        ? "標準幅では、たまたま固定幅と画面が近く、大きな崩れは見えません。固定レイアウトの弱点は想定外の幅で現れます。"
        : "カード幅が 360px のままなので、広い画面では右側に大きな空白が残ります。"
    : viewport === "se"
      ? "カードは画面幅まで広がります（Fill）。横に収まらないためボタンは縦積みになり、タイトルは折り返して全文を表示します。"
      : viewport === "std"
        ? "カードは画面幅まで広がります（Fill）。ボタンは横並びで収まり、バッジは内容の幅だけを取ります（Hug）。"
        : "カードは読みやすい最大幅までに抑え、中央に置いています。";
  return (
    <Layout.DemoRoot demoId="constraint-card" demoState={layout}>
      <Content.Segmented label="画面幅">
        {(Object.keys(VIEWPORTS) as Viewport[]).map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={viewport === key}
            onClick={() => setViewport(key)}
          >
            {VIEWPORTS[key].label}
          </button>
        ))}
      </Content.Segmented>
      <Content.Segmented label="レイアウト切替">
        <button
          type="button"
          role="tab"
          aria-selected={layout === "before"}
          onClick={() => setLayout("before")}
        >
          Before（固定幅・絶対座標）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={layout === "after"}
          onClick={() => setLayout("after")}
        >
          After（Hug / Fill / Reflow）
        </button>
      </Content.Segmented>
      <div className="scaled-frame" style={{ maxWidth: "100%" }}>
        <Surface.Card
          style={{ width: `min(100%, ${vp.width}px)` }}
          inset={"group"}
          className="logical-frame"
        >
          <p className="muted" data-salience="metadata">
            {vp.label}
          </p>
          <Surface.Preview
            data-spacing-exempt={before ? "before-demo" : undefined}
            data-typography-exempt={before ? "before-demo" : undefined}
            data-crap-exempt={before ? "before-demo" : undefined}
            style={{
              width: before ? 360 : "100%",
              maxWidth: before ? undefined : 560,
              marginInline: before ? undefined : "auto",
            }}
            gap={"pair"}
            className="plan-card"
            as="article"
          >
            <Layout.Row className="plan-head" style={{ flexWrap: before ? "nowrap" : "wrap" }}>
              <strong
                data-salience="primary"
                style={{
                  width: before ? 220 : "auto",
                  flex: before ? "0 0 220px" : "1 1 auto",
                  overflow: before ? "hidden" : "visible",
                  textOverflow: before ? "ellipsis" : "clip",
                  whiteSpace: before ? "nowrap" : "normal",
                }}
              >
                週末の作り置きプラン
              </strong>
              <Surface.Badge data-salience="metadata">人気</Surface.Badge>
            </Layout.Row>
            <p className="muted" data-salience="secondary">
              毎週の献立を自動で提案します。買い物リストもまとめて作れます。
            </p>
            <Layout.Stack
              className="plan-actions"
              style={{ flexDirection: stacked ? "column" : "row" }}
            >
              {stacked ? (
                <span className="cta-primary">このプランを始める</span>
              ) : (
                <>
                  <span className="cta-secondary" style={{ width: before ? 110 : "auto" }}>
                    あとで見る
                  </span>
                  <span
                    className="cta-primary"
                    style={{ width: before ? 210 : "auto", overflow: "hidden" }}
                  >
                    このプランを始める
                  </span>
                </>
              )}
              {stacked ? <span className="cta-secondary">あとで見る</span> : null}
            </Layout.Stack>
          </Surface.Preview>
        </Surface.Card>
      </div>
      <Content.Caption salience="supporting">
        <strong>
          {before ? "Before：固定幅・絶対座標の発想" : "After：Auto Layout・Hug / Fill / Reflow"}
        </strong>
        <br />
        {note}
      </Content.Caption>
      <Content.Caption salience="supporting">
        画面幅と、Before / After
        を切り替えて比べてください。枠は実際の論理幅で組み、このページの列に収まるよう縮小して表示しています。最初は
        SE 相当の狭い幅と Before を表示しています。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
