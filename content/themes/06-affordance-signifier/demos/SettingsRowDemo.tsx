import { useState } from "react";

type DemoMode = "before" | "after";

export default function SettingsRowDemo() {
  const [mode, setMode] = useState<DemoMode>("after");
  const [showHints, setShowHints] = useState(false);
  const [note, setNote] = useState("各行をタップして、反応の違いを確かめてください。");
  const [pushOn, setPushOn] = useState(true);

  return (
    <div className="demo" data-demo-id="settings-row" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="pair"
        role="tablist"
        aria-label="設定行の表示切替"
      >
        <button type="button" role="tab" aria-selected={mode === "before"} onClick={() => setMode("before")}>
          Before（手がかりなし）
        </button>
        <button type="button" role="tab" aria-selected={mode === "after"} onClick={() => setMode("after")}>
          After（役割ごとに手がかり）
        </button>
      </div>
      {mode === "after" ? (
        <label className="toggle">
          <input
            type="checkbox"
            checked={showHints}
            onChange={(event) => setShowHints(event.target.checked)}
          />
          各行が本当に押せるかを表示する
        </label>
      ) : null}
      <div data-axis="twin-comparison" data-coupling="pair">
        <SettingsTable
          panel="before"
          showHints={false}
          pushOn={pushOn}
          onNote={setNote}
          onToggle={setPushOn}
        />
        <SettingsTable
          panel="after"
          showHints={showHints}
          pushOn={pushOn}
          onNote={setNote}
          onToggle={setPushOn}
        />
      </div>
      <p className="status" data-coupling="atom" data-inset="pair" data-salience="supporting">
        {note}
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

  const row = (
    label: string,
    meta: string,
    role: "nav" | "read" | "toggle" | "destructive",
  ) => {
    const hint =
      role === "nav"
        ? "押せる・遷移"
        : role === "toggle"
          ? "押せる・切替"
          : role === "destructive"
            ? "押せる・破壊的"
            : "押せない";
    const showChevron = after && role === "nav";
    const showSwitch = after && role === "toggle";

    return (
      <button
        key={label}
        type="button"
        className={role === "destructive" && after ? "text-danger danger-soft" : undefined}
        style={{
          width: "100%",
          textAlign: "left",
          border: "none",
          background: "transparent",
          cursor: role === "read" && !before ? "default" : "pointer",
          marginTop: role === "destructive" && after ? 16 : 0,
          opacity: role === "read" && before ? 1 : 1,
        }}
        disabled={role === "read" && after}
        onClick={() => {
          if (role === "read") {
            onNote(
              before
                ? "「メールアドレス」をタップしましたが、何も起きません。見た目が他の行と同じなので押せると思い込みます。"
                : "表示専用の行です。押しても何も起きません。",
            );
            return;
          }
          if (role === "nav") onNote(`「${label}」の詳細画面へ移動します。右端のシェブロンが手がかりでした。`);
          if (role === "toggle") {
            onToggle(!pushOn);
            onNote(`プッシュ通知を ${pushOn ? "オフ" : "オン"} に切り替えました。`);
          }
          if (role === "destructive") onNote("アカウント削除の確認画面へ進みます。危険色と離れた配置が手がかりです。");
        }}
      >
        <div data-layout="row" data-coupling="pair">
          <span data-salience="secondary">{label}</span>
          <span data-salience="metadata">
            {showSwitch ? (pushOn ? "オン" : "オフ") : meta}
            {showChevron ? " ›" : ""}
          </span>
        </div>
        {after && showHints ? (
          <span className="muted" data-salience="metadata">
            {hint}
          </span>
        ) : null}
      </button>
    );
  };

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
      {row("龍弥", "編集", "nav")}
      {row("メールアドレス", "tatsuya@example.com", "read")}
      {row("プッシュ通知", pushOn ? "オン" : "オフ", "toggle")}
      {row("プランを管理", "", "nav")}
      {row("アカウントを削除", "", "destructive")}
    </div>
  );
}