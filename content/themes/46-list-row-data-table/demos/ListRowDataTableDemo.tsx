import { useState } from "react";

type Version = "before" | "after";
type ViewKind = "list" | "table";

const TX = [
  {
    id: "1",
    icon: "☕",
    title: "Blue Bottle Coffee 青山",
    sub: "カード決済 · 10:14",
    cat: "飲食",
    date: "12/24",
    amount: "¥680",
    status: "確定",
  },
  {
    id: "2",
    icon: "☁",
    title: "Apple Developer Program 更新",
    sub: "年次サブスク · 08:00",
    cat: "開発",
    date: "12/23",
    amount: "¥12,980",
    status: "確定",
  },
  {
    id: "3",
    icon: "🚄",
    title: "スマートEX 新幹線予約",
    sub: "交通費 · 19:42",
    cat: "移動",
    date: "12/21",
    amount: "¥14,720",
    status: "処理中",
  },
] as const;

export default function ListRowDataTableDemo() {
  const [version, setVersion] = useState<Version>("before");
  const [view, setView] = useState<ViewKind>("list");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [log, setLog] = useState("");

  return (
    <div
      className="demo"
      data-demo-id="list-row-data-table"
      data-demo-state={version}
      data-theme="46-list-row-data-table"
    >
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="表示モード"
      >
        <button
          type="button"
          role="tab"
          aria-selected={view === "list"}
          onClick={() => setView("list")}
        >
          リスト行（List Row）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === "table"}
          onClick={() => setView("table")}
        >
          データテーブル（Data Table）
        </button>
      </div>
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
      <div className="phone-frame" data-inset="group">
        {view === "list" ? (
          <ListPanel
            before={version === "before"}
            selectedId={selectedId}
            onSelect={(id) => {
              setSelectedId(id);
              setLog(`「${TX.find((t) => t.id === id)?.title}」の行を選びました。`);
            }}
          />
        ) : (
          <TablePanel
            before={version === "before"}
            detailId={selectedId}
            onPick={(id) => {
              setSelectedId(id);
              const title = TX.find((t) => t.id === id)?.title ?? "";
              setLog(`「${title}」の詳細を表示しました。`);
            }}
          />
        )}
      </div>
      {log ? (
        <p className="demo-note" data-salience="supporting">
          {log}
        </p>
      ) : null}
      <p className="demo-note" data-salience="supporting">
        {version === "before"
          ? view === "list"
            ? "Before：行高34px・全幅罫線・数字が桁揃えされていません。"
            : "Before：360px幅に6列を押し込み、店名が縦に折り返します。"
          : view === "list"
            ? "After：60pt相当の領域・インセット罫線・tabular-nums・› で走査しやすくなります。"
            : "After：狭い幅ではカード/KVへリフローし、横スクロール地獄を避けます。"}
      </p>

      <p className="demo-note" data-salience="supporting">
        リスト行（List Row）とデータテーブル（Data Table）それぞれについて、Before と After
        を切り替えてタップ領域・罫線ノイズ・数値の揃い方・モバイル幅での崩れ方を確認してください。
      </p>
    </div>
  );
}

function ListPanel({
  before,
  selectedId,
  onSelect,
}: {
  before: boolean;
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <div
      className="lr-list-shell"
      data-demo-panel={before ? "before" : undefined}
      data-spacing-exempt={before ? "before-demo" : undefined}
      data-typography-exempt={before ? "before-demo" : undefined}
    >
      <header className="lr-list-header" data-salience="primary">
        <span>利用明細</span>
        <span data-salience="metadata">3件</span>
      </header>
      <ul className="lr-list" data-layout="stack" data-coupling="atom">
        {TX.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              className={before ? "lr-row-before" : "lr-row-after"}
              aria-pressed={selectedId === item.id}
              onClick={() => onSelect(item.id)}
            >
              <span className="lr-leading" aria-hidden="true">
                {item.icon}
              </span>
              <span className="lr-content">
                <span className="lr-title" data-salience="primary">
                  {item.title}
                </span>
                <span className="lr-sub" data-salience="supporting">
                  {before ? `${item.sub} · ${item.cat} · ${item.status}` : item.sub}
                </span>
              </span>
              <span
                className={before ? "lr-amount-before" : "lr-amount-after"}
                data-salience={before ? undefined : "primary"}
              >
                {item.amount}
              </span>
              {!before ? (
                <span className="lr-chevron" aria-hidden="true">
                  ›
                </span>
              ) : null}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TablePanel({
  before,
  detailId,
  onPick,
}: {
  before: boolean;
  detailId: string | null;
  onPick: (id: string) => void;
}) {
  if (before) {
    return (
      <div
        className="lr-table-before-wrap"
        data-demo-panel="before"
        data-spacing-exempt="before-demo"
        data-typography-exempt="before-demo"
      >
        <table className="lr-table-before">
          <thead>
            <tr>
              {["日付", "加盟店", "区分", "状態", "金額", "操作"].map((h) => (
                <th key={h} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {TX.map((row) => (
              <tr key={row.id}>
                <td>{row.date}</td>
                <td>{row.title}</td>
                <td>{row.cat}</td>
                <td>{row.status}</td>
                <td>{row.amount}</td>
                <td>
                  <button type="button" onClick={() => onPick(row.id)}>
                    詳細
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  return (
    <div className="lr-card-kv" data-layout="stack" data-coupling="pair">
      {TX.map((row) => (
        <article key={row.id} className="lr-kv-card" data-inset="group">
          <KvHead
            title={row.title}
            amount={row.amount}
            status={row.status}
            active={detailId === row.id}
            onPick={() => onPick(row.id)}
          />
          {detailId === row.id ? (
            <p data-salience="supporting" className="lr-detail-pane">
              {row.sub}
            </p>
          ) : null}
          <dl className="lr-kv-meta" data-layout="stack">
            <div data-layout="row">
              <dt data-salience="metadata">日付</dt>
              <dd>{row.date}</dd>
            </div>
            <div data-layout="row">
              <dt data-salience="metadata">区分</dt>
              <dd>{row.cat}</dd>
            </div>
          </dl>
        </article>
      ))}
    </div>
  );
}

function KvHead({
  title,
  amount,
  status,
  active,
  onPick,
}: {
  title: string;
  amount: string;
  status: string;
  active: boolean;
  onPick: () => void;
}) {
  return (
    <div className="lr-kv-head" data-layout="row" data-coupling="pair">
      <div data-layout="stack" data-coupling="atom">
        <p data-salience="primary">{title}</p>
        <p data-salience="metadata">{status}</p>
      </div>
      <div data-layout="row" data-coupling="atom">
        <span className="lr-amount-after" data-salience="primary">
          {amount}
        </span>
        <button type="button" className="lr-kv-detail" aria-pressed={active} onClick={onPick}>
          詳細
        </button>
      </div>
    </div>
  );
}
