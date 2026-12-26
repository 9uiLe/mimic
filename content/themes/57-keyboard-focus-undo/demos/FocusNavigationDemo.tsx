import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

type DemoMode = "before" | "after";

const TOOLBAR_ITEMS = [
  { id: "search", label: "検索欄" },
  { id: "filter", label: "フィルタ" },
  { id: "open-modal", label: "詳細モーダルを開く" },
  { id: "save", label: "保存" },
] as const;

type ToolbarId = (typeof TOOLBAR_ITEMS)[number]["id"];

const MODAL_ITEMS = [
  { id: "modal-cancel", label: "キャンセル" },
  { id: "modal-close", label: "閉じる" },
] as const;

type FocusTarget = ToolbarId | (typeof MODAL_ITEMS)[number]["id"];

export default function FocusNavigationDemo() {
  const [mode, setMode] = useState<DemoMode>("after");
  const isAfter = mode === "after";

  return (
    <div
      className="demo"
      data-demo-id="keyboard-focus-navigation"
      data-demo-state={mode}
      data-theme="57-keyboard-focus-undo"
    >
      <div
        className="segmented"
        data-layout="row"
        data-coupling="pair"
        role="tablist"
        aria-label="フォーカス設計の比較"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => setMode("before")}
        >
          Before（リングなし・迷子）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => setMode("after")}
        >
          After（可視化・トラップ・復帰）
        </button>
      </div>
      <FocusPanel isAfter={isAfter} />
      <p className="demo-note" data-salience="supporting">
        {isAfter
          ? "After ではツールバーがロービング tabindex（←→）に対応し、モーダルは Esc で閉じると起動元へフォーカスが戻ります。"
          : "Before ではフォーカスリングが消え、モーダル中も背面へ抜け、閉じたあと先頭へ迷子になります。"}
      </p>
    </div>
  );
}

function FocusPanel({ isAfter }: { isAfter: boolean }) {
  const [focusId, setFocusId] = useState<FocusTarget>("search");
  const [modalOpen, setModalOpen] = useState(false);
  const [status, setStatus] = useState(
    "キーボードの ←→ でツールバー移動、Tab ボタンで次要素へ。モーダル中は Esc も試せます。",
  );
  const refs = useRef<Partial<Record<FocusTarget, HTMLButtonElement>>>({});
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const pendingFocusOpenModal = useRef(false);

  const register =
    (id: FocusTarget) =>
    (element: HTMLButtonElement | null): void => {
      if (element) refs.current[id] = element;
    };

  const moveFocus = (id: FocusTarget, message: string) => {
    setFocusId(id);
    refs.current[id]?.focus({ preventScroll: true });
    setStatus(message);
  };

  const toolbarIds = TOOLBAR_ITEMS.map((item) => item.id);
  const modalIds = MODAL_ITEMS.map((item) => item.id);

  const stepTab = () => {
    if (modalOpen) {
      if (isAfter) {
        const current = focusId === "modal-close" ? "modal-cancel" : "modal-close";
        moveFocus(
          current,
          "フォーカストラップ中：モーダル内のキャンセルと閉じるだけを循環します。",
        );
        return;
      }
      const order = [...toolbarIds, ...modalIds];
      const index = order.indexOf(focusId as (typeof order)[number]);
      const next = order[(index + 1) % order.length] ?? "search";
      moveFocus(next, "問題：モーダルが開いているのに、フォーカスが背面のツールバーへ抜けました。");
      return;
    }
    const index = toolbarIds.indexOf(focusId as ToolbarId);
    const safeIndex = Math.max(index, 0);
    const next = toolbarIds[(safeIndex + 1) % toolbarIds.length] ?? "search";
    const label = TOOLBAR_ITEMS.find((item) => item.id === next)?.label ?? "";
    moveFocus(
      next,
      isAfter
        ? `フォーカス：${label}（はっきりしたリングで現在地が見えます）`
        : `フォーカス：${label}（outline が消されているため目視できません）`,
    );
  };

  const openModal = () => {
    flushSync(() => setModalOpen(true));
    dialogRef.current?.showModal();
    if (isAfter) {
      moveFocus("modal-cancel", "モーダル起動 → 最初の操作要素へフォーカスを移動しました。");
      return;
    }
    setStatus("モーダル起動 → フォーカスが背面に取り残されています。");
  };

  const closeModal = (message: string) => {
    const restoreId: FocusTarget = isAfter ? "open-modal" : "search";
    if (dialogRef.current?.open) dialogRef.current.close();
    flushSync(() => setModalOpen(false));
    if (isAfter) {
      pendingFocusOpenModal.current = true;
      setFocusId(restoreId);
      setStatus(message);
      refs.current["open-modal"]?.focus({ preventScroll: true });
      return;
    }
    moveFocus("search", "問題：モーダルを閉じたらフォーカスが画面先頭へ迷子になりました。");
  };

  const onDialogClose = () => {
    if (!modalOpen) return;
    closeModal("Esc で閉じました → 起動元（詳細モーダルを開く）へフォーカスを復帰しました。");
  };

  useEffect(() => {
    if (!modalOpen) return;
    const escapeMessage =
      "Esc で閉じました → 起動元（詳細モーダルを開く）へフォーカスを復帰しました。";
    const onDocumentKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      if (dialogRef.current?.open) dialogRef.current.close();
      flushSync(() => setModalOpen(false));
      if (isAfter) {
        pendingFocusOpenModal.current = true;
        setFocusId("open-modal");
        setStatus(escapeMessage);
        refs.current["open-modal"]?.focus({ preventScroll: true });
        return;
      }
      setFocusId("search");
      setStatus("問題：モーダルを閉じたらフォーカスが画面先頭へ迷子になりました。");
      refs.current.search?.focus({ preventScroll: true });
    };
    document.addEventListener("keydown", onDocumentKeyDown);
    return () => document.removeEventListener("keydown", onDocumentKeyDown);
  }, [modalOpen, isAfter]);

  const registerOpenModal = (element: HTMLButtonElement | null): void => {
    register("open-modal")(element);
    if (element && pendingFocusOpenModal.current) {
      pendingFocusOpenModal.current = false;
      element.focus({ preventScroll: true });
    }
  };

  const onToolbarKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!isAfter) return;
    if (modalOpen) return;
    const index = toolbarIds.indexOf(focusId as ToolbarId);
    if (index < 0) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      const next = toolbarIds[(index + 1) % toolbarIds.length] ?? "search";
      const label = TOOLBAR_ITEMS.find((item) => item.id === next)?.label ?? "";
      moveFocus(next, `ロービング tabindex：${label}`);
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      const next = toolbarIds[(index - 1 + toolbarIds.length) % toolbarIds.length] ?? "search";
      const label = TOOLBAR_ITEMS.find((item) => item.id === next)?.label ?? "";
      moveFocus(next, `ロービング tabindex：${label}`);
    }
  };

  const onModalKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      closeModal("Esc で閉じました → 起動元（詳細モーダルを開く）へフォーカスを復帰しました。");
    }
    if (!isAfter) return;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      stepTab();
    }
  };

  const body = (
    <>
      <div data-layout="row" data-coupling="pair" style={{ flexWrap: "wrap" }}>
        <button type="button" className="kb-sim-tab" onClick={stepTab}>
          次の要素へ Tab 移動
        </button>
        <button
          type="button"
          ref={registerOpenModal}
          className={`kb-toolbar-btn ${focusId === "open-modal" ? "kb-active" : ""} ${isAfter ? "kb-ring" : "kb-no-ring"}`}
          tabIndex={isAfter ? (focusId === "open-modal" ? 0 : -1) : 0}
          disabled={modalOpen}
          onClick={() => openModal()}
          onFocus={() => setFocusId("open-modal")}
        >
          モーダルを開く
        </button>
      </div>

      <div
        className="kb-toolbar"
        role="toolbar"
        aria-label="一覧操作"
        data-layout="row"
        data-coupling="pair"
        onKeyDown={onToolbarKeyDown}
      >
        {TOOLBAR_ITEMS.map((item) => {
          if (item.id === "open-modal") return null;
          const active = focusId === item.id && !modalOpen;
          return (
            <button
              key={item.id}
              type="button"
              ref={register(item.id)}
              className={`kb-toolbar-btn ${active ? "kb-active" : ""} ${isAfter ? "kb-ring" : "kb-no-ring"}`}
              tabIndex={isAfter ? (active ? 0 : -1) : 0}
              onFocus={() => setFocusId(item.id)}
              onClick={() => moveFocus(item.id, `選択：${item.label}`)}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {modalOpen ? (
        <dialog
          ref={dialogRef}
          className="kb-modal"
          aria-label="詳細モーダル"
          data-coupling="group"
          data-inset="group"
          onKeyDown={onModalKeyDown}
          onClose={onDialogClose}
        >
          <p data-salience="primary">詳細モーダル（Esc で閉じる）</p>
          <div data-layout="row" data-coupling="pair" style={{ flexWrap: "wrap" }}>
            {MODAL_ITEMS.map((item) => {
              const active = focusId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  ref={register(item.id)}
                  className={`kb-modal-btn ${active ? "kb-active" : ""} ${isAfter ? "kb-ring" : "kb-no-ring"}`}
                  tabIndex={isAfter ? (active ? 0 : -1) : 0}
                  onFocus={() => setFocusId(item.id)}
                  onClick={() =>
                    closeModal("モーダルを閉じました → 起動元へフォーカスを復帰しました。")
                  }
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </dialog>
      ) : null}

      <p className="status kb-status" data-salience="secondary" role="status">
        {status}
      </p>
    </>
  );

  if (isAfter) {
    return (
      <div
        className="kb-focus-stage"
        data-demo-panel="after"
        data-coupling="group"
        data-inset="group"
      >
        {body}
      </div>
    );
  }

  return (
    <div
      className="kb-focus-stage"
      data-demo-panel="before"
      data-coupling="group"
      data-inset="group"
      data-spacing-exempt="before-demo"
    >
      {body}
    </div>
  );
}
