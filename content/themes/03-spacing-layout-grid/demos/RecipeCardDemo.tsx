import { useState } from "react";

type DemoMode = "before" | "after";
type ScaleMode = "scale8" | "scale4" | "arbitrary";

const RECIPES = [
  { title: "鶏むね肉の照り焼き", meta: "20分 · かんたん", kcal: "320 kcal" },
  { title: "きのこと鮭のホイル焼き", meta: "25分 · オーブン", kcal: "280 kcal" },
];

function scaleValues(scale: ScaleMode) {
  if (scale === "scale8") return { pad: 16, gap: 8, inner: 8, outer: 24 };
  if (scale === "scale4") return { pad: 12, gap: 4, inner: 4, outer: 20 };
  return { pad: 13, gap: 7, inner: 5, outer: 11 };
}

export default function RecipeCardDemo() {
  const [mode, setMode] = useState<DemoMode>("after");
  const [scale, setScale] = useState<ScaleMode>("scale8");
  const [grid, setGrid] = useState(false);

  return (
    <div className="demo" data-demo-id="recipe-card" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="pair"
        role="tablist"
        aria-label="レシピカードの表示切替"
      >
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
      </div>
      {mode === "after" ? (
        <>
          <div
            className="segmented"
            data-layout="row"
            data-coupling="pair"
            role="tablist"
            aria-label="余白スケール"
          >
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
          </div>
          <label className="toggle">
            <input
              type="checkbox"
              checked={grid}
              onChange={(event) => setGrid(event.target.checked)}
            />
            8pxグリッドを重ねて表示
          </label>
        </>
      ) : null}
      <RecipeStack
        panel={mode}
        scale={mode === "before" ? "scale8" : scale}
        grid={mode === "after" && grid}
      />
      <p className="demo-note" data-salience="supporting">
        Before
        では内側が窮屈なのにカード同士は離れ、タイトルと補足の間が内側余白より広く、中身が枠から浮いて見えます。After
        では内側が狭く外側が広い関係が保たれます。
      </p>
    </div>
  );
}

function RecipeStack({ panel, scale, grid }: { panel: DemoMode; scale: ScaleMode; grid: boolean }) {
  const before = panel === "before";
  const loose = !before && scale !== "scale8";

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

  if (before || loose) {
    const v = before ? { pad: 6, gap: 18, inner: 14, outer: 8 } : scaleValues(scale);
    return (
      <div
        className="preview-card"
        data-demo-panel={panel}
        data-spacing-exempt="before-demo"
        data-crap-exempt="before-demo"
        style={{ position: "relative", overflow: "hidden" }}
      >
        {gridOverlay}
        <div
          data-demo-panel="before"
          data-spacing-exempt="before-demo"
          style={{ position: "relative", display: "flex", flexDirection: "column", gap: v.outer }}
        >
          <p data-salience="primary">今日のおすすめ</p>
          <div style={{ display: "flex", flexDirection: "column", gap: v.gap }}>
            {RECIPES.map((recipe) => (
              <article
                key={recipe.title}
                style={{
                  padding: v.pad,
                  border: "1px solid var(--color-line)",
                  borderRadius: "var(--radius-lg)",
                }}
              >
                <p data-salience="primary" style={{ marginBottom: v.inner }}>
                  {recipe.title}
                </p>
                <div data-layout="row" data-coupling="pair">
                  <span data-salience="secondary">{recipe.meta}</span>
                  <span data-salience="metadata">{recipe.kcal}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="preview-card"
      data-demo-panel={panel}
      data-crap-scope=""
      data-inset="group"
      style={{ position: "relative", overflow: "hidden" }}
    >
      {gridOverlay}
      <div data-coupling="cluster" data-inset="pair" style={{ position: "relative" }}>
        <p data-salience="primary">今日のおすすめ</p>
        <div data-coupling="pair">
          {RECIPES.map((recipe) => (
            <article
              key={recipe.title}
              data-coupling="atom"
              data-inset="group"
              style={{ border: "1px solid var(--color-line)", borderRadius: "var(--radius-lg)" }}
            >
              <p data-salience="primary">{recipe.title}</p>
              <div data-layout="row">
                <span data-salience="secondary">{recipe.meta}</span>
                <span data-salience="metadata">{recipe.kcal}</span>
              </div>
            </article>
          ))}
        </div>
        <p className="muted" data-salience="metadata">
          カード内 16px ／ カード間 8px ／ タイトルと補足 4px ／ 見出しとリスト 24px（スケール段階）
        </p>
      </div>
    </div>
  );
}
