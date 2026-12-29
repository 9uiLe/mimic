import { useState } from "react";

type Version = "before" | "after";
type Layout = "card" | "row";

const RECIPES = [
  { title: "鶏むね肉と長ねぎの照り焼き", minutes: 20, saved: 128 },
  { title: "鮭のムニエル", minutes: 15, saved: 96 },
  { title: "肉じゃが", minutes: 35, saved: 210 },
  { title: "きんぴらごぼう", minutes: 10, saved: 54 },
];

export default function CardLayoutDemo() {
  const [version, setVersion] = useState<Version>("before");
  const [layout, setLayout] = useState<Layout>("card");

  return (
    <div className="demo" data-demo-id="card-layout" data-demo-state={version} data-theme="42-card">
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="表示バージョン"
      >
        <button
          type="button"
          role="tab"
          aria-selected={version === "before"}
          onClick={() => setVersion("before")}
        >
          Before（詰め込み）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={version === "after"}
          onClick={() => setVersion("after")}
        >
          After（階層あり）
        </button>
      </div>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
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
      <RecipeStage version={version} layout={layout} />

      <p className="demo-note" data-salience="supporting">
        Before と After
        を切り替えて、同じレシピのカードを比べてください。カードの中の要素は実際に押せます。
      </p>
    </div>
  );
}

function RecipeStage({ version, layout }: { version: Version; layout: Layout }) {
  const before = version === "before";
  const [log, setLog] = useState("");

  const note = before
    ? "Before：余白 4px、8 つの指標が同じ強さ、入れ子の小ボタンが重なり、角丸もばらついています。"
    : layout === "card"
      ? "After：Media → タイトル → 補助情報 → ひとつの行動。カード全体がタップ対象で、内角丸は外側 16px − 余白 8px = 8px です。"
      : "リスト行：タイトルと時間が同じ位置に縦へ並ぶため、調理時間を比べる探し方に向きます。";

  return (
    <div data-coupling="group" data-inset="group">
      <div
        className="card-demo-stage"
        data-inset="group"
        data-coupling="pair"
        data-spacing-exempt={before ? "before-demo" : undefined}
        data-typography-exempt={before ? "before-demo" : undefined}
      >
        {before ? (
          <BeforeCard onLog={setLog} />
        ) : layout === "card" ? (
          <div className="card-demo-grid" data-layout="stack" data-coupling="atom">
            {RECIPES.map((r) => (
              <AfterCard key={r.title} recipe={r} onLog={setLog} />
            ))}
          </div>
        ) : (
          <ul className="card-demo-list" data-layout="stack" data-coupling="atom">
            {RECIPES.map((r) => (
              <li key={r.title}>
                <button
                  type="button"
                  className="card-demo-row"
                  onClick={() =>
                    setLog(`「${r.title}」の行を押しました。${r.minutes}分で縦位置が揃っています。`)
                  }
                >
                  <span data-salience="primary">{r.title}</span>
                  <span data-salience="metadata">{r.minutes}分</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {log ? (
        <p className="demo-note" data-salience="supporting" role="status">
          {log}
        </p>
      ) : null}
      <p className="demo-note" data-salience="supporting">
        {note}
      </p>
    </div>
  );
}

function BeforeCard({ onLog }: { onLog: (msg: string) => void }) {
  const metrics = ["20分", "和食", "保存 128", "簡単", "2人前", "殿堂入り", "★4.6", "320kcal"];
  return (
    <article className="card-before">
      <div className="card-before-media">
        <button
          type="button"
          className="card-before-chip"
          onClick={() => onLog("画像の上の「NEW」を押しました。画像とは別の操作です。")}
        >
          NEW
        </button>
      </div>
      <p className="card-before-title" data-salience="primary">
        鶏の照り焼き
      </p>
      <div className="card-before-metrics" data-layout="row" data-coupling="atom">
        {metrics.map((m) => (
          <span key={m} data-salience="metadata">
            {m}
          </span>
        ))}
      </div>
      <div data-layout="stack" data-coupling="atom">
        <button
          type="button"
          className="card-before-action"
          onClick={() => onLog("「保存」を押しました。")}
        >
          保存
        </button>
        <button
          type="button"
          className="card-before-action"
          onClick={() => onLog("「作り方を見る」を押しました。詳細へ移動します。")}
        >
          作り方を見る
        </button>
        <button
          type="button"
          className="card-before-action wide"
          onClick={() => onLog("「献立に追加」を押しました。")}
        >
          献立に追加
        </button>
      </div>
    </article>
  );
}

function AfterCard({
  recipe,
  onLog,
}: {
  recipe: (typeof RECIPES)[number];
  onLog: (msg: string) => void;
}) {
  return (
    <button
      type="button"
      className="card-after"
      onClick={() =>
        onLog(`カード全体を押しました。${recipe.title} の詳細を開きます。保存などは詳細へ。`)
      }
    >
      <div className="card-after-media" aria-hidden="true" />
      <p className="card-after-title" data-salience="primary">
        {recipe.title}
      </p>
      <p className="card-after-meta" data-salience="metadata">
        {recipe.minutes}分 · 保存 {recipe.saved}
      </p>
      <span className="card-after-cta" data-salience="secondary">
        レシピを見る ›
      </span>
    </button>
  );
}
