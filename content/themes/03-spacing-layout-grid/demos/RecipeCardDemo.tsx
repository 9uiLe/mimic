import { useState } from "react";
import { Content, Inset, Layout, Surface } from "../../../demo-kit";

type DemoMode = "before" | "after";
type ScaleMode = "scale8" | "scale4" | "arbitrary";
const RECIPES = [
  { title: "鶏むね肉の照り焼き", meta: "20分 · かんたん", kcal: "320 kcal" },
  { title: "きのこと鮭のホイル焼き", meta: "25分 · オーブン", kcal: "280 kcal" },
];
type AfterLayout = {
  outer: "cluster" | "group" | "section";
  list: "pair" | "atom" | "group";
  cardInset: "group" | "pair" | "cluster";
  cardInner: "atom" | "pair";
  note: string;
};
const AFTER_LAYOUTS: Record<ScaleMode, AfterLayout> = {
  scale8: {
    outer: "cluster",
    list: "pair",
    cardInset: "group",
    cardInner: "atom",
    note: "8ptスケール：見出し24px／カード間8px／カード内16px／行間4px（内外が整列）",
  },
  scale4: {
    outer: "group",
    list: "pair",
    cardInset: "pair",
    cardInner: "atom",
    note: "4pt補助：見出し16px／カード間8px／カード内8px／行間4px（全体的に詰まる）",
  },
  arbitrary: {
    outer: "section",
    list: "group",
    cardInset: "cluster",
    cardInner: "pair",
    note: "段階の混在：見出し32px／カード間16px／カード内24px（リズムが不均一で浮く）",
  },
};
export default function RecipeCardDemo() {
  const [mode, setMode] = useState<DemoMode>("after");
  const [scale, setScale] = useState<ScaleMode>("scale8");
  const [grid, setGrid] = useState(false);
  return (
    <Layout.DemoRoot demoId="recipe-card" demoState={mode}>
      <Content.Segmented label="レシピカードの表示切替">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => setMode("before")}
        >
          Before（場当たりの余白）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => setMode("after")}
        >
          After（スケール＋内外の差）
        </button>
      </Content.Segmented>
      {mode === "after" ? (
        <>
          <Content.Segmented label="余白スケール">
            {(
              [
                ["scale8", "8ptスケール"],
                ["scale4", "4pt補助あり"],
                ["arbitrary", "スケール外の値"],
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
          </Content.Segmented>
          <Content.Switch
            label="8pxグリッドを重ねて表示"
            checked={grid}
            onChange={(checked) => setGrid(checked)}
          ></Content.Switch>
        </>
      ) : null}
      <RecipeStack
        panel={mode}
        scale={mode === "before" ? "scale8" : scale}
        grid={mode === "after" && grid}
      />
      <Content.Caption salience="supporting">
        Before はカードの内側が 6px と窮屈なのに、カード同士は 18px
        離れていて、さらにタイトルと補足の間（14px）がカードの内側余白より広くなっています。中身がカードの枠から浮いて見え、どの文字がどのカードのものか一瞬迷います。After
        の
        8ptスケールでは、内側の関係が近いところほど狭く、グループの外側ほど広くなり、カードの中身が1つのまとまりとして読めます。
      </Content.Caption>
      <Content.Caption salience="supporting">
        After のまま「スケール外の値」に切り替えると、内外の関係は保ったまま、13px や 7px
        のような半端な値になります。見た目の差は小さいですが、画面ごとに値がばらつき、実装とデザインの突き合わせで毎回迷う原因になります。4pt補助ありは、8の倍数だけでは窮屈な小さな間隔に
        4px や 12px を許す運用です。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
function RecipeStack({ panel, scale, grid }: { panel: DemoMode; scale: ScaleMode; grid: boolean }) {
  const before = panel === "before";
  const gridOverlay = grid ? (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        opacity: 0.15,
        backgroundImage:
          "linear-gradient(to right, var(--color-line) 1px, transparent 1px), linear-gradient(to bottom, var(--color-line) 1px, transparent 1px)",
        backgroundSize: "8px 8px",
      }}
    />
  ) : null;
  if (before) {
    return (
      <Surface.Preview
        data-spacing-exempt="before-demo"
        data-crap-exempt="before-demo"
        style={{ position: "relative", overflow: "hidden" }}
        data-demo-panel={panel}
        className="preview-card"
      >
        {gridOverlay}
        <div
          data-spacing-exempt="before-demo"
          style={{ position: "relative", display: "flex", flexDirection: "column", gap: 8 }}
        >
          <p data-salience="primary">今日のおすすめ</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            {RECIPES.map((recipe) => (
              <article
                key={recipe.title}
                style={{
                  padding: 6,
                  border: "1px solid var(--color-line)",
                  borderRadius: "var(--radius-lg)",
                }}
              >
                <p data-salience="primary" style={{ marginBottom: 14 }}>
                  {recipe.title}
                </p>
                <Layout.Row gap={"pair"}>
                  <span data-salience="secondary">{recipe.meta}</span>
                  <span data-salience="metadata">{recipe.kcal}</span>
                </Layout.Row>
              </article>
            ))}
          </div>
        </div>
      </Surface.Preview>
    );
  }
  const layout = AFTER_LAYOUTS[scale];
  return (
    <Surface.Preview
      data-crap-scope=""
      style={{ position: "relative", overflow: "hidden" }}
      data-demo-panel={panel}
      className="preview-card"
    >
      {gridOverlay}
      <Inset.Pad style={{ position: "relative" }} inset={"pair"} gap={layout.outer}>
        <p data-salience="primary">今日のおすすめ</p>
        <Layout.Stack gap={layout.list}>
          {RECIPES.map((recipe) => (
            <Surface.Card
              key={recipe.title}
              style={{ border: "1px solid var(--color-line)", borderRadius: "var(--radius-lg)" }}
              inset={layout.cardInset}
              gap={layout.cardInner}
              as="article"
            >
              <p data-salience="primary">{recipe.title}</p>
              <Layout.Row>
                <span data-salience="secondary">{recipe.meta}</span>
                <span data-salience="metadata">{recipe.kcal}</span>
              </Layout.Row>
            </Surface.Card>
          ))}
        </Layout.Stack>
        <p className="muted" data-salience="metadata">
          {layout.note}
        </p>
      </Inset.Pad>
    </Surface.Preview>
  );
}
