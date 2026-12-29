import { useState } from "react";

type DemoMode = "before" | "after";
type SyncPhase = "idle" | "blocking" | "syncing";

type Snapshot = { liked: boolean; count: number };

export default function OptimisticUiDemo() {
  const [mode, setMode] = useState<DemoMode>("before");
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(42);
  const [simulateFail, setSimulateFail] = useState(false);
  const [phase, setPhase] = useState<SyncPhase>("idle");
  const [rollback, setRollback] = useState<Snapshot | null>(null);
  const [notice, setNotice] = useState(
    "保存を押し、続けて通信結果ボタンで応答の違いを確認してください",
  );

  const isAfter = mode === "after";
  const isBlocking = !isAfter && phase === "blocking";
  const showResultButtons = phase === "blocking" || phase === "syncing";

  const resetFlow = () => {
    setPhase("idle");
    setRollback(null);
    setNotice("保存を押し、続けて通信結果ボタンで応答の違いを確認してください");
  };

  const toggleTarget = (snapshot: Snapshot): Snapshot => {
    const nextLiked = !snapshot.liked;
    return {
      liked: nextLiked,
      count: nextLiked ? snapshot.count + 1 : snapshot.count - 1,
    };
  };

  const handleSave = () => {
    if (phase === "blocking" || phase === "syncing") {
      setNotice("先に「通信完了」または「通信失敗」を押してください");
      return;
    }
    const snapshot = { liked, count };

    if (isAfter) {
      setRollback(snapshot);
      const optimistic = toggleTarget(snapshot);
      setLiked(optimistic.liked);
      setCount(optimistic.count);
      setPhase("syncing");
      setNotice("0ms で UI を更新済み。下のボタンでサーバー結果を再現してください");
      return;
    }

    setRollback(snapshot);
    setPhase("blocking");
    setNotice("通信完了まで操作をブロック（スピナー待機）… 結果ボタンを押してください");
  };

  const handleSuccess = () => {
    if (phase === "blocking" && rollback) {
      const optimistic = toggleTarget(rollback);
      setLiked(optimistic.liked);
      setCount(optimistic.count);
      setPhase("idle");
      setRollback(null);
      setNotice("900ms 相当の待ちのあとようやく反映（ドハティ閾値 400ms を超過）");
      return;
    }
    if (phase === "syncing") {
      setPhase("idle");
      setRollback(null);
      setNotice("サーバー確定完了（ユーザーには待ち時間ゼロに感じられる）");
    }
  };

  const handleFailure = () => {
    if (phase === "blocking") {
      setPhase("idle");
      setRollback(null);
      setNotice(
        simulateFail
          ? "待った末にエラー（ストレスが大きい）"
          : "失敗シミュレーションがオフ — 成功時と同様に反映",
      );
      if (!simulateFail && rollback) {
        const optimistic = toggleTarget(rollback);
        setLiked(optimistic.liked);
        setCount(optimistic.count);
      }
      return;
    }
    if (phase === "syncing" && rollback) {
      setLiked(rollback.liked);
      setCount(rollback.count);
      setPhase("idle");
      setRollback(null);
      setNotice(
        simulateFail
          ? "通信失敗を検知 → 元の状態へ自動ロールバックし、再試行を案内"
          : "失敗シミュレーションをオンにするとロールバックを確認できます",
      );
    }
  };

  return (
    <div className="demo" data-demo-id="optimistic-ui" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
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

      <div className="perf-stage" data-coupling="cluster" data-inset="group">
        <label className="perf-toggle" data-coupling="pair">
          <input
            type="checkbox"
            checked={simulateFail}
            onChange={(event) => setSimulateFail(event.target.checked)}
          />
          <span data-salience="secondary">通信エラーを発生させてロールバックを確認する</span>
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

        {showResultButtons && (
          <fieldset className="perf-step-row" data-layout="row" data-coupling="pair">
            <legend data-salience="metadata">通信結果の再現</legend>
            <button type="button" className="perf-step-btn" onClick={handleSuccess}>
              通信完了（成功）
            </button>
            <button
              type="button"
              className="perf-step-btn perf-step-btn--danger"
              onClick={handleFailure}
            >
              通信失敗
            </button>
          </fieldset>
        )}

        <p
          className="perf-notice"
          data-salience="secondary"
          data-danger={notice.includes("失敗") || notice.includes("エラー") ? "true" : undefined}
        >
          {notice}
        </p>
      </div>

      <p className="demo-note" data-salience="supporting">
        Before は完了までボタンがブロックされ、After は先に UI
        を更新してから失敗時だけ戻します。タイマーは使わず結果ボタンで待ち時間を再現しています。
      </p>
    </div>
  );
}
