import { useRef, useState } from "react";

type Version = "before" | "after";

export default function ScrollLockDemo() {
  const [version, setVersion] = useState<Version>("after");
  const [open, setOpen] = useState(false);
  const [focusWhere, setFocusWhere] = useState("トリガーボタン");
  const triggerRef = useRef<HTMLButtonElement>(null);
  const focusDialogOnMount = useRef(false);
  const before = version === "before";
  const shift = before && open ? 15 : 0;

  const close = () => {
    setOpen(false);
    setFocusWhere("トリガーボタン「詳細を開く」（復帰）");
    triggerRef.current?.focus({ preventScroll: true });
  };

  const bindDialogRef = (node: HTMLDialogElement | null) => {
    if (!node || !focusDialogOnMount.current) return;
    focusDialogOnMount.current = false;
    node.querySelector<HTMLElement>("button")?.focus({ preventScroll: true });
  };

  return (
    <div
      className="demo"
      data-demo-id="scroll-lock"
      data-demo-state={version}
      data-theme="66-modal-sheet-micro-craft"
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
          Before（横に15pxずれる）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!before}
          onClick={() => setVersion("after")}
        >
          After（0pxで固定）
        </button>
      </div>
      <div className="lock-mc-frame">
        <div className="lock-mc-page" style={{ transform: `translateX(${shift}px)` }}>
          <p data-salience="metadata">
            背景のずれ：{shift}px ／ スクロールバー：{before && open ? "消えた" : "確保"}
          </p>
          <div className="lock-mc-mark" aria-hidden="true" />
          <p data-salience="primary">レシピ一覧</p>
          <button
            type="button"
            ref={triggerRef}
            className="lock-mc-trigger"
            onClick={() => {
              focusDialogOnMount.current = true;
              setOpen(true);
              setFocusWhere("モーダル内");
            }}
            onFocus={() => setFocusWhere("トリガーボタン「詳細を開く」")}
          >
            詳細を開く
          </button>
        </div>
        <div
          className="lock-mc-gutter"
          data-visible={before && open ? "false" : "true"}
          aria-hidden="true"
        />
        {open ? (
          <div className="lock-mc-overlay">
            <dialog
              ref={bindDialogRef}
              aria-label="レシピの詳細"
              className="lock-mc-dialog"
              onCancel={(event) => {
                event.preventDefault();
                close();
              }}
              onKeyDown={(event) => {
                if (event.key === "Escape") close();
              }}
            >
              <p data-salience="primary">レシピの詳細</p>
              <p data-salience="secondary">閉じるとフォーカスが開いたボタンへ戻ります。</p>
              <button
                type="button"
                onClick={close}
                onKeyDown={(event) => {
                  if (event.key === "Escape") close();
                }}
              >
                閉じる
              </button>
            </dialog>
          </div>
        ) : null}
      </div>
      <p className="demo-note" data-salience="supporting">
        いまのフォーカス：{focusWhere}。After は scrollbar-gutter: stable
        相当で横幅が変わらない想定です。
      </p>
    </div>
  );
}
