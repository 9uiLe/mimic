import { type MouseEvent, useState } from "react";

type DemoMode = "before" | "after";

export default function FittsTapDemo() {
  const [mode, setMode] = useState<DemoMode>("before");
  const [showArea, setShowArea] = useState(false);
  const [hits, setHits] = useState(0);
  const [misses, setMisses] = useState(0);
  const [note, setNote] = useState(
    "カードの中をタップしてみてください。ボタン以外をタップするとミスとして数えます。",
  );

  const reset = () => {
    setHits(0);
    setMisses(0);
    setNote("カウントをリセットしました。");
  };

  return (
    <div className="demo" data-demo-id="fitts-tap" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="フィッツデモの表示切替"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => setMode("before")}
        >
          Before（小さく密集）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => setMode("after")}
        >
          After（44pt以上・下部）
        </button>
      </div>
      <label className="toggle">
        <input
          type="checkbox"
          role="switch"
          aria-checked={showArea}
          checked={showArea}
          onChange={(event) => setShowArea(event.target.checked)}
        />
        タップ領域の輪郭を表示する
      </label>
      <p className="muted" data-salience="metadata">
        当たり {hits} ／ ミス {misses}
      </p>
      <FittsPanel
        panel={mode}
        showArea={showArea}
        onHit={() => {
          setHits((h) => h + 1);
        }}
        onMiss={() => {
          setMisses((m) => m + 1);
          setNote("ボタンの外をタップしました。ミスとして数えています。");
        }}
        onNote={setNote}
      />
      <button type="button" className="cta-secondary" onClick={reset}>
        リセット
      </button>
      <p className="demo-note" data-salience="supporting">
        {note}
      </p>

      <p className="demo-note" data-salience="supporting">
        Before
        では、閉じるボタンが右上の約20px四方、確定と戻るが右下に高さ24pxで並んでいます。小さく、主要ボタン同士が近いため、狙いを定める必要があり、押し間違いも起きます。After
        では、確定ボタンを画面下部の横幅いっぱい・高さ52pxにし、閉じるも下部に44px以上で置いています。幅
        W が大きくなり距離 D も縮むので、フィッツの法則のとおり到達が速く正確になります。
      </p>
    </div>
  );
}

function FittsPanel({
  panel,
  showArea,
  onHit,
  onMiss,
  onNote,
}: {
  panel: DemoMode;
  showArea: boolean;
  onHit: () => void;
  onMiss: () => void;
  onNote: (text: string) => void;
}) {
  const after = panel === "after";
  const outline = showArea ? "2px dashed var(--color-accent)" : undefined;

  const missUnlessButton = (event: MouseEvent) => {
    const target = event.target;
    if (target instanceof Element && target.closest("button")) return;
    onMiss();
  };

  return (
    // biome-ignore lint/a11y/useSemanticElements: nested buttons; div keeps .phone-frame chrome without fieldset keyboard capture
    <div
      className="phone-frame"
      data-demo-panel={panel}
      data-spacing-exempt={!after ? "before-demo" : undefined}
      data-typography-exempt={!after ? "before-demo" : undefined}
      role="group"
      aria-label="タップ練習。ボタン以外を押すとミスになります。"
      onClick={missUnlessButton}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onMiss();
        }
      }}
    >
      <div data-layout="row" data-coupling="pair" data-inset="group">
        <span data-salience="primary">注文内容の確認</span>
        {!after ? (
          <button
            type="button"
            aria-label="閉じる"
            style={{ width: 20, height: 20, padding: 0, outline }}
            onClick={(event) => {
              event.stopPropagation();
              onHit();
              onNote("閉じる（×）に当たりました。");
            }}
          >
            ×
          </button>
        ) : null}
      </div>
      <div data-coupling="group" data-inset="group" style={{ flex: 1 }}>
        {[
          ["トマトパスタ", "¥1,200"],
          ["サラダ", "¥480"],
          ["配達手数料", "¥300"],
        ].map(([name, price]) => (
          <div key={name} data-layout="row" data-coupling="atom">
            <span data-salience="secondary">{name}</span>
            <span data-salience="metadata">{price}</span>
          </div>
        ))}
      </div>
      {after ? (
        <div className="phone-bottom" data-coupling="pair" data-inset="group">
          <button
            type="button"
            style={{ minHeight: 44, outline }}
            onClick={(event) => {
              event.stopPropagation();
              onHit();
              onNote("「閉じる」に当たりました。");
            }}
          >
            閉じる
          </button>
          <button
            type="button"
            className="cta-primary"
            style={{ minHeight: 52, outline }}
            onClick={(event) => {
              event.stopPropagation();
              onHit();
              onNote(
                "「注文を確定する」に当たりました。画面下部の横幅いっぱいのボタンなので、狙いを定めなくても押せます。",
              );
            }}
          >
            注文を確定する · ¥1,980
          </button>
        </div>
      ) : (
        <div
          className="phone-bottom"
          data-layout="row"
          data-coupling="pair"
          data-inset="group"
          style={{ justifyContent: "flex-end" }}
        >
          <button
            type="button"
            style={{ height: 24, padding: "0 var(--space-8)", outline }}
            onClick={(event) => {
              event.stopPropagation();
              onHit();
              onNote("「戻る」に当たりました。");
            }}
          >
            戻る
          </button>
          <button
            type="button"
            style={{ height: 24, padding: "0 var(--space-8)", outline }}
            onClick={(event) => {
              event.stopPropagation();
              onHit();
              onNote("「確定」に当たりました。隣の戻ると近いので押し間違いにも注意。");
            }}
          >
            確定
          </button>
        </div>
      )}
    </div>
  );
}
