import { useEffect, useRef, useState } from "react";
import { Content, Inset, Layout, Surface } from "../../../demo-kit";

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
    <Layout.DemoRoot demoId="button-hierarchy" demoState={version} theme="41-button">
      <Content.Segmented label="表示バージョン">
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
      </Content.Segmented>
      <Content.Segmented label="ボタン状態">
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
      </Content.Segmented>
      <SaveDialogPanel version={version} scene={scene} />

      <Content.Caption salience="supporting">
        Before と
        After、そして状態を切り替えて、同じ「変更内容を保存しますか？」の場面を比べてください。ボタンは実際に押せます。
      </Content.Caption>
    </Layout.DemoRoot>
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
    <Inset.Pad inset={"group"} gap={"group"}>
      <Surface.Preview
        data-spacing-exempt={before ? "before-demo" : undefined}
        data-typography-exempt={before ? "before-demo" : undefined}
        className="btn-save-stage"
        as="article"
      >
        <p data-salience="primary">変更内容を保存しますか？</p>
        {before ? (
          <Layout.Stack gap={"pair"}>
            <Surface.PrimaryButton onClick={triggerSave} className="btn-before-ok">
              {showLoading ? <span className="btn-spinner" aria-hidden="true" /> : null}
              <span>{showLoading ? "" : "OK"}</span>
            </Surface.PrimaryButton>
            <Surface.PrimaryButton
              onClick={() => setLog("「キャンセル」を押しました。")}
              className="btn-before-ok"
            >
              キャンセル
            </Surface.PrimaryButton>
            <Surface.Button
              type="button"
              onClick={() =>
                setLog("無効に見えるボタンを押しました。理由はどこにも書かれていません。")
              }
              className="btn-before-fake-disabled"
              tone="secondary"
            >
              下書きに戻す
            </Surface.Button>
          </Layout.Stack>
        ) : (
          <Layout.Stack gap={"pair"}>
            <Layout.Stack gap={"atom"}>
              <span className="btn-role-tag" data-salience="metadata">
                Primary：画面にひとつ
              </span>
              <Surface.Button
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
              </Surface.Button>
            </Layout.Stack>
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
          </Layout.Stack>
        )}
      </Surface.Preview>
      {log ? <Content.Caption salience="supporting">{log}</Content.Caption> : null}
      <Content.Caption salience="supporting">{note}</Content.Caption>
    </Inset.Pad>
  );
}
function MotionSecondary({ disabled, onPick }: { disabled: boolean; onPick: () => void }) {
  const [pressed, setPressed] = useState(false);
  return (
    <Layout.Stack gap={"atom"}>
      <span className="btn-role-tag" data-salience="metadata">
        Secondary：代替の操作
      </span>
      <Surface.Button
        type="button"
        disabled={disabled}
        data-demo-intentional={disabled ? "preview" : undefined}
        data-pressed={pressed ? "true" : undefined}
        onPointerDown={() => setPressed(true)}
        onPointerUp={() => setPressed(false)}
        onPointerLeave={() => setPressed(false)}
        onClick={onPick}
        className="btn-secondary"
        tone="secondary"
      >
        下書きに戻す
      </Surface.Button>
    </Layout.Stack>
  );
}
function MotionTertiary({ disabled, onPick }: { disabled: boolean; onPick: () => void }) {
  return (
    <Layout.Stack gap={"atom"}>
      <span className="btn-role-tag" data-salience="metadata">
        Tertiary：優先度の低い操作
      </span>
      <Surface.Button
        type="button"
        disabled={disabled}
        data-demo-intentional={disabled ? "preview" : undefined}
        onClick={onPick}
        className="btn-tertiary"
        tone="flat"
      >
        キャンセル
      </Surface.Button>
    </Layout.Stack>
  );
}
