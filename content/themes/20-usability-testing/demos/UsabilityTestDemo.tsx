import { useState } from "react";

type DemoMode = "before" | "after";
type Panel = "task" | "log";

export default function UsabilityTestDemo() {
  const [mode, setMode] = useState<DemoMode>("before");
  const [panel, setPanel] = useState<Panel>("task");
  const before = mode === "before";

  return (
    <div className="demo" data-demo-id="usability-test" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="テスト設計の切替"
      >
        <button type="button" role="tab" aria-selected={before} onClick={() => setMode("before")}>
          Before（誘導尋問）
        </button>
        <button type="button" role="tab" aria-selected={!before} onClick={() => setMode("after")}>
          After（シナリオ観察）
        </button>
      </div>
      {before ? null : (
        <div
          className="segmented"
          data-layout="row"
          data-coupling="group"
          role="tablist"
          aria-label="記録パネル"
        >
          <button
            type="button"
            role="tab"
            aria-selected={panel === "task"}
            onClick={() => setPanel("task")}
          >
            1. タスク指示の言葉
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={panel === "log"}
            onClick={() => setPanel("log")}
          >
            2. 観察ログと結論
          </button>
        </div>
      )}
      <div
        className="a11y-panel"
        data-coupling="group"
        data-inset="group"
        data-spacing-exempt={before ? "before-demo" : undefined}
      >
        <p className="demo-kicker">検証対象：家計簿アプリの「固定費の自動登録」</p>
        {before ? (
          <>
            <p className="text-danger">
              ファシリテーター（NG）：「右上の自動ルールボタン、便利ですよね？」
            </p>
            <p className="demo-note">
              ボタン名を先に教え、同意を促すため発見性の検証が成立せず、お世辞回答が増えます。
            </p>
            <p className="muted">
              メモ：「すごく便利」「色をもっと緑に」→ 結論：好評なのでリリース。
            </p>
          </>
        ) : panel === "task" ? (
          <>
            <p className="text-success">非誘導タスク（良い例）</p>
            <p>
              毎月25日に引き落とされる家賃8万円を、毎回手入力しなくて済むように設定したいとします。普段の使い方で、声に出しながら操作してください。正解はありません。
            </p>
            <p className="demo-note">
              UI上のボタン名を口にしないため、本当に見つけられるかを検証できます。
            </p>
          </>
        ) : (
          <>
            <p className="text-success">観察ログ（事実と発話を分離）</p>
            <ul>
              <li>
                00:12 — 「＋支出を追加」をタップ。繰り返し項目を探してスクロール（見つからず）。
              </li>
              <li>00:34 — 「設定タブかな？」と発話し設定へ。</li>
              <li>00:51 — 「自動ルール」に気づかず断念。</li>
            </ul>
            <p className="demo-note">
              結論：支出追加フォーム内に「毎月繰り返す」トグルを置く情報設計修正へ（色変更ではない）。
            </p>
          </>
        )}
      </div>
      <p className="demo-note" data-salience="supporting">
        Before（誘導質問）と
        After（シナリオタスク）を切り替え、さらに「タスク指示」と「観察ログ」タブを見比べて、得られる発見の質がどう激変するか確認してください。
      </p>
    </div>
  );
}
