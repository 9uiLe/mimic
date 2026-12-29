import { useId, useState } from "react";

type Version = "before" | "after";
type FieldScene = "default" | "focus" | "error" | "valid" | "disabled";

const SCENE_KEYS = [
  "default",
  "focus",
  "error",
  "valid",
  "disabled",
] as const satisfies readonly FieldScene[];

const SCENE_LABELS: Record<FieldScene, string> = {
  default: "Default",
  focus: "Focus",
  error: "Error",
  valid: "Valid",
  disabled: "Disabled",
};

function validateEmail(value: string): string | null {
  if (!value.includes("@")) return "「@」より後ろにドメイン（example.com など）を入れてください。";
  const parts = value.split("@");
  if (parts.length < 2 || !parts[1]?.includes("."))
    return "「@」より後ろにドメイン（example.com など）を入れてください。";
  return null;
}

export default function TextFieldStatesDemo() {
  const [version, setVersion] = useState<Version>("after");
  const [scene, setScene] = useState<FieldScene>("default");

  return (
    <div
      className="demo"
      data-demo-id="text-field-states"
      data-demo-state={version}
      data-theme="43-text-field"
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
          Before（ラベルなし）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={version === "after"}
          onClick={() => setVersion("after")}
        >
          After（ラベルと補助文あり）
        </button>
      </div>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="入力状態"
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
      <EmailFieldPanel version={version} scene={scene} />
    </div>
  );
}

function EmailFieldPanel({ version, scene }: { version: Version; scene: FieldScene }) {
  const before = version === "before";
  const inputId = useId();
  const hintId = useId();
  const [text, setText] = useState("");
  const [touched, setTouched] = useState(false);
  const [focused, setFocused] = useState(false);

  const forcedError = scene === "error";
  const forcedValid = scene === "valid";
  const forcedDisabled = scene === "disabled";
  const forcedFocus = scene === "focus";

  const liveError = before
    ? text.length > 0
      ? "エラー：E-1023"
      : null
    : touched || forcedError
      ? validateEmail(text)
      : null;

  const showError = before ? Boolean(liveError) : forcedError || (touched && Boolean(liveError));
  const showValid = !before && forcedValid && !showError && text.length > 0;
  const disabled = !before && forcedDisabled;
  const isFocused = before ? false : forcedFocus || focused;

  const note = before
    ? "Before：1文字で赤枠と意味不明なエラーコード。プレースホルダーだけが欄の意味を示します。"
    : disabled
      ? "Disabled：薄くし、変更できる場所を補助文で示します。"
      : showError
        ? "Error：枠を赤くし、何が問題かとどう直すかを文章で示します。"
        : showValid
          ? "Valid：必要な場面だけ短く確認します。"
          : isFocused
            ? "Focus：太い枠と外側のフォーカスリングで、今どの欄か分かります。"
            : "Default：ラベルは常に表示され、補助文が用途を先に伝えます。";

  return (
    <div data-coupling="group" data-inset="group">
      <div
        className="field-demo-panel"
        data-inset="group"
        data-coupling="pair"
        data-spacing-exempt={before ? "before-demo" : undefined}
        data-typography-exempt={before ? "before-demo" : undefined}
      >
        <p data-salience="primary">アカウント登録</p>
        {before ? (
          <div data-layout="stack" data-coupling="atom">
            <input
              id={inputId}
              className="field-before-input"
              type="text"
              placeholder="メールアドレスを入力"
              value={text}
              aria-invalid={showError}
              onChange={(e) => setText(e.target.value)}
            />
            {showError ? (
              <p className="field-before-error" data-salience="metadata">
                {liveError}
              </p>
            ) : (
              <p className="demo-note" data-salience="supporting">
                入力欄に文字を入れてみてください。
              </p>
            )}
          </div>
        ) : (
          <div className="field-after" data-layout="stack" data-coupling="atom">
            <label htmlFor={inputId} data-salience="secondary">
              メールアドレス <span data-salience="metadata">必須</span>
            </label>
            <div
              className={`field-after-row${showError ? " is-error" : ""}${isFocused ? " is-focus" : ""}${disabled ? " is-disabled" : ""}`}
            >
              <span className="field-affix" data-salience="metadata" aria-hidden="true">
                @
              </span>
              <input
                id={inputId}
                className="field-after-input"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="例：taro@example.com"
                disabled={disabled}
                aria-invalid={showError}
                aria-describedby={hintId}
                value={text}
                onFocus={() => setFocused(true)}
                onBlur={() => {
                  setFocused(false);
                  setTouched(true);
                }}
                onChange={(e) => setText(e.target.value)}
              />
              {isFocused && text && !disabled ? (
                <button
                  type="button"
                  className="field-clear"
                  aria-label="入力を消去"
                  onClick={() => setText("")}
                >
                  ×
                </button>
              ) : null}
            </div>
            <p
              id={hintId}
              data-salience={showError ? "primary" : "supporting"}
              role={showError ? "alert" : undefined}
            >
              {showError ? (
                <>⚠ {liveError ?? validateEmail(text)}</>
              ) : showValid ? (
                <>✓ 使えるメールアドレスです。</>
              ) : disabled ? (
                <>ログイン中のアドレスです。変更はアカウント設定から行えます。</>
              ) : (
                <>確認メールをこのアドレスに送ります。</>
              )}
            </p>
          </div>
        )}
      </div>
      <p className="demo-note" data-salience="supporting">
        {note}
      </p>
    </div>
  );
}
