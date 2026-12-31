import { useEffect, useId, useRef, useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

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
    <Layout.DemoRoot
      data-spacing-exempt="preview-demo"
      demoId="text-field-message-slot"
      state={lane}
      theme="65-textfield-micro-craft"
    >
      <Surface.Preview
        gap="pair"
        panel="before"
        hook="tf-mc-panel"
        data-crap-exempt="preview-demo"
        data-spacing-exempt="before-demo"
        data-typography-exempt="before-demo"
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
          <Surface.PrimaryButton hook="tf-mc-submit" ref={bBtn} type="button">
            送信
          </Surface.PrimaryButton>
        </div>
        <Content.Measurement salience="secondary" data-shift={bShift !== 0 ? "true" : undefined}>
          送信ボタンの移動：{bShift > 0 ? "+" : ""}
          {bShift}px（これまでの最大 {bMax}px）
        </Content.Measurement>
        <Layout.Row gap="pair" hook="tf-mc-actions">
          <Surface.Button
            variant="secondary"
            type="button"
            onClick={() => {
              setLane("after");
              applyBefore("taro@", true);
            }}
          >
            エラーを出す
          </Surface.Button>
          <Surface.Button
            variant="secondary"
            type="button"
            onClick={() => applyBefore("taro@example.com", false)}
          >
            エラーを消す
          </Surface.Button>
        </Layout.Row>
      </Surface.Preview>

      <Surface.Preview gap="pair" panel="after" hook="tf-mc-panel" data-crap-exempt="preview-demo">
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
          <Surface.PrimaryButton hook="tf-mc-submit" ref={aBtn} type="button">
            送信
          </Surface.PrimaryButton>
        </div>
        <Content.Measurement salience="secondary" data-shift={aShift !== 0 ? "true" : undefined}>
          送信ボタンの移動：{aShift > 0 ? "+" : ""}
          {aShift}px（これまでの最大 {aMax}px）
        </Content.Measurement>
        <Layout.Row gap="pair" hook="tf-mc-actions">
          <Surface.Button
            variant="secondary"
            type="button"
            onClick={() => applyAfter("taro@", true)}
          >
            エラーを出す
          </Surface.Button>
          <Surface.Button
            variant="secondary"
            type="button"
            onClick={() => applyAfter("taro@example.com", false)}
          >
            エラーを消す
          </Surface.Button>
        </Layout.Row>
      </Surface.Preview>
      <Content.Caption salience="secondary">
        「エラーを出す」「エラーを消す」を交互に押すか、欄に「taro@」のような途中の値を入れてください。Before
        ではエラー文の高さぶん、下の「送信」が動きます。After
        では補助文とエラー文が同じ場所を使うので、送信ボタンは動きません。移動量は、各カードの上端から送信ボタンまでの距離を測り、最初の位置との差を
        px で出しています。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
