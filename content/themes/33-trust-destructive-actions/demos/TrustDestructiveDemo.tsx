import { useEffect, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Content, Inset, Layout, Surface } from "../../../demo-kit";

type Scenario = "archive" | "delete";
const INITIAL_NOTES = ["買い物メモ", "旅行の計画", "読書リスト"];
export default function TrustDestructiveDemo() {
  const [scenario, setScenario] = useState<Scenario>("archive");
  const isAfter = true;
  return (
    <Layout.DemoRoot demoId="trust-destructive" demoState="after">
      <Content.Segmented label="操作シナリオ">
        <button
          type="button"
          role="tab"
          aria-selected={scenario === "archive"}
          onClick={() => setScenario("archive")}
        >
          元に戻せる：アーカイブ
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={scenario === "delete"}
          onClick={() => setScenario("delete")}
        >
          戻せない：アカウント削除
        </button>
      </Content.Segmented>
      {scenario === "archive" ? (
        <ArchiveScenario isAfter={isAfter} />
      ) : (
        <DeleteAccountScenario isAfter={isAfter} />
      )}

      <Content.Caption salience="supporting">
        切り替えて、2種類の操作を試してください。アーカイブでは、毎回の確認と、実行後の「取り消す」を比べられます。アカウント削除では、影響の説明と入力による確認を体験できます。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
function ArchiveScenario({ isAfter }: { isAfter: boolean }) {
  const [notes, setNotes] = useState(INITIAL_NOTES);
  const [confirming, setConfirming] = useState("");
  const [undoNote, setUndoNote] = useState("");
  const [message, setMessage] = useState("");
  const archive = (title: string) => {
    setNotes((current) => current.filter((note) => note !== title));
    setUndoNote(title);
    setMessage("取り消しました。確認なしで実行し、直後に戻せるほうが速く、安心できます。");
  };
  const reset = () => {
    setNotes(INITIAL_NOTES);
    setConfirming("");
    setUndoNote("");
    setMessage("");
  };
  return (
    <Surface.Preview
      data-spacing-exempt={isAfter ? undefined : "before-demo"}
      data-typography-exempt={isAfter ? undefined : "before-demo"}
      gap={"pair"}
    >
      <p className="muted" data-salience="metadata">
        元に戻せる操作：アーカイブ
      </p>
      <Layout.Stack className="plain-list" gap={"atom"} as="ul">
        {notes.map((note) => (
          <Inset.Pad
            key={note}
            style={{ alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" }}
            as="li"
            inset={"group"}
            row
          >
            <span data-salience="secondary">{note}</span>
            {!isAfter && confirming === note ? (
              <Layout.Row gap="atom" style={{ flexWrap: "wrap" }} as="span">
                <span className="muted" data-salience="supporting">
                  アーカイブしますか？
                </span>
                <Surface.Button
                  type="button"
                  onClick={() => {
                    setNotes((current) => current.filter((item) => item !== note));
                    setConfirming("");
                    setUndoNote(note);
                    setMessage("");
                  }}
                >
                  はい
                </Surface.Button>
                <Surface.Button type="button" onClick={() => setConfirming("")}>
                  いいえ
                </Surface.Button>
              </Layout.Row>
            ) : (
              <Surface.Button
                type="button"
                onClick={() => {
                  if (isAfter) {
                    archive(note);
                    return;
                  }
                  setConfirming(note);
                  setMessage(
                    "確認ダイアログが出ました。元に戻せる操作なのに、毎回ひと手間かかっています。",
                  );
                }}
              >
                アーカイブ
              </Surface.Button>
            )}
          </Inset.Pad>
        ))}
        {notes.length === 0 ? (
          <li data-salience="supporting">メモはすべてアーカイブされました。</li>
        ) : null}
      </Layout.Stack>
      {undoNote ? (
        <Inset.Pad
          role="status"
          style={{ alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" }}
          inset={"group"}
          gap={"atom"}
          row
        >
          <span data-salience="secondary">「{undoNote}」をアーカイブしました</span>
          <Surface.PrimaryButton
            onClick={() => {
              setNotes((current) => [...current, undoNote]);
              setUndoNote("");
              if (isAfter) {
                setMessage(
                  "取り消しました。確認なしで実行し、直後に戻せるほうが速く、安心できます。",
                );
              }
            }}
          >
            取り消す
          </Surface.PrimaryButton>
        </Inset.Pad>
      ) : null}
      <Surface.Button type="button" onClick={reset}>
        リセット
      </Surface.Button>
      {message ? (
        <p className="status" data-salience="secondary" role="status">
          {message}
        </p>
      ) : null}
      <Content.Caption salience="supporting">
        {isAfter
          ? "After はアーカイブをすぐ実行し、直後の「取り消す」で安全を確保します。確認の rare さが、本当に危険な操作の確認の効き目を守ります。"
          : "Before は毎回「アーカイブしますか？」と聞き、流れが止まります。確認に慣れると、重大な操作のダイアログも読まれなくなります。"}
      </Content.Caption>
    </Surface.Preview>
  );
}
function DeleteAccountScenario({ isAfter }: { isAfter: boolean }) {
  const [stage, setStage] = useState<"idle" | "confirm" | "deleted">("idle");
  const [typed, setTyped] = useState("");
  const [weakMessage, setWeakMessage] = useState("");
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const wasOpenRef = useRef(false);
  const inputId = useId();
  const dialogOpen = stage === "confirm";
  useEffect(() => {
    if (!dialogOpen) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        triggerRef.current?.focus({ preventScroll: true });
      }
      return;
    }
    wasOpenRef.current = true;
    const dialog = dialogRef.current;
    const focusTarget =
      dialog?.querySelector<HTMLElement>("input, button:not([disabled])") ?? dialog;
    focusTarget?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      flushSync(() => {
        setStage("idle");
        setTyped("");
      });
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [dialogOpen]);
  const closeDialog = () => {
    flushSync(() => {
      setStage("idle");
      setTyped("");
    });
  };
  return (
    <Inset.Pad inset={"group"} gap={"cluster"}>
      <Surface.Preview
        data-spacing-exempt={isAfter ? undefined : "before-demo"}
        data-typography-exempt={isAfter ? undefined : "before-demo"}
        className="phone-frame"
      >
        {stage !== "deleted" ? (
          <Surface.Card
            {...(dialogOpen ? { inert: true } : {})}
            aria-hidden={dialogOpen}
            inset={"group"}
            gap={"atom"}
            className="phone-body"
          >
            <p className="text-danger" data-salience="primary">
              元に戻せない操作：アカウント削除
            </p>
            <h3 data-salience="primary">アカウント設定</h3>
            <p className="muted" data-salience="secondary">
              メール：user@example.com　保存したメモ：3件　プレミアム：有効
            </p>
            <button
              ref={triggerRef}
              type="button"
              className="text-danger"
              onClick={() => {
                setStage("confirm");
                setTyped("");
                setWeakMessage("");
              }}
            >
              アカウントを削除
            </button>
          </Surface.Card>
        ) : (
          <Surface.Card inset={"group"} gap={"atom"} className="phone-body">
            <p data-salience="secondary">アカウントを削除しました。</p>
            <Surface.Button
              type="button"
              onClick={() => {
                setStage("idle");
                setWeakMessage("");
              }}
            >
              最初に戻る
            </Surface.Button>
          </Surface.Card>
        )}
        {dialogOpen ? (
          <Surface.Preview
            ref={dialogRef}
            role="dialog"
            aria-labelledby={`${inputId}-title`}
            data-spacing-exempt={isAfter ? undefined : "before-demo"}
            data-typography-exempt={isAfter ? undefined : "before-demo"}
            gap={"group"}
            className="preview-card"
          >
            <h3 id={`${inputId}-title`} data-salience="primary">
              {isAfter ? "アカウントを削除しますか？" : "本当に削除しますか？"}
            </h3>
            {isAfter ? (
              <>
                <Layout.Stack className="plain-list" data-salience="secondary" gap={"atom"} as="ul">
                  <li>保存したメモ3件と購入履歴が完全に削除され、元に戻せません。</li>
                  <li>
                    有効なプレミアムは自動では解約されません。App Store
                    の設定から別途解約してください。
                  </li>
                  <li>同じメールアドレスで再登録しても、データは戻りません。</li>
                </Layout.Stack>
                <Layout.Stack htmlFor={inputId} gap={"atom"} as="label">
                  <span data-salience="supporting">確認のため「削除」と入力</span>
                  <Surface.Field
                    id={inputId}
                    type="text"
                    value={typed}
                    onChange={(event) => setTyped(event.target.value)}
                    autoComplete="off"
                  />
                </Layout.Stack>
              </>
            ) : (
              <p className="muted" data-salience="secondary">
                この操作は取り消せません。よろしいですか？
              </p>
            )}
            <Layout.Row style={{ flexWrap: "wrap" }} gap={"pair"}>
              <Surface.Button type="button" onClick={closeDialog}>
                キャンセル
              </Surface.Button>
              <button
                type="button"
                className="danger-soft"
                disabled={isAfter && typed !== "削除"}
                onClick={() => {
                  setStage("deleted");
                  setTyped("");
                  if (!isAfter) {
                    setWeakMessage(
                      "Before は短い確認だけで削除できてしまいます。何が失われるかが十分に伝わっていません。",
                    );
                  }
                }}
              >
                {isAfter ? "完全に削除" : "削除"}
              </button>
            </Layout.Row>
            {isAfter ? (
              <Content.Caption salience="supporting">
                入力による確認は、元に戻せない操作にだけ使います。軽い操作にまで求めると、ただの邪魔になります。
              </Content.Caption>
            ) : null}
          </Surface.Preview>
        ) : null}
      </Surface.Preview>
      {weakMessage ? (
        <p className="status" data-salience="secondary" role="status">
          {weakMessage}
        </p>
      ) : null}
      <Content.Caption salience="supporting">
        {isAfter
          ? "After は失うものと別途必要な手続きを先に示し、「削除」の再入力で意図を確かめます。引き止めの繰り返しではなく、判断材料を渡しています。"
          : "Before は一文の確認だけで削除へ進めます。重大さに対して摩擦が小さく、確認疲れの副作用も生みやすい設計です。"}
      </Content.Caption>
    </Inset.Pad>
  );
}
