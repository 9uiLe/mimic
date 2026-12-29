import { useEffect, useRef, useState } from "react";

type Version = "before" | "after";
type Align = "start" | "end";
type Side = "bottom" | "top";

const MENU_ITEMS: { label: string; keys: string[]; danger?: boolean }[] = [
  { label: "複製", keys: ["ふ", "c"] },
  { label: "共有", keys: ["き", "s"] },
  { label: "名前を変更", keys: ["な", "n"] },
  { label: "アーカイブ", keys: ["あ", "a"] },
  { label: "削除", keys: ["さ", "d"], danger: true },
];

export default function OriginKeyboardDemo() {
  const [version, setVersion] = useState<Version>("after");
  const [align, setAlign] = useState<Align>("end");
  const [side, setSide] = useState<Side>("bottom");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [note, setNote] = useState("「操作」を押してメニューを開きます。");
  const [dangerHot, setDangerHot] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const buffer = useRef("");
  const bufferTimer = useRef<number | null>(null);
  const before = version === "before";

  useEffect(
    () => () => {
      if (bufferTimer.current !== null) window.clearTimeout(bufferTimer.current);
    },
    [],
  );

  useEffect(() => {
    if (!open) return;
    const frame = window.requestAnimationFrame(() => {
      itemRefs.current[active]?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [open, active]);

  const origin = before
    ? "center center"
    : `${side === "bottom" ? "top" : "bottom"} ${align === "start" ? "left" : "right"}`;

  const closeMenu = (message: string) => {
    setOpen(false);
    buffer.current = "";
    setNote(message);
    triggerRef.current?.focus({ preventScroll: true });
  };

  const moveActive = (next: number) => {
    const i = (next + MENU_ITEMS.length) % MENU_ITEMS.length;
    setActive(i);
  };

  const typeahead = (ch: string) => {
    buffer.current += ch.toLowerCase();
    if (bufferTimer.current !== null) window.clearTimeout(bufferTimer.current);
    bufferTimer.current = window.setTimeout(() => {
      buffer.current = "";
      bufferTimer.current = null;
    }, 600);
    const q = buffer.current;
    const hit = MENU_ITEMS.findIndex(
      (item) => item.keys.some((k) => k.startsWith(q)) || item.label.startsWith(q),
    );
    if (hit >= 0) {
      const item = MENU_ITEMS[hit];
      if (!item) return;
      moveActive(hit);
      setNote(`「${q}」で「${item.label}」へ移動しました。`);
    } else {
      setNote(`「${q}」に一致する項目はありません。`);
    }
  };

  const onMenuKeyDown = (event: {
    key: string;
    preventDefault: () => void;
    nativeEvent: { isComposing: boolean };
  }) => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      moveActive(active + 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      moveActive(active - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      moveActive(0);
    } else if (event.key === "End") {
      event.preventDefault();
      moveActive(MENU_ITEMS.length - 1);
    } else if (event.key === "Escape") {
      event.preventDefault();
      closeMenu("Esc で閉じ、フォーカスを「操作」ボタンへ戻しました。");
    } else if (event.key.length === 1 && event.key !== " ") {
      event.preventDefault();
      typeahead(event.key);
    }
  };

  return (
    <div
      className="demo"
      data-demo-id="origin-keyboard"
      data-demo-state={version}
      data-theme="69-popover-menu-micro-craft"
    >
      <div
        className="segmented"
        data-layout="row"
        data-coupling="pair"
        role="tablist"
        aria-label="出現起点"
      >
        <button
          type="button"
          role="tab"
          aria-selected={before}
          onClick={() => setVersion("before")}
        >
          Before（中央から拡大）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!before}
          onClick={() => setVersion("after")}
        >
          After（トリガー側から）
        </button>
      </div>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="トリガー位置"
      >
        <button
          type="button"
          role="tab"
          aria-selected={align === "start"}
          onClick={() => setAlign("start")}
        >
          トリガー左
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={align === "end"}
          onClick={() => setAlign("end")}
        >
          トリガー右
        </button>
      </div>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="開く向き"
      >
        <button
          type="button"
          role="tab"
          aria-selected={side === "bottom"}
          onClick={() => setSide("bottom")}
        >
          下に開く
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={side === "top"}
          onClick={() => setSide("top")}
        >
          上に開く
        </button>
      </div>
      <div className="preview-frame pmc-origin-stage">
        <button
          ref={triggerRef}
          type="button"
          className="pmc-origin-trigger"
          data-align={align}
          data-side={side}
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => {
            if (open) closeMenu("トリガーをもう一度押して閉じました。");
            else {
              setOpen(true);
              setActive(0);
              setNote(`メニューを開きました。起点は ${origin} です。`);
            }
          }}
        >
          操作
        </button>
        {open ? (
          <div
            role="menu"
            aria-label="操作メニュー"
            className="pmc-origin-menu"
            data-open="true"
            data-origin={before ? "center" : "corner"}
            data-align={align}
            data-side={side}
            onKeyDown={onMenuKeyDown}
          >
            {MENU_ITEMS.map((item, i) => (
              <div key={item.label}>
                {item.danger ? <div className="pmc-menu-divider" aria-hidden="true" /> : null}
                <button
                  ref={(el) => {
                    itemRefs.current[i] = el;
                  }}
                  type="button"
                  role="menuitem"
                  tabIndex={active === i ? 0 : -1}
                  className="pmc-menu-item"
                  data-danger={item.danger ? "true" : "false"}
                  data-active={active === i ? "true" : "false"}
                  data-hot={item.danger && (dangerHot || active === i) ? "true" : "false"}
                  onFocus={() => setActive(i)}
                  onMouseEnter={() => item.danger && setDangerHot(true)}
                  onMouseLeave={() => item.danger && setDangerHot(false)}
                  onClick={() =>
                    closeMenu(`「${item.label}」を選び、フォーカスを「操作」へ戻しました。`)
                  }
                >
                  {item.label}
                </button>
              </div>
            ))}
          </div>
        ) : null}
      </div>
      <div data-layout="row" data-coupling="group" className="pmc-key-row">
        <button
          type="button"
          className="pmc-key"
          onClick={() => {
            if (!open) {
              setOpen(true);
              setActive(0);
            } else moveActive(active - 1);
          }}
        >
          ↑
        </button>
        <button
          type="button"
          className="pmc-key"
          onClick={() => {
            if (!open) {
              setOpen(true);
              setActive(0);
            } else moveActive(active + 1);
          }}
        >
          ↓
        </button>
        <button
          type="button"
          className="pmc-key"
          onClick={() => {
            if (!open) setOpen(true);
            typeahead("ふ");
          }}
        >
          ふ
        </button>
        <button
          type="button"
          className="pmc-key"
          onClick={() => {
            if (!open) setOpen(true);
            typeahead("さ");
          }}
        >
          さ
        </button>
        <button
          type="button"
          className="pmc-key"
          onClick={() => {
            if (open) closeMenu("Esc で閉じ、フォーカスを「操作」ボタンへ戻しました。");
          }}
        >
          Esc
        </button>
      </div>
      <p data-salience="secondary">{note}</p>
      <p data-salience="metadata">
        今の起点は {origin}。After は開く約 180ms・閉じる約 110ms（CSS）です。
      </p>
    </div>
  );
}
