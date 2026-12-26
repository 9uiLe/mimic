import { type ReactNode, useState } from "react";

function TableScrollRegion({
  children,
  onScroll,
}: {
  children: ReactNode;
  onScroll: (event: React.UIEvent<HTMLElement>) => void;
}) {
  return (
    <section
      className="table-mc-scroll"
      aria-label="プロジェクト一覧（横スクロール）"
      onScroll={onScroll}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: focusable scroll region for keyboard users (design gate / axe)
      tabIndex={0}
    >
      {children}
    </section>
  );
}

function TablePane({ crafted, label }: { crafted: boolean; label: string }) {
  const [scrollTop, setScrollTop] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  const scrolled = scrollTop > 0;
  const cols = ["担当", "状態", "期限", "工数", "金額", "更新"];
  const body = Array.from({ length: 8 }, (_, r) => [
    `メンバー${r + 1}`,
    "進行中",
    "12/28",
    `${(r + 1) * 1.5}h`,
    `${(r + 1) * 4800}`,
    "今日",
  ]);

  return (
    <div className="table-mc-pane">
      <p data-salience="primary">{label}</p>
      <div className="table-mc-wrap">
        <TableScrollRegion
          onScroll={(e) => {
            const el = e.currentTarget;
            setScrollTop(el.scrollTop);
            setScrollLeft(el.scrollLeft);
          }}
        >
          <table className="table-mc-grid">
            <thead>
              <tr>
                {cols.map((c, i) => (
                  <th
                    key={c}
                    className="table-mc-th"
                    data-stuck={crafted && scrolled ? "true" : "false"}
                    data-heavy={!crafted ? "true" : "false"}
                    style={{ textAlign: i >= 3 ? "right" : "left" }}
                  >
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {body.map((r) => (
                <tr key={r[0]}>
                  {r.map((cell, i) => (
                    <td key={`${r[0]}-${cols[i]}`} style={{ textAlign: i >= 3 ? "right" : "left" }}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </TableScrollRegion>
        {crafted && scrollLeft + 280 < 520 ? (
          <div className="table-mc-fade" aria-hidden="true" />
        ) : null}
      </div>
      <p data-salience="metadata" className="table-mc-meta">
        scrollTop = {Math.round(scrollTop)}px ／ 影：
        {crafted ? (scrolled ? "表示" : "なし") : "枠線常時"}
      </p>
    </div>
  );
}

export default function TableScrollDemo() {
  const [version, setVersion] = useState<"before" | "after">("after");
  return (
    <div
      className="demo"
      data-demo-id="table-scroll"
      data-demo-state={version}
      data-theme="67-list-table-micro-craft"
    >
      <div className="segmented" data-layout="row" role="tablist" aria-label="表示バージョン">
        <button
          type="button"
          role="tab"
          aria-selected={version === "before"}
          onClick={() => setVersion("before")}
        >
          Before
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={version === "after"}
          onClick={() => setVersion("after")}
        >
          After
        </button>
      </div>
      {version === "before" ? (
        <TablePane crafted={false} label="Before：最初から濃い枠線" />
      ) : (
        <TablePane crafted label="After：scrollTop > 0 のときだけ影" />
      )}
    </div>
  );
}
