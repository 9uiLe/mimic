import { useState } from "react";

type DemoMode = "before" | "after" | "linear" | "reduce";

function sheetClass(mode: DemoMode, reduce: boolean): string {
  if (reduce || mode === "before") return "motion-sheet-instant";
  if (mode === "linear") return "motion-sheet-linear";
  return "motion-sheet-ease";
}

export default function MotionDemo() {
  const [variant, setVariant] = useState<DemoMode>("after");
  const [saved, setSaved] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const reduce = variant === "reduce";

  const stateLabel =
    variant === "before"
      ? "before"
      : variant === "linear"
        ? "before"
        : variant === "reduce"
          ? "after"
          : "after";

  return (
    <div className="demo" data-demo-id="motion-micro" data-demo-state={stateLabel}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="pair"
        role="tablist"
        aria-label="モーション設定"
      >
        <button
          type="button"
          role="tab"
          aria-selected={variant === "before"}
          onClick={() => setVariant("before")}
        >
          Before: 0ms 即時
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={variant === "linear"}
          onClick={() => setVariant("linear")}
        >
          Before: 850ms 等速
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={variant === "after"}
          onClick={() => setVariant("after")}
        >
          After: 220ms ease-out
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={variant === "reduce"}
          onClick={() => setVariant("reduce")}
        >
          Reduce Motion
        </button>
      </div>
      <div className="phone-frame" data-inset="group">
        <div data-coupling="pair" data-inset="pair">
          <button type="button" className="cta-secondary" onClick={() => setSaved((s) => !s)}>
            {saved ? "★ 保存済み" : "☆ 保存"}
          </button>
          <button type="button" className="cta-primary" onClick={() => setSheetOpen(true)}>
            詳細シートを開く
          </button>
        </div>
        <MotionNote variant={variant} />
        <div
          className={`sheet ${sheetClass(variant, reduce)}`}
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
    </div>
  );
}

function MotionNote({ variant }: { variant: DemoMode }) {
  if (variant === "before") {
    return <p className="demo-note">突然出現し、元カードとのつながりが切れます。</p>;
  }
  if (variant === "linear") {
    return (
      <p className="demo-note text-danger">850ms 等速は毎回待たされ、操作テンポが崩れます。</p>
    );
  }
  if (variant === "reduce") {
    return (
      <p className="demo-note text-success">
        大きな移動を抑え、短いフェード相当（ここでは即時）に縮退。
      </p>
    );
  }
  return (
    <p className="demo-note text-success">
      220ms ease-out で空間の連続性を保ち、次タップを邪魔しません。
    </p>
  );
}
