import { type ReactNode, useState } from "react";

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
    <div className="demo" data-demo-id="order-history" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="読み込み状態"
      >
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
      </div>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="注文履歴の表示切替"
      >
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
      </div>
      <StatePanel panel={mode} state={state} onNote={setNote} />
      <p
        className="status"
        data-coupling="atom"
        data-inset="pair"
        data-salience="supporting"
        aria-live="polite"
      >
        {note}
      </p>
    </div>
  );
}

function OrderList({ degraded }: { degraded?: boolean }) {
  return (
    <>
      {ORDERS.map((order) => (
        <article key={order.shop} className="plan-row" data-coupling="atom">
          <div data-layout="row" className="order-history-summary-row">
            <strong data-salience="primary">{order.shop}</strong>
            <span
              className={degraded && order.status === "配達中" ? undefined : "text-accent"}
              data-salience="metadata"
            >
              {degraded && order.status === "配達中" ? "—" : order.status}
            </span>
          </div>
          <p data-salience="secondary">{order.item}</p>
          <p data-salience="metadata">{order.price}</p>
        </article>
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
      <div aria-busy="true" data-coupling="pair">
        {[0, 1, 2].map((i) => (
          <div key={i} className="plan-row" data-coupling="atom" style={{ opacity: 0.55 }}>
            <span data-salience="secondary" aria-hidden="true">
              ████████
            </span>
          </div>
        ))}
        <p className="muted" data-salience="metadata">
          注文履歴を読み込んでいます
        </p>
      </div>
    ),
    empty: (
      <div data-coupling="pair">
        <p data-salience="primary">まだ注文はありません</p>
        <p data-salience="secondary">
          近くのお店から最初の注文をしてみましょう。注文すると、ここに履歴と配達状況が表示されます。
        </p>
        <button
          type="button"
          className="cta-primary"
          onClick={() => onNote("「お店を探す」を押しました。空の状態から次の行動へ進めます。")}
        >
          お店を探す
        </button>
      </div>
    ),
    error: (
      <div data-coupling="pair">
        <p data-salience="primary">注文履歴を読み込めませんでした</p>
        <p data-salience="secondary">
          通信が不安定なようです。接続を確認して、もう一度お試しください。
        </p>
        <div data-layout="row" className="order-history-error-actions">
          <button
            type="button"
            className="cta-primary"
            onClick={() => onNote("再読み込みを開始しました。ユーザーが自分で回復できます。")}
          >
            再読み込み
          </button>
          <button
            type="button"
            className="cta-secondary"
            onClick={() =>
              onNote("サポートへの導線を開きました。繰り返し失敗したときの逃げ道です。")
            }
          >
            サポートに連絡
          </button>
        </div>
      </div>
    ),
    partial: (
      <div data-coupling="pair">
        <p className="status" data-coupling="atom" data-inset="pair" data-salience="supporting">
          配達状況を更新できませんでした。表示中の履歴は前回取得した内容です。{" "}
          <button
            type="button"
            className="cta-secondary"
            onClick={() =>
              onNote("配達状況の再取得を開始しました。取得済みの履歴は表示したままです。")
            }
          >
            更新
          </button>
        </p>
        <OrderList />
      </div>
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
    <div
      className="preview-card"
      data-demo-panel={panel}
      data-spacing-exempt={before ? "before-demo" : undefined}
      data-crap-scope={before ? undefined : ""}
      data-coupling="group"
      data-inset="group"
      aria-live="polite"
    >
      <p data-salience="primary">注文履歴</p>
      {after ? afterViews[state] : beforeViews[state]}
    </div>
  );
}

function PartialBefore() {
  return (
    <div data-coupling="pair">
      <p className="text-danger" data-salience="supporting">
        更新に失敗 — Error 503
      </p>
      <OrderList degraded />
    </div>
  );
}
