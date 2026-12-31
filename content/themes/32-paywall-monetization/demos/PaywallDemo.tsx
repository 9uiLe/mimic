import { type ReactNode, useEffect, useId, useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

type DemoMode = "before" | "after";
const MAZE = [
  { title: "本当に解約しますか？", stay: "続ける", leave: "解約手続きへ" },
  {
    title: "特別オファー：3か月50%オフにしませんか？",
    stay: "オファーを受け取る",
    leave: "それでも解約する",
  },
  {
    title: "解約すると保存したレシピが使えなくなります",
    stay: "やっぱり続ける",
    leave: "理解したうえで進む",
  },
  { title: "一時停止という方法もあります", stay: "一時停止する", leave: "解約を続ける" },
  { title: "最後の確認です", stay: "会員を続ける", leave: "解約を確定する" },
];
export default function PaywallDemo() {
  const [mode, setMode] = useState<DemoMode>("before");
  const panelBase = useId();
  return (
    <Layout.DemoRoot demoId="paywall-trial" demoState={mode}>
      <Content.Segmented label="ペイウォールの Before / After">
        <button
          type="button"
          role="tab"
          id={`${panelBase}-tab-before`}
          aria-controls={`${panelBase}-panel-before`}
          aria-selected={mode === "before"}
          onClick={() => setMode("before")}
        >
          Before（あいまい・迷路）
        </button>
        <button
          type="button"
          role="tab"
          id={`${panelBase}-tab-after`}
          aria-controls={`${panelBase}-panel-after`}
          aria-selected={mode === "after"}
          onClick={() => setMode("after")}
        >
          After（透明・正直）
        </button>
      </Content.Segmented>

      <TabPanel
        id={`${panelBase}-panel-before`}
        labelledBy={`${panelBase}-tab-before`}
        active={mode === "before"}
      >
        <PaywallPanel variant="before" key="before-panel" />
      </TabPanel>
      <TabPanel
        id={`${panelBase}-panel-after`}
        labelledBy={`${panelBase}-tab-after`}
        active={mode === "after"}
      >
        <PaywallPanel variant="after" key="after-panel" />
      </TabPanel>

      <Content.Caption salience="supporting">
        価格は説明用の例です。Before は解約迷路、After は請求タイムラインと1回の確認で解約できます。
      </Content.Caption>

      <Content.Caption salience="supporting">
        レシピアプリのプレミアム登録を例にします。Before
        では「サブスクリプションを管理」から解約迷路に入れます。After
        では「プランを管理」から一時停止と解約を選べます。価格は説明用の例です。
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
function PaywallPanel({ variant }: { variant: DemoMode }) {
  const before = variant === "before";
  const exempt = before ? "before-demo" : undefined;
  const [step, setStep] = useState(0);
  const [log, setLog] = useState("");
  const [plan, setPlan] = useState<"year" | "month">("year");
  // biome-ignore lint/correctness/useExhaustiveDependencies: reset paywall maze when Before/After changes
  useEffect(() => {
    setStep(0);
    setLog("");
    setPlan("year");
  }, [before]);
  const mazeStep = MAZE[Math.min(step, MAZE.length) - 1];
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
          Before：条件があいまいなトライアルと、隠れた解約迷路
        </p>
        {step === 0 && (
          <>
            <p data-salience="focal">今すぐ無料でアンロック</p>
            <p data-salience="secondary">すべての機能を使えます。※詳細は利用規約をご覧ください。</p>
            <Surface.PrimaryButton
              onClick={() =>
                setLog("開始しました。いつ、いくら請求されるかは画面に書かれていません。")
              }
            >
              無料で始める
            </Surface.PrimaryButton>
            <Surface.Button
              type="button"
              data-salience="metadata"
              onClick={() => {
                setStep(1);
                setLog("");
              }}
              className="paywall-manage-hidden"
              tone="flat"
            >
              サブスクリプションを管理
            </Surface.Button>
          </>
        )}
        {step >= 1 && step <= 5 && mazeStep ? (
          <>
            <p data-salience="metadata">解約ステップ {step} / 5</p>
            <p data-salience="primary">{mazeStep.title}</p>
            <Layout.Row gap={"atom"}>
              <Surface.PrimaryButton
                onClick={() => {
                  setStep(0);
                  setLog("引き止めに応じて、解約をやめました。");
                }}
              >
                {mazeStep.stay}
              </Surface.PrimaryButton>
              <Surface.Button
                type="button"
                data-salience="metadata"
                onClick={() => {
                  if (step === 5) {
                    setStep(6);
                    setLog("5画面を通過して、ようやく解約できました。");
                  } else {
                    setStep(step + 1);
                  }
                }}
                className="paywall-leave-weak"
                tone="secondary"
              >
                {mazeStep.leave}
              </Surface.Button>
            </Layout.Row>
          </>
        ) : null}
        {step === 6 ? (
          <Surface.Button
            type="button"
            onClick={() => {
              setStep(0);
              setLog("");
            }}
            tone="secondary"
          >
            最初に戻る
          </Surface.Button>
        ) : null}
        {log ? (
          <Surface.Card
            data-salience="secondary"
            role="status"
            inset={"group"}
            as="p"
            className="status"
          >
            {log}
          </Surface.Card>
        ) : null}
        <p data-salience="metadata">
          問題点：更新条件が見えない、解約入口が小さい、引き止めが続き、ボタンの強さが逆転している。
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
        After：請求タイムラインと、正直な一時停止・解約
      </p>
      {step === 0 && (
        <>
          <p data-salience="focal">7日間無料で試す</p>
          <Layout.Row gap={"atom"}>
            <Surface.Button
              type="button"
              onClick={() => {
                setPlan("year");
                setLog((prev) =>
                  prev && plan === "year"
                    ? `${prev}（年額を再確認）`
                    : "年額プランを選択しました。",
                );
              }}
              tone="secondary"
            >
              年額 ¥4,800{plan === "year" ? "（選択中）" : ""}
            </Surface.Button>
            <Surface.Button
              type="button"
              onClick={() => {
                setPlan("month");
                setLog((prev) =>
                  prev && plan === "month"
                    ? `${prev}（月額を再確認）`
                    : "月額プランを選択しました。",
                );
              }}
              tone="secondary"
            >
              月額 ¥600{plan === "month" ? "（選択中）" : ""}
            </Surface.Button>
          </Layout.Row>
          <p data-salience="secondary">
            {plan === "year"
              ? "年額は月あたり ¥400。月額を12か月続けるより ¥2,400 安い計算です。"
              : "月額はいつでもやめやすい代わりに、年額より月あたりの負担が大きくなります。"}
          </p>
          <ol className="trial-timeline" data-salience="secondary">
            <li>今日：無料で開始。請求はありません。</li>
            <li>5日目：無料期間の終了が近いことを通知します。</li>
            <li>7日目：{plan === "year" ? "年額 ¥4,800" : "月額 ¥600"} で自動更新されます。</li>
          </ol>
          <p data-salience="metadata">更新日前までに解約すれば請求されません。</p>
          <Layout.Row gap={"atom"}>
            <Surface.PrimaryButton
              onClick={() =>
                setLog((prev) =>
                  prev?.includes("開始")
                    ? `${prev}（条件をもう一度読みました）`
                    : "開始しました。7日目の更新日と金額を、始める前に確認できています。",
                )
              }
            >
              無料で始める
            </Surface.PrimaryButton>
            <Surface.Button
              type="button"
              onClick={() => {
                setStep(1);
                setLog("");
              }}
              tone="secondary"
            >
              プランを管理
            </Surface.Button>
          </Layout.Row>
        </>
      )}
      {step === 1 && (
        <>
          <p data-salience="primary">プランの管理</p>
          <p data-salience="secondary">
            現在：無料トライアル中。7日目に自動更新されます。ここまでの操作で料金は発生していません。
          </p>
          <Layout.Row gap={"atom"}>
            <Surface.Button
              type="button"
              onClick={() =>
                setLog(
                  "1か月一時停止しました。保存したデータはそのまま残り、期間後に再開できます。",
                )
              }
              tone="secondary"
            >
              1か月一時停止
            </Surface.Button>
            <Surface.Button
              type="button"
              onClick={() => {
                setStep(2);
                setLog("");
              }}
              tone="secondary"
            >
              解約する
            </Surface.Button>
          </Layout.Row>
          <Surface.Button
            type="button"
            onClick={() => {
              setStep(0);
              setLog("");
            }}
            tone="secondary"
          >
            戻る
          </Surface.Button>
        </>
      )}
      {step === 2 && (
        <>
          <p data-salience="primary">解約の確認</p>
          <ul data-salience="secondary">
            <li>無料期間の終了日までは、これまで通り使えます。</li>
            <li>終了後は無料プランに戻り、保存したレシピは閲覧できます。</li>
            <li>請求は発生しません。</li>
          </ul>
          <Layout.Row gap={"atom"}>
            <Surface.Button
              type="button"
              onClick={() => {
                setStep(1);
                setLog("");
              }}
              tone="secondary"
            >
              解約しない
            </Surface.Button>
            <Surface.PrimaryButton
              onClick={() => {
                setStep(3);
                setLog("確認1回で解約できました。終了日と、その後に何が残るかも分かっています。");
              }}
            >
              解約する
            </Surface.PrimaryButton>
          </Layout.Row>
        </>
      )}
      {step === 3 ? (
        <Surface.Button
          type="button"
          onClick={() => {
            setStep(0);
            setLog("");
          }}
          tone="secondary"
        >
          最初に戻る
        </Surface.Button>
      ) : null}
      {log ? (
        <Surface.Card
          data-salience="secondary"
          role="status"
          inset={"group"}
          as="p"
          className="status"
        >
          {log}
        </Surface.Card>
      ) : null}
      <p data-salience="metadata">
        改善点：請求タイムライン、同条件のプラン比較、一時停止と解約が同じ階層、確認1回で完了。
      </p>
    </Surface.Preview>
  );
}
