import { useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

const LABELS = ["新着レシピの通知", "フォロー中の更新", "キャンペーンのお知らせ"];

function CheckVisual({ on }: { on: boolean }) {
  return (
    <span className="sel-mc-box" data-on={on ? "true" : "false"} aria-hidden="true">
      {on ? "✓" : ""}
    </span>
  );
}

type Version = "before" | "after";

export default function SelectionHitAreaDemo() {
  const [version, setVersion] = useState<Version>("after");
  const [showHit, setShowHit] = useState(true);
  const [bOn, setBOn] = useState([false, true, false]);
  const [aOn, setAOn] = useState([false, true, false]);
  const [bHit, setBHit] = useState(0);
  const [bMiss, setBMiss] = useState(0);
  const [aHit, setAHit] = useState(0);

  return (
    <Layout.DemoRoot
      data-spacing-exempt="preview-demo"
      demoId="selection-hit-area"
      state={version}
      theme="68-selection-controls-micro-craft"
    >
      <Content.Switch label="ヒット領域を色で表示する" checked={showHit} onChange={setShowHit} />
      <Surface.Preview
        panel="before"
        gap="pair"
        hook="sel-mc-card"
        data-hit={showHit ? "true" : "false"}
        onPointerDown={() => setVersion("before")}
      >
        <p data-salience="primary">Before：18px の箱だけが反応する</p>
        <Content.Caption salience="supporting">
          箱とラベルのあいだの余白と、行の上下の余白は押しても何も起きません。
        </Content.Caption>
        {LABELS.map((label, i) => (
          // biome-ignore lint/a11y/noStaticElementInteractions lint/a11y/useKeyWithClickEvents: before demo counts taps on row padding outside the 18px box
          <div
            key={label}
            className="sel-mc-row-before"
            data-spacing-exempt="before-demo"
            onClick={() => setBMiss((n) => n + 1)}
          >
            {/* biome-ignore lint/a11y/useSemanticElements: custom 18px box vs full-row hit target */}
            <button
              type="button"
              role="checkbox"
              aria-checked={bOn[i]}
              aria-label={label}
              onClick={(event) => {
                event.stopPropagation();
                setBOn((prev) => prev.map((value, index) => (index === i ? !value : value)));
                setBHit((n) => n + 1);
              }}
            >
              <CheckVisual on={Boolean(bOn[i])} />
            </button>
            <span>{label}</span>
          </div>
        ))}
        <Content.Measurement>
          反応した回数：{bHit}／ 押したのに反応しなかった回数：{bMiss}
        </Content.Measurement>
      </Surface.Preview>
      <Surface.Preview
        panel="after"
        gap="pair"
        hook="sel-mc-card"
        data-hit={showHit ? "true" : "false"}
        onPointerDown={() => setVersion("after")}
      >
        <p data-salience="primary">After：ラベルと隙間を含む行全体が 44px のヒット領域</p>
        <Content.Caption salience="supporting">
          行のどこを押しても切り替わります。隙間もラベルも同じ 1 つのボタンです。
        </Content.Caption>
        {LABELS.map((label, i) => (
          // biome-ignore lint/a11y/useSemanticElements: row-level checkbox hit target in after demo
          <button
            key={label}
            type="button"
            role="checkbox"
            aria-checked={aOn[i]}
            className="sel-mc-row-after"
            onClick={() => {
              setAOn((prev) => prev.map((value, index) => (index === i ? !value : value)));
              setAHit((n) => n + 1);
            }}
          >
            <CheckVisual on={Boolean(aOn[i])} />
            <span>{label}</span>
          </button>
        ))}
        <Content.Measurement>
          反応した回数：{aHit}／ 押したのに反応しなかった回数：0
        </Content.Measurement>
      </Surface.Preview>
      <Content.Caption salience="supporting">
        「ヒット領域を色で表示する」をオンにすると、反応する範囲がアクセント色、押しても反応しない範囲（デッドゾーン）が危険色で見えます。Before
        では、ラベルの文字や箱のすぐ横を押してみてください。反応しない場所を押すと「反応しなかった回数」が増えます。After
        では行全体が反応し、どこを押しても切り替わります。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
