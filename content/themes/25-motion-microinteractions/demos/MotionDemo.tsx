import { useState } from "react";

type MotionMode = "instant" | "sluggish" | "purposeful";

function sheetClass(mode: MotionMode, reduce: boolean): string {
  if (reduce || mode === "instant") return "motion-sheet-instant";
  if (mode === "sluggish") return "motion-sheet-linear";
  return "motion-sheet-ease";
}

export default function MotionDemo() {
  const [mode, setMode] = useState<MotionMode>("purposeful");
  const [reduceMotion, setReduceMotion] = useState(false);
  const [saved, setSaved] = useState(false);
  const [likeCount, setLikeCount] = useState(42);
  const [sheetOpen, setSheetOpen] = useState(false);

  const stateLabel = mode === "purposeful" ? "after" : "before";

  return (
    <div className="demo" data-demo-id="motion-micro" data-demo-state={stateLabel}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="モーション設定"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "instant"}
          onClick={() => setMode("instant")}
        >
          Before: 0ms 即時
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "sluggish"}
          onClick={() => setMode("sluggish")}
        >
          Before: 850ms 等速
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "purposeful"}
          onClick={() => setMode("purposeful")}
        >
          After: 220ms 適切
        </button>
      </div>
      <label className="toggle">
        <input
          type="checkbox"
          role="switch"
          aria-checked={reduceMotion}
          checked={reduceMotion}
          onChange={(event) => setReduceMotion(event.target.checked)}
        />
        Reduce Motion（視差効果を減らす）をシミュレート
      </label>
      <div className="phone-frame" data-inset="group">
        <div data-coupling="pair" data-inset="pair">
          <button
            type="button"
            className="cta-secondary"
            onClick={() => {
              setSaved((current) => {
                setLikeCount((count) => (current ? count - 1 : count + 1));
                return !current;
              });
            }}
          >
            {saved ? "★ 保存済み" : "☆ 保存"} · {likeCount}
          </button>
          <button type="button" className="cta-primary" onClick={() => setSheetOpen(true)}>
            詳細シートを開く
          </button>
        </div>
        <MotionNote mode={mode} reduceMotion={reduceMotion} />
        <div
          className={`sheet ${sheetClass(mode, reduceMotion)}`}
          style={{ transform: sheetOpen ? "translateY(0)" : "translateY(100%)" }}
          data-inset="group"
          inert={sheetOpen ? undefined : true}
          aria-hidden={sheetOpen ? undefined : true}
        >
          <p data-salience="primary">詳細アクションシート</p>
          <button type="button" className="cta-primary" onClick={() => setSheetOpen(false)}>
            閉じる
          </button>
        </div>
      </div>
      <p className="demo-note" data-salience="secondary">
        3つのモーション設定を切り替えながら、「保存」ボタンと「詳細シート」を何度もタップしてみてください。同じUIでも、時間とイージングだけで軽快さと分かりやすさが大きく変わります。
      </p>
    </div>
  );
}

function MotionNote({ mode, reduceMotion }: { mode: MotionMode; reduceMotion: boolean }) {
  if (reduceMotion) {
    return (
      <p className="demo-note text-success">
        Reduce Motion 有効：移動を抑え、120ms の短いフェードで状態変化だけ伝える
      </p>
    );
  }
  if (mode === "instant") {
    return <p className="demo-note">突然出現し、元カードとのつながりが切れます。</p>;
  }
  if (mode === "sluggish") {
    return (
      <p className="demo-note text-danger">850ms 等速は毎回待たされ、操作テンポが崩れます。</p>
    );
  }
  return (
    <p className="demo-note text-success">
      220ms の ease-out：初速が速く着地が自然。指の動きと同期して軽く感じる
    </p>
  );
}
