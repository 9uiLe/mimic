import { useState } from "react";
import { Content, Inset, Layout, Surface } from "../../../demo-kit";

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
    <Layout.DemoRoot
      data-spacing-exempt="preview-demo"
      demoId="nav-chrome"
      state={version}
      theme="49-app-bar-tab-bar-drawer"
    >
      <Content.Segmented
        label="表示バージョン"
        value={version}
        options={[
          { value: "before", label: "Before（破綻例）" },
          { value: "after", label: "After（設計済み）" },
        ]}
        onChange={setVersion}
      />
      {!before ? (
        <Content.Segmented
          label="スクロール状態"
          value={scroll}
          options={[
            { value: "top", label: "スクロール前（Large Title）" },
            { value: "scrolled", label: "スクロール後（Inline）" },
          ]}
          onChange={setScroll}
        />
      ) : null}
      <Surface.Preview
        hook="phone-frame nav-shell"
        data-spacing-exempt={before ? "before-demo" : undefined}
        data-typography-exempt={before ? "before-demo" : undefined}
      >
        <Layout.Row as="header" gap="pair" hook="nav-app-bar">
          {before ? (
            <>
              <button type="button" onClick={() => setDrawerOpen((o) => !o)}>
                ☰
              </button>
              <span data-salience="primary">ホーム</span>
              <Layout.Row gap="atom" hook="nav-actions-crowded">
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
              </Layout.Row>
            </>
          ) : (
            <>
              <p
                className={scroll === "top" ? "nav-large-title" : "nav-inline-title"}
                data-salience={scroll === "top" ? "focal" : "primary"}
              >
                ホーム
              </p>
              <Layout.Row gap="atom">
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
              </Layout.Row>
            </>
          )}
        </Layout.Row>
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
        <Inset.Pad as="main" inset="group" hook="nav-content">
          <p data-salience="supporting">
            {before
              ? "6アイコンのみタブと右上4ボタン。主要機能がドロワーに隠れています。"
              : "4ラベル付きタブと右上最大2アクション。スクロールでタイトルが折りたたまれます。"}
          </p>
        </Inset.Pad>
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
      </Surface.Preview>
      {log ? <Content.Caption salience="supporting">{log}</Content.Caption> : null}
      <Content.Caption salience="supporting">
        Before（6アイコンのみタブ＋右上4ボタン＋ドロワー隠蔽）と
        After（4ラベル付きタブ＋右上2アクション＋Large
        Title折りたたみ）を切り替えて操作性を比較してください。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
