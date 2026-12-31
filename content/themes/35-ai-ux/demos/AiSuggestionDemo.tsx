import { useState } from "react";
import { Content, Inset, Layout, Surface } from "../../../demo-kit";

type Mode = "before" | "after";
type AfterPhase = "idle" | "generating" | "proposed" | "editing" | "approved" | "failed";

const ANSWERS = [
  "鶏むね肉の香味だれ。鶏むね肉をそぎ切りにし、しょうゆ、酢、ねぎ、しょうがで作っただれに10分ほど漬けます。焼く前に片栗粉を薄くまぶすと、しっとり仕上がります。",
  "鶏むね肉とキャベツのレンジ蒸し。耐熱皿にそぎ切りの鶏むね肉とざく切りのキャベツを重ね、酒をふってラップをし、600Wで5分加熱します。ポン酢で食べます。",
];

export default function AiSuggestionDemo() {
  const [mode, setMode] = useState<Mode>("before");
  const [saved, setSaved] = useState(false);
  const [phase, setPhase] = useState<AfterPhase>("idle");
  const [variant, setVariant] = useState(0);
  const [draft, setDraft] = useState("");

  const resetAfter = () => {
    setPhase("idle");
    setVariant(0);
    setDraft("");
  };

  const answerText = draft !== "" ? draft : (ANSWERS[variant] ?? "");
  const before = mode === "before";

  return (
    <Layout.DemoRoot demoId="ai-suggestion" state={mode}>
      <Content.Segmented label="AI 提案 UI の比較">
        <button
          type="button"
          role="tab"
          aria-selected={before}
          onClick={() => {
            setMode("before");
            setSaved(false);
            resetAfter();
          }}
        >
          Before（断定・ブラックボックス）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!before}
          onClick={() => {
            setMode("after");
            setSaved(false);
            resetAfter();
          }}
        >
          After（提案・検証できる）
        </button>
      </Content.Segmented>

      <Surface.Preview gap="group" hook="plan-card">
        <p className="demo-kicker" data-salience="metadata">
          質問：冷蔵庫の鶏むね肉で、15分で作れる夕食を教えて
        </p>

        {before ? (
          <>
            <p data-salience="secondary">
              これが最適です。鶏むね肉の香味だれを作ってください。調理時間は必ず12分で、失敗することはありません。塩分は1.2gです。
            </p>
            <Layout.Row gap="pair">
              <Surface.PrimaryButton type="button" onClick={() => setSaved(true)}>
                献立に保存
              </Surface.PrimaryButton>
            </Layout.Row>
            {saved ? (
              <p className="muted" data-salience="supporting">
                保存しました。内容を確かめる手段も、あとで直す手段もありません。
              </p>
            ) : null}
          </>
        ) : (
          <>
            {phase === "idle" ? (
              <Layout.Row gap="pair">
                <Surface.PrimaryButton type="button" onClick={() => setPhase("generating")}>
                  提案を作る
                </Surface.PrimaryButton>
              </Layout.Row>
            ) : null}

            {phase === "generating" ? (
              <>
                <Inset.Pad inset="pair" hook="callout" role="status" aria-live="polite">
                  <p className="muted" data-salience="secondary">
                    冷蔵庫の材料と調理時間をもとに、候補を組み立てています…
                  </p>
                  <Inset.Pad
                    inset="atom"
                    hook="metric"
                    aria-hidden="true"
                    style={{ height: "var(--space-8)", overflow: "hidden" }}
                  >
                    <div
                      style={{
                        width: "60%",
                        height: "100%",
                        background: "var(--color-accent-soft)",
                      }}
                    />
                  </Inset.Pad>
                </Inset.Pad>
                <Layout.Row gap="pair">
                  <Surface.Button
                    variant="secondary"
                    type="button"
                    onClick={() => setPhase("proposed")}
                  >
                    生成を進める
                  </Surface.Button>
                  <Surface.Button
                    variant="secondary"
                    type="button"
                    onClick={() => setPhase("idle")}
                  >
                    中止
                  </Surface.Button>
                </Layout.Row>
              </>
            ) : null}

            {phase === "failed" ? (
              <>
                <p data-salience="secondary">
                  提案を取得できませんでした。ネットワークが不安定な可能性があります。
                </p>
                <Surface.PrimaryButton type="button" onClick={() => setPhase("generating")}>
                  もう一度試す
                </Surface.PrimaryButton>
              </>
            ) : null}

            {phase === "proposed" || phase === "editing" || phase === "approved" ? (
              <>
                <p className="muted" data-salience="metadata">
                  AI の提案（案 {variant + 1}）
                </p>
                {phase === "editing" ? (
                  <Layout.Stack as="label" gap="pair" data-layout="stack">
                    <span className="muted" data-salience="metadata">
                      編集
                    </span>
                    <textarea
                      value={answerText}
                      rows={5}
                      onChange={(event) => setDraft(event.target.value)}
                      style={{ width: "100%", minHeight: "8rem" }}
                    />
                  </Layout.Stack>
                ) : (
                  <p data-salience="secondary">{answerText}</p>
                )}
                {phase !== "approved" ? (
                  <Inset.Pad inset="pair" hook="callout">
                    <p data-salience="supporting">
                      一部に推測が含まれます。加熱時間は肉の厚さで変わるため、中心まで火が通っているか確認してください。
                    </p>
                  </Inset.Pad>
                ) : null}
                <Layout.Stack gap="pair">
                  <span className="muted" data-salience="metadata">
                    参照した情報
                  </span>
                  <a href="https://example.com/recipe-prep" data-salience="supporting">
                    保存済みレシピ：鶏むね肉の下処理
                  </a>
                  <a href="https://example.com/pantry" data-salience="supporting">
                    登録した冷蔵庫の材料リスト
                  </a>
                </Layout.Stack>
                {phase === "approved" ? (
                  <p className="muted" data-salience="supporting">
                    {draft !== ""
                      ? "編集した内容を、確認のうえで保存しました。"
                      : "提案を確認のうえで保存しました。"}
                  </p>
                ) : (
                  <Layout.Row gap="pair">
                    <Surface.Button
                      variant="secondary"
                      type="button"
                      onClick={() =>
                        setPhase((current) => (current === "editing" ? "proposed" : "editing"))
                      }
                    >
                      {phase === "editing" ? "編集を終える" : "編集"}
                    </Surface.Button>
                    <Surface.Button
                      variant="secondary"
                      type="button"
                      onClick={() => {
                        setVariant(variant === 0 ? 1 : 0);
                        setDraft("");
                        setPhase("proposed");
                      }}
                    >
                      作り直す
                    </Surface.Button>
                    <Surface.PrimaryButton
                      type="button"
                      onClick={() => {
                        setPhase("approved");
                        if (phase === "editing") setDraft(answerText);
                      }}
                    >
                      この内容で保存
                    </Surface.PrimaryButton>
                  </Layout.Row>
                )}
              </>
            ) : null}
          </>
        )}
      </Surface.Preview>

      <Content.Caption salience="supporting">
        <strong>
          {before
            ? "Before：根拠も修正手段もない断定的な回答"
            : "After：状態・根拠・不確実性・人の承認がある回答"}
        </strong>
        <br />
        {before
          ? "「最適」「必ず」と断定しているのに根拠は示されず、生成中かどうかも分かりません。誤りがあってもそのまま保存されます。"
          : "生成中の状態と中止、提案であることの明示、参照元、編集・作り直し・承認で、人が最後に決められます。失敗時はやり直しを試してください。"}
      </Content.Caption>
      <Content.Caption salience="supporting">
        冷蔵庫の材料から夕食を提案する AI アシスタントです。Before と After を切り替え、After
        では「提案を作る」から生成の流れを進めて、編集や作り直しも試してください。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
