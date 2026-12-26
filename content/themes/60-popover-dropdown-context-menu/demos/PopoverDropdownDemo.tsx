import { useRef, useState } from "react";

type Version = "before" | "after";
type EdgePos = "left" | "right" | "bottom";
type SurfaceMode = "desktop" | "mobile";

export default function PopoverDropdownDemo() {
  const [version, setVersion] = useState<Version>("after");
  const [edge, setEdge] = useState<EdgePos>("right");
  const [surface, setSurface] = useState<SurfaceMode>("desktop");
  const [open, setOpen] = useState(true);
  const [log, setLog] = useState("");
  const triggerRef = useRef<HTMLButtonElement>(null);
  const before = version === "before";
  const isMobileSheet = !before && surface === "mobile";

  const closeMenu = (message: string) => {
    setOpen(false);
    setLog(message);
    triggerRef.current?.focus({ preventScroll: true });
  };

  const onStageKeyDown = (event: { key: string }) => {
    if (!open || event.key !== "Escape") return;
    closeMenu("Escape でメニューを閉じ、トリガーへフォーカスを戻しました。");
  };

  const note = isMobileSheet
    ? "After（モバイル）：ボトムシート化し各行 44px 以上・削除を分離しました。"
    : before && edge === "right"
      ? "Before：左揃え固定のため右端で見切れ、削除が共有の隣に並びます。"
      : before && edge === "bottom"
        ? "Before：下方向固定のため画面下端でメニューが消えます。"
        : before
          ? "Before：削除が安全操作と同じ見た目で密着しています。"
          : edge === "bottom"
            ? "After：下端トリガーでは上方向へフリップし、水平クランプを適用しました。"
            : "After：衝突回避と破壊的操作の分離を適用しました。";

  return (
    <div
      className="demo"
      data-demo-id="popover-dropdown"
      data-demo-state={version}
      data-theme="60-popover-dropdown-context-menu"
    >
      <div data-layout="stack" data-coupling="group">
        <div
          className="segmented"
          data-layout="row"
          data-coupling="pair"
          role="tablist"
          aria-label="表示バージョン"
        >
          <button
            type="button"
            role="tab"
            aria-selected={version === "before"}
            onClick={() => {
              setVersion("before");
              setOpen(true);
            }}
          >
            Before（見切れ）
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={version === "after"}
            onClick={() => {
              setVersion("after");
              setOpen(true);
            }}
          >
            After（衝突回避）
          </button>
        </div>
        <div
          className="segmented"
          data-layout="row"
          data-coupling="pair"
          role="tablist"
          aria-label="トリガー位置"
        >
          {(
            [
              ["right", "右端"],
              ["bottom", "下端"],
              ["left", "左端"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={edge === key}
              onClick={() => {
                setEdge(key);
                setOpen(true);
              }}
            >
              {label}
            </button>
          ))}
        </div>
        {!before ? (
          <div
            className="segmented"
            data-layout="row"
            data-coupling="pair"
            role="tablist"
            aria-label="画面モード"
          >
            <button
              type="button"
              role="tab"
              aria-selected={surface === "desktop"}
              onClick={() => {
                setSurface("desktop");
                setOpen(true);
              }}
            >
              Web PC
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={surface === "mobile"}
              onClick={() => {
                setSurface("mobile");
                setOpen(true);
              }}
            >
              モバイル適応
            </button>
          </div>
        ) : null}
      </div>

      {/* biome-ignore lint/a11y/useSemanticElements: phone-frame chrome; group captures Escape for menu dismiss */}
      <div
        className="phone-frame pdc-stage"
        data-inset="group"
        data-pdc-edge={edge}
        data-pdc-placement={before ? "before" : "after"}
        data-spacing-exempt={before ? "before-demo" : undefined}
        role="group"
        aria-label="ドロップダウンメニューの配置デモ。Escape で閉じます。"
        tabIndex={open ? 0 : -1}
        onKeyDown={onStageKeyDown}
      >
        <p className="pdc-viewport-label" data-salience="metadata">
          Viewport
        </p>
        <button
          ref={triggerRef}
          type="button"
          className="pdc-trigger"
          aria-expanded={open}
          aria-haspopup="menu"
          onClick={() => setOpen((v) => !v)}
        >
          ⋯
        </button>

        {open && !isMobileSheet ? (
          <div role="menu" className="pdc-menu" data-layout="stack" data-coupling="atom">
            <button
              type="button"
              role="menuitem"
              className="pdc-item"
              onClick={() => closeMenu("「名前を変更」を選択しました。")}
            >
              名前を変更
            </button>
            <button
              type="button"
              role="menuitem"
              className="pdc-item"
              onClick={() => closeMenu("「共有リンクをコピー」を選択しました。")}
            >
              共有リンクをコピー
            </button>
            {before ? (
              <button
                type="button"
                role="menuitem"
                className="pdc-item"
                onClick={() => closeMenu("危険：確認も色分けもない「削除」を誤タップしました。")}
              >
                削除
              </button>
            ) : (
              <>
                <button
                  type="button"
                  role="menuitem"
                  className="pdc-item"
                  onClick={() => closeMenu("「複製を作成」を選択しました。")}
                >
                  複製を作成
                </button>
                <hr className="pdc-divider" />
                <button
                  type="button"
                  role="menuitem"
                  className="pdc-item pdc-item-danger"
                  onClick={() => closeMenu("「削除する」を選択（本番では確認ダイアログへ）。")}
                >
                  削除する
                </button>
              </>
            )}
          </div>
        ) : null}

        {open && isMobileSheet ? (
          <div className="pdc-sheet-scrim" data-layout="stack" data-coupling="atom">
            <div className="pdc-sheet" role="menu" data-layout="stack" data-coupling="atom">
              <button
                type="button"
                role="menuitem"
                className="pdc-sheet-item"
                onClick={() => closeMenu("「共有リンクをコピー」を選択しました。")}
              >
                共有リンクをコピー
              </button>
              <button
                type="button"
                role="menuitem"
                className="pdc-sheet-item"
                onClick={() => closeMenu("「複製を作成」を選択しました。")}
              >
                複製を作成
              </button>
              <hr className="pdc-divider" />
              <button
                type="button"
                role="menuitem"
                className="pdc-sheet-item pdc-item-danger"
                onClick={() => closeMenu("「削除する」を選択（確認ステップへ）。")}
              >
                削除する
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {log ? (
        <p role="status" data-salience="metadata">
          {log}
        </p>
      ) : null}
      <p data-salience="supporting">{note}</p>
    </div>
  );
}
