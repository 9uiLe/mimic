import { useState } from "react";

type Version = "before" | "after";

const ITEMS = [
  {
    title: "短いタイトル",
    price: "¥2,400",
    mediaClass: "",
  },
  {
    title: "とても長い商品名が続いてもグリッドの行高が暴れないように line-clamp で二行に収める例",
    price: "¥18,900",
    mediaClass: "tall",
  },
  {
    title: "ミニツールセット",
    price: "¥5,500",
    mediaClass: "",
  },
  {
    title: "もう一品、長めの見出しテキストでカード同士の高さ差を確認するサンプル",
    price: "¥3,200",
    mediaClass: "",
  },
];

export default function CardResilienceDemo() {
  const [version, setVersion] = useState<Version>("after");
  const before = version === "before";

  return (
    <div
      className="demo"
      data-demo-id="card-resilience"
      data-demo-state={version}
      data-theme="64-card-micro-craft"
    >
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
          aria-selected={before}
          onClick={() => setVersion("before")}
        >
          Before（高さばらつき）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!before}
          onClick={() => setVersion("after")}
        >
          After（比率・clamp・等高）
        </button>
      </div>
      <div className="card-mc-grid" data-inset="group" data-coupling="cluster">
        {ITEMS.map((item) =>
          before ? (
            <article
              key={item.title}
              className="card-mc-before"
              data-layout="stack"
              data-spacing-exempt="before-demo"
              data-typography-exempt="before-demo"
            >
              <div
                className={`card-mc-before-wild-media ${item.mediaClass}`.trim()}
                aria-hidden="true"
              />
              <p data-salience="primary">{item.title}</p>
              <p data-salience="secondary">{item.price}</p>
            </article>
          ) : (
            <article key={item.title} className="card-mc-after card-mc-grid-item">
              <div className="card-mc-after-media" aria-hidden="true" />
              <p className="card-mc-title-clamp" data-salience="primary">
                {item.title}
              </p>
              <p className="card-mc-footer" data-salience="secondary">
                {item.price}
              </p>
            </article>
          ),
        )}
      </div>
      <p className="demo-note" data-salience="supporting">
        {before
          ? "Before：メディア高が固定でなく、長い見出しで行の高さがずれる。"
          : "After：aspect-ratio 4:3、見出し 2 行 clamp、フッター価格は margin-top: auto で下揃え。"}
      </p>
    </div>
  );
}
