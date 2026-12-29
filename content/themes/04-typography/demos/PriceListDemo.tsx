import { useState } from "react";

const ROWS = [
  { name: "パスタ", price: "¥1,280", qty: "2" },
  { name: "オリーブオイル", price: "¥980", qty: "1" },
  { name: "にんにく", price: "¥11,050", qty: "12" },
];

export default function PriceListDemo() {
  const [tabular, setTabular] = useState(true);

  return (
    <div className="demo" data-demo-id="price-list" data-demo-state={tabular ? "after" : "before"}>
      <label className="toggle">
        <input
          type="checkbox"
          role="switch"
          aria-checked={tabular}
          checked={tabular}
          onChange={(event) => setTabular(event.target.checked)}
        />
        等幅数字（tabular-nums）を使う
      </label>
      <div className="preview-card" data-coupling="group" data-inset="group">
        {ROWS.map((row) => (
          <div key={row.name} data-layout="row" data-coupling="pair">
            <span data-salience="secondary">{row.name}</span>
            <span
              data-salience="metadata"
              style={{ fontVariantNumeric: tabular ? "tabular-nums" : "normal" }}
            >
              ×{row.qty}
            </span>
            <span
              data-salience="primary"
              style={{ fontVariantNumeric: tabular ? "tabular-nums" : "normal" }}
            >
              {row.price}
            </span>
          </div>
        ))}
      </div>
      <p className="demo-note" data-salience="secondary">
        等幅数字をオフにすると右揃えでも桁が微妙にずれ、金額の大小をひと目で比べにくくなります。オンにすると一の位・十の位が縦に揃います。
      </p>
      <p className="demo-note" data-salience="supporting">
        等幅数字をオフにすると、数字ごとに幅が違うため、右揃えにしても桁の位置が微妙にずれます。オンにすると一の位・十の位が縦に揃い、金額の大小をひと目で比べられます。価格、タイマー、歩数のように数字が更新される画面では、桁が変わっても表示が横に揺れない利点もあります。
      </p>
    </div>
  );
}
