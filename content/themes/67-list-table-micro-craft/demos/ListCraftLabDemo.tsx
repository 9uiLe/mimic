import { useState } from "react";

type Flags = { inset: boolean; nums: boolean; hover: boolean; reserve: boolean };

const ROWS = [
  { name: "青山 花子", sub: "デザインレビュー", amount: "1,280", initial: "青" },
  { name: "佐藤 健", sub: "請求の確認", amount: "96", initial: "佐" },
  { name: "高橋 美咲の長いプロジェクト名", sub: "月次レポート", amount: "12,450.5", initial: "高" },
];

type Version = "before" | "after";

export default function ListCraftLabDemo() {
  const [version, setVersion] = useState<Version>("after");
  const [flags, setFlags] = useState<Flags>({
    inset: true,
    nums: true,
    hover: true,
    reserve: true,
  });
  const [hoverRow, setHoverRow] = useState<number | null>(1);
  const [preview, setPreview] = useState(true);
  const activeHover = hoverRow ?? (preview ? 1 : null);
  const padX = 12;
  const avatar = 32;
  const gap = 10;
  const insetLeft = padX + avatar + gap;

  return (
    <div
      className="demo"
      data-demo-id="list-craft-lab"
      data-demo-state={version}
      data-theme="67-list-table-micro-craft"
    >
      <div className="segmented" data-layout="row" role="tablist" aria-label="表示バージョン">
        <button
          type="button"
          role="tab"
          aria-selected={version === "before"}
          onClick={() => {
            setVersion("before");
            setFlags({ inset: false, nums: false, hover: false, reserve: false });
          }}
        >
          Before
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={version === "after"}
          onClick={() => {
            setVersion("after");
            setFlags({ inset: true, nums: true, hover: true, reserve: true });
          }}
        >
          After
        </button>
      </div>
      <div className="list-mc-toggles">
        {(
          [
            ["inset", "インセット区切り線"],
            ["nums", "数値右揃え + tabular-nums"],
            ["hover", "控えめホバー"],
            ["reserve", "行末幅予約"],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="list-mc-toggle">
            <input
              type="checkbox"
              checked={flags[key]}
              onChange={(e) => setFlags({ ...flags, [key]: e.target.checked })}
            />
            {label}
          </label>
        ))}
      </div>
      <button type="button" onClick={() => setPreview((p) => !p)}>
        {preview ? "ホバー再現をやめる" : "2行目のホバーを再現する"}
      </button>
      <div className="list-mc-list">
        {ROWS.map((row, i) => {
          const hovered = activeHover === i;
          const last = i === ROWS.length - 1;
          return (
            <div
              key={row.name}
              className="list-mc-row"
              data-hover={flags.hover && hovered ? "true" : "false"}
              onPointerEnter={() => setHoverRow(i)}
              onPointerLeave={() => setHoverRow(null)}
            >
              <button type="button" className="list-mc-main">
                <span className="list-mc-avatar" aria-hidden="true">
                  {row.initial}
                </span>
                <span className="list-mc-text">
                  <span className="list-mc-title" data-salience="primary">
                    {row.name}
                  </span>
                  <span className="list-mc-sub" data-salience="secondary">
                    {row.sub}
                  </span>
                </span>
                <span className="list-mc-amount" data-nums={flags.nums ? "true" : "false"}>
                  {row.amount}
                  <span className="list-mc-yen" data-salience="metadata">
                    円
                  </span>
                </span>
                <span
                  className="list-mc-slot"
                  data-reserved={flags.reserve || hovered ? "true" : "false"}
                />
              </button>
              <button
                type="button"
                className="list-mc-more"
                aria-label={`${row.name} の操作`}
                data-visible={hovered ? "true" : "false"}
              >
                …
              </button>
              {!(flags.inset && last) ? (
                <span
                  className="list-mc-divider"
                  style={{ left: flags.inset ? `${insetLeft}px` : "0" }}
                  aria-hidden="true"
                />
              ) : null}
            </div>
          );
        })}
      </div>
      <p className="demo-note" data-salience="supporting">
        insetLeft = {padX} + {avatar} + {gap} = {insetLeft}px。行末「…」は opacity
        のみで金額を動かしません。
      </p>
    </div>
  );
}
