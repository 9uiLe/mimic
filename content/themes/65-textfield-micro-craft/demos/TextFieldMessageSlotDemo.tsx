import { useState } from "react";

type Version = "before" | "after";
type MsgScene = "hint" | "error";

export default function TextFieldMessageSlotDemo() {
  const [version, setVersion] = useState<Version>("after");
  const [scene, setScene] = useState<MsgScene>("hint");
  const before = version === "before";

  const hint = "確認メールをお送りします。";
  const error =
    "このメールアドレスは既に登録されています。ログインするか別のアドレスを使ってください。";

  return (
    <div
      className="demo"
      data-demo-id="text-field-message-slot"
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
          Before（領域なし）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!before}
          onClick={() => setVersion("after")}
        >
          After（スロット予約）
        </button>
      </div>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="メッセージ種別"
      >
        <button
          type="button"
          role="tab"
          aria-selected={scene === "hint"}
          onClick={() => setScene("hint")}
        >
          補助文
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={scene === "error"}
          onClick={() => setScene("error")}
        >
          エラー
        </button>
      </div>
      <div className="tf-mc-panel" data-inset="group" data-coupling="cluster">
        <div className="tf-mc-wrap">
          <div className="tf-mc-row">
            <input
              className="tf-mc-input"
              type="email"
              defaultValue="hana@example.com"
              aria-label="メールアドレス"
            />
          </div>
          {before ? (
            scene === "error" ? (
              <p className="tf-mc-error" data-salience="supporting">
                {error}
              </p>
            ) : (
              <p className="tf-mc-hint" data-salience="supporting">
                {hint}
              </p>
            )
          ) : (
            <div className="tf-mc-messages" aria-live="polite">
              {scene === "error" ? (
                <p className="tf-mc-error" data-salience="supporting">
                  {error}
                </p>
              ) : (
                <p className="tf-mc-hint" data-salience="supporting">
                  {hint}
                </p>
              )}
            </div>
          )}
        </div>
        <button type="button" className="tf-mc-submit">
          次へ進む
        </button>
      </div>
      <p className="demo-note" data-salience="supporting">
        {before
          ? "Before：エラー出現で「次へ」ボタンが下に押し出されます（layout shift）。"
          : "After：min-height 2.5rem のスロットで helper/error を差し替え、CTA 位置が固定です。"}
      </p>
    </div>
  );
}
