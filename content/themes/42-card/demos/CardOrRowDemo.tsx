import { useState } from "react";

type Layout = "card" | "row";

const RECIPES = [
  { title: "鶏の照り焼き", meta: "20分 · 保存 128" },
  { title: "鮭のムニエル", meta: "15分 · 保存 96" },
  { title: "肉じゃが", meta: "35分 · 保存 210" },
  { title: "きんぴらごぼう", meta: "10分 · 保存 54" },
] as const;

export default function CardOrRowDemo() {
  const [layout, setLayout] = useState<Layout>("card");

  return (
    <div className="demo" data-demo-id="card-or-row" data-demo-state={layout} data-theme="42-card">
      <div className="card-radius-pair" data-layout="row" data-coupling="pair">
        <RadiusSample bad />
        <RadiusSample bad={false} />
      </div>
      <p data-salience="secondary">
        同じ4件のレシピを、カードのグリッドとリスト行で並べています。切り替えて、画像で選ぶ場面と、時間を縦に比べる場面のどちらに向くかを確かめてください。
      </p>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="pair"
        role="tablist"
        aria-label="一覧の形"
      >
        <button
          type="button"
          role="tab"
          aria-selected={layout === "card"}
          onClick={() => setLayout("card")}
        >
          カード（画像で選ぶ）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={layout === "row"}
          onClick={() => setLayout("row")}
        >
          リスト行（属性を比べる）
        </button>
      </div>
      {layout === "card" ? <CardGrid /> : <RecipeRows />}
      <p className="demo-note" data-salience="supporting">
        {layout === "card"
          ? "カードは画像が大きく、見た目で選びたいレシピ一覧に向きます。一方、調理時間は各カードの中で位置が少しずつ違い、縦に比べにくくなります。"
          : "リスト行は、タイトルと時間が同じ位置に縦へ並ぶため、短い順に比べるような探し方に向きます。1画面に入る件数も多くなります。"}
      </p>
    </div>
  );
}

function RadiusSample({ bad }: { bad: boolean }) {
  return (
    <div className="card-radius-sample" data-coupling="atom">
      <p className="muted" data-salience="metadata">
        {bad ? "不一致：内側 2px" : "同心：内側 8px"}
      </p>
      <div className="card-radius-outer">
        <div className={bad ? "card-radius-inner is-mismatch" : "card-radius-inner"} />
      </div>
    </div>
  );
}

function CardGrid() {
  return (
    <div className="card-demo-stage" data-inset="group" data-coupling="pair">
      <div className="card-demo-grid" data-layout="stack" data-coupling="atom">
        {RECIPES.map((recipe) => (
          <article key={recipe.title} className="card-choice">
            <div className="card-choice-media" aria-hidden="true" />
            <p data-salience="primary">{recipe.title}</p>
            <p className="muted" data-salience="metadata">
              {recipe.meta}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}

function RecipeRows() {
  const [log, setLog] = useState("");
  return (
    <div className="card-demo-stage" data-inset="group" data-coupling="pair">
      <ul className="card-demo-list" data-layout="stack" data-coupling="atom">
        {RECIPES.map((recipe) => (
          <li key={recipe.title}>
            <button
              type="button"
              className="card-demo-row"
              onClick={() =>
                setLog(`「${recipe.title}」の行を押しました。時間が縦位置で揃っています。`)
              }
            >
              <span className="card-demo-row-thumb" aria-hidden="true" />
              <span className="card-demo-row-copy">
                <span data-salience="primary">{recipe.title}</span>
                <span className="muted" data-salience="metadata">
                  {recipe.meta}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {log ? (
        <p className="demo-note" data-salience="supporting" role="status">
          {log}
        </p>
      ) : null}
    </div>
  );
}
