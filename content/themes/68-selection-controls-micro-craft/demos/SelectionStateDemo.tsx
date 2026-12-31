import { useEffect, useRef, useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

const CHILDREN = ["サラダ", "スープ", "メインのおかず"];

type ParentState = "off" | "mixed" | "on";
type Version = "before" | "after";
type SavePhase = "idle" | "saving" | "failed";

function parentState(kids: boolean[]): ParentState {
  const n = kids.filter(Boolean).length;
  if (n === 0) return "off";
  if (n === kids.length) return "on";
  return "mixed";
}

function prefersReducedMotion(): boolean {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}

export default function SelectionStateDemo() {
  const [version, setVersion] = useState<Version>("after");
  const [kids, setKids] = useState([true, false, false]);
  const [syncOn, setSyncOn] = useState(false);
  const [failNext, setFailNext] = useState(true);
  const [phase, setPhase] = useState<SavePhase>("idle");
  const [ignored, setIgnored] = useState(0);
  const [log, setLog] = useState("まだ操作していません。");
  const timer = useRef<number | null>(null);
  const confirmed = useRef(false);

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  const parent = parentState(kids);
  const count = kids.filter(Boolean).length;
  const parentText =
    parent === "mixed"
      ? `一部選択（${count} / ${kids.length}）`
      : parent === "on"
        ? "すべて選択"
        : "未選択";

  const toggleParent = () => {
    const next = parent !== "on";
    setKids(kids.map(() => next));
    setVersion(next ? "after" : "before");
  };

  const startSync = () => {
    if (phase === "saving") {
      setIgnored((n) => n + 1);
      return;
    }
    const next = !syncOn;
    setSyncOn(next);
    setPhase("saving");
    setLog(`先に表示を ${next ? "オン" : "オフ"} にしました。サーバーへ保存中…`);
    const willFail = failNext;
    const finish = () => {
      if (willFail) {
        setSyncOn(confirmed.current);
        setPhase("failed");
        setVersion("before");
        setLog(
          `保存できませんでした。表示を元の ${confirmed.current ? "オン" : "オフ"} に戻しました。`,
        );
      } else {
        confirmed.current = next;
        setPhase("idle");
        setVersion("after");
        setLog("保存しました。");
      }
      timer.current = null;
    };
    timer.current = window.setTimeout(finish, prefersReducedMotion() ? 0 : 1100);
  };

  return (
    <Layout.DemoRoot
      data-spacing-exempt="preview-demo"
      demoId="selection-state"
      state={version}
      theme="68-selection-controls-micro-craft"
    >
      <Surface.Preview gap="pair" hook="sel-mc-card">
        <p data-salience="primary">親チェックボックスの中間状態</p>
        {/* biome-ignore lint/a11y/useSemanticElements: mixed parent checkbox demo */}
        <button
          type="button"
          role="checkbox"
          aria-checked={parent === "mixed" ? "mixed" : parent === "on"}
          onClick={() => {
            toggleParent();
            if (parent !== "on") setVersion("after");
            else setVersion("before");
          }}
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
              onClick={() =>
                setKids((prev) => prev.map((value, index) => (index === i ? !value : value)))
              }
            >
              <span className="sel-mc-box" data-on={kids[i] ? "true" : "false"} aria-hidden="true">
                {kids[i] ? "✓" : ""}
              </span>
              {label}
            </button>
          ))}
        </div>
        <Content.Measurement>親の状態：{parentText}</Content.Measurement>
      </Surface.Preview>
      <Surface.Preview gap="pair" hook="sel-mc-card">
        <p data-salience="primary">非同期保存する Switch の楽観的更新</p>
        <div className="sel-mc-switch-row">
          <span id="sel-mc-icloud-sync">iCloud と同期する</span>
          <button
            type="button"
            role="switch"
            aria-checked={syncOn}
            aria-busy={phase === "saving"}
            aria-labelledby="sel-mc-icloud-sync"
            onClick={startSync}
            className="sel-mc-track sel-mc-track-crafted"
            data-saving={phase === "saving" ? "true" : "false"}
          >
            <span
              className="sel-mc-thumb sel-mc-thumb-crafted"
              data-on={syncOn ? "true" : "false"}
            />
          </button>
        </div>
        <Surface.Button
          variant="secondary"
          type="button"
          aria-pressed={failNext}
          onClick={() => setFailNext((value) => !value)}
        >
          次の保存を失敗させる：{failNext ? "オン" : "オフ"}
        </Surface.Button>
        <Content.Caption
          salience="supporting"
          role="status"
          data-failed={phase === "failed" ? "true" : "false"}
        >
          {log}
          {phase === "failed" ? " 通信を確認して、もう一度お試しください。" : ""}
        </Content.Caption>
        <Content.Measurement>保存中に押して無視された回数：{ignored}</Content.Measurement>
      </Surface.Preview>
      <Content.Caption salience="supporting">
        子のチェックを 1
        つずつ切り替えると、親は横線の「−」（一部選択）になります。親を押すとすべて選択、もう一度押すとすべて解除です。下の
        Switch は、押した瞬間に切り替わり、約 1
        秒後に保存結果が届きます。「次の保存を失敗させる」がオンなら元の状態へ戻り、短いエラー文が出ます。保存中にもう一度押すと、その操作は無視されます。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
