import { useId, useState } from "react";

type Version = "before" | "after";

function validateEmail(value: string): string | null {
  if (!value) return "メールアドレスを入力してください。";
  if (!value.includes("@")) return "「@」より後ろにドメイン（example.com など）を入れてください。";
  const domain = value.split("@")[1];
  if (!domain?.includes(".")) return "ドメインに「.」を含めてください。";
  return null;
}

export default function TextFieldValidationDemo() {
  const [version, setVersion] = useState<Version>("after");
  const [text, setText] = useState("");
  const [touched, setTouched] = useState(false);
  const labelId = useId();
  const inputId = useId();
  const slotId = useId();
  const before = version === "before";

  const error = before
    ? text.length > 0
      ? "エラー：E-1023"
      : null
    : touched
      ? validateEmail(text)
      : null;

  const showError = before ? Boolean(error) : Boolean(error);

  return (
    <div
      className="demo"
      data-demo-id="text-field-validation"
      data-demo-state={version}
      data-theme="65-textfield-micro-craft"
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
          onClick={() => {
            setVersion("before");
            setTouched(false);
            setText("");
          }}
        >
          Before（即叱り）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!before}
          onClick={() => {
            setVersion("after");
            setTouched(false);
            setText("");
          }}
        >
          After（blur 先）
        </button>
      </div>
      <div className="tf-mc-panel" data-inset="group" data-coupling="cluster">
        <div className="tf-mc-wrap">
          <label id={labelId} htmlFor={inputId} data-salience="primary">
            メールアドレス
          </label>
          {before ? (
            <input
              id={inputId}
              className="tf-mc-before-input"
              data-typography-exempt="before-demo"
              data-spacing-exempt="before-demo"
              type="email"
              value={text}
              aria-invalid={showError}
              aria-labelledby={labelId}
              onChange={(event) => setText(event.target.value)}
            />
          ) : (
            <div className="tf-mc-row">
              <input
                id={inputId}
                className="tf-mc-input"
                type="email"
                value={text}
                aria-invalid={showError}
                aria-labelledby={labelId}
                aria-describedby={slotId}
                onChange={(event) => setText(event.target.value)}
                onBlur={() => setTouched(true)}
              />
            </div>
          )}
          {before ? (
            showError ? (
              <p className="tf-mc-error" data-salience="supporting">
                {error}
              </p>
            ) : null
          ) : (
            <div id={slotId} className="tf-mc-messages" aria-live="polite">
              {showError ? (
                <p className="tf-mc-error" data-salience="supporting">
                  {error}
                </p>
              ) : (
                <p className="tf-mc-hint" data-salience="supporting">
                  {touched
                    ? "入力でエラーを解除（reward early）。"
                    : "blur まで検証しません（punish late）。"}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
      <p className="demo-note" data-salience="supporting">
        {before
          ? "Before：1 文字目からエラー。コード E-1023 は直し方を伝えません。"
          : "After：blur で初回検証。エラー後は入力するたびに再検証して解除します。"}
      </p>
    </div>
  );
}
