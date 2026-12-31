import { useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

const ROWS = [
  { name: "パスタ", price: "¥1,280", qty: "2" },
  { name: "オリーブオイル", price: "¥980", qty: "1" },
  { name: "にんにく", price: "¥11,050", qty: "12" },
];
export default function PriceListDemo() {
  const [tabular, setTabular] = useState(true);
  return (
    <Layout.DemoRoot demoId="price-list" demoState={tabular ? "after" : "before"}>
      <Content.Switch
        label="等幅数字（tabular-nums）を使う"
        checked={tabular}
        onChange={(checked) => setTabular(checked)}
      ></Content.Switch>
      <Surface.Preview gap={"group"} className="preview-card">
        {ROWS.map((row) => (
          <Layout.Row key={row.name} gap={"pair"}>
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
          </Layout.Row>
        ))}
      </Surface.Preview>
      <Content.Caption salience="secondary">
        等幅数字をオフにすると右揃えでも桁が微妙にずれ、金額の大小をひと目で比べにくくなります。オンにすると一の位・十の位が縦に揃います。
      </Content.Caption>
      <Content.Caption salience="supporting">
        等幅数字をオフにすると、数字ごとに幅が違うため、右揃えにしても桁の位置が微妙にずれます。オンにすると一の位・十の位が縦に揃い、金額の大小をひと目で比べられます。価格、タイマー、歩数のように数字が更新される画面では、桁が変わっても表示が横に揺れない利点もあります。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
