import { useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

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
    <Layout.DemoRoot demoId="nav-chrome" demoState={version} theme="49-app-bar-tab-bar-drawer">
      <Content.Segmented label="表示バージョン">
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
      </Content.Segmented>
      {!before ? (
        <Content.Segmented label="スクロール状態">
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
        </Content.Segmented>
      ) : null}
      <Surface.Preview
        data-spacing-exempt={before ? "before-demo" : undefined}
        data-typography-exempt={before ? "before-demo" : undefined}
        className="phone-frame nav-shell"
      >
        <Layout.Row className="nav-app-bar" gap={"pair"} as="header">
          {before ? (
            <>
              <Surface.Button type="button" onClick={() => setDrawerOpen((o) => !o)}>
                ☰
              </Surface.Button>
              <span data-salience="primary">ホーム</span>
              <Layout.Row className="nav-actions-crowded" gap={"atom"}>
                <Surface.Button type="button" onClick={() => setLog("検索アイコンを押しました。")}>
                  ⌕
                </Surface.Button>
                <Surface.Button type="button" onClick={() => setLog("保存アイコンを押しました。")}>
                  ⬇
                </Surface.Button>
                <Surface.Button type="button" onClick={() => setLog("共有アイコンを押しました。")}>
                  ↗
                </Surface.Button>
                <Surface.Button type="button" onClick={() => setLog("設定アイコンを押しました。")}>
                  ⚙
                </Surface.Button>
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
              <Layout.Row gap={"atom"}>
                <Surface.Button
                  type="button"
                  onClick={() => setLog("主要アクション「＋」。")}
                  aria-label="作成"
                >
                  ＋
                </Surface.Button>
                <Surface.Button
                  type="button"
                  onClick={() => setLog("その他メニューへ。")}
                  aria-label="その他"
                >
                  ⋯
                </Surface.Button>
              </Layout.Row>
            </>
          )}
        </Layout.Row>
        {before && drawerOpen ? (
          <aside className="nav-drawer">
            <p data-salience="metadata">隠れたドロワー</p>
            <Surface.Button
              type="button"
              onClick={() => setLog("注文履歴（本来は主要機能）を開きました。")}
            >
              注文履歴
            </Surface.Button>
            <Surface.Button type="button" onClick={() => setLog("クーポンを開きました。")}>
              クーポン
            </Surface.Button>
          </aside>
        ) : null}
        <Surface.Card inset={"group"} as="main" className="nav-content">
          <p data-salience="supporting">
            {before
              ? "6アイコンのみタブと右上4ボタン。主要機能がドロワーに隠れています。"
              : "4ラベル付きタブと右上最大2アクション。スクロールでタイトルが折りたたまれます。"}
          </p>
        </Surface.Card>
        <nav className="nav-tab-bar" aria-label="メイン">
          {before ? (
            <Layout.Row className="nav-tabs-before">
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
            </Layout.Row>
          ) : (
            <Layout.Row className="nav-tabs-after">
              {TABS_AFTER.map((tab) => (
                <Surface.Button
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
                </Surface.Button>
              ))}
            </Layout.Row>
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
