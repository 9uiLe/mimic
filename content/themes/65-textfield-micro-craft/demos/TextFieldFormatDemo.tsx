import { useId, useRef, useState } from "react";

type Version = "before" | "after";
type FieldMode = "editable" | "readonly" | "disabled";

function formatAmount(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

export default function TextFieldFormatDemo() {
  const [version, setVersion] = useState<Version>("after");
  const [mode, setMode] = useState<FieldMode>("editable");
  const [amount, setAmount] = useState("1285000");
  const [selection, setSelection] = useState({ start: 0, end: 0 });
  const [caretNote, setCaretNote] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const labelId = useId();
  const inputId = useId();
  const before = version === "before";

  const displayValue = before ? amount : formatAmount(amount);

  const handleSelect = () => {
    const el = inputRef.current;
    if (!el) return;
    setSelection({ start: el.selectionStart ?? 0, end: el.selectionEnd ?? 0 });
  };

  const handleAmountChange = (nextRaw: string) => {
    const digits = nextRaw.replace(/\D/g, "");
    setAmount(digits);
  };

  const handleReformat = () => {
    const formatted = formatAmount(amount);
    const start = Math.min(selection.start, formatted.length);
    const end = Math.min(selection.end, formatted.length);
    setCaretNote(`キャレット復元: ${start}〜${end}（書式後長 ${formatted.length}）`);
    inputRef.current?.setSelectionRange(start, end);
  };

  const handleClear = () => {
    setAmount("");
    setCaretNote("クリア後もフォーカスを欄に維持");
    inputRef.current?.focus({ preventScroll: true });
  };

  return (
    <div
      className="demo"
      data-demo-id="text-field-format"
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
          onClick={() => setVersion("before")}
        >
          Before（14px・ズームリスク）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!before}
          onClick={() => setVersion("after")}
        >
          After（16px・tabular）
        </button>
      </div>
      {!before ? (
        <div
          className="segmented"
          data-layout="row"
          data-coupling="group"
          role="tablist"
          aria-label="フィールド状態"
        >
          {(
            [
              ["editable", "編集可"],
              ["readonly", "readonly"],
              ["disabled", "disabled"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={mode === key}
              onClick={() => setMode(key)}
            >
              {label}
            </button>
          ))}
        </div>
      ) : null}
      <div className="tf-mc-panel" data-inset="group" data-coupling="cluster">
        <div className="tf-mc-wrap">
          <label id={labelId} htmlFor={inputId} data-salience="primary">
            金額（円）
          </label>
          {before ? (
            <input
              id={inputId}
              className="tf-mc-before-input"
              data-typography-exempt="before-demo"
              data-spacing-exempt="before-demo"
              inputMode="numeric"
              value={displayValue}
              aria-labelledby={labelId}
              onChange={(event) => handleAmountChange(event.target.value)}
            />
          ) : (
            <div
              className={`tf-mc-row${mode === "disabled" ? " is-disabled" : ""}${mode === "readonly" ? " is-readonly" : ""}`}
            >
              <span className="tf-mc-prefix" aria-hidden="true">
                ¥
              </span>
              <input
                ref={inputRef}
                id={inputId}
                className="tf-mc-input tf-mc-input--tabular"
                inputMode="numeric"
                value={displayValue}
                readOnly={mode === "readonly"}
                disabled={mode === "disabled"}
                aria-labelledby={labelId}
                aria-readonly={mode === "readonly" ? true : undefined}
                onChange={(event) => handleAmountChange(event.target.value)}
                onSelect={handleSelect}
              />
              <button
                type="button"
                className="tf-mc-clear"
                disabled={mode !== "editable"}
                onClick={handleClear}
              >
                クリア
              </button>
            </div>
          )}
          <div className="tf-mc-messages">
            <p className="tf-mc-hint" data-salience="supporting">
              {before
                ? "14px 入力 — iOS でフォーカスズームのリスク。"
                : mode === "readonly"
                  ? "readonly：値は読めてコピー可、編集不可。"
                  : mode === "disabled"
                    ? "disabled：送信されずフォーカスも原則不可。"
                    : "16px + tabular-nums。クリア後フォーカス維持。"}
            </p>
          </div>
          {!before && mode === "editable" ? (
            <button type="button" className="tf-mc-submit" onClick={handleReformat}>
              書式を再適用（キャレット復元デモ）
            </button>
          ) : null}
        </div>
      </div>
      {caretNote ? (
        <p className="demo-note" data-salience="supporting">
          {caretNote}
        </p>
      ) : null}
    </div>
  );
}
