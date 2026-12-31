import { useState } from "react";
import { Content, Inset, Layout, Surface } from "../../../demo-kit";

type DemoMode = "before" | "after";
type InputState = "incomplete" | "complete";

export default function DisabledActionDemo() {
  const [mode, setMode] = useState<DemoMode>("before");
  const [inputState, setInputState] = useState<InputState>("incomplete");
  const [note, setNote] = useState("「保存」をタップして反応を確かめてください。");
  const nickname = inputState === "complete" ? "たつや" : "";

  return (
    <Layout.DemoRoot demoId="disabled-action" state={mode}>
      <Content.Segmented
        label="無効ボタンの表示切替"
        value={mode}
        options={[
          { value: "before", label: "Before（文字リンク風）" },
          { value: "after", label: "After（ボタン＋理由）" },
        ]}
        onChange={setMode}
      />
      <Content.Segmented
        label="入力状態"
        value={inputState}
        options={[
          { value: "incomplete", label: "入力が未完了" },
          { value: "complete", label: "入力が完了" },
        ]}
        onChange={setInputState}
      />
      <SavePanel
        panel={mode}
        nickname={nickname}
        complete={inputState === "complete"}
        onNote={setNote}
      />
      <Inset.Pad
        as="p"
        inset="pair"
        gap="atom"
        hook="status"
        data-salience="supporting"
        aria-live="polite"
      >
        {note}
      </Inset.Pad>
      <Content.Caption salience="supporting">
        Before では、有効でも無効でも同じ青い文字なので、押せない理由がわかりません。After
        では、ボタンの形で「押すもの」だと示し、無効時は塗りを弱め、すぐ下に「ニックネームを入力すると保存できます」と理由を添えています。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}

function SavePanel({
  panel,
  nickname,
  complete,
  onNote,
}: {
  panel: DemoMode;
  nickname: string;
  complete: boolean;
  onNote: (text: string) => void;
}) {
  const before = panel === "before";
  const disabled = !complete;

  return (
    <Surface.Preview
      gap="group"
      panel={panel}
      hook="preview-card"
      data-spacing-exempt={before ? "before-demo" : undefined}
      data-crap-scope={before ? undefined : ""}
    >
      <p data-salience="primary">ニックネーム</p>
      <input
        readOnly
        value={nickname}
        placeholder="未入力"
        aria-label="ニックネーム"
        style={{
          width: "100%",
          boxSizing: "border-box",
          padding: "var(--space-8) var(--space-16)",
          borderRadius: "var(--radius-md)",
          border: "1px solid var(--color-line)",
        }}
      />
      {before ? (
        <button
          type="button"
          className="text-accent"
          style={{ background: "none", border: "none", padding: 0, minHeight: 44 }}
          onClick={() =>
            onNote(
              disabled
                ? "タップしましたが何も起きません。文字リンクと同じ見た目なので、壊れているのか入力不足なのか判断できません。"
                : "保存しました。",
            )
          }
        >
          保存
        </button>
      ) : (
        <>
          <Surface.PrimaryButton
            type="button"
            disabled={disabled}
            style={{ opacity: disabled ? 0.45 : 1 }}
            onClick={() =>
              onNote(
                complete ? "保存しました。" : "ボタンは無効です。理由は下の説明文を見てください。",
              )
            }
          >
            保存
          </Surface.PrimaryButton>
          {disabled ? (
            <Content.Caption salience="supporting">
              ニックネームを入力すると保存できます
            </Content.Caption>
          ) : null}
        </>
      )}
    </Surface.Preview>
  );
}
