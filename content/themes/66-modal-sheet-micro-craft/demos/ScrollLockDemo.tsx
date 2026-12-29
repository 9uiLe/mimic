import { useEffect, useRef, useState } from "react";

type Version = "before" | "after";

export default function ScrollLockDemo() {
  const [version, setVersion] = useState<Version>("before");
  const [open, setOpen] = useState(false);
  const [focusWhere, setFocusWhere] = useState("まだどこにもありません");
  const [log, setLog] = useState(
    "モーダルを開くと、背景のスクロールバーが消えたときの横ズレを再現します。",
  );
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const focusDialogOnMount = useRef(false);
  const before = version === "before";
  const shift = before && open ? 15 : 0;
  const gutterKept = !before || !open;

  const close = () => {
    setOpen(false);
    setLog("閉じました。フォーカスを、開くときに押したボタンへ戻します。");
    triggerRef.current?.focus({ preventScroll: true });
    setFocusWhere("トリガーボタン「詳細を開く」");
  };

  const bindDialogRef = (node: HTMLDialogElement | null) => {
    if (!node || !focusDialogOnMount.current) return;
    focusDialogOnMount.current = false;
    closeRef.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setOpen(false);
      setLog("閉じました。フォーカスを、開くときに押したボタンへ戻します。");
      triggerRef.current?.focus({ preventScroll: true });
      setFocusWhere("トリガーボタン「詳細を開く」");
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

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
          onClick={() => {
            setVersion("before");
            setOpen(false);
            setLog("モードを切り替えました。");
          }}
        >
          Before：横に15pxズレる
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!before}
          onClick={() => {
            setVersion("after");
            setOpen(false);
            setLog("モードを切り替えました。");
          }}
        >
          After：0pxで固定
        </button>
      </div>
      <div className="preview-frame lock-mc-frame">
        <div className="lock-mc-page" data-shift={shift === 15 ? "true" : "false"}>
          <p data-salience="metadata">
            背景のずれ：{shift}px ／ スクロールバーの場所：
            {gutterKept ? "確保されている" : "消えた"}
          </p>
          <div className="lock-mc-mark" aria-hidden="true" />
          <p data-salience="primary">レシピ一覧</p>
          <p data-salience="secondary">左端の短い線が、ずれたかどうかの目印です。</p>
          <button
            type="button"
            ref={triggerRef}
            className="lock-mc-trigger"
            onClick={() => {
              focusDialogOnMount.current = true;
              setOpen(true);
              setFocusWhere("モーダル内");
              setLog(
                before
                  ? "開きました。Before ではスクロールバーが消え、背景が右へ15px動きます。"
                  : "開きました。After ではスクロールバーの幅を残すので、背景は動きません。",
              );
            }}
            onFocus={() => setFocusWhere("トリガーボタン「詳細を開く」")}
          >
            詳細を開く
          </button>
        </div>
        <div
          className="lock-mc-gutter"
          data-visible={gutterKept ? "true" : "false"}
          aria-hidden="true"
        >
          {gutterKept ? <span className="lock-mc-thumb" /> : null}
        </div>
        {open ? (
          <div className="lock-mc-overlay">
            <dialog
              ref={bindDialogRef}
              open
              aria-modal="true"
              aria-label="レシピの詳細"
              className="lock-mc-dialog"
              onCancel={(event) => {
                event.preventDefault();
                close();
              }}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  event.preventDefault();
                  close();
                }
                if (event.key === "Tab") {
                  event.preventDefault();
                  closeRef.current?.focus({ preventScroll: true });
                }
              }}
            >
              <p data-salience="primary">レシピの詳細</p>
              <p data-salience="secondary">
                Esc キーでも閉じられます。Tab キーは、この中のボタンに留まります。
              </p>
              <button
                type="button"
                ref={closeRef}
                onClick={close}
                onFocus={() => setFocusWhere("モーダル内の「閉じる」")}
              >
                閉じる
              </button>
            </dialog>
          </div>
        ) : null}
      </div>
      <p className="demo-measure">いまのフォーカス：{focusWhere}</p>
      <p className="demo-measure">背景の横ズレ：{shift}px</p>
      <p className="demo-note" data-salience="supporting">
        {log}
      </p>
      <p className="demo-note" data-salience="supporting">
        スマホではスクロールバーが重なって表示され、幅を取らないことが多いので、このデモは PC
        でよくある「幅15pxのスクロールバー」を再現しています。
      </p>
    </div>
  );
}
