import { useState } from "react";

type Version = "before" | "after";

const VW = 300;
const VH = 220;
const TW = 76;
const TH = 30;
const PW = 132;
const PH = 100;
const GAP = 8;
const PAD = 8;
const ARROW_INSET = 14;

function clamp(v: number, lo: number, hi: number): number {
  if (hi < lo) return lo;
  return Math.min(hi, Math.max(lo, v));
}

type Place = {
  left: number;
  top: number;
  height: number;
  side: "bottom" | "top";
  shift: number;
  arrow: number;
};

function placeBefore(tx: number, ty: number): Place {
  return {
    left: tx,
    top: ty + TH + GAP,
    height: PH,
    side: "bottom",
    shift: 0,
    arrow: TW / 2,
  };
}

function placeAfter(tx: number, ty: number): Place {
  const spaceBelow = VH - PAD - (ty + TH + GAP);
  const spaceAbove = ty - GAP - PAD;
  let side: "bottom" | "top" = "bottom";
  if (spaceBelow < PH && spaceAbove > spaceBelow) side = "top";
  const avail = side === "bottom" ? spaceBelow : spaceAbove;
  const height = Math.min(PH, Math.max(56, avail));
  let top = side === "bottom" ? ty + TH + GAP : ty - GAP - height;
  top = clamp(top, PAD, VH - PAD - height);
  const preferred = tx;
  const left = clamp(preferred, PAD, VW - PAD - PW);
  const shift = left - preferred;
  const center = tx + TW / 2;
  const arrow = clamp(center - left, ARROW_INSET, PW - ARROW_INSET);
  return { left, top, height, side, shift, arrow };
}

function ViewportPane({
  title,
  place,
  tx,
  ty,
  showArrow,
}: {
  title: string;
  place: Place;
  tx: number;
  ty: number;
  showArrow: boolean;
}) {
  const pctX = (v: number) => `${(v / VW) * 100}%`;
  const pctY = (v: number) => `${(v / VH) * 100}%`;
  return (
    <div className="pmc-collision-pane" data-salience="group">
      <p className="pmc-pane-label" data-salience="metadata">
        {title}
      </p>
      <div className="pmc-viewport">
        <div
          className="pmc-trigger-chip"
          data-salience="metadata"
          style={{ left: pctX(tx), top: pctY(ty) }}
        >
          操作
        </div>
        <div
          className="pmc-floating-menu"
          data-salience="supporting"
          style={{
            left: pctX(place.left),
            top: pctY(place.top),
            width: pctX(PW),
            height: pctY(place.height),
          }}
        >
          <div>複製</div>
          <div>共有</div>
          <div>名前を変更</div>
          <div data-tone="danger">削除</div>
        </div>
        {showArrow ? (
          <div
            className="pmc-menu-arrow"
            data-side={place.side}
            style={{
              left: pctX(place.left + place.arrow - 5),
              top: pctY(place.top + (place.side === "bottom" ? -5 : place.height - 5)),
            }}
            aria-hidden="true"
          />
        ) : null}
      </div>
    </div>
  );
}

export default function CollisionDemo() {
  const [version, setVersion] = useState<Version>("after");
  const [tx, setTx] = useState(196);
  const [ty, setTy] = useState(150);
  const before = version === "before";
  const beforePlace = placeBefore(tx, ty);
  const afterPlace = placeAfter(tx, ty);
  const overflowRight = Math.max(0, Math.round(beforePlace.left + PW - VW));
  const overflowBottom = Math.max(0, Math.round(beforePlace.top + PH - VH));

  return (
    <div
      className="demo"
      data-demo-id="collision"
      data-demo-state={version}
      data-theme="69-popover-menu-micro-craft"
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
          Before（固定配置）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!before}
          onClick={() => setVersion("after")}
        >
          After（Flip / Shift）
        </button>
      </div>
      <label className="pmc-range-label" data-salience="supporting">
        トリガーの横位置：{Math.round(tx)}px
        <input
          type="range"
          min={4}
          max={VW - TW - 4}
          value={tx}
          onChange={(e) => setTx(Number(e.currentTarget.value))}
        />
      </label>
      <label className="pmc-range-label" data-salience="supporting">
        トリガーの縦位置：{Math.round(ty)}px
        <input
          type="range"
          min={4}
          max={VH - TH - 4}
          value={ty}
          onChange={(e) => setTy(Number(e.currentTarget.value))}
        />
      </label>
      {before ? (
        <ViewportPane
          title="Before：いつも下・左揃え"
          place={beforePlace}
          tx={tx}
          ty={ty}
          showArrow={false}
        />
      ) : (
        <ViewportPane
          title="After：Flip / Shift / 矢印クランプ"
          place={afterPlace}
          tx={tx}
          ty={ty}
          showArrow
        />
      )}
      <p data-salience="secondary">
        {before
          ? overflowRight === 0 && overflowBottom === 0
            ? "今の位置では画面内に収まっています。右端か下端へ寄せると見切れます。"
            : `右へ ${overflowRight}px、下へ ${overflowBottom}px はみ出しています。`
          : `${afterPlace.side === "top" ? "下に収まらないので上へ反転。" : "下に開いています。"} 横の寄せ ${Math.round(afterPlace.shift)}px。矢印は左端から ${Math.round(afterPlace.arrow)}px。`}
      </p>
    </div>
  );
}
