import { useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

type DemoMode = "before" | "after";
const FLAT = [
  "和食",
  "洋食",
  "中華",
  "イタリアン",
  "カフェ",
  "スイーツ",
  "居酒屋",
  "ラーメン",
  "焼肉",
  "寿司",
  "パン",
  "カレー",
];
const GROUPS = [
  {
    title: "食事",
    items: ["和食", "洋食", "中華", "イタリアン", "ラーメン", "焼肉", "寿司", "カレー"],
  },
  { title: "カフェ・甘いもの", items: ["カフェ", "スイーツ", "パン"] },
  { title: "夜のお店", items: ["居酒屋"] },
];
export default function HickChoiceDemo() {
  const [mode, setMode] = useState<DemoMode>("before");
  const [group, setGroup] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <Layout.DemoRoot demoId="hick-choice" demoState={mode}>
      <Content.Segmented label="ヒックデモの表示切替">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => setMode("before")}
        >
          Before（12個を並列）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => setMode("after")}
        >
          After（3グループに整理）
        </button>
      </Content.Segmented>
      <ChoicePanel
        panel={mode}
        group={mode === "after" ? group : null}
        onPick={setPicked}
        onGroup={setGroup}
      />
      <Content.Caption salience="supporting">
        選択中：{picked ?? "まだ選んでいません"}。After
        では比較する数を段階的に減らし、迷う時間を短くできます。
      </Content.Caption>

      <Content.Caption salience="supporting">
        Before は一度に12個を見比べる必要があり、どこから読むか迷います。After
        は最初に3グループだけを見せ、選んだグループの中から絞り込みます。タップは1回増えますが、1回ごとに比べる数が減るので、迷う時間は短くなります。ただし、よく使う項目が決まっているなら、それを先頭に出すほうが速い場合もあります。グループ化は常に正解ではありません。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
function ChoicePanel({
  panel,
  group,
  onPick,
  onGroup,
}: {
  panel: DemoMode;
  group: string | null;
  onPick: (value: string) => void;
  onGroup: (value: string | null) => void;
}) {
  const before = panel === "before";
  return (
    <Surface.Preview
      data-spacing-exempt={before ? "before-demo" : undefined}
      data-crap-scope={before ? undefined : ""}
      gap={"group"}
      data-demo-panel={panel}
      className="preview-card"
    >
      <p data-salience="primary">今日はどんなお店を探す？</p>
      {before ? (
        <Layout.Row style={{ flexWrap: "wrap" }} gap={"pair"}>
          {FLAT.map((label) => (
            <Surface.Button
              key={label}
              type="button"
              onClick={() => onPick(label)}
              tone="secondary"
            >
              {label}
            </Surface.Button>
          ))}
        </Layout.Row>
      ) : group ? (
        <>
          <p data-salience="secondary">{group} から選ぶ</p>
          <ItemChips items={GROUPS.find((g) => g.title === group)?.items ?? []} onPick={onPick} />
          <Surface.Button type="button" onClick={() => onGroup(null)} tone="secondary">
            ‹ グループ選択に戻る
          </Surface.Button>
        </>
      ) : (
        <>
          <p data-salience="secondary">カテゴリを1つ選んでください</p>
          {GROUPS.map((g) => (
            <Surface.Button
              key={g.title}
              type="button"
              onClick={() => onGroup(g.title)}
              tone="secondary"
            >
              {g.title}
            </Surface.Button>
          ))}
        </>
      )}
    </Surface.Preview>
  );
}
function ItemChips({ items, onPick }: { items: string[]; onPick: (v: string) => void }) {
  return (
    <Layout.Row style={{ flexWrap: "wrap" }} gap={"pair"}>
      {items.map((label) => (
        <Surface.PrimaryButton key={label} onClick={() => onPick(label)}>
          {label}
        </Surface.PrimaryButton>
      ))}
    </Layout.Row>
  );
}
