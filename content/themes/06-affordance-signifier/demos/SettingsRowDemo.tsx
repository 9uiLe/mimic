import { useState } from "react";

type DemoMode = "before" | "after";

export default function SettingsRowDemo() {
  const [mode, setMode] = useState<DemoMode>("before");
  const [showHints, setShowHints] = useState(false);
  const [note, setNote] = useState("各行をタップして、反応の違いを確かめてください。");
  const [pushOn, setPushOn] = useState(true);

  return (
    <div className="demo" data-demo-id="settings-row" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="設定行の表示切替"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => setMode("before")}
        >
          Before（手がかりなし）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => setMode("after")}
        >
          After（役割ごとに手がかり）
        </button>
      </div>
      {mode === "after" ? (
        <label className="toggle">
          <input
            type="checkbox"
            role="switch"
            aria-checked={showHints}
            checked={showHints}
            onChange={(event) => setShowHints(event.target.checked)}
          />
          各行が本当に押せるかを表示する
        </label>
      ) : null}
      <SettingsTable
        panel={mode}
        showHints={mode === "after" && showHints}
        pushOn={pushOn}
        onNote={setNote}
        onToggle={setPushOn}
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
        Before
        は5行すべてが同じ見た目の文字なので、詳細へ移動する行、表示だけの行、切り替える行、削除する行の区別がつきません。After
        は、移動する行にシェブロン、切り替える行にスイッチ、表示だけの行に補足文を付け、削除は離れた位置に危険色で置いています。見た目だけで「何が起きるか」を予測できるようになります。
      </p>
    </div>
  );
}

function SettingsTable({
  panel,
  showHints,
  pushOn,
  onNote,
  onToggle,
}: {
  panel: DemoMode;
  showHints: boolean;
  pushOn: boolean;
  onNote: (text: string) => void;
  onToggle: (value: boolean) => void;
}) {
  const before = panel === "before";
  const after = !before;

  return (
    <div
      className="plan-card"
      data-demo-panel={panel}
      data-spacing-exempt={before ? "before-demo" : undefined}
      data-crap-exempt={before ? "before-demo" : undefined}
      data-crap-scope={before ? undefined : ""}
      data-coupling="group"
      data-inset="group"
    >
      <p data-salience="primary">プロフィール</p>
      <SettingsNavRow
        after={after}
        showHints={showHints}
        label="龍弥"
        meta=""
        onPress={() => onNote("「龍弥」の詳細画面へ移動します。右端のシェブロンが手がかりでした。")}
      />
      <SettingsReadRow
        before={before}
        after={after}
        showHints={showHints}
        label="メールアドレス"
        value="tatsu@example.com"
        onMispress={() =>
          onNote(
            before
              ? "「メールアドレス」をタップしましたが、何も起きません。見た目が他の行と同じなので押せると思い込みます。"
              : "表示専用の行です。押しても何も起きません。",
          )
        }
      />
      <SettingsToggleRow
        before={before}
        after={after}
        showHints={showHints}
        label="プッシュ通知"
        pushOn={pushOn}
        onToggle={() => {
          onToggle(!pushOn);
          onNote(`プッシュ通知を ${pushOn ? "オフ" : "オン"} に切り替えました。`);
        }}
      />
      <SettingsNavRow
        after={after}
        showHints={showHints}
        label="プランを管理"
        meta=""
        onPress={() => onNote("「プランを管理」の詳細画面へ移動します。")}
      />
      <SettingsDestructiveRow
        after={after}
        showHints={showHints}
        label="アカウントを削除"
        onPress={() =>
          onNote("アカウント削除の確認画面へ進みます。危険色と離れた配置が手がかりです。")
        }
      />
    </div>
  );
}

function RowMeta({ after, showHints, hint }: { after: boolean; showHints: boolean; hint: string }) {
  if (!after || !showHints) return null;
  return (
    <span className="muted" data-salience="metadata">
      {hint}
    </span>
  );
}

function SettingsNavRow({
  after,
  showHints,
  label,
  meta,
  onPress,
}: {
  after: boolean;
  showHints: boolean;
  label: string;
  meta: string;
  onPress: () => void;
}) {
  return (
    <button type="button" onClick={onPress} style={{ width: "100%", textAlign: "left" }}>
      <span data-layout="row" data-coupling="pair" style={{ display: "flex", width: "100%" }}>
        <span data-salience="secondary">{label}</span>
        <span data-salience="metadata">
          {meta}
          {after ? " ›" : ""}
        </span>
      </span>
      <RowMeta after={after} showHints={showHints} hint="押せる・遷移" />
    </button>
  );
}

function SettingsReadRow({
  before,
  after,
  showHints,
  label,
  value,
  onMispress,
}: {
  before: boolean;
  after: boolean;
  showHints: boolean;
  label: string;
  value: string;
  onMispress: () => void;
}) {
  if (before) {
    return (
      <button type="button" onClick={onMispress} style={{ width: "100%", textAlign: "left" }}>
        <span data-layout="row" data-coupling="pair" style={{ display: "flex", width: "100%" }}>
          <span data-salience="secondary">{label}</span>
          <span data-salience="metadata">{value}</span>
        </span>
      </button>
    );
  }

  return (
    <div data-inset="pair">
      <span data-layout="row" data-coupling="pair" style={{ display: "flex", width: "100%" }}>
        <span data-salience="secondary">{label}</span>
        <span data-salience="metadata">{value}</span>
      </span>
      <RowMeta after={after} showHints={showHints} hint="押せない" />
    </div>
  );
}

function SettingsToggleRow({
  before,
  after,
  showHints,
  label,
  pushOn,
  onToggle,
}: {
  before: boolean;
  after: boolean;
  showHints: boolean;
  label: string;
  pushOn: boolean;
  onToggle: () => void;
}) {
  const stateLabel = pushOn ? "オン" : "オフ";
  if (before) {
    return (
      <button type="button" onClick={onToggle} style={{ width: "100%", textAlign: "left" }}>
        <span data-layout="row" data-coupling="pair" style={{ display: "flex", width: "100%" }}>
          <span data-salience="secondary">{label}</span>
          <span data-salience="metadata">{stateLabel}</span>
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={pushOn}
      onClick={onToggle}
      style={{ width: "100%", textAlign: "left" }}
    >
      <span data-layout="row" data-coupling="pair" style={{ display: "flex", width: "100%" }}>
        <span data-salience="secondary">{label}</span>
        <span data-salience="metadata">{stateLabel}</span>
      </span>
      <RowMeta after={after} showHints={showHints} hint="押せる・切替" />
    </button>
  );
}

function SettingsDestructiveRow({
  after,
  showHints,
  label,
  onPress,
}: {
  after: boolean;
  showHints: boolean;
  label: string;
  onPress: () => void;
}) {
  return (
    <button
      type="button"
      className={after ? "text-danger danger-soft" : undefined}
      style={{ width: "100%", textAlign: "left" }}
      onClick={onPress}
    >
      <span data-layout="row" data-coupling="pair" style={{ display: "flex", width: "100%" }}>
        <span data-salience="secondary">{label}</span>
      </span>
      <RowMeta after={after} showHints={showHints} hint="押せる・破壊的" />
    </button>
  );
}
