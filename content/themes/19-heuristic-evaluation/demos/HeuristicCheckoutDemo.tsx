import { useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

type DemoMode = "before" | "after";
export default function HeuristicCheckoutDemo() {
  const [mode, setMode] = useState<DemoMode>("before");
  const [fixStatus, setFixStatus] = useState(true);
  const [fixErrorPrev, setFixErrorPrev] = useState(true);
  const [fixRecognition, setFixRecognition] = useState(true);
  const [fixConsistency, setFixConsistency] = useState(true);
  const [actionNote, setActionNote] = useState<string | null>(null);
  const isAfter = mode === "after";
  const statusOn = isAfter && fixStatus;
  const errorPrevOn = isAfter && fixErrorPrev;
  const recognitionOn = isAfter && fixRecognition;
  const consistencyOn = isAfter && fixConsistency;
  const violationCount = isAfter
    ? 4 -
      ((statusOn ? 1 : 0) +
        (errorPrevOn ? 1 : 0) +
        (recognitionOn ? 1 : 0) +
        (consistencyOn ? 1 : 0))
    : 4;
  const scoreLabel = isAfter ? `改善 ${4 - violationCount} / 4 原則` : "違反 4 / 4 原則";
  return (
    <Layout.DemoRoot demoId="heuristic-checkout" demoState={mode}>
      <Content.Segmented label="ヒューリスティックデモの表示切替">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => {
            setMode("before");
            setActionNote(null);
          }}
        >
          Before（4原則に違反）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => {
            setMode("after");
            setActionNote(null);
          }}
        >
          After（原則に沿って修正）
        </button>
      </Content.Segmented>
      {isAfter ? (
        <Surface.Fieldset gap={"pair"} inset={"group"}>
          <legend>After で個別に原則をオン・オフ</legend>
          <Layout.Row gap={"atom"}>
            <Content.Switch
              label="#1 システム状態の視認性（進捗と保存状態を表示）"
              checked={fixStatus}
              onChange={(checked) => setFixStatus(checked)}
            ></Content.Switch>
            <Content.Switch
              label="#6 記憶より再認（登録済み住所を候補表示）"
              checked={fixRecognition}
              onChange={(checked) => setFixRecognition(checked)}
            ></Content.Switch>
            <Content.Switch
              label="#5 エラーの防止（危険な解約ボタンを分離）"
              checked={fixErrorPrev}
              onChange={(checked) => setFixErrorPrev(checked)}
            ></Content.Switch>
            <Content.Switch
              label="#4 一貫性と標準（動詞ラベルを具体化）"
              checked={fixConsistency}
              onChange={(checked) => setFixConsistency(checked)}
            ></Content.Switch>
          </Layout.Row>
        </Surface.Fieldset>
      ) : null}
      <Surface.Preview
        data-spacing-exempt={mode === "before" ? "before-demo" : undefined}
        data-typography-exempt={mode === "before" ? "before-demo" : undefined}
        gap={"group"}
        className="a11y-panel"
      >
        <Content.Caption className="demo-kicker">
          定期便の配送先変更 ·{" "}
          <span className={violationCount === 0 ? "text-success" : "text-danger"}>
            {scoreLabel}
          </span>
        </Content.Caption>
        {statusOn ? (
          <Surface.Card inset={"pair"} as="p" className="status">
            ステップ 2 / 3：お届け先の確認（自動保存済み）
          </Surface.Card>
        ) : (
          <p className="text-danger">
            違反 #1（状態の視認性）：今どこにいて、あと何ステップあるか分からない。
          </p>
        )}
        <p data-salience="primary">お届け先住所</p>
        {recognitionOn ? (
          <ul>
            <li>自宅（登録済み）：東京都渋谷区〇〇 1-2-3</li>
            <li>実家：神奈川県横浜市…</li>
          </ul>
        ) : (
          <p className="text-danger">
            違反 #6（記憶より再認）：登録済み住所を見せず、郵便番号・番地を毎回手入力させている。
          </p>
        )}
        {!consistencyOn ? (
          <p className="text-danger">
            違反 #4（一貫性と標準）：他画面では「保存する」なのにここだけ「実行」と曖昧なラベル。
          </p>
        ) : null}
        <Layout.Row gap={"pair"}>
          <Surface.PrimaryButton
            onClick={() =>
              setActionNote(
                consistencyOn
                  ? "住所変更を保存しました（デモ）。ラベルと確認が一貫しています。"
                  : "「実行」を押しましたが、何が確定したか分かりにくい状態です（デモ）。",
              )
            }
          >
            {consistencyOn ? "この住所に変更を保存する" : "実行"}
          </Surface.PrimaryButton>
          <Surface.Button
            type="button"
            onClick={() => setActionNote("変更を破棄して前の画面に戻ります（デモ）。")}
            tone="secondary"
          >
            キャンセル（変更しない）
          </Surface.Button>
        </Layout.Row>
        {errorPrevOn ? (
          <Content.Caption className="muted">
            危険な「即時解約」は設定の別画面に分離されています。
          </Content.Caption>
        ) : (
          <>
            <p className="text-danger">
              違反
              #5（エラーの防止）：よく押す保存ボタンのすぐ下に危険な「即時解約」が並んでいます。
            </p>
            <Surface.Button
              type="button"
              onClick={() =>
                setActionNote(
                  "即時解約をタップしました。確認なしで定期便が終了する危険な配置です（デモ）。",
                )
              }
              className="text-danger"
              tone="flat"
            >
              定期便を即時解約
            </Surface.Button>
          </>
        )}
        {actionNote ? (
          <Content.Caption role="status" aria-live="polite">
            {actionNote}
          </Content.Caption>
        ) : null}
      </Surface.Preview>
      <Content.Caption salience="supporting">
        Before では4つの原則違反が重なっています。After
        に切り替え、各トグルをオン・オフして「どの原則を直すと画面の安心感がどう変わるか」を確認してください。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
