import { useState } from "react";
import { Content, Inset, Layout, Surface } from "../../../demo-kit";

type DemoMode = "before" | "after";
const ITEMS = [
  {
    title: "PR #142 がマージされました",
    body: "iOS のタブ切り替えアニメーションの遅延を修正し、60fps を維持できるようにしました。",
    time: "3分前",
  },
  {
    title: "デザインレビューのコメントが2件あります",
    body: "オンボーディング画面のスキップ導線が弱いため、配置の見直しを提案しています。",
    time: "28分前",
  },
  {
    title: "CI ビルドが成功しました",
    body: "main ブランチの全テスト（184件）が 2分14秒 で完了しました。",
    time: "2時間前",
  },
];
export default function ActivityListDemo() {
  const [mode, setMode] = useState<DemoMode>("after");
  return (
    <Layout.DemoRoot demoId="activity-list" demoState={mode}>
      <Content.Segmented label="通知リストの表示切替">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => setMode("before")}
        >
          Before（フラット）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => setMode("after")}
        >
          After（3段階階層）
        </button>
      </Content.Segmented>
      <ActivityPanel panel={mode} hierarchical={mode === "after"} />
      <Content.Caption salience="supporting">
        Before
        では1件のタイトル・本文・日時が同じ声量で並ぶため、上から順に文字を追う負荷がかかります。After
        ではタイトルだけを目で拾い、興味がある項目だけ本文を読む流れが自然に生まれます。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
function ActivityPanel({ panel, hierarchical }: { panel: DemoMode; hierarchical: boolean }) {
  const before = panel === "before";
  return (
    <Surface.Preview
      data-spacing-exempt={before ? "before-demo" : undefined}
      data-typography-exempt={before ? "before-demo" : undefined}
      data-crap-exempt={before ? "before-demo" : undefined}
      data-demo-panel={panel}
      className="activity-list"
      as="ul"
    >
      {ITEMS.map((item) => (
        <Inset.Pad key={item.title} inset={"group"} gap={"atom"} as="li">
          <Layout.Row className="activity-head">
            <strong data-salience={hierarchical ? "primary" : "supporting"}>{item.title}</strong>
            <span data-salience={hierarchical ? "metadata" : "supporting"}>{item.time}</span>
          </Layout.Row>
          <p data-salience="secondary">{item.body}</p>
        </Inset.Pad>
      ))}
    </Surface.Preview>
  );
}
