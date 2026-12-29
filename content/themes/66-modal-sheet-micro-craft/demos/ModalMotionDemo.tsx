import { useRef, useState } from "react";

type Version = "before" | "after";

export default function ModalMotionDemo() {
  const [version, setVersion] = useState<Version>("after");
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const focusDialogOnMount = useRef(false);
  const before = version === "before";

  const closeModal = () => {
    setShown(false);
    setOpen(false);
    triggerRef.current?.focus({ preventScroll: true });
  };

  const openModal = () => {
    focusDialogOnMount.current = true;
    setOpen(true);
    setShown(true);
  };

  const bindDialogRef = (node: HTMLDialogElement | null) => {
    if (!node || !focusDialogOnMount.current) return;
    focusDialogOnMount.current = false;
    node.querySelector<HTMLElement>("button")?.focus({ preventScroll: true });
  };

  return (
    <div
      className="demo"
      data-demo-id="modal-motion"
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
          onClick={() => {
            setVersion("before");
            setOpen(false);
            setShown(false);
          }}
        >
          Before（同じ遅いフェード）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!before}
          onClick={() => {
            setVersion("after");
            setOpen(false);
            setShown(false);
          }}
        >
          After（開閉を非対称に）
        </button>
      </div>
      <div className="modal-mc-stage" data-inset="group">
        <p data-salience="secondary">予定の一覧（背景）</p>
        <p data-salience="metadata">明日 10:00 デザインレビュー</p>
        {open ? (
          <div
            className="modal-mc-scrim"
            aria-hidden="true"
            data-open={shown ? "true" : "false"}
            data-speed={before ? "slow" : "fast"}
          />
        ) : null}
        {open ? (
          <dialog
            ref={bindDialogRef}
            aria-label="予定の確認"
            className="modal-mc-dialog"
            data-open={shown ? "true" : "false"}
            data-speed={before ? "slow" : "fast"}
            onCancel={(event) => {
              event.preventDefault();
              closeModal();
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") closeModal();
            }}
          >
            <p data-salience="primary">予定を削除しますか</p>
            <p data-salience="secondary">
              {before ? "開く 420ms / 閉じる 420ms" : "開く 220ms / 閉じる 140ms · scale 0.96→1"}
            </p>
            <button
              type="button"
              className="modal-mc-close"
              onClick={closeModal}
              onKeyDown={(event) => {
                if (event.key === "Escape") closeModal();
              }}
            >
              閉じる
            </button>
          </dialog>
        ) : null}
      </div>
      <button
        type="button"
        ref={triggerRef}
        className="modal-mc-trigger"
        onClick={open ? closeModal : openModal}
      >
        {open ? "モーダルを閉じる" : "モーダルを開く"}
      </button>
      <p className="demo-note" data-salience="supporting">
        {before
          ? "Before：開閉とも同じ長いフェード。"
          : "After：開く 220ms・閉じる 140ms（t_exit ≈ 0.65 × t_enter）。Esc で閉じます。"}
      </p>
    </div>
  );
}
