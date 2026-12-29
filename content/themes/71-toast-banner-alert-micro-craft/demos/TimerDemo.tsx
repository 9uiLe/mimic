import { useEffect, useRef, useState } from "react";

const TIMER_MS = 6000;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export default function TimerDemo() {
  const [version, setVersion] = useState<"before" | "after">("before");
  const [visible, setVisible] = useState(false);
  const [remaining, setRemaining] = useState(TIMER_MS);
  const [paused, setPaused] = useState(false);
  const [reason, setReason] = useState("");
  const [note, setNote] = useState(
    "「トーストを出す」を押して、読み終わる前に消えるかを見てください。",
  );
  const before = version === "before";

  const remainingRef = useRef(TIMER_MS);
  const modeRef = useRef<"before" | "after">("before");
  const hoverRef = useRef(false);
  const focusRef = useRef(false);
  const holdRef = useRef(false);
  const hiddenRef = useRef(false);
  const aliveRef = useRef(false);
  const lastRef = useRef(0);

  modeRef.current = version;

  const syncPause = () => {
    if (modeRef.current !== "after") {
      setPaused(false);
      setReason("");
      return;
    }
    const reasons: string[] = [];
    if (hoverRef.current) reasons.push("カーソルが乗っている");
    if (focusRef.current) reasons.push("中のボタンにフォーカスがある");
    if (holdRef.current) reasons.push("指で押さえている");
    if (hiddenRef.current) reasons.push("画面が非アクティブ");
    setPaused(reasons.length > 0);
    setReason(reasons.join("、"));
  };

  useEffect(() => {
    const onVis = () => {
      hiddenRef.current = document.visibilityState === "hidden";
      if (modeRef.current !== "after") {
        setPaused(false);
        setReason("");
        return;
      }
      const reasons: string[] = [];
      if (hoverRef.current) reasons.push("カーソルが乗っている");
      if (focusRef.current) reasons.push("中のボタンにフォーカスがある");
      if (holdRef.current) reasons.push("指で押さえている");
      if (hiddenRef.current) reasons.push("画面が非アクティブ");
      setPaused(reasons.length > 0);
      setReason(reasons.join("、"));
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    if (!visible) return;
    lastRef.current = performance.now();
    const tickMs = prefersReducedMotion() ? 100 : 50;
    const id = window.setInterval(() => {
      const now = performance.now();
      const dt = now - lastRef.current;
      lastRef.current = now;
      const shouldPause =
        modeRef.current === "after" &&
        (hoverRef.current || focusRef.current || holdRef.current || hiddenRef.current);
      if (shouldPause) return;
      remainingRef.current = Math.max(0, remainingRef.current - dt);
      setRemaining(remainingRef.current);
      if (remainingRef.current <= 0 && aliveRef.current) {
        aliveRef.current = false;
        setVisible(false);
        setNote(
          modeRef.current === "before"
            ? "6秒で消えました。読んでいる途中でも、タイマーは止まりません。"
            : "残り時間が0になったので消えました。途中で止めていれば、その分だけ長く残ります。",
        );
      }
    }, tickMs);
    return () => window.clearInterval(id);
  }, [visible]);

  const show = () => {
    remainingRef.current = TIMER_MS;
    aliveRef.current = true;
    hoverRef.current = false;
    focusRef.current = false;
    holdRef.current = false;
    setRemaining(TIMER_MS);
    setVisible(true);
    setPaused(false);
    setReason("");
    setNote(
      modeRef.current === "before"
        ? "表示中です。カーソルを乗せても、押さえても、残り時間は減り続けます。"
        : "表示中です。カーソルを乗せる、中のボタンへフォーカスする、指で押さえる、のどれかで止まります。",
    );
  };

  const pct = Math.max(0, Math.min(100, (remaining / TIMER_MS) * 100));
  const secs = (remaining / 1000).toFixed(1);

  return (
    <div
      className="demo"
      data-demo-id="timer"
      data-demo-state={version}
      data-theme="71-toast-banner-alert-micro-craft"
    >
      <div
        className="segmented"
        data-layout="row"
        data-coupling="pair"
        role="tablist"
        aria-label="表示バージョン"
      >
        <button
          type="button"
          role="tab"
          aria-selected={before}
          onClick={() => {
            setVersion("before");
            aliveRef.current = false;
            setVisible(false);
            setPaused(false);
            setReason("");
            setNote("モードを切り替えました。「トーストを出す」を押してください。");
          }}
        >
          Before：止まらない
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!before}
          onClick={() => {
            setVersion("after");
            aliveRef.current = false;
            setVisible(false);
            setPaused(false);
            setReason("");
            setNote("モードを切り替えました。「トーストを出す」を押してください。");
          }}
        >
          After：読む間は止まる
        </button>
      </div>
      <div className="preview-frame tba-timer-stage" data-coupling="group">
        {visible ? (
          <div
            className="tba-toast"
            data-pausable={before ? "false" : "true"}
            data-paused={!before && paused ? "true" : "false"}
            role="status"
            aria-live="polite"
            onPointerEnter={() => {
              hoverRef.current = true;
              syncPause();
            }}
            onPointerLeave={() => {
              hoverRef.current = false;
              holdRef.current = false;
              syncPause();
            }}
            onPointerDown={() => {
              holdRef.current = true;
              syncPause();
            }}
            onPointerUp={() => {
              holdRef.current = false;
              syncPause();
            }}
            onPointerCancel={() => {
              holdRef.current = false;
              syncPause();
            }}
            onFocus={() => {
              focusRef.current = true;
              syncPause();
            }}
            onBlur={() => {
              focusRef.current = false;
              syncPause();
            }}
          >
            <div className="tba-toast-row">
              <span>下書きを保存しました。変更内容は、あとから履歴で確認できます。</span>
              <button
                type="button"
                className="tba-close"
                onClick={() => {
                  aliveRef.current = false;
                  setVisible(false);
                  setNote("閉じるボタンで消しました。");
                }}
              >
                閉じる
              </button>
            </div>
            <div className="tba-bar-track">
              <div
                className="tba-bar-fill"
                data-paused={!before && paused ? "true" : "false"}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        ) : (
          <p data-salience="tertiary">トーストは出ていません。</p>
        )}
      </div>
      <div data-layout="row" data-coupling="group" className="tba-actions">
        <button type="button" className="cta-primary" onClick={show}>
          トーストを出す
        </button>
        <p className="demo-measure" data-salience="secondary">
          {visible ? `残り ${secs} 秒` : "残り —"}
          {visible && paused ? "　一時停止中" : ""}
        </p>
      </div>
      <p data-salience="secondary">
        {visible && paused && reason
          ? `停止の理由：${reason}。離すと、残り ${secs} 秒から再開します。`
          : note}
      </p>
    </div>
  );
}
