import { type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

const SHEET_H = 196;
const DISMISS_RATIO = 0.35;
const VELOCITY_LIMIT = 500;
const RUBBER_C = 72;
type Version = "before" | "after";
type DragSample = {
  y: number;
  t: number;
};
function rubber(distance: number, c: number): number {
  if (distance <= 0) return 0;
  return c * Math.log(1 + distance / c);
}
export default function SheetThresholdDemo() {
  const [version, setVersion] = useState<Version>("after");
  const [offset, setOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [finger, setFinger] = useState(0);
  const [velocity, setVelocity] = useState(0);
  const [distancePct, setDistancePct] = useState(20);
  const [flick, setFlick] = useState(300);
  const [result, setResult] = useState(
    "シートを下へドラッグするか、スライダーで距離と速度を指定してください。",
  );
  const start = useRef<DragSample | null>(null);
  const last = useRef<DragSample | null>(null);
  const prev = useRef<DragSample | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    panelRef.current?.style.setProperty("--sheet-shift", `${offset}px`);
  }, [offset]);
  const decide = (dy: number, vy: number, source: string) => {
    const byDistance = dy > SHEET_H * DISMISS_RATIO;
    const byVelocity = vy > VELOCITY_LIMIT;
    const dismiss = dy > 0 && (byDistance || byVelocity);
    setVelocity(Math.round(vy));
    setVersion(dismiss ? "after" : "before");
    if (dismiss) {
      setOffset(SHEET_H + 24);
      const reason = byDistance && byVelocity ? "距離と速度の両方" : byDistance ? "距離" : "速度";
      setResult(
        `${source}：閉じる（${reason}がしきい値を超えました）。移動 ${Math.round(dy)}px、速度 ${Math.round(vy)}px/s。`,
      );
    } else {
      setOffset(0);
      setResult(
        `${source}：戻る。移動 ${Math.round(Math.max(0, dy))}px は高さの35%（${Math.round(SHEET_H * DISMISS_RATIO)}px）以下、速度 ${Math.round(vy)}px/s は 500px/s 以下です。`,
      );
    }
  };
  const onDown = (event: PointerEvent<HTMLButtonElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    const sample = { y: event.clientY, t: performance.now() };
    start.current = sample;
    last.current = sample;
    prev.current = sample;
    setDragging(true);
    setFinger(0);
  };
  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragging || start.current === null) return;
    const now = performance.now();
    const dy = event.clientY - start.current.y;
    setFinger(dy);
    if (dy >= 0) setOffset(Math.min(dy, SHEET_H + 24));
    else setOffset(-rubber(-dy, RUBBER_C));
    prev.current = last.current;
    last.current = { y: event.clientY, t: now };
  };
  const onUp = () => {
    if (!dragging || start.current === null || last.current === null) return;
    setDragging(false);
    const dy = last.current.y - start.current.y;
    let vy = 0;
    if (prev.current !== null && last.current.t - prev.current.t > 0) {
      const dt = (last.current.t - prev.current.t) / 1000;
      vy = (last.current.y - prev.current.y) / dt;
    }
    if (performance.now() - last.current.t > 80) vy = 0;
    if (dy < 0) {
      setOffset(0);
      setVersion("before");
      setResult(
        `上方向へ引っ張りました。指は ${Math.round(-dy)}px 動きましたが、シートは ${Math.round(rubber(-dy, RUBBER_C))}px しか動きません。離すと元の位置へ戻ります。`,
      );
      return;
    }
    decide(dy, Math.max(0, vy), "ドラッグ");
  };
  const applySlider = () => {
    const dy = (distancePct / 100) * SHEET_H;
    setFinger(dy);
    decide(dy, flick, "スライダー");
  };
  const reset = () => {
    setOffset(0);
    setFinger(0);
    setVelocity(0);
    setVersion("after");
    setResult("元に戻しました。もう一度試してください。");
  };
  const onHandleKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      const dy = Math.min(SHEET_H, Math.max(0, offset) + 16);
      setFinger(dy);
      setOffset(dy);
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      const nextFinger = finger - 16;
      setFinger(nextFinger);
      setOffset(nextFinger >= 0 ? nextFinger : -rubber(-nextFinger, RUBBER_C));
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      decide(Math.max(0, finger), 0, "キーボード");
    }
  };
  const visualUp = finger < 0 ? rubber(-finger, RUBBER_C) : 0;
  return (
    <Layout.DemoRoot
      demoId="sheet-threshold"
      demoState={version}
      theme="66-modal-sheet-micro-craft"
    >
      <Surface.Preview
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        className="sheet-mc-stage"
      >
        <p data-salience="metadata">背景：地図と一覧</p>
        <div ref={panelRef} className="sheet-mc-panel" data-dragging={dragging ? "true" : "false"}>
          <button
            type="button"
            className="sheet-mc-handle"
            aria-label="シートのハンドル。上下にドラッグするか、矢印キーで動かします。"
            onPointerDown={onDown}
            onKeyDown={onHandleKey}
          >
            <span className="sheet-mc-grabber" aria-hidden="true" />
          </button>
          <p data-salience="primary">ハーフのボトムシート</p>
          <p data-salience="secondary">
            上のハンドル（高さ44pxの範囲）をつかんで上下に動かします。
          </p>
        </div>
      </Surface.Preview>
      {/* biome-ignore lint/a11y/noLabelWithoutControl: kit Field/Slider renders the native control */}
      <label className="sheet-mc-label">
        <span data-salience="secondary">
          離したときの移動距離：シート高さの {distancePct}%（
          {Math.round((distancePct / 100) * SHEET_H)}
          px）
        </span>
        <Content.Slider
          min={0}
          max={80}
          value={distancePct}
          aria-label={`離したときの移動距離：シート高さの ${distancePct}%`}
          onChange={(event) => setDistancePct(Number(event.currentTarget.value))}
        />
      </label>
      {/* biome-ignore lint/a11y/noLabelWithoutControl: kit Field/Slider renders the native control */}
      <label className="sheet-mc-label">
        <span data-salience="secondary">離したときの下向き速度：{flick}px/s</span>
        <Content.Slider
          min={0}
          max={1200}
          step={20}
          value={flick}
          aria-label={`離したときの下向き速度：${flick}px/s`}
          onChange={(event) => setFlick(Number(event.currentTarget.value))}
        />
      </label>
      <div className="sheet-mc-actions">
        <Surface.PrimaryButton
          onClick={() => {
            applySlider();
            setVersion("after");
          }}
        >
          この距離と速度で離す
        </Surface.PrimaryButton>
        <Surface.Button
          type="button"
          onClick={() => {
            reset();
            setVersion("before");
          }}
          tone="secondary"
        >
          シートを戻す
        </Surface.Button>
      </div>
      <Content.Measurement>
        閉じる距離のしきい値：シート高さ {SHEET_H}px の 35% ＝ {Math.round(SHEET_H * DISMISS_RATIO)}
        px を超えたら閉じる
      </Content.Measurement>
      <Content.Measurement>
        閉じる速度のしきい値：下向きに 500px/s を超えたら、距離が足りなくても閉じる
      </Content.Measurement>
      <Content.Measurement>直前の速度：{velocity}px/s</Content.Measurement>
      <Content.Measurement>
        上方向のラバーバンド：
        {finger < 0
          ? `指 ${Math.round(-finger)}px → 見た目 ${Math.round(visualUp)}px`
          : "上へ引っ張ると、指よりシートの動きが小さくなります"}
      </Content.Measurement>
      <Content.Caption salience="supporting">{result}</Content.Caption>
    </Layout.DemoRoot>
  );
}
