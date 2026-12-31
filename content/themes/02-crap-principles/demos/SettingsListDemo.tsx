import { useState } from "react";
import { Content, Inset, Layout, Surface } from "../../../demo-kit";

const SETTINGS = [
  { group: "通知", label: "プッシュ通知", value: "オン" },
  { group: "通知", label: "メール通知", value: "オフ" },
  { group: "表示", label: "ダークモード", value: "システム" },
  { group: "表示", label: "文字サイズ", value: "標準" },
];
const GROUPS = ["通知", "表示"] as const;
export default function SettingsListDemo() {
  const [grouped, setGrouped] = useState(true);
  return (
    <Layout.DemoRoot demoId="settings-list" demoState={grouped ? "after" : "before"}>
      <Content.Switch
        label="グループ化（近接＋見出し）をオンにする"
        checked={grouped}
        onChange={(checked) => setGrouped(checked)}
      ></Content.Switch>
      <SettingsPanel grouped={grouped} />
      <Content.Caption salience="supporting">
        オフのときは4項目が等間隔に並び、1つの長いリストに見えます。オンにすると、近い項目同士が「通知」「表示」というまとまりとして読めます。区切り線を増やさなくても、余白だけで構造を伝えられるのが近接の強みです。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
function SettingsPanel({ grouped }: { grouped: boolean }) {
  return (
    <Surface.Preview
      data-crap-scope={grouped ? "" : undefined}
      gap={grouped ? "cluster" : "group"}
      data-demo-panel={grouped ? "after" : "before"}
      className="plan-card"
      as="article"
    >
      {grouped
        ? GROUPS.map((groupTitle) => (
            <Inset.Pad key={groupTitle} inset={"pair"} gap={"group"}>
              <p data-salience="metadata">{groupTitle}</p>
              {SETTINGS.filter((item) => item.group === groupTitle).map((item) => (
                <Layout.Row key={item.label} gap={"pair"}>
                  <span data-salience="secondary">{item.label}</span>
                  <span data-salience="metadata">{item.value}</span>
                </Layout.Row>
              ))}
            </Inset.Pad>
          ))
        : SETTINGS.map((item) => (
            <Layout.Row key={item.label} gap={"pair"}>
              <span data-salience="secondary">{item.label}</span>
              <span data-salience="metadata">{item.value}</span>
            </Layout.Row>
          ))}
    </Surface.Preview>
  );
}
