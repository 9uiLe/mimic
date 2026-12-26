import { useState } from "react";

const CHILDREN = ["サラダ", "スープ", "メイン"];

type ParentState = "off" | "mixed" | "on";

function parentState(kids: boolean[]): ParentState {
  const n = kids.filter(Boolean).length;
  if (n === 0) return "off";
  if (n === kids.length) return "on";
  return "mixed";
}

type Version = "before" | "after";

export default function SelectionStateDemo() {
  const [version, setVersion] = useState<Version>("after");
  const [kids, setKids] = useState([true, false, false]);
  const [syncOn, setSyncOn] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [phase, setPhase] = useState<"idle" | "saving">("idle");
  const [failNext, setFailNext] = useState(true);
  const [pendingOn, setPendingOn] = useState(false);
  const [ignored, setIgnored] = useState(0);
  const [log, setLog] = useState("子を切り替えると親が mixed になります。");

  const parent = parentState(kids);

  const toggleParent = () => {
    const next = parent !== "on";
    setKids(kids.map(() => next));
  };

  const startSync = () => {
    if (phase === "saving") {
      setIgnored((n) => n + 1);
      return;
    }
    const next = !syncOn;
    setSyncOn(next);
    setPendingOn(next);
    setPhase("saving");
    setLog(`表示を ${next ? "オン" : "オフ"} にしました。「保存結果を適用」を押してください。`);
  };

  const applySave = () => {
    if (phase !== "saving") return;
    if (failNext) {
      setSyncOn(confirmed);
      setLog(`保存失敗。表示を ${confirmed ? "オン" : "オフ"} に戻しました。`);
    } else {
      setConfirmed(pendingOn);
      setLog("保存しました。");
    }
    setPhase("idle");
  };

  return (
    <div
      className="demo"
      data-demo-id="selection-state"
      data-demo-state={version}
      data-theme="68-selection-controls-micro-craft"
    >
      <div className="segmented" data-layout="row" role="tablist" aria-label="表示バージョン">
        <button
          type="button"
          role="tab"
          aria-selected={version === "after"}
          onClick={() => setVersion("after")}
        >
          After（mixed・楽観更新）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={version === "before"}
          onClick={() => setVersion("before")}
        >
          Before（中間状態なし）
        </button>
      </div>
      <div className="sel-mc-card">
        <p data-salience="primary">親チェックの中間状態</p>
        {/* biome-ignore lint/a11y/useSemanticElements: mixed parent checkbox demo */}
        <button
          type="button"
          role="checkbox"
          aria-checked={parent === "mixed" ? "mixed" : parent === "on"}
          onClick={toggleParent}
          className="sel-mc-row-after"
        >
          <span
            className="sel-mc-box"
            data-mixed={parent === "mixed" ? "true" : "false"}
            data-on={parent === "on" ? "true" : "false"}
            aria-hidden="true"
          >
            {parent === "mixed" ? "−" : parent === "on" ? "✓" : ""}
          </span>
          買い物リストをすべて選ぶ
        </button>
        <div className="sel-mc-nested">
          {CHILDREN.map((label, i) => (
            // biome-ignore lint/a11y/useSemanticElements: nested checkbox rows in tri-state demo
            <button
              key={label}
              type="button"
              role="checkbox"
              aria-checked={kids[i]}
              className="sel-mc-row-after"
              onClick={() => setKids((prev) => prev.map((v, k) => (k === i ? !v : v)))}
            >
              <span className="sel-mc-box" data-on={kids[i] ? "true" : "false"} aria-hidden="true">
                {kids[i] ? "✓" : ""}
              </span>
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="sel-mc-card">
        <p data-salience="primary">楽観的 Switch（手動で結果適用）</p>
        <div className="sel-mc-switch-row">
          <span id="sel-mc-icloud-sync">iCloud と同期</span>
          <button
            type="button"
            role="switch"
            aria-checked={syncOn}
            aria-busy={phase === "saving"}
            aria-labelledby="sel-mc-icloud-sync"
            onClick={startSync}
            className="sel-mc-track"
          >
            <span className="sel-mc-thumb" style={{ left: syncOn ? "23px" : "3px" }} />
          </button>
        </div>
        <button type="button" aria-pressed={failNext} onClick={() => setFailNext((v) => !v)}>
          次の保存を失敗させる：{failNext ? "オン" : "オフ"}
        </button>
        <button type="button" onClick={applySave} disabled={phase !== "saving"}>
          保存結果を適用
        </button>
        <p role="status" data-salience="secondary">
          {log} 保存中に押して無視：{ignored}
        </p>
      </div>
    </div>
  );
}
