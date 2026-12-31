import { type KeyboardEvent, useRef, useState } from "react";
import { Content, Inset, Layout, Surface } from "../../../demo-kit";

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
const ESCAPE_RESTORE_MESSAGE =
  "Esc で閉じました → 起動元（詳細モーダルを開く）へフォーカスを復帰しました。";
export default function FocusNavigationDemo() {
  const [mode, setMode] = useState<DemoMode>("before");
  const isAfter = mode === "after";
  return (
    <Layout.DemoRoot
      demoId="keyboard-focus-navigation"
      demoState={mode}
      theme="57-keyboard-focus-undo"
    >
      <Content.Segmented label="フォーカス設計の比較">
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
      </Content.Segmented>
      <FocusPanel isAfter={isAfter} />
      <Content.Caption salience="supporting">
        {isAfter
          ? "After ではツールバーがロービング tabindex（←→）に対応し、モーダルは Esc で閉じると起動元へフォーカスが戻ります。"
          : "Before ではフォーカスリングが消え、モーダル中も背面へ抜け、閉じたあと先頭へ迷子になります。"}
      </Content.Caption>

      <Content.Caption salience="supporting">
        『次の要素へ Tab 移動』と『モーダルを開く』を押して、Before と After
        でフォーカスの現在地とモーダル終了後の挙動がどう違うか確認してください。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
function FocusPanel({ isAfter }: { isAfter: boolean }) {
  const [focusId, setFocusId] = useState<FocusTarget>("search");
  const [modalOpen, setModalOpen] = useState(false);
  const [status, setStatus] = useState(
    "キーボードの ←→ でツールバー移動、Tab ボタンで次要素へ。モーダル中は Esc も試せます。",
  );
  const refs = useRef<Partial<Record<FocusTarget, HTMLButtonElement>>>({});
  const pendingFocusOpenModal = useRef(false);
  const pendingFocusModalCancel = useRef(false);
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
  const restoreFocusAfterClose = () => {
    if (isAfter) {
      pendingFocusOpenModal.current = true;
      setFocusId("open-modal");
      refs.current["open-modal"]?.focus({ preventScroll: true });
      return;
    }
    moveFocus("search", "問題：モーダルを閉じたらフォーカスが画面先頭へ迷子になりました。");
  };
  const closeModal = (message: string) => {
    setModalOpen(false);
    setStatus(message);
    restoreFocusAfterClose();
  };
  const openModal = () => {
    setModalOpen(true);
    if (isAfter) {
      pendingFocusModalCancel.current = true;
      setFocusId("modal-cancel");
      setStatus("モーダル起動 → 最初の操作要素へフォーカスを移動しました。");
      return;
    }
    setStatus("モーダル起動 → フォーカスが背面に取り残されています。");
  };
  const registerOpenModal = (element: HTMLButtonElement | null): void => {
    register("open-modal")(element);
    if (element && pendingFocusOpenModal.current) {
      pendingFocusOpenModal.current = false;
      element.focus({ preventScroll: true });
    }
  };
  const registerModalCancel = (element: HTMLButtonElement | null): void => {
    register("modal-cancel")(element);
    if (element && pendingFocusModalCancel.current) {
      pendingFocusModalCancel.current = false;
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
  const dismissModalFromEscape = (event: { preventDefault: () => void }) => {
    event.preventDefault();
    closeModal(ESCAPE_RESTORE_MESSAGE);
  };
  const onModalKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key === "Escape") {
      dismissModalFromEscape(event);
      return;
    }
    if (!isAfter) return;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      stepTab();
    }
  };
  const onModalButtonKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== "Escape") return;
    dismissModalFromEscape(event);
  };
  const onStageKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Escape" || !modalOpen) return;
    dismissModalFromEscape(event);
  };
  const body = (
    <>
      <Layout.Row style={{ flexWrap: "wrap" }} gap={"pair"}>
        <button type="button" className="kb-sim-tab" onClick={stepTab}>
          次の要素へ Tab 移動
        </button>
        <Surface.Button
          type="button"
          ref={registerOpenModal}
          className={`kb-toolbar-btn ${focusId === "open-modal" ? "kb-active" : ""} ${isAfter ? "kb-ring" : "kb-no-ring"}`}
          tabIndex={isAfter ? (focusId === "open-modal" ? 0 : -1) : 0}
          disabled={modalOpen}
          onClick={() => openModal()}
          onFocus={() => setFocusId("open-modal")}
        >
          モーダルを開く
        </Surface.Button>
      </Layout.Row>

      <Layout.Row
        className="kb-toolbar"
        role="toolbar"
        aria-label="一覧操作"
        onKeyDown={onToolbarKeyDown}
        gap={"pair"}
      >
        {TOOLBAR_ITEMS.map((item) => {
          if (item.id === "open-modal") return null;
          const active = focusId === item.id && !modalOpen;
          return (
            <Surface.Button
              key={item.id}
              type="button"
              ref={register(item.id)}
              className={`kb-toolbar-btn ${active ? "kb-active" : ""} ${isAfter ? "kb-ring" : "kb-no-ring"}`}
              tabIndex={isAfter ? (active ? 0 : -1) : 0}
              onFocus={() => setFocusId(item.id)}
              onClick={() => moveFocus(item.id, `選択：${item.label}`)}
            >
              {item.label}
            </Surface.Button>
          );
        })}
      </Layout.Row>

      {modalOpen ? (
        <Surface.Card
          aria-label="詳細モーダル"
          onKeyDown={onModalKeyDown}
          onCancel={dismissModalFromEscape}
          inset={"group"}
          gap={"group"}
          as="dialog"
          className="kb-modal"
        >
          <p data-salience="primary">詳細モーダル（Esc で閉じる）</p>
          <Layout.Row style={{ flexWrap: "wrap" }} gap={"pair"}>
            {MODAL_ITEMS.map((item) => {
              const active = focusId === item.id;
              const itemRef = item.id === "modal-cancel" ? registerModalCancel : register(item.id);
              return (
                <Surface.Button
                  key={item.id}
                  type="button"
                  ref={itemRef}
                  className={`kb-modal-btn ${active ? "kb-active" : ""} ${isAfter ? "kb-ring" : "kb-no-ring"}`}
                  tabIndex={isAfter ? (active ? 0 : -1) : 0}
                  onFocus={() => setFocusId(item.id)}
                  onKeyDown={onModalButtonKeyDown}
                  onClick={() =>
                    closeModal("モーダルを閉じました → 起動元へフォーカスを復帰しました。")
                  }
                >
                  {item.label}
                </Surface.Button>
              );
            })}
          </Layout.Row>
        </Surface.Card>
      ) : null}

      <p className="status kb-status" data-salience="secondary" role="status">
        {status}
      </p>
    </>
  );
  const stageProps = {
    className: "kb-focus-stage",
    inset: "group" as const,
    gap: "group" as const,
    onKeyDown: onStageKeyDown,
  };
  if (isAfter) {
    return (
      <Inset.Pad {...stageProps} data-demo-panel="after">
        {body}
      </Inset.Pad>
    );
  }
  return (
    <Inset.Pad {...stageProps} data-demo-panel="before" data-spacing-exempt="before-demo">
      {body}
    </Inset.Pad>
  );
}
