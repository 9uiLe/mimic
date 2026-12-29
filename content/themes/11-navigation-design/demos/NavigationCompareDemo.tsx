import { useState } from "react";

type DemoMode = "before" | "after";

const BEFORE_ISSUES = ["現在地が不明", "タブバー消失", "戻る挙動が不一致"] as const;
const AFTER_OK = ["現在地が常に見える", "戻る方向が一貫", "モーダルは最大1層"] as const;
const AFTER_TABS = ["ホーム", "検索", "通知", "マイページ"] as const;

const AFTER_TAB_BODY: Record<(typeof AFTER_TABS)[number], string> = {
  ホーム: "今日のおすすめが並び、主要4機能の入口が常に下部タブで見えています。",
  検索: "キーワード検索画面。戻るとホームタブの一覧に戻ります。",
  通知: "未読のお知らせ一覧。タブを切り替えても他タブの閲覧位置は維持されます。",
  マイページ: "アカウント / プラン設定（Stack 2階層目）。詳細はプッシュ、編集だけ Modal です。",
};

export default function NavigationCompareDemo() {
  const [mode, setMode] = useState<DemoMode>("before");
  const [activeTab, setActiveTab] = useState<(typeof AFTER_TABS)[number]>("マイページ");
  const isAfter = mode === "after";

  return (
    <div className="demo" data-demo-id="nav-compare" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="ナビゲーション構造の比較"
      >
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
      </div>

      <div
        className="preview-card"
        data-coupling="group"
        data-inset="group"
        data-spacing-exempt={isAfter ? undefined : "before-demo"}
      >
        <p className={isAfter ? "text-accent" : "text-danger"} data-salience="primary">
          {isAfter
            ? "After: フラットな Tab + Stack + 単層 Modal"
            : "Before: ハンバーガー + 多重モーダルの迷子構造"}
        </p>

        {!isAfter ? (
          <>
            <div data-layout="row" data-coupling="atom">
              <span className="muted" data-salience="secondary">
                ≡ メニュー（9項目隠蔽）
              </span>
              <span className="text-danger" data-salience="primary">
                ✕ モーダル3階層目
              </span>
            </div>
            <p data-salience="secondary">
              「設定」をハンバーガーに隠し、「プラン変更」をシート表示、さらに「支払い方法」を別モーダルで開いた状態。×
              を押すと最初に戻るのか1つ戻るのか予測できません。
            </p>
            <div data-layout="row" data-coupling="atom">
              {BEFORE_ISSUES.map((issue) => (
                <span key={issue} className="danger-soft" data-salience="metadata">
                  {issue}
                </span>
              ))}
            </div>
          </>
        ) : (
          <>
            <div data-layout="row" data-coupling="atom">
              <span data-salience="primary">
                {activeTab === "マイページ" ? "← アカウント / プラン設定" : `${activeTab} タブ`}
              </span>
              <span className="text-accent" data-salience="metadata">
                {activeTab === "マイページ" ? "Stack 2階層目" : "Tab 並列"}
              </span>
            </div>
            <p data-salience="secondary">{AFTER_TAB_BODY[activeTab]}</p>
            <div data-layout="row" data-coupling="atom">
              {AFTER_OK.map((label) => (
                <span key={label} className="badge" data-salience="metadata">
                  {label}
                </span>
              ))}
            </div>
            <div className="phone-bottom" data-layout="row" data-coupling="pair" data-inset="group">
              {AFTER_TABS.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  className={activeTab === tab ? "cta-primary" : undefined}
                  aria-current={activeTab === tab ? "page" : undefined}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      <p className="demo-note" data-salience="supporting">
        Before は主要機能がメニューとモーダルに埋もれ、After は Tab・Stack・Modal
        の役割を分けてウェイファインディングを保ちます。
      </p>
    </div>
  );
}
