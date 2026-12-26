import { useState } from "react";

type DemoMode = "before" | "after";

const BEFORE_ISSUES = ["現在地が不明", "タブバー消失", "戻る挙動が不一致"] as const;
const AFTER_OK = ["現在地が常に見える", "戻る方向が一貫", "モーダルは最大1層"] as const;

export default function NavigationCompareDemo() {
  const [mode, setMode] = useState<DemoMode>("before");
  const isAfter = mode === "after";

  return (
    <div className="demo" data-demo-id="nav-compare" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="pair"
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
        data-coupling="atom"
        data-inset="group"
        data-spacing-exempt={isAfter ? undefined : "before-demo"}
      >
        <p
          className={isAfter ? "text-accent" : "text-danger"}
          data-salience="primary"
        >
          {isAfter
            ? "After: フラットな Tab + Stack + 単層 Modal"
            : "Before: ハンバーガー + 多重モーダルの迷子構造"}
        </p>

        {!isAfter ? (
          <>
            <div data-layout="row" data-coupling="pair">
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
            <div data-layout="row" data-coupling="pair">
              {BEFORE_ISSUES.map((issue) => (
                <span key={issue} className="danger-soft" data-salience="metadata">
                  {issue}
                </span>
              ))}
            </div>
          </>
        ) : (
          <>
            <div data-layout="row" data-coupling="pair">
              <span data-salience="primary">← アカウント / プラン設定</span>
              <span className="text-accent" data-salience="metadata">
                Stack 2階層目
              </span>
            </div>
            <p data-salience="secondary">
              主要4機能を下部タブで常時可視化。詳細設定は Stack でプッシュし、カード追加など独立した入力タスクだけ単層
              Modal で開きます。ユーザーは「今どのタブの何階層目か」を把握できます。
            </p>
            <div data-layout="row" data-coupling="pair">
              {AFTER_OK.map((label) => (
                <span key={label} className="badge" data-salience="metadata">
                  {label}
                </span>
              ))}
            </div>
            <div className="phone-bottom" data-layout="row" data-coupling="pair" data-inset="group">
              {["ホーム", "検索", "通知", "マイページ"].map((tab) => (
                <button key={tab} type="button" aria-current={tab === "マイページ" ? "page" : undefined}>
                  {tab}
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      <p className="demo-note" data-salience="supporting">
        Before は主要機能がメニューとモーダルに埋もれ、After は Tab・Stack・Modal の役割を分けてウェイファインディングを保ちます。
      </p>
    </div>
  );
}