import { useState } from "react";

type PatternKind = "tab" | "stack" | "modal";

const TABS = ["ホーム", "検索", "通知", "マイページ"] as const;
const STACK_TITLES = ["ホーム", "記事一覧", "記事詳細"];

export default function NavigationPrimitivesDemo() {
  const [pattern, setPattern] = useState<PatternKind>("tab");

  return (
    <div className="demo" data-demo-id="nav-primitives" data-demo-state={pattern}>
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

      <p className="demo-note" data-salience="supporting">
        Tab・Stack・Modal の役割をここで押さえたうえで、Before（迷子）と After（整理）の全体比較は
        nav-compare デモで確認できます。役割を混ぜると空間モデルが崩れます。
      </p>
    </div>
  );
}

function TabPatternDemo() {
  const [activeTab, setActiveTab] = useState<string>("ホーム");

  return (
    <div className="phone-frame" data-coupling="atom" data-inset="group">
      <div className="phone-body" data-coupling="pair" data-inset="group">
        <div data-layout="row" data-coupling="pair">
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
    <div className="preview-card" data-coupling="atom" data-inset="group">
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
          disabled={depth === 2}
          className={depth === 2 ? undefined : "cta-primary"}
          onClick={() => setDepth((value) => Math.min(2, value + 1))}
        >
          詳細へ →
        </button>
      </div>
      <p className="muted" data-salience="secondary">
        階層: {depth + 1} / 3 ・ パンくず: {STACK_TITLES.slice(0, depth + 1).join(" > ")}
      </p>
      <p data-salience="supporting">
        横スライドの戻ると一対一で対応し、親子関係が空間的に理解できます。
      </p>
    </div>
  );
}

function ModalPatternDemo() {
  const [open, setOpen] = useState(false);

  return (
    <div className="phone-frame" data-coupling="atom" data-inset="group">
      <div className="phone-body" data-coupling="pair" data-inset="group">
        <p data-salience="secondary">
          通常の閲覧から一時的に離脱し、「新規投稿」「フィルタ設定」など完了・キャンセルで閉じるタスクを隔離します。
        </p>
        {!open ? (
          <button type="button" className="cta-primary" onClick={() => setOpen(true)}>
            新規作成モーダルを開く
          </button>
        ) : (
          <p className="muted" data-salience="metadata">
            シート表示中（親画面で待機）
          </p>
        )}
      </div>
      {open ? (
        <div
          className="sheet"
          data-coupling="pair"
          data-inset="group"
          role="dialog"
          aria-label="新規タスク作成"
        >
          <div data-layout="row" data-coupling="pair">
            <button type="button" onClick={() => setOpen(false)}>
              キャンセル
            </button>
            <strong data-salience="primary">新規タスク作成</strong>
            <button type="button" className="cta-primary" onClick={() => setOpen(false)}>
              保存
            </button>
          </div>
          <p data-salience="supporting">
            完了か破棄の二択で閉じるため、元の画面状態が壊れません。モーダルの上に別モーダルを重ねません。
          </p>
        </div>
      ) : null}
    </div>
  );
}