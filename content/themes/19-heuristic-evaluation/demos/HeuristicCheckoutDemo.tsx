import { useState } from "react";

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
    <div className="demo" data-demo-id="heuristic-checkout" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="ヒューリスティックデモの表示切替"
      >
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
      </div>
      {isAfter ? (
        <fieldset className="demo-vars" data-coupling="pair" data-inset="group">
          <legend>After で個別に原則をオン・オフ</legend>
          <div data-layout="row" data-coupling="atom">
            <label className="toggle">
              <input
                type="checkbox"
                role="switch"
                aria-checked={fixStatus}
                checked={fixStatus}
                onChange={(e) => setFixStatus(e.target.checked)}
              />
              #1 システム状態の視認性（進捗と保存状態を表示）
            </label>
            <label className="toggle">
              <input
                type="checkbox"
                role="switch"
                aria-checked={fixRecognition}
                checked={fixRecognition}
                onChange={(e) => setFixRecognition(e.target.checked)}
              />
              #6 記憶より再認（登録済み住所を候補表示）
            </label>
            <label className="toggle">
              <input
                type="checkbox"
                role="switch"
                aria-checked={fixErrorPrev}
                checked={fixErrorPrev}
                onChange={(e) => setFixErrorPrev(e.target.checked)}
              />
              #5 エラーの防止（危険な解約ボタンを分離）
            </label>
            <label className="toggle">
              <input
                type="checkbox"
                role="switch"
                aria-checked={fixConsistency}
                checked={fixConsistency}
                onChange={(e) => setFixConsistency(e.target.checked)}
              />
              #4 一貫性と標準（動詞ラベルを具体化）
            </label>
          </div>
        </fieldset>
      ) : null}
      <div
        className="a11y-panel"
        data-coupling="group"
        data-inset="group"
        data-spacing-exempt={mode === "before" ? "before-demo" : undefined}
        data-typography-exempt={mode === "before" ? "before-demo" : undefined}
      >
        <p className="demo-kicker">
          定期便の配送先変更 ·{" "}
          <span className={violationCount === 0 ? "text-success" : "text-danger"}>
            {scoreLabel}
          </span>
        </p>
        {statusOn ? (
          <p className="status" data-inset="pair">
            ステップ 2 / 3：お届け先の確認（自動保存済み）
          </p>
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
        <div data-layout="row" data-coupling="pair">
          <button
            type="button"
            className="cta-primary"
            onClick={() =>
              setActionNote(
                consistencyOn
                  ? "住所変更を保存しました（デモ）。ラベルと確認が一貫しています。"
                  : "「実行」を押しましたが、何が確定したか分かりにくい状態です（デモ）。",
              )
            }
          >
            {consistencyOn ? "この住所に変更を保存する" : "実行"}
          </button>
          <button
            type="button"
            className="cta-secondary"
            onClick={() => setActionNote("変更を破棄して前の画面に戻ります（デモ）。")}
          >
            キャンセル（変更しない）
          </button>
        </div>
        {errorPrevOn ? (
          <p className="demo-note muted">危険な「即時解約」は設定の別画面に分離されています。</p>
        ) : (
          <>
            <p className="text-danger">
              違反
              #5（エラーの防止）：よく押す保存ボタンのすぐ下に危険な「即時解約」が並んでいます。
            </p>
            <button
              type="button"
              className="cta-flat text-danger"
              onClick={() =>
                setActionNote(
                  "即時解約をタップしました。確認なしで定期便が終了する危険な配置です（デモ）。",
                )
              }
            >
              定期便を即時解約
            </button>
          </>
        )}
        {actionNote ? (
          <p className="demo-note" role="status" aria-live="polite">
            {actionNote}
          </p>
        ) : null}
      </div>
      <p className="demo-note" data-salience="supporting">
        Before では4つの原則違反が重なっています。After
        に切り替え、各トグルをオン・オフして「どの原則を直すと画面の安心感がどう変わるか」を確認してください。
      </p>
    </div>
  );
}
