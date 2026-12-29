import { useState } from "react";

type Mode = "before" | "after";

const CARDS = [
  { id: "article-a", title: "記事A（横長素材）", wide: true, hasImage: true, initial: "TK" },
  { id: "article-b", title: "記事B（縦長素材）", wide: false, hasImage: false, initial: "YN" },
] as const;

export default function ImageryMediaDemo() {
  const [mode, setMode] = useState<Mode>("before");
  const isAfter = mode === "after";

  return (
    <div
      className="demo imagery-media-demo"
      data-demo-id="imagery-media"
      data-demo-state={mode}
      data-theme="54-iconography-imagery"
    >
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="サムネイルとフォールバック"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => setMode("before")}
        >
          Before（比率未固定・欠損むき出し）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => setMode("after")}
        >
          After（16:9固定・フォールバックあり）
        </button>
      </div>
      <div className="imagery-media-stage" data-inset="group" data-coupling="cluster">
        <p className="imagery-media-lead" data-salience="supporting">
          {isAfter
            ? "aspect-ratio: 16/9 と object-fit: cover 相当の枠、内側 1px ヘアライン、イニシャルフォールバックで一覧が安定します。"
            : "素材ごとに縦横比が違うとカード高さがガタつき、画像欠損時は「？」だけが露出します。"}
        </p>
        <div className="imagery-media-grid" data-layout="row" data-coupling="pair">
          {CARDS.map((card) => (
            <article key={card.id} className="imagery-media-card">
              <div
                className={
                  isAfter
                    ? "imagery-media-thumb imagery-media-thumb--fixed"
                    : "imagery-media-thumb imagery-media-thumb--loose"
                }
                data-wide={card.wide ? "true" : "false"}
              >
                <span data-salience="secondary">
                  {card.hasImage
                    ? isAfter
                      ? "16:9 cover"
                      : "比率バラバラ"
                    : isAfter
                      ? "16:9 プレースホルダー"
                      : "画像なし"}
                </span>
              </div>
              <div className="imagery-media-meta" data-layout="row" data-coupling="pair">
                <span
                  className={
                    isAfter
                      ? "imagery-avatar imagery-avatar--initial"
                      : "imagery-avatar imagery-avatar--broken"
                  }
                  aria-hidden
                >
                  {isAfter ? card.initial : "?"}
                </span>
                <p data-salience="primary">{card.title}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
      <p className="demo-note" data-salience="supporting">
        焦点（focal point）は人物写真で顔が切れないよう padding-top 式や object-position
        で調整しますが、商品・風景はレビューが必要です。
      </p>
      <p className="demo-note" data-salience="supporting">
        ユーザー投稿やCMSから縦横比の違う画像や未設定データが来たとき、枠の設計で一覧の安定感が決まります。
      </p>
    </div>
  );
}
