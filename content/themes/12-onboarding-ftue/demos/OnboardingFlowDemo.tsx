import { useState, type ReactNode } from "react";

type DemoMode = "before" | "after";

const SLIDE_COPY: { title: string; body: string }[] = [
  {
    title: "1. 起動直後に「通知を許可しますか？」が割り込み",
    body: "ユーザーはまだこのアプリが自分に役立つか判断できていません。読まずに連打するか、この時点で離脱します。",
  },
  {
    title: "2. 抽象的な機能紹介「AIが毎日をスマートに！」",
    body: "ユーザーはまだこのアプリが自分に役立つか判断できていません。読まずに連打するか、この時点で離脱します。",
  },
  {
    title: "3. まだ使ってもいないのにクラウド同期の説明",
    body: "ユーザーはまだこのアプリが自分に役立つか判断できていません。読まずに連打するか、この時点で離脱します。",
  },
  {
    title: "4. プレミアムプランの月額課金オファー",
    body: "ユーザーはまだこのアプリが自分に役立つか判断できていません。読まずに連打するか、この時点で離脱します。",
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
    <div className="demo" data-demo-id="onboarding-flow" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="pair"
        role="tablist"
        aria-label="オンボーディングの比較"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => {
            setMode("before");
            setSlide(1);
            setTriedAction(false);
            setAskedNotif(false);
            setNote(
              "Before: スキップできないスライドを進めると、ログイン壁まで到達するだけです。",
            );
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
      </div>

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

      <p className="status" data-inset="group" data-salience="secondary" role="status">
        {note}
      </p>
      <p className="demo-note" data-salience="supporting">
        Before は起動直後の権限・カルーセル・ログイン壁が連続します。After
        はホーム相当を即表示し、成功体験の直後だけ文脈付きで通知を提案します。
      </p>
    </div>
  );
}

function Panel({ isAfter, children }: { isAfter: boolean; children: ReactNode }) {
  return (
    <div
      className="phone-frame"
      data-coupling="cluster"
      data-inset="group"
      data-typography-exempt={isAfter ? undefined : "before-demo"}
      data-spacing-exempt={isAfter ? undefined : "before-demo"}
    >
      <div className="phone-body" data-coupling="pair" data-inset="group">
        <p className={isAfter ? "text-success" : "text-danger"} data-salience="supporting">
          {isAfter
            ? "After: 価値先出し（Value-First）＋ 文脈に応じた権限要求"
            : "Before: 5枚カルーセル ＋ 強制ログイン壁 ＋ 起動直後の権限ダイアログ"}
        </p>
        {children}
      </div>
    </div>
  );
}

function BeforePanel({ slide, onAdvance }: { slide: number; onAdvance: () => void }) {
  const copy = SLIDE_COPY[slide - 1];
  return (
    <div data-coupling="pair">
      <div data-layout="row" data-coupling="pair" data-inset="atom">
        <span data-salience="metadata">機能紹介スライド {slide} / 5</span>
        <span className="badge text-danger" data-salience="metadata">
          スキップ不可
        </span>
      </div>
      <div data-inset="group" data-coupling="atom">
        <strong data-salience="primary">{copy.title}</strong>
        <p data-salience="secondary">{copy.body}</p>
      </div>
      <button type="button" className="cta-primary" onClick={onAdvance}>
        {slide < 5 ? `次へ（${slide}/5）` : "最初から見直す"}
      </button>
    </div>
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
    <div data-coupling="pair">
      <h3 data-salience="primary">起動即ホーム：まず1つ目のタスクを体験</h3>
      <p data-salience="secondary">
        カルーセルも会員登録壁も置かず、サンプル入りの実画面を即表示。「最初の成功体験（Aha
        Moment）」を作ってから必要な権限だけ頼みます。
      </p>
      {!triedAction ? (
        <button type="button" className="cta-primary" onClick={onTry}>
          今日の予定を1件追加してみる（登録不要）
        </button>
      ) : (
        <div data-coupling="pair" data-inset="group">
          <p className="text-success" data-salience="primary">
            ✓ 予定を追加しました！（Aha Moment 達成）
          </p>
          {!askedNotif ? (
            <div data-coupling="pair">
              <p data-salience="secondary">
                「開始10分前にリマインドしますか？」— ユーザーが通知のメリットを理解した瞬間に初めてプリパーミッションを提示します。
              </p>
              <div data-layout="row" data-coupling="pair">
                <button type="button" className="cta-primary" onClick={onEnableReminder}>
                  リマインドをONにする
                </button>
                <button type="button" onClick={onReset}>
                  リセット
                </button>
              </div>
            </div>
          ) : (
            <div data-coupling="pair">
              <p data-salience="secondary">
                ここで初めて OS の通知許可ダイアログを表示。起動直後に出す場合と比べて許可率が大幅に上がります。
              </p>
              <button type="button" onClick={onReset}>
                デモをリセット
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}