import { useState, type ReactNode } from "react";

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

  const answerText = draft !== "" ? draft : ANSWERS[variant];
  const before = mode === "before";

  return (
    <div className="demo" data-demo-id="ai-suggestion" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="pair"
        role="tablist"
        aria-label="AI 提案 UI の比較"
      >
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
      </div>

      <div className="plan-card" data-coupling="group" data-inset="group">
        <p className="demo-kicker" data-salience="metadata">
          質問：冷蔵庫の鶏むね肉で、15分で作れる夕食を教えて
        </p>

        {before ? (
          <>
            <p data-salience="secondary">
              これが最適です。鶏むね肉の香味だれを作ってください。調理時間は必ず12分で、失敗することはありません。塩分は1.2gです。
            </p>
            <motionlessRow>
              <button type="button" className="cta-primary" onClick={() => setSaved(true)}>
                献立に保存
              </button>
            </motionlessRow>
            {saved ? (
              <p className="muted" data-salience="supporting">
                保存しました。内容を確かめる手段も、あとで直す手段もありません。
              </p>
            ) : null}
          </>
        ) : (
          <>
            {phase === "idle" ? (
              <div data-layout="row" data-coupling="pair">
                <button type="button" className="cta-primary" onClick={() => setPhase("generating")}>
                  提案を作る
                </button>
                <button type="button" className="cta-secondary" onClick={() => setPhase("failed")}>
                  失敗の例を見る
                </button>
              </div>
            ) : null}

            {phase === "generating" ? (
              <>
                <div className="callout" data-inset="pair" role="status" aria-live="polite">
                  <p className="muted" data-salience="secondary">
                    冷蔵庫の材料と調理時間をもとに、候補を組み立てています…
                  </p>
                  <div
                    className="metric"
                    data-inset="atom"
                    aria-hidden="true"
                    style={{ height: "var(--space-8)", padding: 0, overflow: "hidden" }}
                  >
                    <div
                      style={{
                        width: "60%",
                        height: "100%",
                        background: "var(--color-accent-soft)",
                      }}
                    />
                  </div>
                </div>
                <div data-layout="row" data-coupling="pair">
                  <button type="button" className="cta-secondary" onClick={() => setPhase("proposed")}>
                    生成を進める
                  </button>
                  <button type="button" className="cta-secondary" onClick={() => setPhase("idle")}>
                    中止
                  </button>
                </div>
              </>
            ) : null}

            {phase === "failed" ? (
              <>
                <p data-salience="secondary">
                  提案を取得できませんでした。ネットワークが不安定な可能性があります。
                </p>
                <button type="button" className="cta-primary" onClick={() => setPhase("generating")}>
                  もう一度試す
                </button>
              </>
            ) : null}

            {phase === "proposed" || phase === "editing" || phase === "approved" ? (
              <>
                <p className="muted" data-salience="metadata">
                  AI の提案（案 {variant + 1}）
                </p>
                {phase === "editing" ? (
                  <label data-layout="stack" data-coupling="pair">
                    <span className="muted" data-salience="metadata">
                      提案を編集
                    </span>
                    <textarea
                      value={answerText}
                      rows={5}
                      onChange={(event) => setDraft(event.target.value)}
                      style={{ width: "100%", minHeight: "8rem" }}
                    />
                  </label>
                ) : (
                  <p data-salience="secondary">{answerText}</p>
                )}
                {phase !== "approved" ? (
                  <div className="callout" data-inset="pair">
                    <p data-salience="supporting">
                      一部に推測が含まれます。加熱時間は肉の厚さで変わるため、中心まで火が通っているか確認してください。
                    </p>
                  </div>
                ) : null}
                <motionlessStack>
                  <span className="muted" data-salience="metadata">
                    参照した情報
                  </span>
                  <a href="https://example.com/recipe-prep" data-salience="supporting">
                    保存済みレシピ：鶏むね肉の下処理
                  </a>
                  <a href="https://example.com/pantry" data-salience="supporting">
                    登録した冷蔵庫の材料リスト
                  </a>
                </motionlessStack>
                {phase === "approved" ? (
                  <p className="muted" data-salience="supporting">
                    {draft !== ""
                      ? "編集した内容を、確認のうえで保存しました。"
                      : "提案を確認のうえで保存しました。"}
                  </p>
                ) : (
                  <div data-layout="row" data-coupling="pair">
                    <button
                      type="button"
                      className="cta-secondary"
                      onClick={() =>
                        setPhase((current) => (current === "editing" ? "proposed" : "editing"))
                      }
                    >
                      {phase === "editing" ? "編集を終える" : "編集"}
                    </button>
                    <button
                      type="button"
                      className="cta-secondary"
                      onClick={() => {
                        setVariant(variant === 0 ? 1 : 0);
                        setDraft("");
                        setPhase("proposed");
                      }}
                    >
                      作り直す
                    </button>
                    <button
                      type="button"
                      className="cta-primary"
                      onClick={() => {
                        setPhase("approved");
                        if (phase === "editing") setDraft(answerText);
                      }}
                    >
                      この内容で保存
                    </button>
                  </div>
                )}
              </>
            ) : null}
          </>
        )}
      </div>

      <p className="demo-note" data-salience="supporting">
        <strong>
          {before
            ? "Before：根拠も修正手段もない断定的な回答"
            : "After：状態・根拠・不確実性・人の承認がある回答"}
        </strong>
        <br />
        {before
          ? "「最適」「必ず」と断定しているのに根拠は示されず、生成中かどうかも分かりません。誤りがあってもそのまま保存されます。"
          : "生成中の状態と中止、提案であることの明示、参照元、編集・作り直し・承認で、人が最後に決められます。失敗時はやり直しを試してください。"}
      </p>
    </div>
  );
}

function motionlessRow({ children }: { children: ReactNode }) {
  return (
    <div data-layout="row" data-coupling="pair">
      {children}
    </div>
  );
}

function motionlessStack({ children }: { children: ReactNode }) {
  return (
    <div data-layout="stack" data-coupling="pair">
      {children}
    </div>
  );
}