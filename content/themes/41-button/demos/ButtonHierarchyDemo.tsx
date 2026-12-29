import { useEffect, useRef, useState } from "react";

type Version = "before" | "after";
type BtnScene = "default" | "pressed" | "loading" | "disabled";

const SCENE_KEYS = [
  "default",
  "pressed",
  "loading",
  "disabled",
] as const satisfies readonly BtnScene[];

const SCENE_LABELS: Record<BtnScene, string> = {
  default: "Default",
  pressed: "Pressed",
  loading: "Loading",
  disabled: "Disabled",
};

export default function ButtonHierarchyDemo() {
  const [version, setVersion] = useState<Version>("before");
  const [scene, setScene] = useState<BtnScene>("default");

  return (
    <div
      className="demo"
      data-demo-id="button-hierarchy"
      data-demo-state={version}
      data-theme="41-button"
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
          aria-selected={version === "before"}
          onClick={() => setVersion("before")}
        >
          Before（階層なし）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={version === "after"}
          onClick={() => setVersion("after")}
        >
          After（階層と状態あり）
        </button>
      </div>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="ボタン状態"
      >
        {SCENE_KEYS.map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={scene === key}
            onClick={() => setScene(key)}
          >
            {SCENE_LABELS[key]}
          </button>
        ))}
      </div>
      <SaveDialogPanel version={version} scene={scene} />

      <p className="demo-note" data-salience="supporting">
        Before と
        After、そして状態を切り替えて、同じ「変更内容を保存しますか？」の場面を比べてください。ボタンは実際に押せます。
      </p>
    </div>
  );
}

function SaveDialogPanel({ version, scene }: { version: Version; scene: BtnScene }) {
  const before = version === "before";
  const loading = scene === "loading";
  const disabled = scene === "disabled";
  const pressed = scene === "pressed";
  const [log, setLog] = useState("");
  const [pressCount, setPressCount] = useState(0);
  const [localLoading, setLocalLoading] = useState(false);
  const idleWidthRef = useRef<number | null>(null);
  const primaryRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!before && !loading && primaryRef.current && idleWidthRef.current === null) {
      idleWidthRef.current = primaryRef.current.offsetWidth;
    }
  }, [before, loading]);

  const note = before
    ? loading
      ? "Before：読み込み中はラベルが消えてスピナーだけになり、ボタンの幅と高さが変わります。"
      : disabled
        ? "Before：無効に見えるボタンが押せてしまい、理由も書かれていません。"
        : "Before：「OK」と「キャンセル」が同じ強さで、高さは 32px です。"
    : loading
      ? "After：スピナーと文言を出し、幅は通常時と同じまま。処理中はタップを受け付けません。"
      : disabled
        ? "After：無効時は全体を薄くし、直下に理由を表示します。"
        : pressed
          ? "After：Pressed では塗りを一段暗くし、わずかに縮めて操作を受け付けたことを返します。"
          : "After：Primary・Secondary・Tertiary で視線が主要行動へ向かいます。";

  const triggerSave = () => {
    if (before) {
      setPressCount((c) => c + 1);
      setLog(
        `「OK」を押しました（${pressCount + 1}回目）。処理中の表示がないため、何度でも押せます。`,
      );
      return;
    }
    setLog("「変更を保存」を押しました。処理中は同じボタンを受け付けません。");
    setLocalLoading(true);
    window.setTimeout(() => setLocalLoading(false), 1200);
  };

  const showLoading = before ? loading : loading || localLoading;

  return (
    <div data-coupling="group" data-inset="group">
      <article
        className="btn-save-stage"
        data-inset="group"
        data-spacing-exempt={before ? "before-demo" : undefined}
        data-typography-exempt={before ? "before-demo" : undefined}
      >
        <p data-salience="primary">変更内容を保存しますか？</p>
        {before ? (
          <div data-layout="stack" data-coupling="pair">
            <button type="button" className="cta-primary btn-before-ok" onClick={triggerSave}>
              {showLoading ? <span className="btn-spinner" aria-hidden="true" /> : null}
              <span>{showLoading ? "" : "OK"}</span>
            </button>
            <button
              type="button"
              className="cta-primary btn-before-ok"
              onClick={() => setLog("「キャンセル」を押しました。")}
            >
              キャンセル
            </button>
            <button
              type="button"
              className="cta-secondary btn-before-fake-disabled"
              onClick={() =>
                setLog("無効に見えるボタンを押しました。理由はどこにも書かれていません。")
              }
            >
              下書きに戻す
            </button>
          </div>
        ) : (
          <div data-layout="stack" data-coupling="pair">
            <div data-layout="stack" data-coupling="atom">
              <span className="btn-role-tag" data-salience="metadata">
                Primary：画面にひとつ
              </span>
              <button
                ref={primaryRef}
                type="button"
                className={`cta-primary btn-primary${pressed ? " btn-pressed" : ""}`}
                disabled={disabled || showLoading}
                data-demo-intentional={disabled ? "preview" : undefined}
                aria-busy={showLoading}
                style={{ minWidth: idleWidthRef.current ?? undefined }}
                onClick={triggerSave}
              >
                {showLoading ? <span className="btn-spinner" aria-hidden="true" /> : null}
                <span>{showLoading ? "保存しています…" : "変更を保存"}</span>
              </button>
            </div>
            <MotionSecondary
              disabled={disabled}
              onPick={() => setLog("「下書きに戻す」を押しました。")}
            />
            <MotionTertiary
              disabled={disabled}
              onPick={() => setLog("「キャンセル」を押しました。")}
            />
            {disabled ? (
              <p className="btn-disabled-reason" data-salience="supporting">
                保存できません：タイトルが未入力です。
              </p>
            ) : null}
          </div>
        )}
      </article>
      {log ? (
        <p className="demo-note" data-salience="supporting">
          {log}
        </p>
      ) : null}
      <p className="demo-note" data-salience="supporting">
        {note}
      </p>
    </div>
  );
}

function MotionSecondary({ disabled, onPick }: { disabled: boolean; onPick: () => void }) {
  const [pressed, setPressed] = useState(false);
  return (
    <div data-layout="stack" data-coupling="atom">
      <span className="btn-role-tag" data-salience="metadata">
        Secondary：代替の操作
      </span>
      <button
        type="button"
        className="cta-secondary btn-secondary"
        disabled={disabled}
        data-demo-intentional={disabled ? "preview" : undefined}
        data-pressed={pressed ? "true" : undefined}
        onPointerDown={() => setPressed(true)}
        onPointerUp={() => setPressed(false)}
        onPointerLeave={() => setPressed(false)}
        onClick={onPick}
      >
        下書きに戻す
      </button>
    </div>
  );
}

function MotionTertiary({ disabled, onPick }: { disabled: boolean; onPick: () => void }) {
  return (
    <div data-layout="stack" data-coupling="atom">
      <span className="btn-role-tag" data-salience="metadata">
        Tertiary：優先度の低い操作
      </span>
      <button
        type="button"
        className="cta-flat btn-tertiary"
        disabled={disabled}
        data-demo-intentional={disabled ? "preview" : undefined}
        onClick={onPick}
      >
        キャンセル
      </button>
    </div>
  );
}
