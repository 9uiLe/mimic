import { type ReactNode, useEffect, useRef, useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

type Version = "before" | "after";

function TableScrollRegion({
  children,
  onScroll,
  label,
  regionRef,
}: {
  children: ReactNode;
  onScroll: (event: React.UIEvent<HTMLElement>) => void;
  label: string;
  regionRef: (node: HTMLElement | null) => void;
}) {
  return (
    <section
      ref={regionRef}
      className="table-mc-scroll"
      aria-label={label}
      onScroll={onScroll}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: focusable scroll region for keyboard users (design gate / axe)
      tabIndex={0}
    >
      {children}
    </section>
  );
}

function TablePane({ crafted, label }: { crafted: boolean; label: string }) {
  const ref = useRef<HTMLElement | null>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [canRight, setCanRight] = useState(true);
  const scrolled = scrollTop > 0;
  const cols = ["担当", "状態", "期限", "工数", "金額", "更新"];
  const body = [
    ["青山", "進行中", "12/28", "6.5h", "48,000", "今日"],
    ["佐藤", "レビュー", "12/30", "3.0h", "12,800", "昨日"],
    ["高橋", "完了", "12/20", "11.0h", "96,400", "12/21"],
    ["鈴木", "保留", "1/08", "2.5h", "8,200", "12/18"],
    ["伊藤", "進行中", "1/12", "4.0h", "22,000", "12/24"],
    ["渡辺", "完了", "12/15", "7.5h", "54,100", "12/16"],
  ];

  const measure = (el: HTMLElement) => {
    setScrollTop(el.scrollTop);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
  };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    setScrollTop(el.scrollTop);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
  }, []);

  return (
    <div className="table-mc-pane" data-demo-panel={crafted ? "after" : "before"}>
      <p data-salience="primary">{label}</p>
      <Surface.Preview hook="table-mc-wrap">
        <TableScrollRegion
          label={`${label}（横スクロール）`}
          regionRef={(node) => {
            ref.current = node;
          }}
          onScroll={(event) => measure(event.currentTarget)}
        >
          <table className="table-mc-grid">
            <thead>
              <tr>
                {cols.map((col) => (
                  <th
                    key={col}
                    className="table-mc-th"
                    data-stuck={crafted && scrolled ? "true" : "false"}
                    data-heavy={!crafted ? "true" : "false"}
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {body.map((row) => (
                <tr key={row[0]}>
                  {row.map((cell, i) => (
                    <td key={`${row[0]}-${cols[i]}`}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </TableScrollRegion>
        {crafted && canRight ? <div className="table-mc-fade" aria-hidden="true" /> : null}
      </Surface.Preview>
      <Content.Measurement>
        scrollTop = {Math.round(scrollTop)}px ／ 影：
        {crafted ? (scrolled ? "表示" : "なし") : "枠線は常時"}／ 右端フェード：
        {crafted ? (canRight ? "表示" : "右端なので消灯") : "なし"}
      </Content.Measurement>
    </div>
  );
}

export default function TableScrollDemo() {
  const [version, setVersion] = useState<Version>("after");
  return (
    <Layout.DemoRoot
      data-spacing-exempt="preview-demo"
      demoId="table-scroll"
      state={version}
      theme="67-list-table-micro-craft"
    >
      <Content.Caption salience="supporting">
        表の中を上下・左右にスクロールしてください。After は先頭では影がなく、1px
        でも下がるとヘッダーの下に影が出ます。右にまだ列があるあいだは、右端が薄く消えます。
      </Content.Caption>
      <TablePane crafted={false} label="Before：最初から濃い枠線" />
      <TablePane crafted label="After：スクロールしたときだけ影" />
      <Surface.Button variant="secondary" type="button" onClick={() => setVersion("before")}>
        Before の表を確認する
      </Surface.Button>
      <Surface.Button variant="secondary" type="button" onClick={() => setVersion("after")}>
        After の表を確認する
      </Surface.Button>
    </Layout.DemoRoot>
  );
}
