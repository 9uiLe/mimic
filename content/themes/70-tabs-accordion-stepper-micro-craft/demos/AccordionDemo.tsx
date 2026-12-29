import { useState } from "react";

type AccMode = "instant" | "maxheight";
type Version = "before" | "after";

const ITEMS = [
  {
    title: "配送について",
    body: "ご注文から2〜4営業日でお届けします。配送状況は注文履歴から確認できます。",
  },
  {
    title: "返品・交換について",
    body: "商品到着から14日以内であれば、未使用の商品に限り返品を受け付けます。",
  },
  {
    title: "支払い方法について",
    body: "クレジットカード、コンビニ払い、代金引換に対応しています。",
  },
];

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

function AccordionColumn({ variant, mode }: { variant: "before" | "after"; mode: AccMode }) {
  const [open, setOpen] = useState<number | null>(0);
  const toggle = (i: number) => setOpen(open === i ? null : i);

  return (
    <div className="tac-acc-col" data-variant={variant} data-mode={mode}>
      <p className="tac-tag" data-salience="metadata">
        {variant === "before"
          ? mode === "instant"
            ? "BEFORE：パッと切り替わる"
            : "BEFORE：max-height 固定"
          : "AFTER：0fr → 1fr ＋シェブロン回転"}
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
              >
                <p className="tac-acc-body">{item.body}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function AccordionDemo() {
  const [version, setVersion] = useState<Version>("after");
  const [mode, setMode] = useState<AccMode>("instant");
  const before = version === "before";

  return (
    <div
      className="demo"
      data-demo-id="accordion"
      data-demo-state={version}
      data-theme="70-tabs-accordion-stepper-micro-craft"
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
          Before
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!before}
          onClick={() => setVersion("after")}
        >
          After
        </button>
      </div>
      {before ? (
        <>
          <div
            className="segmented"
            data-layout="row"
            data-coupling="group"
            role="tablist"
            aria-label="Before の種類"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "instant"}
              onClick={() => setMode("instant")}
            >
              パッと切替
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "maxheight"}
              onClick={() => setMode("maxheight")}
            >
              max-height 固定
            </button>
          </div>
          <AccordionColumn variant="before" mode={mode} />
        </>
      ) : (
        <AccordionColumn variant="after" mode={mode} />
      )}
    </div>
  );
}
