import { useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

type Panel = "before" | "after";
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
  onFocusPanel,
}: {
  title: string;
  place: Place;
  tx: number;
  ty: number;
  showArrow: boolean;
  onFocusPanel: () => void;
}) {
  const pctX = (v: number) => `${(v / VW) * 100}%`;
  const pctY = (v: number) => `${(v / VH) * 100}%`;
  return (
    <Surface.Preview
      data-salience="group"
      onPointerDown={onFocusPanel}
      gap={"group"}
      className="pmc-collision-pane"
    >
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
    </Surface.Preview>
  );
}
export default function CollisionDemo() {
  const [panel, setPanel] = useState<Panel>("before");
  const [tx, setTx] = useState(196);
  const [ty, setTy] = useState(150);
  const beforePlace = placeBefore(tx, ty);
  const afterPlace = placeAfter(tx, ty);
  const overflowRight = Math.max(0, Math.round(beforePlace.left + PW - VW));
  const overflowBottom = Math.max(0, Math.round(beforePlace.top + PH - VH));
  return (
    <Layout.DemoRoot demoId="collision" demoState={panel} theme="69-popover-menu-micro-craft">
      {/* biome-ignore lint/a11y/noLabelWithoutControl: kit Field/Slider renders the native control */}
      <label className="pmc-range-label" data-salience="supporting">
        トリガーの横位置：{Math.round(tx)}px
        <Content.Slider
          min={4}
          max={VW - TW - 4}
          value={tx}
          onChange={(e) => setTx(Number(e.currentTarget.value))}
        />
      </label>
      {/* biome-ignore lint/a11y/noLabelWithoutControl: kit Field/Slider renders the native control */}
      <label className="pmc-range-label" data-salience="supporting">
        トリガーの縦位置：{Math.round(ty)}px
        <Content.Slider
          min={4}
          max={VH - TH - 4}
          value={ty}
          onChange={(e) => setTy(Number(e.currentTarget.value))}
        />
      </label>
      <Surface.Button
        type="button"
        onClick={() => {
          setTx(196);
          setTy(150);
          setPanel("before");
        }}
        tone="secondary"
      >
        トリガー位置を初期値に戻す
      </Surface.Button>
      <ViewportPane
        title="Before：いつも下・左揃え"
        place={beforePlace}
        tx={tx}
        ty={ty}
        showArrow={false}
        onFocusPanel={() => setPanel("before")}
      />
      <ViewportPane
        title="After：Flip / Shift / 矢印クランプ"
        place={afterPlace}
        tx={tx}
        ty={ty}
        showArrow
        onFocusPanel={() => setPanel("after")}
      />
      <Content.Measurement salience="secondary">
        Before のはみ出し：
        {overflowRight === 0 && overflowBottom === 0
          ? "今の位置では、まだ画面内に収まっています。右端か下端へ寄せると見切れます。"
          : `右へ ${overflowRight}px、下へ ${overflowBottom}px はみ出しています。枠の外は切り取られて見えません。`}
      </Content.Measurement>
      <Content.Measurement salience="secondary">
        After の判断：
        {afterPlace.side === "top" ? "下に収まらないので上へ反転（Flip）。" : "下に開いています。"}
        {` 横の寄せ（Shift）は ${Math.round(afterPlace.shift)}px。矢印はメニュー左端から ${Math.round(afterPlace.arrow)}px の位置で、トリガーの中央を指します。`}
      </Content.Measurement>
    </Layout.DemoRoot>
  );
}
