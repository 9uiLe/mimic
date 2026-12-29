import { useEffect, useRef, useState } from "react";

type PatternKind = "tab" | "stack" | "modal";
type DemoMode = "before" | "after";

const TABS = ["ホーム", "検索", "通知", "マイページ"] as const;
const STACK_TITLES = ["ホーム", "記事一覧", "記事詳細"] as const;
const STACK_MAX_DEPTH = STACK_TITLES.length - 1;

const PATTERN_TITLE: Record<PatternKind, string> = {
  tab: "Tab（並列の切り替え・状態保持）",
  stack: "Stack（階層の深掘り・戻る保証）",
  modal: "Modal（一時タスクの隔離・完了/破棄）",
};

export default function NavigationPrimitivesDemo() {
  const [pattern, setPattern] = useState<PatternKind>("tab");
  const [mode, setMode] = useState<DemoMode>("after");
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>("ホーム");
  const [stackDepth, setStackDepth] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);

  const status =
    pattern === "tab"
      ? `現在地: ${activeTab}`
      : pattern === "stack"
        ? `階層: ${stackDepth + 1} / ${STACK_TITLES.length}`
        : modalOpen
          ? "シート表示中"
          : "親画面で待機";

  return (
    <div
      className="demo"
      data-demo-id="nav-primitives"
      data-demo-state={pattern}
      data-nav-mode={mode}
    >
      <div
        className="segmented"
        data-layout="row"
        data-coupling="pair"
        role="tablist"
        aria-label="遷移プリミティブの種類"
      >
        <button
          type="button"
          role="tab"
          aria-selected={pattern === "tab"}
          onClick={() => {
            setPattern("tab");
            setMode("before");
          }}
        >
          Tab（並列）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={pattern === "stack"}
          onClick={() => {
            setPattern("stack");
            setMode("after");
          }}
        >
          Stack（深掘り）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={pattern === "modal"}
          onClick={() => {
            setPattern("modal");
            setMode("after");
          }}
        >
          Modal（一時タスク）
        </button>
      </div>

      <div className="preview-card" data-coupling="group" data-inset="group">
        <div data-layout="row" data-coupling="atom">
          <strong data-salience="primary">{PATTERN_TITLE[pattern]}</strong>
          <span className="muted" data-salience="metadata">
            {status}
          </span>
        </div>

        {pattern === "tab" ? (
          <TabPatternDemo activeTab={activeTab} onSelect={setActiveTab} />
        ) : null}
        {pattern === "stack" ? (
          <StackPatternDemo depth={stackDepth} onDepth={setStackDepth} />
        ) : null}
        {pattern === "modal" ? (
          <ModalPatternDemo open={modalOpen} onOpenChange={setModalOpen} />
        ) : null}
      </div>

      <p className="demo-note" data-salience="supporting">
        Tab・Stack・Modal
        を切り替え、それぞれの開き方と閉じ方を操作で確かめます。迷子構造との比較は次のデモです。
      </p>
    </div>
  );
}

function TabPatternDemo({
  activeTab,
  onSelect,
}: {
  activeTab: (typeof TABS)[number];
  onSelect: (tab: (typeof TABS)[number]) => void;
}) {
  return (
    <div className="phone-frame" data-coupling="group" data-inset="group">
      <div className="phone-body" data-coupling="pair" data-inset="group">
        <strong data-salience="primary">{activeTab} タブの画面</strong>
        <p data-salience="secondary">
          タブを切り替えても各タブ内の閲覧状態が独立して維持されます。並列なトップ階層は3〜5個に限定します。
        </p>
      </div>
      <div className="phone-bottom" data-layout="row" data-coupling="pair" data-inset="group">
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            className={activeTab === tab ? "cta-primary" : undefined}
            onClick={() => onSelect(tab)}
            aria-current={activeTab === tab ? "page" : undefined}
          >
            {tab}
          </button>
        ))}
      </div>
    </div>
  );
}

function StackPatternDemo({ depth, onDepth }: { depth: number; onDepth: (depth: number) => void }) {
  return (
    <div className="preview-card" data-coupling="group" data-inset="group">
      <div data-layout="row" data-coupling="pair">
        <button
          type="button"
          disabled={depth === 0}
          onClick={() => onDepth(Math.max(0, depth - 1))}
        >
          ← 戻る
        </button>
        <strong data-salience="primary">{STACK_TITLES[depth]}</strong>
        <button
          type="button"
          disabled={depth === STACK_MAX_DEPTH}
          className={depth === STACK_MAX_DEPTH ? undefined : "cta-primary"}
          onClick={() => onDepth(Math.min(STACK_MAX_DEPTH, depth + 1))}
        >
          詳細へ →
        </button>
      </div>
      <p className="muted" data-salience="secondary">
        パンくず: {STACK_TITLES.slice(0, depth + 1).join(" > ")}
      </p>
      <p data-salience="supporting">
        横スライドの戻ると一対一で対応し、親子関係が空間的に理解できます。
      </p>
    </div>
  );
}

function ModalPatternDemo({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const wasOpenRef = useRef(false);

  const closeModal = () => {
    onOpenChange(false);
  };

  useEffect(() => {
    const wasOpen = wasOpenRef.current;

    if (!wasOpen && open) {
      cancelRef.current?.focus({ preventScroll: true });
    } else if (wasOpen && !open) {
      triggerRef.current?.focus({ preventScroll: true });
    }

    wasOpenRef.current = open;
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onOpenChange(false);
        return;
      }
      if (event.key !== "Tab") return;
      const dialog = dialogRef.current;
      if (!dialog) return;
      const focusable = [
        ...dialog.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        ),
      ].filter((element) => !element.hasAttribute("disabled"));
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus({ preventScroll: true });
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus({ preventScroll: true });
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  return (
    <div className="phone-frame" data-coupling="group" data-inset="group">
      <div className="phone-body" data-coupling="pair" data-inset="group">
        <p data-salience="secondary">
          通常の閲覧から一時的に離脱し、「新規投稿」「フィルタ設定」など完了・キャンセルで閉じるタスクを隔離します。
        </p>
        <button
          ref={triggerRef}
          type="button"
          className="cta-primary"
          aria-expanded={open}
          aria-haspopup="dialog"
          onClick={() => onOpenChange(true)}
        >
          新規作成モーダルを開く
        </button>
        {open ? (
          <p className="muted" data-salience="metadata">
            シート表示中（親画面で待機）
          </p>
        ) : null}
      </div>
      {open ? (
        <section
          ref={dialogRef}
          className="sheet"
          data-coupling="pair"
          data-inset="group"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-primitive-title"
        >
          <div className="nav-modal-bar" data-layout="row" data-coupling="atom">
            <button ref={cancelRef} type="button" onClick={closeModal}>
              キャンセル
            </button>
            <button type="button" className="cta-primary" onClick={closeModal}>
              保存
            </button>
          </div>
          <strong id="modal-primitive-title" data-salience="primary">
            新規タスク作成
          </strong>
          <p data-salience="supporting">
            完了か破棄の二択で閉じるため、元の画面状態が壊れません。モーダルの上に別モーダルを重ねません。Escape
            で閉じ、フォーカスは開くボタンへ戻ります。
          </p>
        </section>
      ) : null}
    </div>
  );
}
