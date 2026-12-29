import { useEffect, useRef, useState } from "react";

type LoadPhase = "idle" | "loading" | "success";
type Speed = "slow" | "fast";

function Spinner() {
  return <span className="btn-mc-spinner" aria-hidden="true" />;
}

function CheckIcon() {
  return (
    <svg className="btn-mc-check" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M3 8.5 L6.5 12 L13 4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function ButtonLoadingStableDemo() {
  const [lane, setLane] = useState<"before" | "after">("after");
  const [speed, setSpeed] = useState<Speed>("slow");
  const [bPhase, setBPhase] = useState<LoadPhase>("idle");
  const [aPhase, setAPhase] = useState<LoadPhase>("idle");
  const [bCount, setBCount] = useState(0);
  const [aBlocked, setABlocked] = useState(0);
  const [bShift, setBShift] = useState(0);
  const [aShift, setAShift] = useState(0);
  const [aSpinner, setASpinner] = useState(false);
  const [bLog, setBLog] = useState("まだ押していません。");
  const [aLog, setALog] = useState("まだ押していません。");

  const bBtn = useRef<HTMLButtonElement | null>(null);
  const bCancel = useRef<HTMLButtonElement | null>(null);
  const aBtn = useRef<HTMLButtonElement | null>(null);
  const aCancel = useRef<HTMLButtonElement | null>(null);
  const bBase = useRef<number | null>(null);
  const aBase = useRef<number | null>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      for (const id of timers.current) window.clearTimeout(id);
    };
  }, []);

  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timers.current.push(id);
  };

  const duration = speed === "fast" ? 200 : 1200;

  const measure = (
    btn: HTMLButtonElement | null,
    cancel: HTMLButtonElement | null,
    base: { current: number | null },
    set: (n: number) => void,
  ) => {
    if (!btn || !cancel) return;
    const gap = Math.round(cancel.getBoundingClientRect().left - btn.getBoundingClientRect().left);
    if (base.current === null) base.current = gap;
    window.requestAnimationFrame(() => {
      if (!btn || !cancel || base.current === null) return;
      const now = Math.round(
        cancel.getBoundingClientRect().left - btn.getBoundingClientRect().left,
      );
      set(now - base.current);
    });
  };

  const pressBefore = () => {
    const next = bCount + 1;
    setBCount(next);
    setBPhase("loading");
    setBLog(
      next > 1
        ? `処理中にもう一度送信されました。送信回数は ${next} 回です（二重送信）。`
        : "送信しました（1回目）。処理中もボタンは押せます。",
    );
    later(() => measure(bBtn.current, bCancel.current, bBase, setBShift), 60);
    later(() => {
      setBPhase("idle");
      later(() => measure(bBtn.current, bCancel.current, bBase, setBShift), 60);
    }, duration);
  };

  const pressAfter = () => {
    if (aPhase === "loading") {
      setABlocked(aBlocked + 1);
      return;
    }
    if (aPhase === "success") return;
    setAPhase("loading");
    setASpinner(false);
    setALog("送信しました。処理中の再タップは受け付けません。");
    later(() => measure(aBtn.current, aCancel.current, aBase, setAShift), 60);
    if (duration >= 300) {
      later(() => setASpinner(true), 300);
    }
    later(() => {
      setAPhase("success");
      setASpinner(false);
      setALog(
        duration < 300
          ? "200ms で完了。300ms 未満なのでスピナーは一度も出さず、成功表示へ移りました。"
          : "完了しました。幅は 1px も変わっていません。",
      );
      later(() => measure(aBtn.current, aCancel.current, aBase, setAShift), 60);
      later(() => {
        setAPhase("idle");
        later(() => measure(aBtn.current, aCancel.current, aBase, setAShift), 60);
      }, 1600);
    }, duration);
  };

  const reset = () => {
    for (const id of timers.current) window.clearTimeout(id);
    timers.current = [];
    setBPhase("idle");
    setAPhase("idle");
    setBCount(0);
    setABlocked(0);
    setBShift(0);
    setAShift(0);
    setASpinner(false);
    bBase.current = null;
    aBase.current = null;
    setBLog("まだ押していません。");
    setALog("まだ押していません。");
  };

  return (
    <div
      className="demo"
      data-demo-id="button-loading-stable"
      data-demo-state={lane}
      data-theme="63-button-micro-craft"
    >
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="応答速度"
      >
        <button
          type="button"
          role="tab"
          aria-selected={speed === "slow"}
          onClick={() => {
            reset();
            setLane("after");
            setSpeed("slow");
          }}
        >
          遅い応答（1.2秒）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={speed === "fast"}
          onClick={() => {
            reset();
            setSpeed("fast");
          }}
        >
          速い応答（0.2秒）
        </button>
      </div>

      <div
        className="preview-frame btn-mc-panel"
        data-preview-frame=""
        data-demo-panel="before"
        data-spacing-exempt="before-demo"
        data-typography-exempt="before-demo"
        data-coupling="group"
      >
        <p className="btn-mc-head" data-salience="primary">
          Before：ラベルをスピナーに置き換える
        </p>
        <div className="btn-mc-row" data-layout="row" data-coupling="pair">
          <button ref={bBtn} type="button" className="btn-mc-plain" onClick={pressBefore}>
            {bPhase === "loading" ? <Spinner /> : "変更を保存"}
          </button>
          <button
            ref={bCancel}
            type="button"
            className="btn-mc-secondary"
            onClick={() => setBLog("「キャンセル」を押しました。")}
          >
            キャンセル
          </button>
        </div>
        <p className="demo-measure" data-salience="secondary">
          送信回数：{bCount} 回 ／ キャンセルの横移動：{bShift}px
        </p>
        <p className="demo-note" data-salience="secondary" role="status">
          {bLog}
        </p>
      </div>

      <div
        className="preview-frame btn-mc-panel"
        data-preview-frame=""
        data-demo-panel="after"
        data-coupling="group"
      >
        <p className="btn-mc-head" data-salience="primary">
          After：幅を固定し、二重送信を防ぐ
        </p>
        <div className="btn-mc-row" data-layout="row" data-coupling="pair">
          <button
            ref={aBtn}
            type="button"
            className="btn-mc-craft btn-mc-save"
            aria-disabled={aPhase !== "idle"}
            aria-busy={aPhase === "loading"}
            data-surface="true"
            data-phase={aPhase}
            onClick={pressAfter}
          >
            <span className="btn-mc-label" data-hidden={aPhase === "idle" ? undefined : "true"}>
              変更を保存
            </span>
            {aPhase === "loading" && aSpinner ? (
              <span className="btn-mc-overlay">
                <Spinner />
              </span>
            ) : null}
            {aPhase === "loading" && !aSpinner ? (
              <span className="btn-mc-overlay btn-mc-busy">処理中</span>
            ) : null}
            {aPhase === "success" ? (
              <span className="btn-mc-overlay">
                <CheckIcon />
                <span>保存しました</span>
              </span>
            ) : null}
          </button>
          <button
            ref={aCancel}
            type="button"
            className="btn-mc-secondary"
            onClick={() => setALog("「キャンセル」を押しました。")}
          >
            キャンセル
          </button>
        </div>
        <p className="demo-measure" data-salience="secondary">
          防いだ再タップ：{aBlocked} 回 ／ キャンセルの横移動：{aShift}px
        </p>
        <p className="demo-note" data-salience="secondary" role="status">
          {aLog}
        </p>
      </div>

      <button type="button" className="cta-secondary" onClick={reset}>
        デモをリセット
      </button>
      <p className="demo-note" data-salience="secondary">
        両方の「変更を保存」を押し、処理中にもう一度押してみてください。Before
        は処理中にラベルがスピナーへ置き換わって幅が縮み、隣の「キャンセル」が左へ動きます。動いた先を押そうとして、もう一度保存してしまうこともあります。After
        はラベルを透明にして場所だけ残すので幅が変わらず、処理中の再タップは数えて弾きます。「速い応答」では、After
        はスピナーを出さずに成功表示へ進みます。
      </p>
    </div>
  );
}
