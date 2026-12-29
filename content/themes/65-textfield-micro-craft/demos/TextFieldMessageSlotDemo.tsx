import { useEffect, useId, useRef, useState } from "react";

function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export default function TextFieldMessageSlotDemo() {
  const [lane, setLane] = useState<"before" | "after">("after");
  const [bValue, setBValue] = useState("");
  const [aValue, setAValue] = useState("");
  const [bShow, setBShow] = useState(false);
  const [aShow, setAShow] = useState(false);
  const [bShift, setBShift] = useState(0);
  const [aShift, setAShift] = useState(0);
  const [bMax, setBMax] = useState(0);
  const [aMax, setAMax] = useState(0);

  const bWrap = useRef<HTMLDivElement | null>(null);
  const aWrap = useRef<HTMLDivElement | null>(null);
  const bBtn = useRef<HTMLButtonElement | null>(null);
  const aBtn = useRef<HTMLButtonElement | null>(null);
  const bBase = useRef<number | null>(null);
  const aBase = useRef<number | null>(null);
  const bId = useId();
  const aId = useId();

  useEffect(() => {
    const measure = (
      wrap: HTMLDivElement | null,
      btn: HTMLButtonElement | null,
      base: { current: number | null },
      setShift: (n: number) => void,
      setMax: (fn: (prev: number) => number) => void,
    ) => {
      if (!wrap || !btn) return;
      const top = btn.getBoundingClientRect().top - wrap.getBoundingClientRect().top;
      if (base.current === null) {
        base.current = top;
        setShift(0);
        return;
      }
      const delta = Math.round(top - base.current);
      setShift(delta);
      setMax((prev) => Math.max(prev, Math.abs(delta)));
    };
    void bShow;
    void aShow;
    void bValue;
    void aValue;
    const id = window.requestAnimationFrame(() => {
      measure(bWrap.current, bBtn.current, bBase, setBShift, setBMax);
      measure(aWrap.current, aBtn.current, aBase, setAShift, setAMax);
    });
    return () => window.cancelAnimationFrame(id);
  }, [bShow, aShow, bValue, aValue]);

  const applyBefore = (value: string, force?: boolean) => {
    setBValue(value);
    if (force === true) setBShow(true);
    else if (force === false) setBShow(false);
    else setBShow(value.trim().length > 0 && !isEmail(value));
  };

  const applyAfter = (value: string, force?: boolean) => {
    setAValue(value);
    if (force === true) setAShow(true);
    else if (force === false) setAShow(false);
    else setAShow(value.trim().length > 0 && !isEmail(value));
  };

  const errorText = "メールアドレスの形式が正しくありません。「@」とドメインを確認してください。";

  return (
    <div
      className="demo"
      data-demo-id="text-field-message-slot"
      data-demo-state={lane}
      data-theme="65-textfield-micro-craft"
    >
      <div
        className="preview-frame tf-mc-panel"
        data-preview-frame=""
        data-demo-panel="before"
        data-spacing-exempt="before-demo"
        data-typography-exempt="before-demo"
        data-coupling="group"
      >
        <p className="tf-mc-head" data-salience="primary">
          Before：エラー文を出し入れする
        </p>
        <div ref={bWrap} className="tf-mc-stack">
          <label htmlFor={bId} data-salience="primary">
            メールアドレス
          </label>
          <input
            id={bId}
            className="tf-mc-plain"
            type="email"
            inputMode="email"
            autoComplete="off"
            autoCapitalize="off"
            placeholder="name@example.com"
            value={bValue}
            data-invalid={bShow ? "true" : undefined}
            onChange={(event) => applyBefore(event.target.value)}
          />
          {bShow ? (
            <p className="tf-mc-msg" data-tone="error" data-salience="secondary">
              {errorText}
            </p>
          ) : null}
          <button ref={bBtn} type="button" className="cta-primary tf-mc-submit">
            送信
          </button>
        </div>
        <p
          className="demo-measure"
          data-salience="secondary"
          data-shift={bShift !== 0 ? "true" : undefined}
        >
          送信ボタンの移動：{bShift > 0 ? "+" : ""}
          {bShift}px（これまでの最大 {bMax}px）
        </p>
        <div className="tf-mc-actions" data-layout="row" data-coupling="pair">
          <button
            type="button"
            className="cta-secondary"
            onClick={() => {
              setLane("after");
              applyBefore("taro@", true);
            }}
          >
            エラーを出す
          </button>
          <button
            type="button"
            className="cta-secondary"
            onClick={() => applyBefore("taro@example.com", false)}
          >
            エラーを消す
          </button>
        </div>
      </div>

      <div
        className="preview-frame tf-mc-panel"
        data-preview-frame=""
        data-demo-panel="after"
        data-coupling="group"
      >
        <p className="tf-mc-head" data-salience="primary">
          After：メッセージ用の場所を最初から確保する
        </p>
        <div ref={aWrap} className="tf-mc-stack">
          <label htmlFor={aId} data-salience="primary">
            メールアドレス
          </label>
          <input
            id={aId}
            className="tf-mc-plain"
            type="email"
            inputMode="email"
            autoComplete="off"
            autoCapitalize="off"
            placeholder="name@example.com"
            value={aValue}
            data-invalid={aShow ? "true" : undefined}
            onChange={(event) => applyAfter(event.target.value)}
          />
          <p
            className="tf-mc-slot"
            data-tone={aShow ? "error" : "neutral"}
            data-salience="secondary"
          >
            {aShow ? errorText : "入力例：name@example.com"}
          </p>
          <button ref={aBtn} type="button" className="cta-primary tf-mc-submit">
            送信
          </button>
        </div>
        <p
          className="demo-measure"
          data-salience="secondary"
          data-shift={aShift !== 0 ? "true" : undefined}
        >
          送信ボタンの移動：{aShift > 0 ? "+" : ""}
          {aShift}px（これまでの最大 {aMax}px）
        </p>
        <div className="tf-mc-actions" data-layout="row" data-coupling="pair">
          <button type="button" className="cta-secondary" onClick={() => applyAfter("taro@", true)}>
            エラーを出す
          </button>
          <button
            type="button"
            className="cta-secondary"
            onClick={() => applyAfter("taro@example.com", false)}
          >
            エラーを消す
          </button>
        </div>
      </div>
      <p className="demo-note" data-salience="secondary">
        「エラーを出す」「エラーを消す」を交互に押すか、欄に「taro@」のような途中の値を入れてください。Before
        ではエラー文の高さぶん、下の「送信」が動きます。After
        では補助文とエラー文が同じ場所を使うので、送信ボタンは動きません。移動量は、各カードの上端から送信ボタンまでの距離を測り、最初の位置との差を
        px で出しています。
      </p>
    </div>
  );
}
