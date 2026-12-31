import { useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

type DemoMode = "before" | "after";
type AfterStage = "context" | "preprompt" | "deferred" | "granted";

const COLD_LAUNCH_QUEUE = [
  {
    title: "リクエスト 1/3：プッシュ通知の許可",
    body: "アプリを開いた瞬間に用途の説明なく許可を求められる。",
  },
  {
    title: "リクエスト 2/3：位置情報の許可",
    body: "まだホーム画面すら見ていないのに連続で遮られる。",
  },
  {
    title: "リクエスト 3/3：トラッキングの許可",
    body: "3連打の割り込みで反射的に「許可しない」を押されやすい。",
  },
];

function AfterFlow({ onReset }: { onReset: () => void }) {
  const [stage, setStage] = useState<AfterStage>("context");

  if (stage === "context") {
    return (
      <Surface.Preview gap="group" hook="preview-card">
        <p data-salience="primary">注文が完了しました（お届け予定 19:25）</p>
        <Content.Caption salience="secondary">
          起動直後は一切割り込まず、ユーザーが「配達到着を知りたい」と思った瞬間にだけ価値を提示する。
        </Content.Caption>
        <Surface.PrimaryButton type="button" onClick={() => setStage("preprompt")}>
          到着通知の設定を見る
        </Surface.PrimaryButton>
      </Surface.Preview>
    );
  }

  if (stage === "preprompt") {
    return (
      <Surface.Preview gap="group" hook="preview-card">
        <p data-salience="primary">配達員が近づいたら通知でお知らせしますか？</p>
        <Content.Caption salience="secondary">
          到着 5 分前と配達完了の 2
          通だけ送ります。プロモーション通知は初期オフで、いつでも変更できます。
        </Content.Caption>
        <Layout.Row gap="pair">
          <Surface.Button variant="secondary" type="button" onClick={() => setStage("deferred")}>
            今はしない
          </Surface.Button>
          <Surface.PrimaryButton type="button" onClick={() => setStage("granted")}>
            到着通知をオンにする
          </Surface.PrimaryButton>
        </Layout.Row>
      </Surface.Preview>
    );
  }

  if (stage === "deferred") {
    return (
      <Surface.Preview gap="group" hook="preview-card">
        <p className="text-success" data-salience="primary">
          OS 権限を消費せずに保留できました
        </p>
        <Content.Caption salience="secondary">
          プレプロンプトで「今はしない」を選べば、OS 側の 1
          回限りの許可権利を温存でき、次回の注文時に再度自然に提案できる。
        </Content.Caption>
        <Surface.Button variant="secondary" type="button" onClick={onReset}>
          最初に戻る
        </Surface.Button>
      </Surface.Preview>
    );
  }

  return (
    <Surface.Preview gap="group" hook="preview-card">
      <p className="text-success" data-salience="primary">
        高い納得感のタイミングで OS 権限リクエストへ接続
      </p>
      <Content.Caption salience="secondary">
        ユーザーが「通知が欲しい」と意思表示した直後に OS
        の許可要求を呼ぶため、許諾率が上がり、通知オフやアンインストールも減る。
      </Content.Caption>
      <Surface.Button variant="secondary" type="button" onClick={onReset}>
        最初に戻る
      </Surface.Button>
    </Surface.Preview>
  );
}

export default function PermissionFlowDemo() {
  const [mode, setMode] = useState<DemoMode>("after");
  const [coldIndex, setColdIndex] = useState(0);
  const [coldDeniedCount, setColdDeniedCount] = useState(0);
  const [afterKey, setAfterKey] = useState(0);

  const handleColdChoice = (allow: boolean) => {
    if (!allow) setColdDeniedCount((c) => c + 1);
    setColdIndex((i) => i + 1);
  };

  const resetAfter = () => setAfterKey((k) => k + 1);

  return (
    <Layout.DemoRoot demoId="permission-flow" state={mode}>
      <Content.Segmented label="権限フローの表示切替">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => {
            setMode("before");
            setColdIndex(0);
            setColdDeniedCount(0);
          }}
        >
          Before: 起動直後3連打
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => {
            setMode("after");
            resetAfter();
          }}
        >
          After: 文脈型プレプロンプト
        </button>
      </Content.Segmented>

      <p className="demo-kicker" data-salience="metadata">
        {mode === "before"
          ? "UIワイヤーフレーム比較（Before）：初回起動直後の3連続割り込み"
          : "UIワイヤーフレーム比較（After）：価値を体感した直後の文脈型プレプロンプト"}
      </p>

      {mode === "before" ? (
        <Surface.Preview gap="group" hook="preview-card" data-spacing-exempt="before-demo">
          {(() => {
            const currentCold = COLD_LAUNCH_QUEUE[coldIndex];
            if (coldIndex < COLD_LAUNCH_QUEUE.length && currentCold) {
              return (
                <>
                  <p className="text-danger" data-salience="primary">
                    {currentCold.title}
                  </p>
                  <Content.Caption salience="secondary">{currentCold.body}</Content.Caption>
                  <Layout.Row gap="pair">
                    <Surface.Button
                      variant="secondary"
                      type="button"
                      onClick={() => handleColdChoice(false)}
                    >
                      許可しない（反射的拒否）
                    </Surface.Button>
                    <Surface.PrimaryButton type="button" onClick={() => handleColdChoice(true)}>
                      許可
                    </Surface.PrimaryButton>
                  </Layout.Row>
                </>
              );
            }
            return (
              <>
                <p data-salience="primary">
                  初回起動の割り込み終了（拒否: {coldDeniedCount} / 3 件）
                </p>
                <Content.Caption salience="secondary">
                  iOS では OS の権限ダイアログは原則 1
                  回しか出せない。初回で拒否されると、あとで本当に必要になっても設定アプリでの手動変更が必要になる。
                </Content.Caption>
                <Surface.Button
                  variant="secondary"
                  type="button"
                  onClick={() => {
                    setColdIndex(0);
                    setColdDeniedCount(0);
                  }}
                >
                  もう一度体験する
                </Surface.Button>
              </>
            );
          })()}
        </Surface.Preview>
      ) : (
        <AfterFlow key={afterKey} onReset={resetAfter} />
      )}
      <Content.Caption salience="supporting">
        初回起動直後の連続リクエスト（Before）と、注文完了後の文脈型プレプロンプト（After）を切り替えて、ボタン操作による状態の違いを体験してみてください。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
