import { useState } from "react";
import { Content, Inset, Layout, Surface } from "../../../demo-kit";

type Mode = "before" | "after";
type RoleFocus = "surface" | "accent" | "destructive" | "none";
const RATIO_PARTS_BEFORE = [
  { label: "ブランド背景", pct: 34, part: "0" as const },
  { label: "ブランドの面", pct: 33, part: "1" as const },
  { label: "ブランド操作", pct: 33, part: "2" as const },
];
const RATIO_PARTS_AFTER = [
  { label: "土台 60%", pct: 60, part: "0" as const },
  { label: "面 30%", pct: 30, part: "1" as const },
  { label: "強調 10%", pct: 10, part: "2" as const },
];
export default function BrandColorPaletteDemo() {
  const [mode, setMode] = useState<Mode>("before");
  const before = mode === "before";
  const note = before
    ? "Before では背景・ヘッダー・カード・バッジ・操作にブランド色が均等に広がり、「調理を始める」が他から浮かび上がりません。"
    : "After では土台 60%・ティント面 30%・ブランド強調 10% に抑え、状態色は別トークンです。";
  return (
    <Layout.DemoRoot demoId="brand-color-palette" demoState={mode}>
      <Content.Segmented label="配色の比較">
        <button type="button" role="tab" aria-selected={before} onClick={() => setMode("before")}>
          Before（彩度過多・均等配分）
        </button>
        <button type="button" role="tab" aria-selected={!before} onClick={() => setMode("after")}>
          After（60-30-10・Tinted Neutrals）
        </button>
      </Content.Segmented>
      <RecipeScreen before={before} roleFocus="none" />
      <RatioBar before={before} />
      {!before ? <TonalStrip /> : null}
      <Content.Caption salience="supporting">
        <strong>
          {before ? "Before：ブランド色の均等配分" : "After：セマンティック役割と OKLCH ランプ"}
        </strong>
        {note}
      </Content.Caption>

      <Content.Caption salience="supporting">
        Before と After
        を切り替えて、同じレシピ一覧の画面を比べてください。ブランド色には、このページのアクセント色を使っています。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
function RecipeScreen({ before, roleFocus }: { before: boolean; roleFocus: RoleFocus }) {
  return (
    <Surface.Preview
      data-brand-mode={before ? "before" : "after"}
      data-role-focus={roleFocus}
      data-spacing-exempt={before ? "before-demo" : undefined}
      data-typography-exempt={before ? "before-demo" : undefined}
      data-crap-exempt={before ? "before-demo" : undefined}
      className="phone-frame brand-recipe-phone"
    >
      <div className="brand-recipe-header">
        <div className={before ? "brand-recipe-header-text-before" : undefined}>
          <p className="muted" data-salience="metadata">
            レシピ
          </p>
          <p data-salience="primary">今週の献立</p>
        </div>
      </div>
      <Surface.Card inset={"group"} gap={"group"} className="brand-recipe-body">
        {[
          { title: "鶏むね肉の香味だれ", time: "調理時間 20分", tag: "人気" },
          { title: "鮭ときのこのホイル焼き", time: "調理時間 25分", tag: "新着" },
        ].map((item) => (
          <Surface.Card
            key={item.title}
            inset={"group"}
            gap={"pair"}
            as="article"
            className="brand-recipe-card"
          >
            <Surface.Badge data-salience="metadata" className="brand-recipe-chip">
              {item.tag}
            </Surface.Badge>
            <p data-salience="primary">{item.title}</p>
            <p className="muted" data-salience="secondary">
              {item.time}
            </p>
          </Surface.Card>
        ))}
        <span className="cta-primary brand-recipe-cta-primary">調理を始める</span>
        <Layout.Row className="brand-recipe-actions" gap={"pair"}>
          <span className="cta-secondary brand-recipe-cta-secondary">保存</span>
          <span className="cta-flat brand-recipe-cta-flat">{before ? "共有" : "削除"}</span>
        </Layout.Row>
      </Surface.Card>
    </Surface.Preview>
  );
}
function RatioBar({ before }: { before: boolean }) {
  const parts = before ? RATIO_PARTS_BEFORE : RATIO_PARTS_AFTER;
  return (
    <Surface.Card
      data-brand-mode={before ? "before" : "after"}
      data-crap-exempt={before ? "before-demo" : undefined}
      data-typography-exempt={before ? "before-demo" : undefined}
      inset={"group"}
      gap={"pair"}
      className="brand-ratio-phone"
    >
      <p className="muted" data-salience="metadata">
        {before ? "配色比率：およそ 33-33-33" : "配色比率：60-30-10"}
      </p>
      <Layout.Row className="brand-ratio-track" aria-hidden="true">
        {parts.map((part) => (
          <div
            key={part.part}
            className="brand-ratio-segment"
            data-ratio-part={part.part}
            style={{ width: `${part.pct}%` }}
          >
            <span className="muted brand-ratio-segment-label" data-salience="metadata">
              {part.pct}%
            </span>
          </div>
        ))}
      </Layout.Row>
    </Surface.Card>
  );
}
const TONE_STEPS = ["50", "300", "500", "700", "950"] as const;
function TonalStrip() {
  return (
    <Inset.Pad inset={"group"} gap={"pair"}>
      <p className="muted" data-salience="metadata">
        トーナルランプ（OKLCH color-mix の目安）
      </p>
      <Layout.Row className="brand-tone-track">
        {TONE_STEPS.map((step) => (
          <div key={step} className="brand-tone-step" data-tone-step={step} title={step}>
            <span className="muted brand-tone-step-label" data-salience="metadata">
              {step}
            </span>
          </div>
        ))}
      </Layout.Row>
    </Inset.Pad>
  );
}
