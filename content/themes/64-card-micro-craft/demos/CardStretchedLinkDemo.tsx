import { useState } from "react";

function BookmarkIcon({ filled }: { filled: boolean }) {
  return (
    <svg className="card-mc-bookmark" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M4 2.5 H12 V13.5 L8 10.8 L4 13.5 Z"
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function CardStretchedLinkDemo() {
  const [lane, setLane] = useState<"before" | "after">("after");
  const [showHit, setShowHit] = useState(false);
  const [saved, setSaved] = useState(false);
  const [log, setLog] = useState(
    "まだ何も押していません。カードの余白、タイトル、画像、保存ボタンをそれぞれ押してみてください。",
  );
  const [detailCount, setDetailCount] = useState(0);
  const [saveCount, setSaveCount] = useState(0);

  const openDetail = () => {
    setDetailCount(detailCount + 1);
    setLog("カード本体のリンクが反応しました → 詳細ページへ遷移（デモなので画面は移動しません）");
  };

  const toggleSave = () => {
    setSaved(!saved);
    setSaveCount(saveCount + 1);
    setLog(
      saved
        ? "保存ボタンだけが反応しました → 保存を解除。詳細へは遷移していません。"
        : "保存ボタンだけが反応しました → 保存しました。詳細へは遷移していません。",
    );
  };

  return (
    <div
      className="demo"
      data-demo-id="card-stretched-link"
      data-demo-state={lane}
      data-theme="64-card-micro-craft"
    >
      <label className="toggle">
        <input
          type="checkbox"
          role="switch"
          aria-checked={showHit}
          checked={showHit}
          onChange={(event) => {
            setLane("after");
            setShowHit(event.target.checked);
          }}
        />
        当たり判定を表示
      </label>
      <div
        className="preview-frame"
        data-preview-frame=""
        data-demo-panel="after"
        data-coupling="group"
      >
        <article className="card-mc-stretch" data-show-hit={showHit ? "true" : undefined}>
          <div className="card-mc-stretch-media">
            <div className="card-mc-photo" data-kind="cool" aria-hidden="true">
              <span className="card-mc-photo-sun" />
              <span className="card-mc-photo-hill" />
              <span className="card-mc-photo-hill-far" />
            </div>
          </div>
          <div className="card-mc-stretch-body">
            <div className="card-mc-stretch-copy">
              <button type="button" className="card-mc-link" onClick={() => openDetail()}>
                週末の作り置き 5品
              </button>
              <span data-salience="secondary">40分 · 保存 128</span>
            </div>
            <button
              type="button"
              className="card-mc-save"
              onClick={toggleSave}
              aria-pressed={saved}
              aria-label={saved ? "保存を解除" : "保存"}
              data-saved={saved ? "true" : undefined}
              data-show-hit={showHit ? "true" : undefined}
            >
              <BookmarkIcon filled={saved} />
            </button>
          </div>
        </article>
      </div>
      <p
        className="demo-note card-mc-status"
        data-salience="secondary"
        role="status"
        aria-live="polite"
      >
        {log}
      </p>
      <p className="demo-measure" data-salience="secondary">
        詳細への遷移 {detailCount} 回 ／ 保存ボタン {saveCount} 回
      </p>
      <p className="demo-note" data-salience="secondary">
        {showHit
          ? "色のついた範囲が、タイトルのリンクの ::after がカード全体に広げた当たり判定です。保存ボタンはその上に z-index で重なっているので、ボタンの範囲（破線）だけは独立して反応します。"
          : "「当たり判定を表示」を ON にすると、リンクの ::after がどこまで広がっているかと、保存ボタンが上に重なっている様子が見えます。キーボードの Tab キーでも、リンクと保存ボタンが別々にフォーカスされることを確かめられます。"}
      </p>
      <pre className="card-mc-code">{`<article class="card">
  <img src="..." alt="" />
  <h3><a class="card-link" href="/recipes/42">週末の作り置き 5品</a></h3>
  <button class="save" type="button">保存</button>
</article>

/* a の中に button を入れない。a の ::after をカード全体に広げ、
   button だけを z-index でその上に置く */
.card { position: relative; }
.card-link::after { content: ""; position: absolute; inset: 0; z-index: 1; }
.save { position: relative; z-index: 2; }`}</pre>
    </div>
  );
}
