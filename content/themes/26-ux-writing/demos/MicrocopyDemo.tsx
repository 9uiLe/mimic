import { useEffect, useState } from "react";

type DemoMode = "before" | "after";
type Scenario = "dialog" | "error";

const SCENARIO_LABELS = {
  dialog: "確認ダイアログ",
  error: "エラー回復",
} satisfies Record<Scenario, string>;

const SCENARIO_TABS = ["dialog", "error"] as const satisfies readonly Scenario[];

const MODE_LABELS = {
  before: "Before: システム都合",
  after: "After: ユーザー起点",
} satisfies Record<DemoMode, string>;

const DEFAULT_FEEDBACK = "ボタンを押して判断のしやすさを確認";

export default function MicrocopyDemo() {
  const [mode, setMode] = useState<DemoMode>("after");
  const [scenario, setScenario] = useState<Scenario>("dialog");
  const [lastAction, setLastAction] = useState(DEFAULT_FEEDBACK);

  // biome-ignore lint/correctness/useExhaustiveDependencies: reset demo feedback when switching modes or scenarios
  useEffect(() => {
    setLastAction(DEFAULT_FEEDBACK);
  }, [mode, scenario]);

  const isBefore = mode === "before";

  return (
    <div className="demo" data-demo-id="microcopy" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="マイクロコピーのシナリオ"
      >
        {SCENARIO_TABS.map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={scenario === key}
            onClick={() => setScenario(key)}
          >
            {SCENARIO_LABELS[key]}
          </button>
        ))}
      </div>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="マイクロコピーの品質"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => setMode("before")}
        >
          {MODE_LABELS.before}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => setMode("after")}
        >
          {MODE_LABELS.after}
        </button>
      </div>

      {scenario === "dialog" ? (
        <div
          className="uxwriting-panel"
          data-coupling="group"
          data-inset="group"
          data-typography-exempt={isBefore ? "before-demo" : undefined}
          data-spacing-exempt={isBefore ? "before-demo" : undefined}
        >
          <h3 className="uxwriting-title" data-salience={isBefore ? "primary" : "primary"}>
            {isBefore ? "確認" : "下書きを削除しますか？"}
          </h3>
          <p className="uxwriting-body" data-salience="secondary">
            {isBefore
              ? "編集を終了しますか？変更は保存されません。よろしいですか？"
              : "入力中のメモは完全に削除され、元に戻せません。"}
          </p>
          <div className="uxwriting-actions" data-layout="row" data-coupling="pair">
            <button
              type="button"
              className="cta-secondary uxwriting-btn"
              onClick={() =>
                setLastAction(
                  isBefore
                    ? "「キャンセル」を押した：終了のキャンセル？削除のキャンセル？と一瞬迷う"
                    : "「編集を続ける」を押した：結果が一目で分かり、迷わず戻れる",
                )
              }
            >
              {isBefore ? "キャンセル" : "編集を続ける"}
            </button>
            <button
              type="button"
              className={isBefore ? "cta-primary uxwriting-btn" : "cta-danger uxwriting-btn"}
              onClick={() =>
                setLastAction(
                  isBefore
                    ? "「OK」を押した：本文を最後まで読まないと何が起きるか分からず誤操作しやすい"
                    : "「下書きを削除」を押した：破壊的操作が動詞で明示され、誤タップを防げる",
                )
              }
            >
              {isBefore ? "OK" : "下書きを削除"}
            </button>
          </div>
        </div>
      ) : (
        <div className="uxwriting-panel" data-coupling="group" data-inset="group">
          <div
            className="uxwriting-error"
            data-inset="pair"
            data-typography-exempt={isBefore ? "before-demo" : undefined}
            data-spacing-exempt={isBefore ? "before-demo" : undefined}
          >
            <p className="uxwriting-error-title" data-salience="primary">
              {isBefore
                ? "エラーコード 4003: 不正なリクエスト"
                : "画像をアップロードできませんでした"}
            </p>
            <p className="uxwriting-error-detail" data-salience="secondary">
              {isBefore
                ? "INVALID_PAYLOAD_SIZE_EXCEEDED。システムエラーが発生しました。時間を置いてお試しください。"
                : "ファイルサイズが 10MB を超えています（現在 14.2MB）。別の画像を選ぶか、自動で圧縮して再送信してください。"}
            </p>
          </div>
          <div className="uxwriting-actions" data-layout="row" data-coupling="pair">
            {isBefore ? (
              <button
                type="button"
                className="cta-secondary uxwriting-btn"
                onClick={() =>
                  setLastAction(
                    "「閉じる」しかない：原因が分からず、同じ画像をもう一度選んで再失敗する",
                  )
                }
              >
                閉じる
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="cta-primary uxwriting-btn"
                  onClick={() =>
                    setLastAction(
                      "「圧縮して再送信」：ユーザーに計算や別アプリでの加工を強いない回復導線",
                    )
                  }
                >
                  圧縮して再送信
                </button>
                <button
                  type="button"
                  className="cta-secondary uxwriting-btn"
                  onClick={() =>
                    setLastAction("「別の画像を選ぶ」：状況を理解した上で代替手段へ1タップで進める")
                  }
                >
                  別の画像を選ぶ
                </button>
              </>
            )}
          </div>
        </div>
      )}

      <p className="demo-note" data-salience="supporting">
        フィードバック：{lastAction}
      </p>
      <p className="demo-note" data-salience="supporting">
        「確認ダイアログ」と「エラーメッセージ」それぞれの Before / After
        を切り替え、本文を読まずにボタンだけ見たときに結果が予測できるか試してみてください。
      </p>
    </div>
  );
}
