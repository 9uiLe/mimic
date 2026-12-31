import { useEffect, useRef, useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

const SEG = ["すべて", "保存済み", "下書き"];
type Version = "before" | "after";

export default function SelectionMotionDemo() {
  const [version, setVersion] = useState<Version>("after");
  const [bOn, setBOn] = useState(false);
  const [aOn, setAOn] = useState(true);
  const [pressed, setPressed] = useState(false);
  const [bSeg, setBSeg] = useState(0);
  const [aSeg, setASeg] = useState(0);
  const bSegRef = useRef<HTMLDivElement | null>(null);
  const [bWidth, setBWidth] = useState(0);
  const [bShift, setBShift] = useState(0);
  const baseWidth = useRef<number | null>(null);
  const thumbIdle = 26;
  const thumbPressed = Math.round(thumbIdle * 1.22 * 10) / 10;

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      const el = bSegRef.current;
      if (!el) return;
      void bSeg;
      const width = Math.round(el.getBoundingClientRect().width * 10) / 10;
      if (baseWidth.current === null) baseWidth.current = width;
      setBWidth(width);
      setBShift(Math.round(Math.abs(width - baseWidth.current) * 10) / 10);
    });
    return () => window.cancelAnimationFrame(id);
  }, [bSeg]);

  return (
    <Layout.DemoRoot
      data-spacing-exempt="preview-demo"
      demoId="selection-motion"
      state={version}
      theme="68-selection-controls-micro-craft"
    >
      <Surface.Preview
        gap="pair"
        panel="before"
        hook="sel-mc-card"
        onPointerDown={() => setVersion("before")}
      >
        <p data-salience="primary">Before：色と位置が瞬時に入れ替わるだけ</p>
        <div className="sel-mc-switch-row">
          <span id="sel-mc-airplane-before">機内モード</span>
          <button
            type="button"
            role="switch"
            aria-checked={bOn}
            aria-labelledby="sel-mc-airplane-before"
            onClick={() => setBOn((value) => !value)}
            className="sel-mc-track"
            data-instant="true"
          >
            <span className="sel-mc-thumb" data-on={bOn ? "true" : "false"} />
          </button>
        </div>
        <Content.Caption salience="supporting">
          押している間も見た目は変わらず、離した瞬間にサムが反対側へ瞬間移動します。
        </Content.Caption>
        <div className="sel-mc-seg-before" ref={bSegRef}>
          {SEG.map((label, i) => (
            <button
              key={label}
              type="button"
              aria-pressed={bSeg === i}
              onClick={() => setBSeg(i)}
              data-active={bSeg === i ? "true" : "false"}
            >
              {label}
            </button>
          ))}
        </div>
        <Content.Measurement data-shift={bShift > 0 ? "true" : "false"}>
          コントロール全体の幅：{bWidth}px（最初の選択からの変化 {bShift}px）
        </Content.Measurement>
      </Surface.Preview>
      <Surface.Preview
        gap="pair"
        panel="after"
        hook="sel-mc-card"
        onPointerDown={() => setVersion("after")}
      >
        <p data-salience="primary">After：押している間サムが伸び、離すとスプリングで滑る</p>
        <div className="sel-mc-switch-row">
          <span id="sel-mc-airplane-after">機内モード</span>
          <button
            type="button"
            role="switch"
            aria-checked={aOn}
            aria-labelledby="sel-mc-airplane-after"
            className="sel-mc-track sel-mc-track-crafted"
            data-pressed={pressed ? "true" : "false"}
            onPointerDown={() => setPressed(true)}
            onPointerUp={() => setPressed(false)}
            onPointerLeave={() => setPressed(false)}
            onPointerCancel={() => setPressed(false)}
            onClick={() => setAOn((value) => !value)}
          >
            <span
              className="sel-mc-thumb sel-mc-thumb-crafted"
              data-on={aOn ? "true" : "false"}
              data-pressed={pressed ? "true" : "false"}
            />
          </button>
        </div>
        <Content.Caption salience="supporting">
          指やマウスを押し続けてみてください。サムの幅が {thumbIdle}px から {thumbPressed}px（約
          1.22 倍）へ伸び、離すと元の幅に戻りながら反対側へ少し弾んで滑ります。
        </Content.Caption>
        <div className="sel-mc-seg-after" data-index={String(aSeg)}>
          <span className="sel-mc-pill" aria-hidden="true" />
          {SEG.map((label, i) => (
            <button
              key={label}
              type="button"
              aria-pressed={aSeg === i}
              data-salience={aSeg === i ? "primary" : "secondary"}
              onClick={() => setASeg(i)}
            >
              <span className="sel-mc-seg-ghost" aria-hidden="true">
                {label}
              </span>
              <span>{label}</span>
            </button>
          ))}
        </div>
        <Content.Caption salience="supporting">
          背景のピルが選択先へ滑ります。各項目は太字のときの幅をあらかじめ確保しているので、選択が移っても全体の幅と隣の文字の位置は変わりません。
        </Content.Caption>
      </Surface.Preview>
    </Layout.DemoRoot>
  );
}
