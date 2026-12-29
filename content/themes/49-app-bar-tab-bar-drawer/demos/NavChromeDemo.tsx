import { useState } from "react";

type Version = "before" | "after";
type ScrollMode = "top" | "scrolled";

const TABS_BEFORE = ["🏠", "🔍", "💾", "📦", "🔔", "👤"] as const;
const TABS_AFTER = [
  { id: "home", label: "ホーム", icon: "⌂" },
  { id: "search", label: "検索", icon: "⌕" },
  { id: "orders", label: "注文", icon: "☰" },
  { id: "account", label: "マイ", icon: "◎" },
] as const;

export default function NavChromeDemo() {
  const [version, setVersion] = useState<Version>("before");
  const [scroll, setScroll] = useState<ScrollMode>("top");
  const [activeTab, setActiveTab] = useState("home");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [log, setLog] = useState("");
  const before = version === "before";

  return (
    <div
      className="demo"
      data-demo-id="nav-chrome"
      data-demo-state={version}
      data-theme="49-app-bar-tab-bar-drawer"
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
          aria-selected={version === "before"}
          onClick={() => setVersion("before")}
        >
          Before（破綻例）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={version === "after"}
          onClick={() => setVersion("after")}
        >
          After（設計済み）
        </button>
      </div>
      {!before ? (
        <div
          className="segmented"
          data-layout="row"
          data-coupling="group"
          role="tablist"
          aria-label="スクロール状態"
        >
          <button
            type="button"
            role="tab"
            aria-selected={scroll === "top"}
            onClick={() => setScroll("top")}
          >
            スクロール前（Large Title）
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={scroll === "scrolled"}
            onClick={() => setScroll("scrolled")}
          >
            スクロール後（Inline）
          </button>
        </div>
      ) : null}
      <div
        className="phone-frame nav-shell"
        data-spacing-exempt={before ? "before-demo" : undefined}
        data-typography-exempt={before ? "before-demo" : undefined}
      >
        <header className="nav-app-bar" data-layout="row" data-coupling="pair">
          {before ? (
            <>
              <button type="button" onClick={() => setDrawerOpen((o) => !o)}>
                ☰
              </button>
              <span data-salience="primary">ホーム</span>
              <div className="nav-actions-crowded" data-layout="row" data-coupling="atom">
                <button type="button" onClick={() => setLog("検索アイコンを押しました。")}>
                  ⌕
                </button>
                <button type="button" onClick={() => setLog("保存アイコンを押しました。")}>
                  ⬇
                </button>
                <button type="button" onClick={() => setLog("共有アイコンを押しました。")}>
                  ↗
                </button>
                <button type="button" onClick={() => setLog("設定アイコンを押しました。")}>
                  ⚙
                </button>
              </div>
            </>
          ) : (
            <>
              <p
                className={scroll === "top" ? "nav-large-title" : "nav-inline-title"}
                data-salience={scroll === "top" ? "focal" : "primary"}
              >
                ホーム
              </p>
              <div data-layout="row" data-coupling="atom">
                <button
                  type="button"
                  onClick={() => setLog("主要アクション「＋」。")}
                  aria-label="作成"
                >
                  ＋
                </button>
                <button
                  type="button"
                  onClick={() => setLog("その他メニューへ。")}
                  aria-label="その他"
                >
                  ⋯
                </button>
              </div>
            </>
          )}
        </header>
        {before && drawerOpen ? (
          <aside className="nav-drawer">
            <p data-salience="metadata">隠れたドロワー</p>
            <button
              type="button"
              onClick={() => setLog("注文履歴（本来は主要機能）を開きました。")}
            >
              注文履歴
            </button>
            <button type="button" onClick={() => setLog("クーポンを開きました。")}>
              クーポン
            </button>
          </aside>
        ) : null}
        <main className="nav-content" data-inset="group">
          <p data-salience="supporting">
            {before
              ? "6アイコンのみタブと右上4ボタン。主要機能がドロワーに隠れています。"
              : "4ラベル付きタブと右上最大2アクション。スクロールでタイトルが折りたたまれます。"}
          </p>
        </main>
        <nav className="nav-tab-bar" aria-label="メイン">
          {before ? (
            <div className="nav-tabs-before" data-layout="row">
              {TABS_BEFORE.map((icon, i) => (
                <button
                  key={icon}
                  type="button"
                  className="nav-tab-icon-only"
                  aria-label={`タブ${i + 1}`}
                  onClick={() => setLog(`アイコンのみタブ${i + 1}（推測頼み）。`)}
                >
                  {icon}
                </button>
              ))}
            </div>
          ) : (
            <div className="nav-tabs-after" data-layout="row">
              {TABS_AFTER.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className={activeTab === tab.id ? "nav-tab-active" : "nav-tab-inactive"}
                  aria-current={activeTab === tab.id ? "page" : undefined}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setLog(`「${tab.label}」タブへ移動。`);
                  }}
                >
                  <span aria-hidden="true" data-salience="metadata">
                    {tab.icon}
                  </span>
                  <span data-salience={activeTab === tab.id ? "primary" : "metadata"}>
                    {tab.label}
                  </span>
                </button>
              ))}
            </div>
          )}
        </nav>
      </div>
      {log ? (
        <p className="demo-note" data-salience="supporting">
          {log}
        </p>
      ) : null}
      <p className="demo-note" data-salience="supporting">
        Before（6アイコンのみタブ＋右上4ボタン＋ドロワー隠蔽）と
        After（4ラベル付きタブ＋右上2アクション＋Large
        Title折りたたみ）を切り替えて操作性を比較してください。
      </p>
    </div>
  );
}
