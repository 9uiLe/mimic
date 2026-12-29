import { useState } from "react";

type DemoMode = "before" | "after";
type InputState = "incomplete" | "complete";

export default function DisabledActionDemo() {
  const [mode, setMode] = useState<DemoMode>("before");
  const [inputState, setInputState] = useState<InputState>("incomplete");
  const [note, setNote] = useState("「保存」をタップして反応を確かめてください。");
  const nickname = inputState === "complete" ? "たつや" : "";

  return (
    <div className="demo" data-demo-id="disabled-action" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="無効ボタンの表示切替"
      >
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
      </div>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="入力状態"
      >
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
      </div>
      <SavePanel
        panel={mode}
        nickname={nickname}
        complete={inputState === "complete"}
        onNote={setNote}
      />
      <p
        className="status"
        data-coupling="atom"
        data-inset="pair"
        data-salience="supporting"
        aria-live="polite"
      >
        {note}
      </p>
      <p className="demo-note" data-salience="supporting">
        Before では、有効でも無効でも同じ青い文字なので、押せない理由がわかりません。After
        では、ボタンの形で「押すもの」だと示し、無効時は塗りを弱め、すぐ下に「ニックネームを入力すると保存できます」と理由を添えています。
      </p>
    </div>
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
    <div
      className="preview-card"
      data-demo-panel={panel}
      data-spacing-exempt={before ? "before-demo" : undefined}
      data-crap-scope={before ? undefined : ""}
      data-coupling="group"
      data-inset="group"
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
          <button
            type="button"
            className="cta-primary"
            disabled={disabled}
            style={{ opacity: disabled ? 0.45 : 1 }}
            onClick={() =>
              onNote(
                complete ? "保存しました。" : "ボタンは無効です。理由は下の説明文を見てください。",
              )
            }
          >
            保存
          </button>
          {disabled ? (
            <p className="demo-note" data-salience="supporting">
              ニックネームを入力すると保存できます
            </p>
          ) : null}
        </>
      )}
    </div>
  );
}
