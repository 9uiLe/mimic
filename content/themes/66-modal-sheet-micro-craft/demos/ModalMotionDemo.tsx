import { useEffect, useRef, useState } from "react";

type Version = "before" | "after";

function prefersReducedMotion(): boolean {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}

export default function ModalMotionDemo() {
  const [version, setVersion] = useState<Version>("after");
  const [mounted, setMounted] = useState(false);
  const [shown, setShown] = useState(false);
  const [note, setNote] = useState("ボタンを押すと、モーダルが開きます。");
  const triggerRef = useRef<HTMLButtonElement>(null);
  const frame = useRef<number | null>(null);
  const focusDialogOnMount = useRef(false);
  const before = version === "before";

  useEffect(() => {
    return () => {
      if (frame.current !== null) window.cancelAnimationFrame(frame.current);
    };
  }, []);

  const closeModal = () => {
    setShown(false);
    setMounted(false);
    setNote("閉じました。もう一度開いて、開く速さと閉じる速さを比べてください。");
    triggerRef.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (!mounted) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setShown(false);
      setMounted(false);
      setNote("閉じました。もう一度開いて、開く速さと閉じる速さを比べてください。");
      triggerRef.current?.focus({ preventScroll: true });
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mounted]);

  const openModal = () => {
    focusDialogOnMount.current = true;
    setMounted(true);
    setShown(false);
    setNote(
      before
        ? "開いています。遅いフェードです。"
        : "開いています。0.96倍から1.0倍へ、わずかに弾みます。",
    );
    if (prefersReducedMotion()) {
      setShown(true);
      return;
    }
    frame.current = window.requestAnimationFrame(() => {
      frame.current = window.requestAnimationFrame(() => setShown(true));
    });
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
            setMounted(false);
            setShown(false);
            setNote("モードを切り替えました。ボタンを押して開閉を比べてください。");
          }}
        >
          Before：同じ遅いフェード
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!before}
          onClick={() => {
            setVersion("after");
            setMounted(false);
            setShown(false);
            setNote("モードを切り替えました。ボタンを押して開閉を比べてください。");
          }}
        >
          After：開閉を非対称に
        </button>
      </div>
      <div className="preview-frame modal-mc-stage" data-inset="group">
        <p data-salience="primary">背景の画面</p>
        <p data-salience="secondary">予定の一覧</p>
        <p data-salience="metadata">明日 10:00 デザインレビュー</p>
        <p data-salience="metadata">明日 15:00 実装の確認</p>
        {mounted ? (
          <div
            className="modal-mc-scrim"
            aria-hidden="true"
            data-open={shown ? "true" : "false"}
            data-speed={before ? "slow" : "fast"}
          />
        ) : null}
        {mounted ? (
          <dialog
            ref={bindDialogRef}
            open
            aria-modal="true"
            aria-label="予定の確認"
            className="modal-mc-dialog"
            data-open={shown ? "true" : "false"}
            data-speed={before ? "slow" : "fast"}
            onCancel={(event) => {
              event.preventDefault();
              closeModal();
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                closeModal();
              }
            }}
          >
            <p data-salience="primary">予定を削除しますか</p>
            <p data-salience="secondary">
              {before ? "開く・閉じるとも同じ遅いフェード" : "開く 220ms / 閉じるはより速い退場"}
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
        className="cta-primary"
        onClick={() => {
          if (mounted && shown) closeModal();
          else if (!mounted) openModal();
        }}
      >
        {mounted ? "モーダルを閉じる" : "モーダルを開く"}
      </button>
      <p className="demo-note" data-salience="supporting">
        {note}
      </p>
    </div>
  );
}
