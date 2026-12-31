import { useId, useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

type Tone = "neutral" | "error" | "ok";
function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}
function emailProblem(value: string): string {
  const trimmed = value.trim();
  if (trimmed.length === 0) return "メールアドレスを入力してください。";
  if (!trimmed.includes("@"))
    return "「@」が入っていません。name@example.com の形で入力してください。";
  if (!isEmail(trimmed)) return "「@」の後ろにドメイン（example.com など）を続けてください。";
  return "";
}
function statusWord(tone: Tone) {
  return tone === "error" ? "エラー" : tone === "ok" ? "OK" : "まだ判定しない";
}
export default function TextFieldValidationDemo() {
  const [lane, setLane] = useState<"before" | "after">("after");
  const [bValue, setBValue] = useState("");
  const [aValue, setAValue] = useState("");
  const [aBlurred, setABlurred] = useState(false);
  const [aHadError, setAHadError] = useState(false);
  const bId = useId();
  const aId = useId();
  const bTone: Tone = bValue.length === 0 ? "neutral" : isEmail(bValue) ? "ok" : "error";
  const bMessage =
    bValue.length === 0
      ? "入力例：name@example.com"
      : bTone === "ok"
        ? "使える形式です。"
        : "メールアドレスの形式が正しくありません。";
  let aTone: Tone = "neutral";
  let aMessage = "入力例：name@example.com";
  const aValid = isEmail(aValue);
  if (aHadError) {
    if (aValid) {
      aTone = "ok";
      aMessage = "直りました。使える形式です。";
    } else {
      aTone = "error";
      aMessage = emailProblem(aValue);
    }
  } else if (aBlurred && aValue.trim().length > 0) {
    if (aValid) {
      aTone = "ok";
      aMessage = "使える形式です。";
    } else {
      aTone = "error";
      aMessage = emailProblem(aValue);
    }
  }
  const reset = () => {
    setLane("after");
    setBValue("");
    setAValue("");
    setABlurred(false);
    setAHadError(false);
  };
  return (
    <Layout.DemoRoot
      demoId="text-field-validation"
      demoState={lane}
      theme="65-textfield-micro-craft"
    >
      <Surface.Preview
        data-spacing-exempt="before-demo"
        data-typography-exempt="before-demo"
        gap={"group"}
        data-demo-panel="before"
        className="tf-mc-panel"
      >
        <p className="tf-mc-head" data-salience="primary">
          Before：1文字目から毎回チェックする
        </p>
        <label htmlFor={bId} data-salience="primary">
          メールアドレス
        </label>
        <div className="tf-mc-shell" data-tone={bTone}>
          <Surface.Field
            id={bId}
            className="tf-mc-input"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder="name@example.com"
            value={bValue}
            onChange={(event) => setBValue(event.target.value)}
          />
        </div>
        <p className="tf-mc-msg" data-tone={bTone} data-salience="secondary" aria-live="polite">
          {statusWord(bTone)}：{bMessage}
        </p>
      </Surface.Preview>

      <Surface.Preview gap={"group"} data-demo-panel="after" className="tf-mc-panel">
        <p className="tf-mc-head" data-salience="primary">
          After：Reward Early, Punish Late
        </p>
        <label htmlFor={aId} data-salience="primary">
          メールアドレス
        </label>
        <div className="tf-mc-shell" data-tone={aTone}>
          <Surface.Field
            id={aId}
            className="tf-mc-input"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder="name@example.com"
            value={aValue}
            onChange={(event) => {
              const next = event.target.value;
              setAValue(next);
              if (aBlurred && next.trim().length > 0 && !isEmail(next)) setAHadError(true);
            }}
            onBlur={() => {
              setABlurred(true);
              if (aValue.trim().length > 0 && !isEmail(aValue)) setAHadError(true);
            }}
          />
        </div>
        <p className="tf-mc-msg" data-tone={aTone} data-salience="secondary" aria-live="polite">
          {statusWord(aTone)}：{aMessage}
        </p>
      </Surface.Preview>

      <Surface.Button
        type="button"
        onClick={() => {
          setLane("after");
          reset();
        }}
        tone="secondary"
      >
        両方を空に戻す
      </Surface.Button>
      <Content.Caption salience="secondary">
        試し方：両方に「t」と1文字だけ入れてください。Before はすぐ赤くなります。After
        は入力中は何も言いません。続けて「taro@example」まで打ち、欄の外をタップしてフォーカスを外すと、After
        も初めてエラーを出します。そのあと「.com」を足すと、フォーカスを外さなくても、条件を満たした瞬間に緑へ戻ります。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
