import { useState } from "react";

type DemoMode = "before" | "after";

const ITEMS = [
  { name: "季節のサラダ", price: 680, qty: 1 },
  { name: "本日のスープ", price: 420, qty: 2 },
  { name: "ドリンクセット", price: 1280, qty: 1 },
];

export default function PriceListDemo() {
  const [mode, setMode] = useState<DemoMode>("after");
  const [tabular, setTabular] = useState(true);

  return (
    <div className="demo" data-demo-id="price-list" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="pair"
        role="tablist"
        aria-label="価格リストの表示切替"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => setMode("before")}
        >
          Before（比例数字）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => setMode("after")}
        >
          After（等幅数字）
        </button>
      </div>
      {mode === "after" ? (
        <label className="toggle">
          <input
            type="checkbox"
            checked={tabular}
            onChange={(event) => setTabular(event.target.checked)}
          />
          等幅数字（tabular-nums）を使う
        </label>
      ) : null}
      <PricePanel panel={mode} tabular={mode === "after" && tabular} />
      <p className="demo-note" data-salience="supporting">
        等幅数字をオフにすると右揃えでも桁が微妙にずれ、金額の大小をひと目で比べにくくなります。オンにすると一の位・十の位が縦に揃います。
      </p>
    </div>
  );
}

function PricePanel({ panel, tabular }: { panel: DemoMode; tabular: boolean }) {
  const before = panel === "before";
  const useTabular = !before && tabular;

  return (
    <div
      className="preview-card"
      data-demo-panel={panel}
      data-typography-exempt={before ? "before-demo" : undefined}
      data-crap-scope={before ? undefined : ""}
      data-coupling="group"
      data-inset="group"
    >
      <table>
        <thead>
          <tr>
            <th scope="col">品目</th>
            <th scope="col" style={{ textAlign: "right" }}>
              数量
            </th>
            <th scope="col" style={{ textAlign: "right" }}>
              価格（円）
            </th>
          </tr>
        </thead>
        <tbody>
          {ITEMS.map((item) => (
            <tr key={item.name}>
              <td data-salience="secondary">{item.name}</td>
              <td
                data-salience="metadata"
                style={{
                  textAlign: "right",
                  fontVariantNumeric: useTabular ? "tabular-nums" : undefined,
                }}
              >
                {item.qty}
              </td>
              <td
                data-salience="primary"
                style={{
                  textAlign: "right",
                  fontVariantNumeric: useTabular ? "tabular-nums" : undefined,
                }}
              >
                {item.price.toLocaleString("ja-JP")}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
