import { useState } from "react";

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
  { title: "食事", items: ["和食", "洋食", "中華", "イタリアン", "ラーメン", "焼肉", "寿司", "カレー"] },
  { title: "カフェ・甘いもの", items: ["カフェ", "スイーツ", "パン"] },
  { title: "夜のお店", items: ["居酒屋"] },
];

export default function HickChoiceDemo() {
  const [mode, setMode] = useState<DemoMode>("after");
  const [group, setGroup] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);

  return (
    <div className="demo" data-demo-id="hick-choice" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="pair"
        role="tablist"
        aria-label="ヒックデモの表示切替"
      >
        <button type="button" role="tab" aria-selected={mode === "before"} onClick={() => setMode("before")}>
          Before（12個を並列）
        </button>
        <button type="button" role="tab" aria-selected={mode === "after"} onClick={() => setMode("after")}>
          After（3グループに整理）
        </button>
      </div>
      <div data-axis="twin-comparison" data-coupling="pair">
        <ChoicePanel
          panel="before"
          group={null}
          picked={picked}
          onPick={setPicked}
          onGroup={setGroup}
        />
        <ChoicePanel
          panel="after"
          group={group}
          picked={picked}
          onPick={setPicked}
          onGroup={setGroup}
        />
      </div>
      <p className="demo-note" data-salience="supporting">
        選択中：{picked ?? "まだ選んでいません"}。After では比較する数を段階的に減らし、迷う時間を短くできます。
      </p>
    </div>
  );
}

function ChoicePanel({
  panel,
  group,
  picked,
  onPick,
  onGroup,
}: {
  panel: DemoMode;
  group: string | null;
  picked: string | null;
  onPick: (value: string) => void;
  onGroup: (value: string | null) => void;
}) {
  const before = panel === "before";

  return (
    <div
      className="preview-card"
      data-demo-panel={panel}
      data-spacing-exempt={before ? "before-demo" : undefined}
      data-crap-scope={before ? undefined : ""}
      data-coupling="group"
      data-inset="group"
    >
      <p data-salience="primary">今日はどんなお店を探す？</p>
      {before ? (
        <div data-layout="row" data-coupling="pair" style={{ flexWrap: "wrap" }}>
          {FLAT.map((label) => (
            <button key={label} type="button" className="cta-secondary" onClick={() => onPick(label)}>
              {label}
            </button>
          ))}
        </div>
      ) : group ? (
        <>
          <p data-salience="secondary">{group} から選ぶ</p>
          <ItemChips items={GROUPS.find((g) => g.title === group)?.items ?? []} onPick={onPick} />
          <button type="button" className="cta-secondary" onClick={() => onGroup(null)}>
            ‹ グループ選択に戻る
          </button>
        </>
      ) : (
        <>
          <p data-salience="secondary">カテゴリを1つ選んでください</p>
          {GROUPS.map((g) => (
            <button key={g.title} type="button" className="cta-secondary" onClick={() => onGroup(g.title)}>
              {g.title}
            </button>
          ))}
        </>
      )}
    </div>
  );
}

function ItemChips({ items, onPick }: { items: string[]; onPick: (v: string) => void }) {
  return (
    <div data-layout="row" data-coupling="pair" style={{ flexWrap: "wrap" }}>
      {items.map((label) => (
        <button key={label} type="button" className="cta-primary" onClick={() => onPick(label)}>
          {label}
        </button>
      ))}
    </div>
  );
}