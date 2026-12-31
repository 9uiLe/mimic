import { type ReactNode, useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

type DemoMode = "before" | "after";
type LoadState = "loading" | "empty" | "error" | "partial";
const ORDERS = [
  { shop: "カフェ・ミナト", item: "ブレンドコーヒー", price: "¥520", status: "配達中" },
  { shop: "ベーカリー青葉", item: "クロワッサン 2個", price: "¥640", status: "受取済み" },
  { shop: "麺屋 はるか", item: "醤油ラーメン", price: "¥980", status: "受取済み" },
];
export default function OrderHistoryDemo() {
  const [mode, setMode] = useState<DemoMode>("before");
  const [state, setState] = useState<LoadState>("loading");
  const [note, setNote] = useState("状態を切り替えて、表示の違いを比べてください。");
  return (
    <Layout.DemoRoot demoId="order-history" demoState={mode}>
      <Content.Segmented label="読み込み状態">
        {(
          [
            ["loading", "Loading"],
            ["empty", "Empty"],
            ["error", "Error"],
            ["partial", "Partial"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={state === value}
            onClick={() => setState(value)}
          >
            {label}
          </button>
        ))}
      </Content.Segmented>
      <Content.Segmented label="注文履歴の表示切替">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => setMode("before")}
        >
          Before（素朴な実装）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => setMode("after")}
        >
          After（状態を設計）
        </button>
      </Content.Segmented>
      <StatePanel panel={mode} state={state} onNote={setNote} />
      <Surface.Card
        data-salience="supporting"
        aria-live="polite"
        inset={"pair"}
        gap={"atom"}
        as="p"
        className="status"
      >
        {note}
      </Surface.Card>

      <Content.Caption salience="supporting">
        Loading では、Before は中央のスピナーだけで、何がどれくらいで出るのかわかりません。After
        は完成形と同じ並びのスケルトンを見せるので、待っている内容と画面の構造が先に伝わります。Empty
        では、Before は白い空白で、壊れたのか0件なのか区別できません。After
        は「まだ注文はありません」と理由を伝え、「お店を探す」という次の行動を示します。
      </Content.Caption>
      <Content.Caption salience="supporting">
        Error では、Before は開発者向けのエラーコードをそのまま出し、回復手段がありません。After
        は日常の言葉で原因を説明し、再読み込みとサポートへの逃げ道を用意します。Partial では、Before
        は取得できた履歴まで巻き添えにしてエラー表示を混ぜ、状態欄が「—」になります。After
        は履歴を表示したまま、更新できなかった部分だけを知らせ、再取得の手段を添えます。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
function OrderList({ degraded }: { degraded?: boolean }) {
  return (
    <>
      {ORDERS.map((order) => (
        <Layout.Stack key={order.shop} className="plan-row" gap={"atom"} as="article">
          <Layout.Row className="order-history-summary-row">
            <strong data-salience="primary">{order.shop}</strong>
            <span
              className={degraded && order.status === "配達中" ? undefined : "text-accent"}
              data-salience="metadata"
            >
              {degraded && order.status === "配達中" ? "—" : order.status}
            </span>
          </Layout.Row>
          <p data-salience="secondary">{order.item}</p>
          <p data-salience="metadata">{order.price}</p>
        </Layout.Stack>
      ))}
    </>
  );
}
function StatePanel({
  panel,
  state,
  onNote,
}: {
  panel: DemoMode;
  state: LoadState;
  onNote: (text: string) => void;
}) {
  const after = panel === "after";
  const before = panel === "before";
  const afterViews: Record<LoadState, ReactNode> = {
    loading: (
      <Layout.Stack aria-busy="true" gap={"pair"}>
        {[0, 1, 2].map((i) => (
          <Layout.Stack key={i} className="plan-row" style={{ opacity: 0.55 }} gap={"atom"}>
            <span data-salience="secondary" aria-hidden="true">
              ████████
            </span>
          </Layout.Stack>
        ))}
        <p className="muted" data-salience="metadata">
          注文履歴を読み込んでいます
        </p>
      </Layout.Stack>
    ),
    empty: (
      <Layout.Stack gap={"pair"}>
        <p data-salience="primary">まだ注文はありません</p>
        <p data-salience="secondary">
          近くのお店から最初の注文をしてみましょう。注文すると、ここに履歴と配達状況が表示されます。
        </p>
        <Surface.PrimaryButton
          onClick={() => onNote("「お店を探す」を押しました。空の状態から次の行動へ進めます。")}
        >
          お店を探す
        </Surface.PrimaryButton>
      </Layout.Stack>
    ),
    error: (
      <Layout.Stack gap={"pair"}>
        <p data-salience="primary">注文履歴を読み込めませんでした</p>
        <p data-salience="secondary">
          通信が不安定なようです。接続を確認して、もう一度お試しください。
        </p>
        <Layout.Row className="order-history-error-actions">
          <Surface.PrimaryButton
            onClick={() => onNote("再読み込みを開始しました。ユーザーが自分で回復できます。")}
          >
            再読み込み
          </Surface.PrimaryButton>
          <Surface.Button
            type="button"
            onClick={() =>
              onNote("サポートへの導線を開きました。繰り返し失敗したときの逃げ道です。")
            }
            tone="secondary"
          >
            サポートに連絡
          </Surface.Button>
        </Layout.Row>
      </Layout.Stack>
    ),
    partial: (
      <Layout.Stack gap={"pair"}>
        <Surface.Card
          data-salience="supporting"
          inset={"pair"}
          gap={"atom"}
          as="p"
          className="status"
        >
          配達状況を更新できませんでした。表示中の履歴は前回取得した内容です。{" "}
          <Surface.Button
            type="button"
            onClick={() =>
              onNote("配達状況の再取得を開始しました。取得済みの履歴は表示したままです。")
            }
            tone="secondary"
          >
            更新
          </Surface.Button>
        </Surface.Card>
        <OrderList />
      </Layout.Stack>
    ),
  };
  const beforeViews: Record<LoadState, ReactNode> = {
    loading: (
      <div
        className="plan-row"
        style={{ minHeight: 180, display: "grid", placeItems: "center" }}
        aria-busy="true"
      >
        <span data-salience="metadata">読み込み中…</span>
      </div>
    ),
    empty: <div className="plan-row" style={{ minHeight: 180 }} />,
    error: (
      <p data-salience="supporting" style={{ fontFamily: "var(--font-mono)" }}>
        Error: URLError(-1009) notConnectedToInternet
      </p>
    ),
    partial: <PartialBefore />,
  };
  return (
    <Surface.Preview
      data-spacing-exempt={before ? "before-demo" : undefined}
      data-crap-scope={before ? undefined : ""}
      aria-live="polite"
      gap={"group"}
      data-demo-panel={panel}
      className="preview-card"
    >
      <p data-salience="primary">注文履歴</p>
      {after ? afterViews[state] : beforeViews[state]}
    </Surface.Preview>
  );
}
function PartialBefore() {
  return (
    <Layout.Stack gap={"pair"}>
      <p className="text-danger" data-salience="supporting">
        更新に失敗 — Error 503
      </p>
      <OrderList degraded />
    </Layout.Stack>
  );
}
