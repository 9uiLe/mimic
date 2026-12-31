import { useState } from "react";
import { Content, Inset, Layout, Surface } from "../../../demo-kit";

type DemoMode = "before" | "after";

type Flags = {
  proximity: boolean;
  alignment: boolean;
  repetition: boolean;
  contrast: boolean;
};

const ALL_ON: Flags = { proximity: true, alignment: true, repetition: true, contrast: true };
const ALL_OFF: Flags = {
  proximity: false,
  alignment: false,
  repetition: false,
  contrast: false,
};

export default function SignupFormDemo() {
  const [mode, setMode] = useState<DemoMode>("after");
  const [flags, setFlags] = useState<Flags>(ALL_ON);
  const [note, setNote] = useState("After では4原則を1つずつ外して、崩れ方を確かめてください。");

  return (
    <Layout.DemoRoot demoId="signup-form" state={mode}>
      <Content.Segmented label="登録フォームの表示切替">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => {
            setMode("before");
            setNote(
              "Before では4原則がすべて効いておらず、ラベル位置とボタン見た目がばらばらです。",
            );
          }}
        >
          Before（4原則なし）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => {
            setMode("after");
            setNote("After では4原則を1つずつ外して、崩れ方を確かめてください。");
          }}
        >
          After（4原則あり）
        </button>
      </Content.Segmented>
      <SignupPanel panel={mode} flags={flags} onNote={setNote} />
      {mode === "after" ? (
        <Surface.Field gap="pair" inset="group">
          <legend>4つの原則を個別にオン・オフして試す</legend>
          <Content.Switch>
            <input
              type="checkbox"
              role="switch"
              aria-checked={flags.proximity}
              checked={flags.proximity}
              onChange={(event) => {
                const proximity = event.target.checked;
                setFlags({ ...flags, proximity });
                setNote(
                  proximity
                    ? "近接オン：各ラベルが自分の入力欄のすぐ上に付きます。"
                    : "近接オフ：フィールド間隔が均一になり、どのラベルがどの欄か迷いやすくなります。",
                );
              }}
            />
            近接：ラベルを自分の入力欄に近づける
          </Content.Switch>
          <Content.Switch>
            <input
              type="checkbox"
              role="switch"
              aria-checked={flags.alignment}
              checked={flags.alignment}
              onChange={(event) => {
                const alignment = event.target.checked;
                setFlags({ ...flags, alignment });
                setNote(
                  alignment
                    ? "整列オン：左端とボタン幅が揃います。"
                    : "整列オフ：行ごとに左のずれが出ます。",
                );
              }}
            />
            整列：左端とボタン幅を揃える
          </Content.Switch>
          <Content.Switch>
            <input
              type="checkbox"
              role="switch"
              aria-checked={flags.repetition}
              checked={flags.repetition}
              onChange={(event) => {
                const repetition = event.target.checked;
                setFlags({ ...flags, repetition });
                setNote(
                  repetition
                    ? "反復オン：入力欄とボタンの角丸・枠線が統一されます。"
                    : "反復オフ：同じフォーム内で部品の形がバラバラになります。",
                );
              }}
            />
            反復：入力欄とボタンの角丸・枠線を統一する
          </Content.Switch>
          <Content.Switch>
            <input
              type="checkbox"
              role="switch"
              aria-checked={flags.contrast}
              checked={flags.contrast}
              onChange={(event) => {
                const contrast = event.target.checked;
                setFlags({ ...flags, contrast });
                setNote(
                  contrast
                    ? "対比オン：見出しと主ボタンがはっきり、補助は弱めになります。"
                    : "対比オフ：すべての文字とボタンが同じ強さに見えます。",
                );
              }}
            />
            対比：見出しと主ボタンを強く、補助を弱くする
          </Content.Switch>
        </Surface.Field>
      ) : null}
      <p
        className="status"
        data-coupling="atom"
        data-inset="pair"
        data-salience="supporting"
        aria-live="polite"
      >
        {note}
      </p>
      <Content.Caption salience="supporting">
        Before
        ではラベルと入力欄の間隔が均一で「パスワード」のラベルが上の欄のものにも見えます。After
        では4原則を1つずつ外すと、どの崩れを防いでいるかがはっきりします。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}

function SignupPanel({
  panel,
  flags,
  onNote,
}: {
  panel: DemoMode;
  flags: Flags;
  onNote: (text: string) => void;
}) {
  const before = panel === "before";
  const f = before ? ALL_OFF : flags;
  const allOn = f.proximity && f.alignment && f.repetition && f.contrast;

  return (
    <Surface.Preview
      as="article"
      gap="group"
      panel={panel}
      hook="plan-card"
      data-spacing-exempt={before ? "before-demo" : undefined}
      data-typography-exempt={before ? "before-demo" : undefined}
      data-crap-exempt={before ? "before-demo" : undefined}
      data-crap-scope={before ? undefined : ""}
    >
      {before ? (
        <div>
          <p
            data-salience="supporting"
            style={{
              fontSize: 14,
              fontWeight: 400,
              marginBottom: f.proximity ? 4 : 12,
              paddingLeft: f.alignment ? 0 : 14,
            }}
          >
            アカウントを作成
          </p>
          <p
            data-salience="secondary"
            style={{
              marginBottom: f.proximity ? 20 : 12,
              paddingLeft: f.alignment ? 0 : 2,
              fontSize: f.contrast ? 13 : 14,
            }}
          >
            レシピの保存と買い物リストの同期が使えます。
          </p>
          {(
            [
              {
                label: "メールアドレス",
                value: "you@example.com",
                offset: f.alignment ? 0 : 14,
                radius: f.repetition ? 8 : 2,
                dashed: false,
              },
              {
                label: "パスワード",
                value: "8文字以上",
                offset: f.alignment ? 0 : 0,
                radius: f.repetition ? 8 : 16,
                dashed: !f.repetition,
              },
              {
                label: "表示名",
                value: "ニックネーム",
                offset: f.alignment ? 0 : 22,
                radius: f.repetition ? 8 : 0,
                dashed: false,
              },
            ] as const
          ).map((field) => {
            const labelGap = f.proximity ? 4 : 12;
            const fieldGap = f.proximity ? 16 : 12;
            return (
              <div key={field.label} style={{ marginBottom: fieldGap, paddingLeft: field.offset }}>
                <p
                  data-salience={f.contrast ? "metadata" : "supporting"}
                  style={{
                    display: "block",
                    marginBottom: labelGap,
                    fontSize: f.contrast ? 12 : 14,
                  }}
                >
                  {field.label}
                </p>
                <input
                  readOnly
                  value={field.value}
                  aria-label={field.label}
                  style={{
                    width: "100%",
                    boxSizing: "border-box",
                    padding: "10px 12px",
                    borderRadius: field.radius,
                    border: `1px ${field.dashed ? "dashed" : "solid"} var(--color-line)`,
                    background: "var(--color-bg-elevated)",
                    color: "var(--color-ink-secondary)",
                  }}
                />
              </div>
            );
          })}
          <Layout.Row
            gap="pair"
            style={{
              flexDirection: f.alignment ? "column" : "row",
              justifyContent: f.alignment ? "stretch" : "flex-end",
            }}
          >
            <button
              type="button"
              className={f.contrast ? "cta-primary" : "cta-flat"}
              style={{
                width: f.alignment ? "100%" : "auto",
                borderRadius: f.repetition ? 8 : 20,
              }}
              onClick={() => onNote("「登録する」をタップしました。")}
            >
              登録する
            </button>
            <button
              type="button"
              className={f.contrast ? "cta-secondary" : "cta-flat"}
              style={{
                width: f.alignment ? "100%" : "auto",
                borderRadius: f.repetition ? 8 : 2,
                marginLeft: f.alignment ? 0 : 16,
              }}
              onClick={() => onNote("「あとで登録する」をタップしました。")}
            >
              あとで登録する
            </button>
          </Layout.Row>
        </div>
      ) : allOn ? (
        <SignupClean onNote={onNote} />
      ) : (
        <SignupFlagged f={f} onNote={onNote} />
      )}
    </Surface.Preview>
  );
}

function SignupClean({ onNote }: { onNote: (text: string) => void }) {
  return (
    <>
      <Inset.Pad inset="pair" gap="atom">
        <p data-salience="primary">アカウントを作成</p>
        <p data-salience="secondary">レシピの保存と買い物リストの同期が使えます。</p>
      </Inset.Pad>
      <FormFieldClean label="メールアドレス" value="you@example.com" />
      <FormFieldClean label="パスワード" value="8文字以上" />
      <FormFieldClean label="表示名" value="ニックネーム" />
      <Layout.Stack gap="pair">
        <Surface.PrimaryButton
          type="button"
          onClick={() => onNote("「登録する」をタップしました。")}
        >
          登録する
        </Surface.PrimaryButton>
        <Surface.Button
          variant="secondary"
          type="button"
          onClick={() => onNote("「あとで登録する」をタップしました。")}
        >
          あとで登録する
        </Surface.Button>
      </Layout.Stack>
    </>
  );
}

function SignupFlagged({ f, onNote }: { f: Flags; onNote: (text: string) => void }) {
  const fieldCoupling = f.proximity ? "atom" : undefined;
  const dashed = !f.repetition;

  return (
    <div data-coupling={f.proximity ? "cluster" : "group"} data-inset="pair">
      <Layout.Stack gap="atom">
        <p data-salience={f.contrast ? "primary" : "secondary"}>アカウントを作成</p>
        <p data-salience={f.contrast ? "secondary" : "supporting"}>
          レシピの保存と買い物リストの同期が使えます。
        </p>
      </Layout.Stack>
      <Layout.Stack gap="pair">
        <div
          {...(fieldCoupling ? { "data-coupling": fieldCoupling } : {})}
          data-inset="pair"
          {...(!f.alignment ? { style: { paddingLeft: "var(--space-16)" } } : {})}
        >
          <p data-salience={f.contrast ? "metadata" : "supporting"}>メールアドレス</p>
          <input
            readOnly
            value="you@example.com"
            aria-label="メールアドレス"
            className="plan-row"
            style={{
              width: "100%",
              boxSizing: "border-box",
              padding: "var(--space-8) var(--space-16)",
              borderRadius: f.repetition ? "var(--radius-md)" : "var(--radius-sm)",
              border: "1px solid var(--color-line)",
            }}
          />
        </div>
        <div
          {...(fieldCoupling ? { "data-coupling": fieldCoupling } : {})}
          data-inset="pair"
          {...(!f.alignment ? { style: { paddingLeft: "var(--space-8)" } } : {})}
        >
          <p data-salience={f.contrast ? "metadata" : "supporting"}>パスワード</p>
          <input
            readOnly
            value="8文字以上"
            aria-label="パスワード"
            className="plan-row"
            style={{
              width: "100%",
              boxSizing: "border-box",
              padding: "var(--space-8) var(--space-16)",
              borderRadius: f.repetition ? "var(--radius-md)" : "0",
              border: dashed ? "1px dashed var(--color-line)" : "1px solid var(--color-line)",
            }}
          />
        </div>
        <div
          {...(fieldCoupling ? { "data-coupling": fieldCoupling } : {})}
          data-inset="pair"
          {...(!f.alignment ? { style: { paddingLeft: "var(--space-24)" } } : {})}
        >
          <p data-salience={f.contrast ? "metadata" : "supporting"}>表示名</p>
          <input
            readOnly
            value="ニックネーム"
            aria-label="表示名"
            className="plan-row"
            style={{
              width: "100%",
              boxSizing: "border-box",
              padding: "var(--space-8) var(--space-16)",
              borderRadius: f.repetition ? "var(--radius-md)" : "var(--radius-sm)",
              border: "1px solid var(--color-line)",
            }}
          />
        </div>
      </Layout.Stack>
      <Layout.Stack gap="pair" style={{ justifyContent: f.alignment ? undefined : "flex-end" }}>
        <button
          type="button"
          className={f.contrast ? "cta-primary" : "cta-flat"}
          style={{
            width: f.alignment ? "100%" : undefined,
            borderRadius: f.repetition ? "var(--radius-md)" : "var(--radius-sm)",
          }}
          onClick={() => onNote("「登録する」をタップしました。")}
        >
          登録する
        </button>
        <button
          type="button"
          className={f.contrast ? "cta-secondary" : "cta-flat"}
          style={{
            width: f.alignment ? "100%" : undefined,
            borderRadius: f.repetition ? "var(--radius-md)" : "0",
          }}
          onClick={() => onNote("「あとで登録する」をタップしました。")}
        >
          あとで登録する
        </button>
      </Layout.Stack>
    </div>
  );
}

function FormFieldClean({ label, value }: { label: string; value: string }) {
  return (
    <Inset.Pad inset="pair" gap="atom">
      <p data-salience="metadata">{label}</p>
      <input
        readOnly
        value={value}
        aria-label={label}
        className="plan-row"
        style={{
          width: "100%",
          boxSizing: "border-box",
          padding: "var(--space-8) var(--space-16)",
        }}
      />
    </Inset.Pad>
  );
}
