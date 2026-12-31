import { useEffect, useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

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
    <Layout.DemoRoot demoId="microcopy" demoState={mode}>
      <Content.Segmented label="マイクロコピーのシナリオ">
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
      </Content.Segmented>
      <Content.Segmented label="マイクロコピーの品質">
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
      </Content.Segmented>

      {scenario === "dialog" ? (
        <Surface.Preview
          data-typography-exempt={isBefore ? "before-demo" : undefined}
          data-spacing-exempt={isBefore ? "before-demo" : undefined}
          gap={"group"}
          className="uxwriting-panel"
        >
          <h3 className="uxwriting-title" data-salience={isBefore ? "primary" : "primary"}>
            {isBefore ? "確認" : "下書きを削除しますか？"}
          </h3>
          <p className="uxwriting-body" data-salience="secondary">
            {isBefore
              ? "編集を終了しますか？変更は保存されません。よろしいですか？"
              : "入力中のメモは完全に削除され、元に戻せません。"}
          </p>
          <Layout.Row className="uxwriting-actions" gap={"pair"}>
            <Surface.Button
              type="button"
              onClick={() =>
                setLastAction(
                  isBefore
                    ? "「キャンセル」を押した：終了のキャンセル？削除のキャンセル？と一瞬迷う"
                    : "「編集を続ける」を押した：結果が一目で分かり、迷わず戻れる",
                )
              }
              className="uxwriting-btn"
              tone="secondary"
            >
              {isBefore ? "キャンセル" : "編集を続ける"}
            </Surface.Button>
            <Surface.Button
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
            </Surface.Button>
          </Layout.Row>
        </Surface.Preview>
      ) : (
        <Surface.Preview gap={"group"} className="uxwriting-panel">
          <Surface.Card
            data-typography-exempt={isBefore ? "before-demo" : undefined}
            data-spacing-exempt={isBefore ? "before-demo" : undefined}
            inset={"pair"}
            className="uxwriting-error"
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
          </Surface.Card>
          <Layout.Row className="uxwriting-actions" gap={"pair"}>
            {isBefore ? (
              <Surface.Button
                type="button"
                onClick={() =>
                  setLastAction(
                    "「閉じる」しかない：原因が分からず、同じ画像をもう一度選んで再失敗する",
                  )
                }
                className="uxwriting-btn"
                tone="secondary"
              >
                閉じる
              </Surface.Button>
            ) : (
              <>
                <Surface.PrimaryButton
                  onClick={() =>
                    setLastAction(
                      "「圧縮して再送信」：ユーザーに計算や別アプリでの加工を強いない回復導線",
                    )
                  }
                  className="uxwriting-btn"
                >
                  圧縮して再送信
                </Surface.PrimaryButton>
                <Surface.Button
                  type="button"
                  onClick={() =>
                    setLastAction("「別の画像を選ぶ」：状況を理解した上で代替手段へ1タップで進める")
                  }
                  className="uxwriting-btn"
                  tone="secondary"
                >
                  別の画像を選ぶ
                </Surface.Button>
              </>
            )}
          </Layout.Row>
        </Surface.Preview>
      )}

      <Content.Caption salience="supporting">フィードバック：{lastAction}</Content.Caption>
      <Content.Caption salience="supporting">
        「確認ダイアログ」と「エラーメッセージ」それぞれの Before / After
        を切り替え、本文を読まずにボタンだけ見たときに結果が予測できるか試してみてください。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
