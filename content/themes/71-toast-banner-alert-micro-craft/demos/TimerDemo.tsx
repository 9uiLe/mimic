import { useState } from "react";

const LEVELS = ["100", "75", "50", "25", "0"] as const;

export default function TimerDemo() {
  const [version, setVersion] = useState<"before" | "after">("before");
  const [visible, setVisible] = useState(false);
  const [level, setLevel] = useState<(typeof LEVELS)[number]>("100");
  const [paused, setPaused] = useState(false);
  const before = version === "before";

  const tick = () => {
    setLevel((current) => {
      const i = LEVELS.indexOf(current);
      const lastIndex = LEVELS.length - 1;
      if (i < 0 || i >= lastIndex) {
        setVisible(false);
        return "100";
      }
      const next = LEVELS[i + 1] ?? "100";
      if (next === "0") {
        setVisible(false);
        return "100";
      }
      return next;
    });
  };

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
        data-coupling="group"
        role="tablist"
        aria-label="表示バージョン"
      >
        <button
          type="button"
          role="tab"
          aria-selected={before}
          onClick={() => setVersion("before")}
        >
          Before：止まらない
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!before}
          onClick={() => setVersion("after")}
        >
          After：読む間は止まる
        </button>
      </div>
      <div className="tba-timer-stage">
        {visible ? (
          <div
            className="tba-toast"
            data-pausable={before ? "false" : "true"}
            data-paused={!before && paused ? "true" : "false"}
            role="status"
            aria-live="polite"
            onPointerEnter={() => !before && setPaused(true)}
            onPointerLeave={() => !before && setPaused(false)}
            onFocus={() => !before && setPaused(true)}
            onBlur={() => !before && setPaused(false)}
          >
            <div className="tba-toast-row">
              <span>下書きを保存しました。変更内容は、あとから履歴で確認できます。</span>
              <button type="button" className="tba-close" onClick={() => setVisible(false)}>
                閉じる
              </button>
            </div>
            <div className="tba-bar-track" data-level={level} />
          </div>
        ) : (
          <p data-salience="tertiary">トーストは出ていません。</p>
        )}
      </div>
      <div data-layout="row" data-coupling="group" className="tba-actions">
        <button
          type="button"
          className="tba-primary-btn"
          onClick={() => {
            setLevel("100");
            setVisible(true);
            setPaused(false);
          }}
        >
          トーストを出す
        </button>
        {visible && (before || !paused) ? (
          <button type="button" className="tba-btn" onClick={tick}>
            時間を進める
          </button>
        ) : null}
      </div>
      <p data-salience="secondary">
        {before
          ? "「時間を進める」でバーが減り、0% で消えます。一時停止はありません。"
          : "ホバーかフォーカス中は一時停止し、進めるボタンは隠れます。"}
      </p>
    </div>
  );
}
