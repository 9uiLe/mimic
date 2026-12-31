import { type ReactNode, useState } from "react";
import { Content, Inset, Layout, Surface } from "../../../demo-kit";

type DemoMode = "before" | "after";
const SLIDE_COPY: {
  title: string;
  body: string;
}[] = [
  {
    title: "1. 起動直後に「通知を許可しますか？」が割り込み",
    body: "価値を体験する前に OS ダイアログが割り込み、「許可しない」を選ぶと以後のリマインド設計も破綻しやすく、ここでアプリを閉じる人が多い。",
  },
  {
    title: "2. 抽象的な機能紹介「AIが毎日をスマートに！」",
    body: "具体例や自分ごとの効果がなく、スキップできないスライドは連打で流されるだけで、結局アプリが何をしてくれるか伝わらない。",
  },
  {
    title: "3. まだ使ってもいないのにクラウド同期の説明",
    body: "データがなく比較対象もないのに同期・バックアップの話だけが先行し、「今の操作に必要か」が分からず認知負荷だけが増える。",
  },
  {
    title: "4. プレミアムプランの月額課金オファー",
    body: "無料でできることがまだ見えていない段階で課金を迫られ、「支払う理由」が腹落ちしないため離脱しやすい。",
  },
  {
    title: "5. 会員登録しないと1画面も触れないログイン壁",
    body: "価値を1秒も体験しないままメールアドレスとパスワードを求められ、大半の初回ユーザーがアプリを閉じます。",
  },
];
export default function OnboardingFlowDemo() {
  const [mode, setMode] = useState<DemoMode>("before");
  const [slide, setSlide] = useState(1);
  const [triedAction, setTriedAction] = useState(false);
  const [askedNotif, setAskedNotif] = useState(false);
  const [note, setNote] = useState(
    "Before と After を切り替え、初回起動の摩擦の違いをタップで確かめてください。",
  );
  const isAfter = mode === "after";
  const resetAfter = () => {
    setTriedAction(false);
    setAskedNotif(false);
    setNote("After をリセットしました。もう一度、価値先出しの流れを試せます。");
  };
  return (
    <Layout.DemoRoot demoId="onboarding-flow" demoState={mode}>
      <Content.Segmented label="オンボーディングの比較">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => {
            setMode("before");
            setSlide(1);
            setTriedAction(false);
            setAskedNotif(false);
            setNote("Before: スキップできないスライドを進めると、ログイン壁まで到達するだけです。");
          }}
        >
          Before（壁だらけ）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => {
            setMode("after");
            setSlide(1);
            setTriedAction(false);
            setAskedNotif(false);
            setNote("After: 登録なしでコア操作を体験し、必要な瞬間だけ権限を頼みます。");
          }}
        >
          After（価値先出し）
        </button>
      </Content.Segmented>

      <Panel isAfter={isAfter}>
        {!isAfter ? (
          <BeforePanel
            slide={slide}
            onAdvance={() => {
              setSlide((s) => {
                const next = s >= 5 ? 1 : s + 1;
                setNote(
                  next === 5
                    ? "最後のスライドはログイン壁です。まだ価値を体験していません。"
                    : `スライド ${next} / 5 へ進みました。スキップはできません。`,
                );
                return next;
              });
            }}
          />
        ) : (
          <AfterPanel
            triedAction={triedAction}
            askedNotif={askedNotif}
            onTry={() => {
              setTriedAction(true);
              setNote("コア操作を1回完了しました。ここが Aha Moment の設計ポイントです。");
            }}
            onEnableReminder={() => {
              setAskedNotif(true);
              setNote(
                "プリパーミッションで同意したあと、初めて OS の通知ダイアログを出す流れです。",
              );
            }}
            onReset={resetAfter}
          />
        )}
      </Panel>

      <Surface.Card
        data-salience="secondary"
        role="status"
        inset={"group"}
        as="p"
        className="status"
      >
        {note}
      </Surface.Card>
      <Content.Caption salience="supporting">
        Before は起動直後の権限・カルーセル・ログイン壁が連続します。After
        はホーム相当を即表示し、成功体験の直後だけ文脈付きで通知を提案します。
      </Content.Caption>

      <Content.Caption salience="supporting">
        「Before（典型的な離脱コース）」と「After（価値先出し＋文脈権限）」を実際にタップして、初回ユーザーの心理負荷の違いを体感してください。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
function Panel({ isAfter, children }: { isAfter: boolean; children: ReactNode }) {
  return (
    <Surface.Preview
      data-typography-exempt={isAfter ? undefined : "before-demo"}
      data-spacing-exempt={isAfter ? undefined : "before-demo"}
      gap={"cluster"}
      className="phone-frame"
    >
      <Surface.Card inset={"group"} gap={"group"} className="phone-body">
        <p className={isAfter ? "text-success" : "text-danger"} data-salience="supporting">
          {isAfter
            ? "After: 価値先出し（Value-First）＋ 文脈に応じた権限要求"
            : "Before: 5枚カルーセル ＋ 強制ログイン壁 ＋ 起動直後の権限ダイアログ"}
        </p>
        {children}
      </Surface.Card>
    </Surface.Preview>
  );
}
function BeforePanel({ slide, onAdvance }: { slide: number; onAdvance: () => void }) {
  const fallback = SLIDE_COPY[0] as {
    title: string;
    body: string;
  };
  const { title, body } = SLIDE_COPY[slide - 1] ?? fallback;
  return (
    <Layout.Stack gap={"pair"}>
      <Inset.Pad inset={"atom"} gap={"atom"} row>
        <span data-salience="metadata">機能紹介スライド {slide} / 5</span>
        <Surface.Badge data-salience="metadata" className="text-danger">
          スキップ不可
        </Surface.Badge>
      </Inset.Pad>
      <Inset.Pad inset={"group"} gap={"atom"}>
        <strong data-salience="primary">{title}</strong>
        <p data-salience="secondary">{body}</p>
      </Inset.Pad>
      <Surface.PrimaryButton onClick={onAdvance}>
        {slide < 5 ? `次へ（${slide}/5）` : "最初から見直す"}
      </Surface.PrimaryButton>
    </Layout.Stack>
  );
}
function AfterPanel({
  triedAction,
  askedNotif,
  onTry,
  onEnableReminder,
  onReset,
}: {
  triedAction: boolean;
  askedNotif: boolean;
  onTry: () => void;
  onEnableReminder: () => void;
  onReset: () => void;
}) {
  return (
    <Layout.Stack gap={"pair"}>
      <h3 data-salience="primary">起動即ホーム：まず1つ目のタスクを体験</h3>
      <p data-salience="secondary">
        カルーセルも会員登録壁も置かず、サンプル入りの実画面を即表示。「最初の成功体験（Aha
        Moment）」を作ってから必要な権限だけ頼みます。
      </p>
      {!triedAction ? (
        <Surface.PrimaryButton onClick={onTry}>
          今日の予定を1件追加してみる（登録不要）
        </Surface.PrimaryButton>
      ) : (
        <Inset.Pad inset={"group"} gap={"atom"}>
          <p className="text-success" data-salience="primary">
            ✓ 予定を追加しました！（Aha Moment 達成）
          </p>
          {!askedNotif ? (
            <>
              <p data-salience="secondary">
                「開始10分前にリマインドしますか？」—
                ユーザーが通知のメリットを理解した瞬間に初めてプリパーミッションを提示します。
              </p>
              <Layout.Row className="onboarding-reminder-actions">
                <Surface.PrimaryButton onClick={onEnableReminder}>
                  リマインドをONにする
                </Surface.PrimaryButton>
                <Surface.Button type="button" onClick={onReset}>
                  リセット
                </Surface.Button>
              </Layout.Row>
            </>
          ) : (
            <>
              <p data-salience="secondary">
                ここで初めて OS
                の通知許可ダイアログを表示。起動直後に出す場合と比べて許可率が大幅に上がります。
              </p>
              <Surface.Button type="button" onClick={onReset}>
                デモをリセット
              </Surface.Button>
            </>
          )}
        </Inset.Pad>
      )}
    </Layout.Stack>
  );
}
