import { useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

type DemoMode = "before" | "after";
type InputState = "incomplete" | "complete";
export default function DisabledActionDemo() {
  const [mode, setMode] = useState<DemoMode>("before");
  const [inputState, setInputState] = useState<InputState>("incomplete");
  const [note, setNote] = useState("「保存」をタップして反応を確かめてください。");
  const nickname = inputState === "complete" ? "たつや" : "";
  return (
    <Layout.DemoRoot demoId="disabled-action" demoState={mode}>
      <Content.Segmented label="無効ボタンの表示切替">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => setMode("before")}
        >
          Before（文字リンク風）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => setMode("after")}
        >
          After（ボタン＋理由）
        </button>
      </Content.Segmented>
      <Content.Segmented label="入力状態">
        <button
          type="button"
          role="tab"
          aria-selected={inputState === "incomplete"}
          onClick={() => setInputState("incomplete")}
        >
          入力が未完了
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={inputState === "complete"}
          onClick={() => setInputState("complete")}
        >
          入力が完了
        </button>
      </Content.Segmented>
      <SavePanel
        panel={mode}
        nickname={nickname}
        complete={inputState === "complete"}
        onNote={setNote}
      />
      <Surface.Card
        data-salience="supporting"
        aria-live="polite"
        inset={"pair"}
        gap={"atom"}
        as="p"
        className="status"
      >
        {note}
      </Surface.Card>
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
      data-spacing-exempt={before ? "before-demo" : undefined}
      data-crap-scope={before ? undefined : ""}
      gap={"group"}
      data-demo-panel={panel}
      className="preview-card"
    >
      <p data-salience="primary">ニックネーム</p>
      <Surface.Field
        readOnly
        value={nickname}
        placeholder="未入力"
        aria-label="ニックネーム"
        style={{
          width: "100%",
          boxSizing: "border-box",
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
