import { useEffect, useRef, useState } from "react";

type DemoMode = "before" | "after";
type SyncPhase = "idle" | "blocking" | "syncing";

type Snapshot = { liked: boolean; count: number };

const NETWORK_MS = 900;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function networkDelayMs(): number {
  return prefersReducedMotion() ? 0 : NETWORK_MS;
}

export default function OptimisticUiDemo() {
  const [mode, setMode] = useState<DemoMode>("before");
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(42);
  const [simulateFail, setSimulateFail] = useState(false);
  const [phase, setPhase] = useState<SyncPhase>("idle");
  const [notice, setNotice] = useState("ボタンを押して応答速度と失敗時の挙動を比べてください");
  const timerRef = useRef<number | null>(null);
  const failRef = useRef(false);
  failRef.current = simulateFail;

  const isAfter = mode === "after";
  const isBlocking = !isAfter && phase === "blocking";

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(
    () => () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    },
    [],
  );

  const resetFlow = () => {
    clearTimer();
    setPhase("idle");
    setNotice("ボタンを押して応答速度と失敗時の挙動を比べてください");
  };

  const toggleTarget = (snapshot: Snapshot): Snapshot => {
    const nextLiked = !snapshot.liked;
    return {
      liked: nextLiked,
      count: nextLiked ? snapshot.count + 1 : snapshot.count - 1,
    };
  };

  const handleSave = () => {
    if (phase === "blocking" || phase === "syncing") return;
    const snapshot = { liked, count };
    const optimistic = toggleTarget(snapshot);
    const delay = networkDelayMs();

    if (isAfter) {
      setLiked(optimistic.liked);
      setCount(optimistic.count);
      setPhase("syncing");
      setNotice("0ms で即座にUIを更新（バックグラウンドで通信中…）");
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        setPhase("idle");
        if (failRef.current) {
          setLiked(snapshot.liked);
          setCount(snapshot.count);
          setNotice("通信失敗を検知 → 元の状態へ自動ロールバックし、再試行を案内");
        } else {
          setNotice("サーバー確定完了（ユーザーには待ち時間ゼロに感じられる）");
        }
      }, delay);
      return;
    }

    setPhase("blocking");
    setNotice("通信完了（900ms）まで操作をブロックしてスピナー待機中…");
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setPhase("idle");
      if (failRef.current) {
        setNotice("900ms 待たされた末にエラー表示（ストレスが大きい）");
      } else {
        setLiked(optimistic.liked);
        setCount(optimistic.count);
        setNotice("900ms 後にようやく状態が反映（ドハティの閾値 400ms を超過）");
      }
    }, delay);
  };

  return (
    <div className="demo" data-demo-id="optimistic-ui" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="pair"
        role="tablist"
        aria-label="ブロッキング待機と楽観的UIの比較"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => {
            setMode("before");
            resetFlow();
          }}
        >
          Before（スピナー待機）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => {
            setMode("after");
            resetFlow();
          }}
        >
          After（楽観的UI）
        </button>
      </div>

      <div className="preview-frame perf-stage" data-coupling="cluster" data-inset="group">
        <p data-salience="metadata">
          {isAfter
            ? "After：楽観的UI（Optimistic UI）＋失敗時ロールバック"
            : "Before：ブロッキング・スピナー（通信完了まで状態を変えない）"}
        </p>

        <label className="toggle">
          <input
            type="checkbox"
            checked={simulateFail}
            onChange={(event) => setSimulateFail(event.target.checked)}
          />
          通信エラーを発生させてロールバックを確認する
        </label>

        <div className="perf-card" data-coupling="group">
          <div data-layout="row" data-coupling="pair">
            <span>
              <span data-salience="primary">デザイン原則メモ</span>
              <span data-salience="metadata">ブックマーク数：{count}</span>
            </span>
            <button
              type="button"
              className="perf-save-btn"
              disabled={isBlocking}
              data-active={liked ? "true" : "false"}
              onClick={handleSave}
            >
              {isBlocking ? "通信中…" : liked ? "★ 保存済み" : "☆ 保存する"}
            </button>
          </div>
        </div>

        <p
          className="perf-notice"
          data-salience="secondary"
          data-danger={notice.includes("失敗") || notice.includes("エラー") ? "true" : undefined}
        >
          {notice}
        </p>
      </div>

      <p className="demo-note" data-salience="supporting">
        『保存する』を押すと、待ち時間のあと結果が届きます。『通信エラーを発生させる』をオンにすると、楽観的UIのロールバックも確認できます。
      </p>
    </div>
  );
}
