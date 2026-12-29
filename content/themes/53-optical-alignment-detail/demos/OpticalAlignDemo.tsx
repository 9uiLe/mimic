import { useState } from "react";

type Mode = "before" | "after";

export default function OpticalAlignDemo() {
  const [mode, setMode] = useState<Mode>("before");
  const isAfter = mode === "after";

  return (
    <div
      className="demo optical-align-demo"
      data-demo-id="optical-align-overshoot"
      data-demo-state={mode}
      data-theme="53-optical-alignment-detail"
    >
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="光学補正とオーバーシュート"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => setMode("before")}
        >
          Before（数値通り中央）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => setMode("after")}
        >
          After（光学補正あり）
        </button>
      </div>
      <div className="optical-align-stage" data-inset="group" data-coupling="cluster">
        <p className="optical-align-lead" data-salience="supporting">
          {isAfter
            ? "三角形を視覚重心へ約3px右に寄せ、円は四角より約11%大きくして視覚サイズを揃えています。"
            : "バウンディングボックスを数学的中央に置いたため、三角形は左に寄って見え、円は同寸でも小さく見えます。"}
        </p>
        <div className="optical-align-play-row" data-layout="row" data-coupling="pair">
          <div className="optical-align-play-target" data-salience="focal">
            <svg
              className={
                isAfter ? "optical-play-glyph optical-play-glyph--corrected" : "optical-play-glyph"
              }
              width="24"
              height="24"
              viewBox="0 0 24 24"
              aria-hidden
            >
              <polygon
                className="optical-play-triangle"
                points="4,2 22,12 4,22"
                fill="currentColor"
              />
            </svg>
          </div>
          <p data-salience="secondary">
            {isAfter
              ? "円のど真ん中に見える再生マーク"
              : "座標は中央だが、左に重く見える再生マーク"}
          </p>
        </div>
        <div className="optical-overshoot-row" data-layout="row" data-coupling="pair">
          <span className="optical-shape optical-shape--square" aria-hidden />
          <span
            className={
              isAfter
                ? "optical-shape optical-shape--circle optical-shape--overshoot"
                : "optical-shape optical-shape--circle"
            }
            aria-hidden
          />
          <p data-salience="secondary">
            {isAfter
              ? "36px の四角と 40px の円で視覚面積を揃えた状態（オーバーシュート約11%）"
              : "36px 同士だが、円だけひと回り小さく見える"}
          </p>
        </div>
      </div>
      <p className="demo-note" data-salience="supporting">
        非対称図形の重心オフセット Δx ≈ k × W（再生三角形は k ≈ 0.12）と、丸形オーバーシュート
        S_circle ≈ S_square × (1 + α)（α ≈ 0.01〜0.03）をデモで比較しています。
      </p>
      <p className="demo-note" data-salience="supporting">
        Before と After
        を切り替えて、再生ボタンの三角形の位置と、四角・円の見た目の大きさを見比べてください。
      </p>
    </div>
  );
}
