import {
  type ChangeEvent,
  type MouseEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";

type FormatKind = "phone" | "card";

function toHalfWidth(input: string): string {
  return input
    .replace(/[\uFF01-\uFF5E]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
    .replace(/\u3000/g, " ")
    .replace(/[\u2010-\u2015\u2212\u30FC]/g, "-");
}

function digitsOf(input: string): string {
  return toHalfWidth(input).replace(/\D/g, "");
}

function formatPhone(digits: string): string {
  const d = digits.slice(0, 11);
  if (d.length <= 3) return d;
  if (d.length <= 7) return `${d.slice(0, 3)}-${d.slice(3)}`;
  return `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}`;
}

function formatCard(digits: string): string {
  const d = digits.slice(0, 16);
  const parts: string[] = [];
  for (let i = 0; i < d.length; i += 4) parts.push(d.slice(i, i + 4));
  return parts.join(" ");
}

function formatByKind(kind: FormatKind, digits: string): string {
  return kind === "phone" ? formatPhone(digits) : formatCard(digits);
}

function countDigits(input: string): number {
  const half = toHalfWidth(input);
  let n = 0;
  for (let i = 0; i < half.length; i++) {
    if (/\d/.test(half[i] ?? "")) n += 1;
  }
  return n;
}

function caretAfterDigits(formatted: string, digitCount: number): number {
  if (digitCount <= 0) return 0;
  let seen = 0;
  for (let i = 0; i < formatted.length; i++) {
    if (/\d/.test(formatted[i] ?? "")) {
      seen += 1;
      if (seen === digitCount) return i + 1;
    }
  }
  return formatted.length;
}

export default function TextFieldFormatDemo() {
  const [lane, setLane] = useState<"before" | "after">("after");
  const [kind, setKind] = useState<FormatKind>("phone");
  const [bValue, setBValue] = useState("");
  const [aValue, setAValue] = useState("");
  const [bCaret, setBCaret] = useState("—");
  const [aCaret, setACaret] = useState("—");
  const [bNote, setBNote] = useState("まだ入力していません。");
  const [aNote, setANote] = useState("まだ入力していません。");
  const [clearFocus, setClearFocus] = useState("まだクリアボタンを押していません。");
  const [naiveFocus, setNaiveFocus] = useState("まだクリアボタンを押していません。");
  const [keepValue, setKeepValue] = useState("090-1234-5678");
  const [naiveValue, setNaiveValue] = useState("090-1234-5678");

  const aRef = useRef<HTMLInputElement | null>(null);
  const keepRef = useRef<HTMLInputElement | null>(null);
  const naiveRef = useRef<HTMLInputElement | null>(null);
  const aCaretTarget = useRef<number | null>(null);

  useEffect(() => {
    const el = aRef.current;
    const pos = aCaretTarget.current;
    if (!el || pos === null) return;
    void aValue;
    el.setSelectionRange(pos, pos);
    aCaretTarget.current = null;
    setACaret(String(pos));
  }, [aValue]);

  const sample =
    kind === "phone" ? "　０９０ １２３４ ５６７８　" : "　４１１１ １１１１　１１１１ １１１１　";
  const maxDigits = kind === "phone" ? 11 : 16;
  const label = kind === "phone" ? "電話番号" : "カード番号（練習用の数字）";

  const onBeforeChange = (event: ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    setBValue(raw);
    const pos = event.target.selectionStart;
    setBCaret(pos === null ? "—" : String(pos));
    setBNote("整形していないので、貼り付けた空白や全角がそのまま残ります。");
  };

  const onAfterChange = (event: ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    const caret = event.target.selectionStart ?? raw.length;
    const digitsBefore = countDigits(raw.slice(0, caret));
    const digits = digitsOf(raw).slice(0, maxDigits);
    const formatted = formatByKind(kind, digits);
    const nextCaret = caretAfterDigits(formatted, Math.min(digitsBefore, digits.length));
    aCaretTarget.current = nextCaret;
    setAValue(formatted);
    const trimmed = raw !== raw.trim() || /[\uFF10-\uFF19\u3000]/.test(raw);
    setANote(
      trimmed
        ? "前後の空白を取り除き、全角の数字を半角に直してから、区切りを入れました。"
        : "数字だけを残して区切りを入れ、カーソルは「カーソルより前にある数字の個数」を基準に戻しました。",
    );
  };

  const insertSample = (which: "before" | "after") => {
    if (which === "before") {
      setBValue(sample);
      setBCaret(String(sample.length));
      setBNote("サンプルを入れました。全角スペースと全角数字が残ったままです。");
      return;
    }
    const digits = digitsOf(sample).slice(0, maxDigits);
    const formatted = formatByKind(kind, digits);
    aCaretTarget.current = formatted.length;
    setAValue(formatted);
    setANote("サンプルを正規化しました。空白は消え、半角になり、区切りが入りました。");
  };

  const switchKind = (next: FormatKind) => {
    setLane("after");
    setKind(next);
    setBValue("");
    setAValue("");
    setBCaret("—");
    setACaret("—");
    setBNote("種類を切り替えました。");
    setANote("種類を切り替えました。");
  };

  return (
    <div
      className="demo"
      data-demo-id="text-field-format"
      data-demo-state={lane}
      data-theme="65-textfield-micro-craft"
    >
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="入力の種類"
      >
        <button
          type="button"
          role="tab"
          aria-selected={kind === "phone"}
          onClick={() => {
            setLane("after");
            switchKind("phone");
          }}
        >
          電話番号
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={kind === "card"}
          onClick={() => switchKind("card")}
        >
          カード番号
        </button>
      </div>
      <p className="demo-note" data-salience="secondary">
        貼り付け用サンプル：<span className="tf-mc-sample">{sample}</span>
        。本物のカード番号は入れず、練習用の数字だけを使ってください。
      </p>

      <div
        className="preview-frame tf-mc-panel"
        data-preview-frame=""
        data-demo-panel="before"
        data-spacing-exempt="before-demo"
        data-typography-exempt="before-demo"
        data-coupling="group"
      >
        <p className="tf-mc-head" data-salience="primary">
          Before：貼り付けた文字をそのまま受け取る
        </p>
        <div className="tf-mc-shell">
          <input
            className="tf-mc-input"
            aria-label={`${label} Before`}
            inputMode="numeric"
            autoComplete="off"
            value={bValue}
            onChange={onBeforeChange}
            onSelect={(event) => {
              const pos = event.currentTarget.selectionStart;
              if (pos !== null) setBCaret(String(pos));
            }}
            placeholder={kind === "phone" ? "09012345678" : "4111111111111111"}
          />
        </div>
        <p className="demo-measure" data-salience="secondary">
          カーソル位置：{bCaret}
        </p>
        <p className="demo-note" data-salience="secondary">
          {bNote}
        </p>
        <button type="button" className="cta-secondary" onClick={() => insertSample("before")}>
          サンプルを入れる
        </button>
      </div>

      <div
        className="preview-frame tf-mc-panel"
        data-preview-frame=""
        data-demo-panel="after"
        data-coupling="group"
      >
        <p className="tf-mc-head" data-salience="primary">
          After：トリム・半角化・区切り・カーソル保持
        </p>
        <div className="tf-mc-shell">
          <input
            ref={aRef}
            className="tf-mc-input tf-mc-input-tabular"
            aria-label={`${label} After`}
            inputMode="numeric"
            autoComplete="off"
            value={aValue}
            onChange={onAfterChange}
            placeholder={kind === "phone" ? "090-1234-5678" : "4111 1111 1111 1111"}
          />
        </div>
        <p className="demo-measure" data-salience="secondary">
          復元したカーソル位置：{aCaret}
        </p>
        <p className="demo-note" data-salience="secondary">
          {aNote}
        </p>
        <button type="button" className="cta-secondary" onClick={() => insertSample("after")}>
          サンプルを入れる
        </button>
      </div>

      <div className="preview-frame tf-mc-panel" data-preview-frame="" data-coupling="group">
        <p className="tf-mc-head" data-salience="primary">
          クリアボタンとフォーカス
        </p>
        <p className="demo-note" data-salience="secondary">
          下の2つは、クリアしたあとに入力欄へフォーカスが残るかを比べます。スマホでは、フォーカスが外れるとキーボードが閉じます。
        </p>

        <div
          data-demo-panel="before"
          data-spacing-exempt="before-demo"
          data-typography-exempt="before-demo"
        >
          <p data-salience="primary">Before：押した瞬間にボタンへフォーカスが移る</p>
          <div className="tf-mc-shell">
            <input
              ref={naiveRef}
              className="tf-mc-input"
              aria-label="クリア比較 Before"
              value={naiveValue}
              onChange={(event) => setNaiveValue(event.target.value)}
              onBlur={() =>
                setNaiveFocus("入力欄からフォーカスが外れました。スマホではキーボードが閉じます。")
              }
              onFocus={() => setNaiveFocus("入力欄にフォーカスがあります。")}
            />
            {naiveValue.length > 0 ? (
              <button
                type="button"
                className="tf-mc-clear"
                aria-label="Before の入力を消す"
                onClick={() => setNaiveValue("")}
              >
                ×
              </button>
            ) : null}
          </div>
          <p className="demo-note" data-salience="secondary">
            {naiveFocus}
          </p>
        </div>

        <div data-demo-panel="after">
          <p data-salience="primary">After：押下時に preventDefault してフォーカスを残す</p>
          <div className="tf-mc-shell">
            <input
              ref={keepRef}
              className="tf-mc-input"
              aria-label="クリア比較 After"
              value={keepValue}
              onChange={(event) => setKeepValue(event.target.value)}
              onBlur={() => setClearFocus("入力欄からフォーカスが外れました。")}
              onFocus={() => setClearFocus("入力欄にフォーカスがあります。")}
            />
            {keepValue.length > 0 ? (
              <button
                type="button"
                className="tf-mc-clear"
                aria-label="After の入力を消す"
                onMouseDown={(event: MouseEvent<HTMLButtonElement>) => event.preventDefault()}
                onPointerDown={(event: PointerEvent<HTMLButtonElement>) => event.preventDefault()}
                onClick={() => {
                  setKeepValue("");
                  keepRef.current?.focus({ preventScroll: true });
                  setClearFocus(
                    "消しました。入力欄のフォーカスは残っています。キーボードは閉じません。",
                  );
                }}
              >
                ×
              </button>
            ) : null}
          </div>
          <p className="demo-note" data-salience="secondary">
            {clearFocus}
          </p>
        </div>
        <button
          type="button"
          className="cta-secondary"
          onClick={() => {
            setKeepValue("090-1234-5678");
            setNaiveValue("090-1234-5678");
            setClearFocus("まだクリアボタンを押していません。");
            setNaiveFocus("まだクリアボタンを押していません。");
          }}
        >
          クリア比較を元に戻す
        </button>
      </div>
    </div>
  );
}
