import { useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

type CardLayout = "card" | "row";
const RECIPES = [
  { title: "鶏の照り焼き", meta: "20分 · 保存 128" },
  { title: "鮭のムニエル", meta: "15分 · 保存 96" },
  { title: "肉じゃが", meta: "35分 · 保存 210" },
  { title: "きんぴらごぼう", meta: "10分 · 保存 54" },
] as const;
export default function CardOrRowDemo() {
  const [layout, setLayout] = useState<CardLayout>("card");
  return (
    <Layout.DemoRoot demoId="card-or-row" demoState={layout} theme="42-card">
      <Layout.Row className="card-radius-pair" gap={"pair"}>
        <RadiusSample bad />
        <RadiusSample bad={false} />
      </Layout.Row>
      <p data-salience="secondary">
        同じ4件のレシピを、カードのグリッドとリスト行で並べています。切り替えて、画像で選ぶ場面と、時間を縦に比べる場面のどちらに向くかを確かめてください。
      </p>
      <Content.Segmented label="一覧の形">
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
      </Content.Segmented>
      {layout === "card" ? <CardGrid /> : <RecipeRows />}
      <Content.Caption salience="supporting">
        {layout === "card"
          ? "カードは画像が大きく、見た目で選びたいレシピ一覧に向きます。一方、調理時間は各カードの中で位置が少しずつ違い、縦に比べにくくなります。"
          : "リスト行は、タイトルと時間が同じ位置に縦へ並ぶため、短い順に比べるような探し方に向きます。1画面に入る件数も多くなります。"}
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
function RadiusSample({ bad }: { bad: boolean }) {
  return (
    <Layout.Stack className="card-radius-sample" gap={"atom"}>
      <p className="muted" data-salience="metadata">
        {bad ? "不一致：内側 2px" : "同心：内側 8px"}
      </p>
      <div className="card-radius-outer">
        <div className={bad ? "card-radius-inner is-mismatch" : "card-radius-inner"} />
      </div>
    </Layout.Stack>
  );
}
function CardGrid() {
  return (
    <Surface.Preview gap={"pair"} className="card-demo-stage">
      <Layout.Stack className="card-demo-grid" gap={"atom"}>
        {RECIPES.map((recipe) => (
          <article key={recipe.title} className="card-choice">
            <div className="card-choice-media" aria-hidden="true" />
            <p data-salience="primary">{recipe.title}</p>
            <p className="muted" data-salience="metadata">
              {recipe.meta}
            </p>
          </article>
        ))}
      </Layout.Stack>
    </Surface.Preview>
  );
}
function RecipeRows() {
  const [log, setLog] = useState("");
  return (
    <Surface.Preview gap={"pair"} className="card-demo-stage">
      <Layout.Stack className="card-demo-list" gap={"atom"} as="ul">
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
      </Layout.Stack>
      {log ? (
        <Content.Caption role="status" salience="supporting">
          {log}
        </Content.Caption>
      ) : null}
    </Surface.Preview>
  );
}
