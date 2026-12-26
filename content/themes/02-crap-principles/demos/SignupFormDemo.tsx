import { useState } from "react";

type DemoMode = "before" | "after";

type Flags = {
  proximity: boolean;
  alignment: boolean;
  repetition: boolean;
  contrast: boolean;
};

const ALL_ON: Flags = { proximity: true, alignment: true, repetition: true, contrast: true };

export default function SignupFormDemo() {
  const [mode, setMode] = useState<DemoMode>("after");
  const [flags, setFlags] = useState<Flags>(ALL_ON);

  return (
    <div className="demo" data-demo-id="signup-form" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="pair"
        role="tablist"
        aria-label="登録フォームの表示切替"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => setMode("before")}
        >
          Before（4原則なし）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => setMode("after")}
        >
          After（4原則あり）
        </button>
      </div>
      <div data-axis="twin-comparison" data-coupling="pair">
        <SignupPanel panel="before" flags={ALL_ON} broken />
        <SignupPanel panel="after" flags={flags} broken={false} />
      </div>
      {mode === "after" ? (
        <fieldset className="demo-vars" data-coupling="pair" data-inset="group">
          <legend>4つの原則を個別にオン・オフして試す</legend>
          <label className="toggle">
            <input
              type="checkbox"
              checked={flags.proximity}
              onChange={(event) => setFlags({ ...flags, proximity: event.target.checked })}
            />
            近接：ラベルを自分の入力欄に近づける
          </label>
          <label className="toggle">
            <input
              type="checkbox"
              checked={flags.alignment}
              onChange={(event) => setFlags({ ...flags, alignment: event.target.checked })}
            />
            整列：左端とボタン幅を揃える
          </label>
          <label className="toggle">
            <input
              type="checkbox"
              checked={flags.repetition}
              onChange={(event) => setFlags({ ...flags, repetition: event.target.checked })}
            />
            反復：入力欄とボタンの角丸・枠線を統一する
          </label>
          <label className="toggle">
            <input
              type="checkbox"
              checked={flags.contrast}
              onChange={(event) => setFlags({ ...flags, contrast: event.target.checked })}
            />
            対比：見出しと主ボタンを強く、補助を弱くする
          </label>
        </fieldset>
      ) : null}
      <p className="demo-note" data-salience="supporting">
        Before ではラベルと入力欄の間隔が均一で「パスワード」のラベルが上の欄のものにも見えます。After
        では4原則を1つずつ外すと、どの崩れを防いでいるかがはっきりします。
      </p>
    </div>
  );
}

function SignupPanel({
  panel,
  flags,
  broken,
}: {
  panel: DemoMode;
  flags: Flags;
  broken: boolean;
}) {
  const before = panel === "before";
  const exempt = before || broken;
  const f = before ? ALL_ON : flags;
  const labelGap = f.proximity ? 4 : 12;
  const fieldGap = f.proximity ? 16 : 12;
  const offset = f.alignment ? 0 : 14;

  return (
    <article
      className="plan-card"
      data-demo-panel={panel}
      data-spacing-exempt={exempt ? "before-demo" : undefined}
      data-typography-exempt={exempt ? "before-demo" : "crap-demo"}
      data-crap-exempt={before ? "before-demo" : undefined}
      data-crap-scope={before ? undefined : ""}
      data-coupling="group"
      data-inset="group"
    >
      <p
        data-salience={broken || !f.contrast ? "supporting" : "primary"}
        style={
          broken || !f.contrast
            ? { fontSize: 14, fontWeight: 400, marginBottom: f.proximity ? 4 : 12, paddingLeft: offset }
            : undefined
        }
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
      <FormField
        label="メールアドレス"
        value="you@example.com"
        labelGap={labelGap}
        offset={f.alignment ? 14 : offset}
        radius={f.repetition ? 8 : 2}
        dashed={false}
        fieldGap={fieldGap}
        contrast={f.contrast}
      />
      <FormField
        label="パスワード"
        value="8文字以上"
        labelGap={labelGap}
        offset={f.alignment ? 0 : 0}
        radius={f.repetition ? 8 : 16}
        dashed={!f.repetition}
        fieldGap={fieldGap}
        contrast={f.contrast}
      />
      <FormField
        label="表示名"
        value="ニックネーム"
        labelGap={labelGap}
        offset={f.alignment ? 0 : 22}
        radius={f.repetition ? 8 : 0}
        dashed={false}
        fieldGap={fieldGap}
        contrast={f.contrast}
      />
      <div
        data-coupling="pair"
        data-layout="row"
        style={{
          marginTop: f.proximity ? 8 : 0,
          flexDirection: f.alignment ? "column" : "row",
          gap: 8,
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
        >
          登録する
        </button>
        <button
          type="button"
          className={f.contrast ? "cta-secondary" : "cta-flat"}
          style={{
            width: f.alignment ? "100%" : "auto",
            borderRadius: f.repetition ? 8 : 2,
            marginLeft: f.alignment ? 0 : 18,
          }}
        >
          あとで登録する
        </button>
      </div>
    </article>
  );
}

function FormField({
  label,
  value,
  labelGap,
  offset,
  radius,
  dashed,
  fieldGap,
  contrast,
}: {
  label: string;
  value: string;
  labelGap: number;
  offset: number;
  radius: number;
  dashed: boolean;
  fieldGap: number;
  contrast: boolean;
}) {
  return (
    <div style={{ marginBottom: fieldGap, paddingLeft: offset }}>
      <label
        data-salience={contrast ? "metadata" : "supporting"}
        style={{
          display: "block",
          marginBottom: labelGap,
          fontSize: contrast ? 12 : 14,
        }}
      >
        {label}
      </label>
      <input
        readOnly
        value={value}
        aria-label={label}
        style={{
          width: "100%",
          boxSizing: "border-box",
          padding: "10px 12px",
          borderRadius: radius,
          border: `1px ${dashed ? "dashed" : "solid"} var(--color-line)`,
          background: "var(--color-bg-elevated)",
          color: "var(--color-ink-secondary)",
        }}
      />
    </div>
  );
}