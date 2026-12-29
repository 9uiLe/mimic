import { type ReactNode, useEffect, useId, useState } from "react";

type DemoMode = "before" | "after";

export default function ConsentDemo() {
  const [mode, setMode] = useState<DemoMode>("before");
  const panelBase = useId();

  return (
    <div className="demo" data-demo-id="consent-trial" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="無料トライアル同意画面の Before / After"
      >
        <button
          type="button"
          role="tab"
          id={`${panelBase}-tab-before`}
          aria-controls={`${panelBase}-panel-before`}
          aria-selected={mode === "before"}
          onClick={() => setMode("before")}
        >
          Before（ダークパターン）
        </button>
        <button
          type="button"
          role="tab"
          id={`${panelBase}-tab-after`}
          aria-controls={`${panelBase}-panel-after`}
          aria-selected={mode === "after"}
          onClick={() => setMode("after")}
        >
          After（倫理的ナッジ）
        </button>
      </div>

      <TabPanel
        id={`${panelBase}-panel-before`}
        labelledBy={`${panelBase}-tab-before`}
        active={mode === "before"}
      >
        <ConsentPanel variant="before" />
      </TabPanel>
      <TabPanel
        id={`${panelBase}-panel-after`}
        labelledBy={`${panelBase}-tab-after`}
        active={mode === "after"}
      >
        <ConsentPanel variant="after" />
      </TabPanel>

      <p className="demo-note" data-salience="supporting">
        ボタンやチェックを押して、事前同意・コンファームシェイミングと、対等な選択の差を比べてください。
      </p>

      <p className="demo-note" data-salience="supporting">
        無料トライアル登録の画面です。Before と After
        を切り替え、ボタンやチェックを実際に押して、それぞれの選択がどう扱われるかを比べてください。
      </p>
    </div>
  );
}

function TabPanel({
  id,
  labelledBy,
  active,
  children,
}: {
  id: string;
  labelledBy: string;
  active: boolean;
  children: ReactNode;
}) {
  return (
    <div
      role="tabpanel"
      id={id}
      aria-labelledby={labelledBy}
      hidden={!active}
      inert={!active ? true : undefined}
      aria-hidden={!active}
    >
      {children}
    </div>
  );
}

function ConsentPanel({ variant }: { variant: DemoMode }) {
  const before = variant === "before";
  const exempt = before ? "before-demo" : undefined;
  const [darkOptIn, setDarkOptIn] = useState(true);
  const [darkResult, setDarkResult] = useState("");
  const [ethical, setEthical] = useState<"none" | "yes" | "no">("none");
  const [reminder, setReminder] = useState(true);

  // biome-ignore lint/correctness/useExhaustiveDependencies: reset interactive state when Before/After changes
  useEffect(() => {
    setDarkOptIn(true);
    setDarkResult("");
    setEthical("none");
    setReminder(true);
  }, [before]);

  if (before) {
    return (
      <article
        className="plan-card"
        data-demo-panel="before"
        data-coupling="pair"
        data-inset="group"
        data-spacing-exempt={exempt}
        data-typography-exempt={exempt}
        data-crap-exempt={exempt}
      >
        <p className="text-danger" data-salience="metadata">
          Before：ダークパターン
        </p>
        <p data-salience="primary">プレミアムを7日間無料で試す</p>
        <p data-salience="secondary">限定オファー。今だけ特別価格でご案内します。</p>
        <label className="toggle">
          <input
            type="checkbox"
            checked={darkOptIn}
            onChange={(event) => setDarkOptIn(event.target.checked)}
          />
          パートナー企業からのお得な情報メールを受け取る（初期状態でチェック済み）
        </label>
        <button
          type="button"
          className="cta-primary"
          onClick={() =>
            setDarkResult(
              darkOptIn
                ? "登録しました。メール配信にも同意した状態になっています（本人は気づいていない可能性が高い）。"
                : "登録しました。メール配信はオフです。",
            )
          }
        >
          無料で始める
        </button>
        <button
          type="button"
          className="cta-flat shame-link"
          data-salience="metadata"
          onClick={() =>
            setDarkResult(
              "閉じました。ただし「損してもいい」と自分で宣言させられた感覚が残ります。",
            )
          }
        >
          損してもいいので閉じる
        </button>
        {darkResult ? (
          <p className="status" data-inset="group" data-salience="secondary" role="status">
            {darkResult}
          </p>
        ) : null}
        <p data-salience="metadata">
          問題点：同意が事前にチェックされている（既定値の悪用）、拒否の選択肢が小さく目立たないリンクになっている（視覚的干渉）、拒否の文言が利用者を恥じさせる（コンファームシェイミング）。
        </p>
      </article>
    );
  }

  return (
    <article
      className="plan-card"
      data-demo-panel="after"
      data-coupling="pair"
      data-inset="group"
      data-crap-scope=""
    >
      <p className="text-accent" data-salience="metadata">
        After：倫理的なナッジ
      </p>
      <p data-salience="primary">プレミアムを7日間無料で試す</p>
      <p data-salience="secondary">
        無料期間は今日から7日間。終了の2日前にお知らせします。期間中に解約すれば料金はかかりません。
      </p>
      <p data-salience="primary">パートナー企業からの情報メールを受け取りますか？</p>
      <div data-layout="row" data-coupling="atom">
        <button
          type="button"
          className="cta-secondary"
          aria-pressed={ethical === "yes"}
          onClick={() => setEthical((current) => (current === "yes" ? "none" : "yes"))}
        >
          受け取る{ethical === "yes" ? "（選択中）" : ""}
        </button>
        <button
          type="button"
          className="cta-secondary"
          aria-pressed={ethical === "no"}
          onClick={() => setEthical((current) => (current === "no" ? "none" : "no"))}
        >
          受け取らない{ethical === "no" ? "（選択中）" : ""}
        </button>
      </div>
      <p data-salience="metadata">
        どちらも同じ見た目・同じ大きさです。初期状態は未選択で、選ばなくても登録できます。
      </p>
      <label className="toggle">
        <input
          type="checkbox"
          checked={reminder}
          onChange={(event) => setReminder(event.target.checked)}
        />
        無料期間が終わる2日前に、自分宛てにリマインドを送る（利用者のための既定値）
      </label>
      <div data-layout="row" data-coupling="atom">
        <button
          type="button"
          className="cta-primary"
          onClick={() =>
            setDarkResult(
              ethical === "none"
                ? "メール設定を選ばずに無料トライアルを開始しました。"
                : ethical === "yes"
                  ? "情報メールありで無料トライアルを開始しました。"
                  : "情報メールなしで無料トライアルを開始しました。",
            )
          }
        >
          無料で始める
        </button>
        <button
          type="button"
          className="cta-secondary"
          onClick={() => {
            setEthical("none");
            setDarkResult("今は見送ります。いつでも設定から再開できます。");
          }}
        >
          今はしない
        </button>
      </div>
      {darkResult ? (
        <p className="status" data-inset="group" data-salience="secondary" role="status">
          {darkResult}
        </p>
      ) : null}
      <p data-salience="metadata">
        改善点：選択は対等、拒否は中立、条件と日付は事前明示、既定値は利用者の利益向き。
      </p>
    </article>
  );
}
