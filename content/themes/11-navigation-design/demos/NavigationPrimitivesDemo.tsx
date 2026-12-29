import { useEffect, useRef, useState } from "react";

type DemoMode = "before" | "after";
type PatternKind = "tab" | "stack" | "modal";

const TABS = ["ホーム", "検索", "通知", "マイページ"] as const;
const STACK_TITLES = ["ホーム", "記事一覧", "記事詳細"] as const;
const STACK_MAX_DEPTH = STACK_TITLES.length - 1;

export default function NavigationPrimitivesDemo() {
  const [mode, setMode] = useState<DemoMode>("before");
  const [pattern, setPattern] = useState<PatternKind>("tab");

  return (
    <div className="demo" data-demo-id="nav-primitives" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="Before と After の切替"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => setMode("before")}
        >
          Before（役割混在）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => setMode("after")}
        >
          After（プリミティブ練習）
        </button>
      </div>

      {mode === "before" ? (
        <div className="preview-card" data-coupling="pair" data-inset="group">
          <p className="text-danger" data-salience="supporting">
            Before: Tab も Stack も Modal
            も同じハンバーガーから開き、戻ると閉じるの意味が文脈ごとに変わる
          </p>
          <p data-salience="secondary">
            詳細閲覧を下からのシートに入れ、設定は別モーダル、その上からさらに確認ダイアログ——空間モデルが壊れています。
          </p>
        </div>
      ) : (
        <>
          <div
            className="segmented"
            data-layout="row"
            data-coupling="group"
            role="tablist"
            aria-label="遷移プリミティブの種類"
          >
            <button
              type="button"
              role="tab"
              aria-selected={pattern === "tab"}
              onClick={() => setPattern("tab")}
            >
              Tab（並列）
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={pattern === "stack"}
              onClick={() => setPattern("stack")}
            >
              Stack（深掘り）
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={pattern === "modal"}
              onClick={() => setPattern("modal")}
            >
              Modal（一時タスク）
            </button>
          </div>

          {pattern === "tab" ? <TabPatternDemo /> : null}
          {pattern === "stack" ? <StackPatternDemo /> : null}
          {pattern === "modal" ? <ModalPatternDemo /> : null}
        </>
      )}

      <p className="demo-note" data-salience="supporting">
        After では Tab・Stack・Modal の役割を分けて練習します。迷子構造の全体比較は nav-compare
        デモでも確認できます。
      </p>
    </div>
  );
}

function TabPatternDemo() {
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>("ホーム");

  return (
    <div className="phone-frame" data-coupling="group" data-inset="group">
      <div className="phone-body" data-coupling="pair" data-inset="group">
        <div data-layout="row" data-coupling="atom">
          <strong data-salience="primary">{activeTab} タブの画面</strong>
          <span className="muted" data-salience="metadata">
            現在地: {activeTab}
          </span>
        </div>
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
            onClick={() => setActiveTab(tab)}
            aria-current={activeTab === tab ? "page" : undefined}
          >
            {tab}
          </button>
        ))}
      </div>
    </div>
  );
}

function StackPatternDemo() {
  const [depth, setDepth] = useState(0);

  return (
    <div className="preview-card" data-coupling="group" data-inset="group">
      <div data-layout="row" data-coupling="pair">
        <button
          type="button"
          disabled={depth === 0}
          onClick={() => setDepth((value) => Math.max(0, value - 1))}
        >
          ← 戻る
        </button>
        <strong data-salience="primary">{STACK_TITLES[depth]}</strong>
        <button
          type="button"
          disabled={depth === STACK_MAX_DEPTH}
          className={depth === STACK_MAX_DEPTH ? undefined : "cta-primary"}
          onClick={() => setDepth((value) => Math.min(STACK_MAX_DEPTH, value + 1))}
        >
          詳細へ →
        </button>
      </div>
      <p className="muted" data-salience="secondary">
        階層: {depth + 1} / {STACK_TITLES.length} ・ パンくず:{" "}
        {STACK_TITLES.slice(0, depth + 1).join(" > ")}
      </p>
      <p data-salience="supporting">
        横スライドの戻ると一対一で対応し、親子関係が空間的に理解できます。
      </p>
    </div>
  );
}

function ModalPatternDemo() {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);

  const closeModal = () => {
    setOpen(false);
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
        setOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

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
          onClick={() => setOpen(true)}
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
          className="sheet"
          data-coupling="pair"
          data-inset="group"
          aria-label="新規タスク作成"
        >
          <div data-layout="row" data-coupling="atom">
            <button ref={cancelRef} type="button" onClick={closeModal}>
              キャンセル
            </button>
            <strong id="modal-primitive-title" data-salience="primary">
              新規タスク作成
            </strong>
            <button type="button" className="cta-primary" onClick={closeModal}>
              保存
            </button>
          </div>
          <p data-salience="supporting">
            完了か破棄の二択で閉じるため、元の画面状態が壊れません。モーダルの上に別モーダルを重ねません。Escape
            で閉じ、フォーカスは開くボタンへ戻ります。
          </p>
        </section>
      ) : null}
    </div>
  );
}
