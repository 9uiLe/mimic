import { useRef, useState } from "react";

type AccMode = "instant" | "maxheight";
type Panel = "before" | "after";

const ITEMS = [
  {
    title: "配送について",
    body: "ご注文から2〜4営業日でお届けします。配送状況は注文履歴から確認できます。離島や一部地域は、到着まで1〜2日ほど余分にかかる場合があります。",
  },
  {
    title: "返品・交換について",
    body: "商品到着から14日以内であれば、未使用の商品に限り返品を受け付けます。",
  },
  {
    title: "支払い方法について",
    body: "クレジットカード、コンビニ払い、代金引換に対応しています。領収書は注文履歴から発行できます。法人のお客様は請求書払いも選べます。",
  },
];

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      aria-hidden="true"
      className="tac-chevron"
      data-open={open ? "true" : "false"}
    >
      <path
        d="M3.5 6 L8 10.5 L12.5 6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function AccordionColumn({
  variant,
  mode,
  onFocusPanel,
}: {
  variant: "before" | "after";
  mode: AccMode;
  onFocusPanel: () => void;
}) {
  const [open, setOpen] = useState<number | null>(0);
  const [ms, setMs] = useState<number | null>(null);
  const started = useRef(0);

  const toggle = (i: number) => {
    onFocusPanel();
    started.current = performance.now();
    setOpen(open === i ? null : i);
    if (variant === "before" && mode === "instant") {
      setMs(0);
      started.current = 0;
      return;
    }
    if (prefersReducedMotion()) {
      setMs(0);
      started.current = 0;
    }
  };

  const onEnd = () => {
    if (started.current > 0) {
      setMs(Math.round(performance.now() - started.current));
      started.current = 0;
    }
  };

  return (
    <div
      className="preview-frame tac-acc-col"
      data-variant={variant}
      data-mode={mode}
      data-coupling="group"
      onPointerDown={onFocusPanel}
    >
      <p className="tac-tag" data-salience="metadata">
        {variant === "before"
          ? mode === "instant"
            ? "BEFORE：パッと切り替わる"
            : "BEFORE：max-height を 400px に固定"
          : "AFTER：0fr → 1fr ＋ 文字のフェード ＋ シェブロン回転"}
      </p>
      <div className="tac-acc-box">
        {ITEMS.map((item, i) => {
          const isOpen = open === i;
          return (
            <div key={item.title} className="tac-acc-item">
              <button
                type="button"
                className="tac-acc-trigger"
                aria-expanded={isOpen}
                onClick={() => toggle(i)}
              >
                <span>{item.title}</span>
                <Chevron open={isOpen} />
              </button>
              <div
                className="tac-acc-panel"
                data-open={isOpen ? "true" : "false"}
                data-panel-kind={variant === "after" ? "grid" : mode}
                aria-hidden={!isOpen}
                onTransitionEnd={(event) => {
                  if (event.target === event.currentTarget) onEnd();
                }}
              >
                <p className="tac-acc-body">{item.body}</p>
              </div>
            </div>
          );
        })}
      </div>
      <p className="demo-measure" data-salience="metadata">
        {variant === "before" && mode === "instant"
          ? "開閉は一瞬で切り替わり、動きの時間は 0 ms"
          : ms === null
            ? "開閉すると、動き終わるまでの時間を測ります"
            : `直前の開閉にかかった時間：約 ${ms} ms`}
      </p>
    </div>
  );
}

export default function AccordionDemo() {
  const [panel, setPanel] = useState<Panel>("before");
  const [mode, setMode] = useState<AccMode>("instant");

  return (
    <div
      className="demo"
      data-demo-id="accordion"
      data-demo-state={panel}
      data-theme="70-tabs-accordion-stepper-micro-craft"
    >
      <div
        className="segmented"
        data-layout="row"
        data-coupling="pair"
        role="tablist"
        aria-label="Before の種類"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "instant"}
          onClick={() => {
            setMode("instant");
            setPanel("before");
          }}
        >
          Before：パッと切替
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "maxheight"}
          onClick={() => {
            setMode("maxheight");
            setPanel("before");
          }}
        >
          Before：max-height 固定
        </button>
      </div>
      <p data-salience="secondary">
        {mode === "instant"
          ? "Before は display の切り替えなので、中身が突然現れたり消えたりします。シェブロンも回りません。"
          : "Before の max-height は 400px に固定しています。中身は 100px 前後なので、閉じるときは最初の数百ミリ秒なにも起きず、遅れて縮み始めます。"}
      </p>
      <AccordionColumn variant="before" mode={mode} onFocusPanel={() => setPanel("before")} />
      <p data-salience="secondary">
        After
        は、行のどこを押しても開閉します。高さが中身に合わせて伸び縮みし、文字は少し遅れて現れ、シェブロンは中心を軸に
        180° 回ります。
      </p>
      <AccordionColumn
        key={mode}
        variant="after"
        mode={mode}
        onFocusPanel={() => setPanel("after")}
      />
    </div>
  );
}
