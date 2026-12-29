import { type PointerEvent, useState } from "react";

type Gap = "8" | "16";

export default function ButtonHitSlopDemo() {
  const [lane, setLane] = useState<"before" | "after">("after");
  const [show, setShow] = useState(true);
  const [gap, setGap] = useState<Gap>("8");
  const [hits, setHits] = useState({ visual: 0, slop: 0, miss: 0 });
  const [last, setLast] = useState("まだタップしていません。");

  const gapPx = Number(gap);
  const slop = 6;
  const sideSlop = 2;
  const overlap = Math.max(0, sideSlop * 2 - gapPx);

  const onStagePointer = (event: PointerEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (target.closest("[data-hit]")) return;
    setHits({ ...hits, miss: hits.miss + 1 });
    setLast("ボタンの外をタップしました。どちらのボタンにも届いていません。");
  };

  const hitButton = (name: string) => (event: PointerEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    const rect = event.currentTarget.getBoundingClientRect();
    const y = event.clientY - rect.top;
    const insideVisual = y >= slop && y <= rect.height - slop;
    if (insideVisual) {
      setHits({ ...hits, visual: hits.visual + 1 });
      setLast(`「${name}」の見た目の内側をタップしました。`);
    } else {
      setHits({ ...hits, slop: hits.slop + 1 });
      setLast(
        `「${name}」の見た目の外側、透明なヒット領域（Hit Slop）をタップしました。見た目は 32px でも反応します。`,
      );
    }
  };

  return (
    <div
      className="demo"
      data-demo-id="button-hit-slop"
      data-demo-state={lane}
      data-theme="63-button-micro-craft"
    >
      <label className="toggle">
        <input
          type="checkbox"
          role="switch"
          aria-checked={show}
          checked={show}
          onChange={(event) => {
            setLane("after");
            setShow(event.target.checked);
          }}
        />
        ヒット領域のオーバーレイを表示
      </label>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="ボタン間隔"
      >
        <button type="button" role="tab" aria-selected={gap === "8"} onClick={() => setGap("8")}>
          ボタン間隔 8px
        </button>
        <button type="button" role="tab" aria-selected={gap === "16"} onClick={() => setGap("16")}>
          ボタン間隔 16px
        </button>
      </div>
      <div
        className="preview-frame btn-mc-hit-stage"
        data-preview-frame=""
        data-demo-panel="after"
        data-gap={gap}
        data-coupling="group"
        onPointerDown={onStagePointer}
      >
        {(
          [
            ["編集", true],
            ["共有", false],
            ["削除", false],
          ] as const
        ).map(([name, primary]) => (
          <button
            key={name}
            type="button"
            className="btn-mc-hit"
            data-hit="1"
            data-primary={primary ? "true" : undefined}
            onPointerDown={hitButton(name)}
          >
            <span
              className="btn-mc-slop"
              data-show={show ? "true" : undefined}
              aria-hidden="true"
            />
            <span className="btn-mc-visual">{name}</span>
          </button>
        ))}
      </div>
      <p className="demo-measure" data-salience="secondary">
        見た目の内側：{hits.visual} 回 ／ 透明なヒット領域：{hits.slop} 回 ／ 外れたタップ：
        {hits.miss} 回
      </p>
      <p className="demo-note" data-salience="secondary" role="status">
        {last}
      </p>
      <p className="demo-note" data-salience="secondary">
        {overlap > 0
          ? `間隔 ${gapPx}px では、左右に 2px ずつ広げたヒット領域どうしが横方向に重なります。重なった場所では、どちらのボタンが反応するかが曖昧になり、誤タップの原因になります。`
          : `間隔 ${gapPx}px なら、左右に 2px ずつ広げてもヒット領域どうしは重なりません。上下は片側 6px ずつ広がり、見た目 32px のまま高さ 44px を確保しています。横に並ぶボタンでは、左右の拡張を間隔の半分までに抑えるのが安全です。`}
      </p>
    </div>
  );
}
