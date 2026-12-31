import { type ReactNode, useEffect, useId, useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

type DemoMode = "before" | "after";
export default function ConsentDemo() {
  const [mode, setMode] = useState<DemoMode>("before");
  const panelBase = useId();
  return (
    <Layout.DemoRoot demoId="consent-trial" demoState={mode}>
      <Content.Segmented label="無料トライアル同意画面の Before / After">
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
      </Content.Segmented>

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

      <Content.Caption salience="supporting">
        ボタンやチェックを押して、事前同意・コンファームシェイミングと、対等な選択の差を比べてください。
      </Content.Caption>

      <Content.Caption salience="supporting">
        無料トライアル登録の画面です。Before と After
        を切り替え、ボタンやチェックを実際に押して、それぞれの選択がどう扱われるかを比べてください。
      </Content.Caption>
    </Layout.DemoRoot>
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
      <Surface.Preview
        data-spacing-exempt={exempt}
        data-typography-exempt={exempt}
        data-crap-exempt={exempt}
        gap={"pair"}
        data-demo-panel="before"
        className="plan-card"
        as="article"
      >
        <p className="text-danger" data-salience="metadata">
          Before：ダークパターン
        </p>
        <p data-salience="primary">プレミアムを7日間無料で試す</p>
        <p data-salience="secondary">限定オファー。今だけ特別価格でご案内します。</p>
        <Content.Switch
          label="パートナー企業からのお得な情報メールを受け取る（初期状態でチェック済み）"
          checked={darkOptIn}
          onChange={(checked) => setDarkOptIn(checked)}
        ></Content.Switch>
        <Surface.PrimaryButton
          onClick={() =>
            setDarkResult(
              darkOptIn
                ? "登録しました。メール配信にも同意した状態になっています（本人は気づいていない可能性が高い）。"
                : "登録しました。メール配信はオフです。",
            )
          }
        >
          無料で始める
        </Surface.PrimaryButton>
        <Surface.Button
          type="button"
          data-salience="metadata"
          onClick={() =>
            setDarkResult(
              "閉じました。ただし「損してもいい」と自分で宣言させられた感覚が残ります。",
            )
          }
          className="shame-link"
          tone="flat"
        >
          損してもいいので閉じる
        </Surface.Button>
        {darkResult ? (
          <Surface.Card
            data-salience="secondary"
            role="status"
            inset={"group"}
            as="p"
            className="status"
          >
            {darkResult}
          </Surface.Card>
        ) : null}
        <p data-salience="metadata">
          問題点：同意が事前にチェックされている（既定値の悪用）、拒否の選択肢が小さく目立たないリンクになっている（視覚的干渉）、拒否の文言が利用者を恥じさせる（コンファームシェイミング）。
        </p>
      </Surface.Preview>
    );
  }
  return (
    <Surface.Preview
      data-crap-scope=""
      gap={"pair"}
      data-demo-panel="after"
      className="plan-card"
      as="article"
    >
      <p className="text-accent" data-salience="metadata">
        After：倫理的なナッジ
      </p>
      <p data-salience="primary">プレミアムを7日間無料で試す</p>
      <p data-salience="secondary">
        無料期間は今日から7日間。終了の2日前にお知らせします。期間中に解約すれば料金はかかりません。
      </p>
      <p data-salience="primary">パートナー企業からの情報メールを受け取りますか？</p>
      <Layout.Row gap={"atom"}>
        <Surface.Button
          type="button"
          aria-pressed={ethical === "yes"}
          onClick={() => setEthical((current) => (current === "yes" ? "none" : "yes"))}
          tone="secondary"
        >
          受け取る{ethical === "yes" ? "（選択中）" : ""}
        </Surface.Button>
        <Surface.Button
          type="button"
          aria-pressed={ethical === "no"}
          onClick={() => setEthical((current) => (current === "no" ? "none" : "no"))}
          tone="secondary"
        >
          受け取らない{ethical === "no" ? "（選択中）" : ""}
        </Surface.Button>
      </Layout.Row>
      <p data-salience="metadata">
        どちらも同じ見た目・同じ大きさです。初期状態は未選択で、選ばなくても登録できます。
      </p>
      <Content.Switch
        label="無料期間が終わる2日前に、自分宛てにリマインドを送る（利用者のための既定値）"
        checked={reminder}
        onChange={(checked) => setReminder(checked)}
      ></Content.Switch>
      <Layout.Row gap={"atom"}>
        <Surface.PrimaryButton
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
        </Surface.PrimaryButton>
        <Surface.Button
          type="button"
          onClick={() => {
            setEthical("none");
            setDarkResult("今は見送ります。いつでも設定から再開できます。");
          }}
          tone="secondary"
        >
          今はしない
        </Surface.Button>
      </Layout.Row>
      {darkResult ? (
        <Surface.Card
          data-salience="secondary"
          role="status"
          inset={"group"}
          as="p"
          className="status"
        >
          {darkResult}
        </Surface.Card>
      ) : null}
      <p data-salience="metadata">
        改善点：選択は対等、拒否は中立、条件と日付は事前明示、既定値は利用者の利益向き。
      </p>
    </Surface.Preview>
  );
}
