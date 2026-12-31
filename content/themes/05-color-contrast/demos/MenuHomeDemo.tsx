import { useState } from "react";
import { Content, Inset, Layout, Surface } from "../../../demo-kit";

type RatioMode = "balanced" | "accentHeavy" | "flat";

export default function MenuHomeDemo() {
  const [ratio, setRatio] = useState<RatioMode>("balanced");
  const [chip, setChip] = useState(0);
  const flat = ratio === "flat";

  return (
    <Layout.DemoRoot
      demoId="menu-home"
      state={ratio === "balanced" ? "after" : "before"}
      theme="05-color-contrast"
    >
      <Content.Segmented label="色の配分">
        {(
          [
            ["balanced", "60-30-10"],
            ["accentHeavy", "アクセント過多"],
            ["flat", "アクセントなし"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={ratio === value}
            onClick={() => setRatio(value)}
          >
            {label}
          </button>
        ))}
      </Content.Segmented>
      <Surface.Preview gap="group" data-ratio={ratio}>
        <p data-salience="primary">今週の献立</p>
        <Layout.Row gap="pair">
          {["すべて", "和食", "時短"].map((label, idx) => (
            <button
              key={label}
              type="button"
              className={!flat && chip === idx ? "cta-secondary" : "cta-flat"}
              onClick={() => setChip(idx)}
            >
              {label}
            </button>
          ))}
        </Layout.Row>
        {["鮭のムニエル", "豚汁"].map((name) => (
          <Inset.Pad as="article" inset="group" gap="atom" key={name} data-ratio={ratio}>
            <p data-salience="primary">{name}</p>
            <p data-salience="metadata">25分 · 2人分</p>
          </Inset.Pad>
        ))}
        <button type="button" className={flat ? "cta-secondary" : "cta-primary"}>
          献立を保存する
        </button>
      </Surface.Preview>
      <Content.Caption salience="supporting">
        60-30-10
        では、背景が広く、カードが控えめに分かれ、「献立を保存する」と選択中のチップだけがアクセントになります。アクセント過多では、カードまで強い色になり、保存ボタンが埋もれます。アクセントなしでは全体が均一になり、どこを押せばよいかが色からは読み取れません。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
