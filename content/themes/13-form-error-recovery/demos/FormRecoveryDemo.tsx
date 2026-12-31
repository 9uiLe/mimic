import { type ChangeEvent, useState } from "react";
import { Content, Inset, Layout, Surface } from "../../../demo-kit";

type DemoMode = "before" | "after";
function emailLooksValid(value: string) {
  return value.includes("@") && /\.\w/.test(value);
}
export default function FormRecoveryDemo() {
  const [mode, setMode] = useState<DemoMode>("before");
  const [beforeEmail, setBeforeEmail] = useState("tatsuya@example");
  const [beforePass, setBeforePass] = useState("1234");
  const [beforeAlert, setBeforeAlert] = useState(false);
  const [afterEmail, setAfterEmail] = useState("tatsuya@example");
  const [afterPass, setAfterPass] = useState("1234");
  const [emailBlurred, setEmailBlurred] = useState(true);
  const [passBlurred, setPassBlurred] = useState(true);
  const [afterSubmitted, setAfterSubmitted] = useState(false);
  const [afterBlockedHint, setAfterBlockedHint] = useState(false);
  const emailValid = emailLooksValid(afterEmail);
  const passValid = afterPass.length >= 8;
  const isAfter = mode === "after";
  return (
    <Layout.DemoRoot demoId="form-recovery" demoState={mode}>
      <Content.Segmented label="フォームエラー回復の比較">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => {
            setMode("before");
            setBeforeAlert(false);
          }}
        >
          Before（不親切なエラー）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => setMode("after")}
        >
          After（具体的な回復ガイド）
        </button>
      </Content.Segmented>

      <Surface.Preview
        data-typography-exempt={isAfter ? undefined : "before-demo"}
        data-spacing-exempt={isAfter ? undefined : "before-demo"}
        gap={"cluster"}
        className="preview-card"
      >
        <p className={isAfter ? "text-success" : "text-danger"} data-salience="supporting">
          {isAfter
            ? "After: 常時ラベル ＋ 具体的なインライン回復ガイド"
            : "Before: プレースホルダー頼み ＋ 送信時の雑なエラーアラート"}
        </p>

        {!isAfter ? (
          <Layout.Stack
            onSubmit={(event) => {
              event.preventDefault();
              setBeforeAlert(true);
            }}
            gap={"pair"}
            as="form"
          >
            <Surface.Field
              id="before-email"
              type="text"
              autoComplete="email"
              value={beforeEmail}
              placeholder="メールアドレス"
              onChange={(e: ChangeEvent<HTMLInputElement>) => setBeforeEmail(e.target.value)}
            />
            <Surface.Field
              id="before-pass"
              type="password"
              autoComplete="new-password"
              value={beforePass}
              placeholder="パスワード"
              onChange={(e: ChangeEvent<HTMLInputElement>) => setBeforePass(e.target.value)}
            />
            <Surface.PrimaryButton type="submit">登録する</Surface.PrimaryButton>
            {beforeAlert ? (
              <Surface.Card
                data-salience="secondary"
                role="alert"
                inset={"group"}
                as="p"
                className="danger-soft"
              >
                入力エラー：正しい値を入力してください。（どの欄がなぜダメなのか不明。入力するとプレースホルダーも消えて項目名が分からない）
              </Surface.Card>
            ) : null}
          </Layout.Stack>
        ) : (
          <Layout.Stack
            onSubmit={(event) => {
              event.preventDefault();
              setEmailBlurred(true);
              setPassBlurred(true);
              if (emailValid && passValid) {
                setAfterBlockedHint(false);
                setAfterSubmitted(true);
                return;
              }
              setAfterBlockedHint(true);
            }}
            gap={"pair"}
            as="form"
          >
            <FieldGroup
              label="メールアドレス"
              inputId="after-email"
              type="email"
              autoComplete="email"
              value={afterEmail}
              placeholder="例: name@example.com"
              onChange={(value) => {
                setAfterEmail(value);
                setAfterSubmitted(false);
                setAfterBlockedHint(false);
              }}
              onBlur={() => setEmailBlurred(true)}
              showFeedback={emailBlurred}
              valid={emailValid}
              errorText="ドメイン部分（例: .com）まで含めて入力してください。"
              okText="✓ メールアドレスの形式が有効です"
            />
            <FieldGroup
              label="パスワード（8文字以上）"
              inputId="after-pass"
              type="password"
              autoComplete="new-password"
              value={afterPass}
              placeholder="8文字以上の英数字"
              onChange={(value) => {
                setAfterPass(value);
                setAfterSubmitted(false);
                setAfterBlockedHint(false);
              }}
              onBlur={() => setPassBlurred(true)}
              showFeedback={passBlurred}
              valid={passValid}
              errorText={`あと ${Math.max(0, 8 - afterPass.length)} 文字追加してください（現在 ${afterPass.length} 文字）。`}
              okText="✓ 8文字以上の条件を満たしています"
            />
            <Surface.Button
              type="submit"
              className={emailValid && passValid ? "cta-primary" : "cta-secondary"}
              aria-disabled={!emailValid || !passValid}
            >
              {emailValid && passValid ? "登録する" : "条件を満たすと登録できます"}
            </Surface.Button>
            {afterBlockedHint && (!emailValid || !passValid) ? (
              <Surface.Card
                data-salience="secondary"
                role="status"
                inset={"group"}
                as="p"
                className="muted"
              >
                まだ修正が必要な項目があります。赤いメッセージに従って入力を直してください。
              </Surface.Card>
            ) : null}
            {afterSubmitted ? (
              <Surface.Card
                data-salience="secondary"
                role="status"
                inset={"group"}
                as="p"
                className="text-success"
              >
                ✓ 入力が正しく検証され、スムーズに完了しました。
              </Surface.Card>
            ) : null}
          </Layout.Stack>
        )}
      </Surface.Preview>

      <Content.Caption salience="supporting">
        After ではフィールド直下に修復手順を置き、値が通った瞬間に成功表示へ切り替えます。Before
        はプレースホルダーだけが項目名の代わりになり、送信後の一括エラーで原因が分かりません。
      </Content.Caption>

      <Content.Caption salience="supporting">
        入力欄を実際に書き換えてみてください。After
        では「あと何文字足りないか」「ドメインが必要か」がフィールド直下で即座に分かり、直した瞬間にエラーが消えます。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
function FieldGroup({
  label,
  inputId,
  type,
  autoComplete,
  value,
  placeholder,
  onChange,
  onBlur,
  showFeedback,
  valid,
  errorText,
  okText,
}: {
  label: string;
  inputId: string;
  type: "email" | "password" | "text";
  autoComplete: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  showFeedback: boolean;
  valid: boolean;
  errorText: string;
  okText: string;
}) {
  return (
    <Inset.Pad inset={"atom"} gap={"atom"}>
      <label htmlFor={inputId} data-salience="primary">
        {label}
      </label>
      <Surface.Field
        id={inputId}
        className="plan-row"
        type={type}
        autoComplete={autoComplete}
        value={value}
        placeholder={placeholder}
        aria-invalid={showFeedback && !valid}
        aria-describedby={`${inputId}-hint`}
        onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
        onBlur={onBlur}
      />
      <p
        id={`${inputId}-hint`}
        data-salience="secondary"
        className={valid ? "text-success" : showFeedback ? "text-danger" : undefined}
        role={valid ? "status" : showFeedback ? "alert" : undefined}
      >
        {valid ? okText : showFeedback ? errorText : "\u00a0"}
      </p>
    </Inset.Pad>
  );
}
