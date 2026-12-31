import { useEffect, useRef, useState } from "react";
import { Content, Inset, Layout, Surface } from "../../../demo-kit";

type PatternKind = "tab" | "stack" | "modal";
type CompareMode = "before" | "after";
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
    <>
      <Layout.DemoRoot demoId="nav-primitives" demoState={pattern}>
        <Content.Segmented label="遷移プリミティブの種類">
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
        </Content.Segmented>

        <Surface.Preview gap={"group"} className="preview-card">
          <Layout.Row gap={"atom"}>
            <strong data-salience="primary">{PATTERN_TITLE[pattern]}</strong>
            <span className="muted" data-salience="metadata">
              {status}
            </span>
          </Layout.Row>

          {pattern === "tab" ? (
            <TabPatternDemo activeTab={activeTab} onSelect={setActiveTab} />
          ) : null}
          {pattern === "stack" ? (
            <StackPatternDemo depth={stackDepth} onDepth={setStackDepth} />
          ) : null}
          {pattern === "modal" ? (
            <ModalPatternDemo open={modalOpen} onOpenChange={setModalOpen} />
          ) : null}
        </Surface.Preview>

        <Content.Caption salience="supporting">
          Tab・Stack・Modal を切り替え、それぞれの開き方と閉じ方を操作で確かめます。
        </Content.Caption>
      </Layout.DemoRoot>
      <NavigationCompareDemo />
    </>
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
    <Surface.Preview gap={"pair"} className="phone-frame">
      <Surface.Card inset={"group"} gap={"atom"} className="phone-body">
        <strong data-salience="primary">{activeTab} タブの画面</strong>
        <p data-salience="secondary">
          タブを切り替えても各タブ内の閲覧状態が独立して維持されます。並列なトップ階層は3〜5個に限定します。
        </p>
      </Surface.Card>
      <Inset.Pad className="phone-bottom" inset={"group"} gap={"atom"} row>
        {TABS.map((tab) => (
          <Surface.Button
            key={tab}
            type="button"
            className={activeTab === tab ? "cta-primary" : undefined}
            onClick={() => onSelect(tab)}
            aria-current={activeTab === tab ? "page" : undefined}
          >
            {tab}
          </Surface.Button>
        ))}
      </Inset.Pad>
    </Surface.Preview>
  );
}
function StackPatternDemo({ depth, onDepth }: { depth: number; onDepth: (depth: number) => void }) {
  return (
    <Surface.Preview gap={"group"} className="preview-card">
      <Layout.Row gap={"pair"}>
        <Surface.Button
          type="button"
          disabled={depth === 0}
          onClick={() => onDepth(Math.max(0, depth - 1))}
        >
          ← 戻る
        </Surface.Button>
        <strong data-salience="primary">{STACK_TITLES[depth]}</strong>
        <Surface.Button
          type="button"
          disabled={depth === STACK_MAX_DEPTH}
          className={depth === STACK_MAX_DEPTH ? undefined : "cta-primary"}
          onClick={() => onDepth(Math.min(STACK_MAX_DEPTH, depth + 1))}
        >
          詳細へ →
        </Surface.Button>
      </Layout.Row>
      <p className="muted" data-salience="secondary">
        パンくず: {STACK_TITLES.slice(0, depth + 1).join(" > ")}
      </p>
      <p data-salience="supporting">
        横スライドの戻ると一対一で対応し、親子関係が空間的に理解できます。
      </p>
    </Surface.Preview>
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
    <Surface.Preview gap={"pair"} className="phone-frame">
      <Surface.Card inset={"group"} gap={"atom"} className="phone-body">
        <p data-salience="secondary">
          通常の閲覧から一時的に離脱し、「新規投稿」「フィルタ設定」など完了・キャンセルで閉じるタスクを隔離します。
        </p>
        <Surface.PrimaryButton
          ref={triggerRef}
          aria-expanded={open}
          aria-haspopup="dialog"
          onClick={() => onOpenChange(true)}
        >
          新規作成モーダルを開く
        </Surface.PrimaryButton>
        {open ? (
          <p className="muted" data-salience="metadata">
            シート表示中（親画面で待機）
          </p>
        ) : null}
      </Surface.Card>
      {open ? (
        <Surface.Card
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-primitive-title"
          inset={"group"}
          gap={"pair"}
          as="section"
          className="sheet"
        >
          <Layout.Row className="nav-modal-bar" gap={"atom"}>
            <Surface.Button ref={cancelRef} type="button" onClick={closeModal}>
              キャンセル
            </Surface.Button>
            <Surface.PrimaryButton onClick={closeModal}>保存</Surface.PrimaryButton>
          </Layout.Row>
          <strong id="modal-primitive-title" data-salience="primary">
            新規タスク作成
          </strong>
          <p data-salience="supporting">
            完了か破棄の二択で閉じるため、元の画面状態が壊れません。モーダルの上に別モーダルを重ねません。Escape
            で閉じ、フォーカスは開くボタンへ戻ります。
          </p>
        </Surface.Card>
      ) : null}
    </Surface.Preview>
  );
}
const BEFORE_ISSUES = ["現在地が不明", "タブバー消失", "戻る挙動が不一致"] as const;
const AFTER_OK = ["現在地が常に見える", "戻る方向が一貫", "モーダルは最大1層"] as const;
function NavigationCompareDemo() {
  const [mode, setMode] = useState<CompareMode>("before");
  const isAfter = mode === "after";
  return (
    <Layout.DemoRoot demoId="nav-compare" demoState={mode}>
      <Content.Caption salience="secondary">
        次に、実務で頻発する「ハンバーガー＋多重モーダル」の迷子設計（Before）と、役割を整理した構造（After）を比較します。
      </Content.Caption>
      <Content.Segmented label="ナビゲーション構造の比較">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => setMode("before")}
        >
          Before（迷子構造）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => setMode("after")}
        >
          After（役割分離）
        </button>
      </Content.Segmented>

      <Surface.Preview
        data-spacing-exempt={isAfter ? undefined : "before-demo"}
        gap={"group"}
        className="preview-card"
      >
        <p className={isAfter ? "text-accent" : "text-danger"} data-salience="primary">
          {isAfter
            ? "After: フラットな Tab + Stack + 単層 Modal"
            : "Before: ハンバーガー + 多重モーダルの迷子構造"}
        </p>

        {!isAfter ? (
          <>
            <Layout.Row gap={"atom"}>
              <span className="muted" data-salience="secondary">
                ≡ メニュー（9項目隠蔽）
              </span>
              <span className="text-danger" data-salience="primary">
                ✕ モーダル3階層目
              </span>
            </Layout.Row>
            <p data-salience="secondary">
              「設定」をハンバーガーに隠し、「プラン変更」をシート表示、さらに「支払い方法」を別モーダルで開いた状態。×
              を押すと最初に戻るのか1つ戻るのか予測できません。
            </p>
            <Layout.Row gap={"atom"}>
              {BEFORE_ISSUES.map((issue) => (
                <span key={issue} className="danger-soft" data-salience="metadata">
                  {issue}
                </span>
              ))}
            </Layout.Row>
          </>
        ) : (
          <>
            <Layout.Row gap={"atom"}>
              <span data-salience="primary">← アカウント / プラン設定</span>
              <span className="text-accent" data-salience="metadata">
                Stack 2階層目
              </span>
            </Layout.Row>
            <p data-salience="secondary">
              主要4機能を下部タブで常時可視化。詳細設定は Stack
              でプッシュ遷移し、カード追加など独立した入力完了タスクだけ単層 Modal
              で開く。ユーザーは常に「今どのタブの何階層目か」を把握できる。
            </p>
            <Layout.Row gap={"atom"}>
              {AFTER_OK.map((label) => (
                <Surface.Badge key={label} data-salience="metadata">
                  {label}
                </Surface.Badge>
              ))}
            </Layout.Row>
          </>
        )}
      </Surface.Preview>

      <Content.Caption salience="supporting">
        Before は主要機能がメニューとモーダルに埋もれ、After は Tab・Stack・Modal
        の役割を分けてウェイファインディングを保ちます。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
