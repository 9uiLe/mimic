import { useRef, useState } from "react";

type Version = "before" | "after";
type EdgePos = "left" | "right" | "bottom";
type SurfaceMode = "desktop" | "mobile";

const LIGHT_DISMISS_SKIP =
  ".pdc-menu, .pdc-trigger, .pdc-sheet, .pdc-sheet-scrim, .pdc-stage-scrim";

export default function PopoverDropdownDemo() {
  const [version, setVersion] = useState<Version>("before");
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

  const onDemoKeyDown = (event: { key: string }) => {
    if (event.key !== "Escape" || !open) return;
    closeMenu("Escape でメニューを閉じ、トリガーへフォーカスを戻しました。");
  };

  const onDemoMouseDown = (event: { target: EventTarget | null }) => {
    if (!open) return;
    const target = event.target as HTMLElement | null;
    if (!target || target.closest(LIGHT_DISMISS_SKIP)) return;
    if (target.closest(".pdc-stage")) return;
    closeMenu("デモ領域の外側（ステージ外）をタップしてメニューを閉じました。");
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
    // biome-ignore lint/a11y/noStaticElementInteractions: demo shell captures Escape and exterior taps for light dismiss
    <div
      className="demo"
      data-demo-id="popover-dropdown"
      data-demo-state={version}
      data-theme="60-popover-dropdown-context-menu"
      onKeyDown={onDemoKeyDown}
      onMouseDown={onDemoMouseDown}
    >
      <div data-layout="stack" data-coupling="group">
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
            aria-selected={version === "before"}
            onClick={() => {
              setVersion("before");
              setOpen(true);
            }}
          >
            Before（見切れ＆危険配置）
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
            After（衝突回避＆分離）
          </button>
        </div>
        <div
          className="segmented"
          data-layout="row"
          data-coupling="group"
          role="tablist"
          aria-label="トリガー位置"
        >
          {(
            [
              ["right", "右端トリガー"],
              ["bottom", "下端トリガー"],
              ["left", "左端トリガー"],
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
            data-coupling="group"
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

        <div
          className="phone-frame pdc-stage"
          data-inset="group"
          data-pdc-edge={edge}
          data-pdc-placement={before ? "before" : "after"}
          data-spacing-exempt={before ? "before-demo" : undefined}
        >
          <p className="pdc-viewport-label" data-salience="metadata">
            Viewport
          </p>

          {open && !isMobileSheet ? (
            <button
              type="button"
              className="pdc-stage-scrim"
              aria-label="メニューの外側をタップして閉じる"
              onClick={() => closeMenu("ステージ内の余白をタップしてメニューを閉じました。")}
            />
          ) : null}

          <button
            ref={triggerRef}
            type="button"
            className="pdc-trigger"
            aria-expanded={open}
            aria-haspopup="menu"
            onClick={() => {
              setOpen((value) => !value);
            }}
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
            <>
              <button
                type="button"
                className="pdc-sheet-scrim"
                aria-label="シートの外側をタップして閉じる"
                onClick={() => closeMenu("モバイルのスクリムをタップしてシートを閉じました。")}
              />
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
            </>
          ) : null}
        </div>
      </div>

      {log ? (
        <p role="status" data-salience="metadata">
          {log}
        </p>
      ) : null}
      <p data-salience="supporting">{note}</p>
      <p className="demo-note" data-salience="supporting">
        トリガーの位置（右端・下端・左端）と画面モード（PC /
        モバイル）を切り替えて、画面端でのはみ出し回避とボトムシート適応を確認してください。
      </p>
    </div>
  );
}
