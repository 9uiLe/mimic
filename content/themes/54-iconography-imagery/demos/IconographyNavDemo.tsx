import { useState } from "react";

type Mode = "before" | "after";

const NAV_ITEMS = [
  { id: "home", label: "ホーム" },
  { id: "search", label: "探す" },
  { id: "bookmark", label: "保存" },
  { id: "settings", label: "設定" },
] as const;

type NavId = (typeof NAV_ITEMS)[number]["id"];

export default function IconographyNavDemo() {
  const [mode, setMode] = useState<Mode>("before");
  const [active, setActive] = useState<NavId>("home");
  const isAfter = mode === "after";

  return (
    <div
      className="demo icon-nav-demo"
      data-demo-id="iconography-nav"
      data-demo-state={mode}
      data-theme="54-iconography-imagery"
    >
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="アイコンの線幅とラベル"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => setMode("before")}
        >
          Before（不揃い・ラベルなし）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => setMode("after")}
        >
          After（統一・ラベルあり）
        </button>
      </div>
      <div className="icon-nav-stage" data-inset="group" data-coupling="cluster">
        <p className="icon-nav-lead" data-salience="supporting">
          {isAfter
            ? "24px 光学グリッド・線幅 1.8px 統一・選択時は塗りとラベルで状態を伝えます。"
            : "別ソースのアイコンを混ぜると線幅が 1.2〜2.8px とばらつき、ラベルがないため意味が推測頼みになります。"}
        </p>
        <div className="icon-nav-bar" role="tablist" aria-label="下部ナビゲーション（デモ）">
          {NAV_ITEMS.map((item) => {
            const selected = active === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                className={selected ? "icon-nav-item icon-nav-item--active" : "icon-nav-item"}
                data-icon={item.id}
                data-icon-mode={mode}
                aria-selected={selected}
                aria-label={isAfter ? undefined : item.label}
                onClick={() => setActive(item.id)}
              >
                <NavGlyph id={item.id} filled={isAfter && selected} />
                {isAfter ? (
                  <span
                    className={
                      selected ? "icon-nav-label icon-nav-label--active" : "icon-nav-label"
                    }
                  >
                    {item.label}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
        <p data-salience="secondary">
          {isAfter
            ? "タップで選択が明確になり、初見でも各タブの意味が読めます。"
            : "「保存」と「設定」など、記号だけでは意図が伝わりにくい項目が並んでいます。"}
        </p>
      </div>
      <p className="demo-note" data-salience="supporting">
        光学ボックス 24×24px 内で strokeWidth
        を統一し、汎用記号以外は必ずテキストラベルを併記するルールの Before / After です。
      </p>
      <p className="demo-note" data-salience="supporting">
        タブを切り替えて、線幅の不揃い・アイコン単体の分かりにくさが After
        でどう解消されるか確認してください。
      </p>
    </div>
  );
}

function NavGlyph({ id, filled }: { id: NavId; filled: boolean }) {
  const className = filled ? "icon-nav-glyph icon-nav-glyph--filled" : "icon-nav-glyph";

  if (id === "home") {
    return (
      <svg className={className} width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"
          fill={filled ? "currentColor" : "none"}
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (id === "search") {
    return (
      <svg className={className} width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" />
        <line x1="16.5" y1="16.5" x2="21" y2="21" stroke="currentColor" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === "bookmark") {
    return (
      <svg className={className} width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z"
          fill={filled ? "currentColor" : "none"}
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg className={className} width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" />
      <path
        d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
      />
    </svg>
  );
}
