import { useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

type Version = "before" | "after";
const FILTERS = ["未対応", "高優先度", "担当のみ"] as const;
export default function ChipBadgeTagDemo() {
  const [version, setVersion] = useState<Version>("before");
  const [selected, setSelected] = useState<string[]>(["未対応"]);
  const [helpOpen, setHelpOpen] = useState(false);
  const [log, setLog] = useState("");
  const before = version === "before";
  const toggleFilter = (label: string) => {
    setSelected((prev) =>
      prev.includes(label) ? prev.filter((x) => x !== label) : [...prev, label],
    );
    setLog(`フィルタ「${label}」を切り替えました。`);
  };
  return (
    <Layout.DemoRoot demoId="chip-badge-tag" demoState={version} theme="50-chip-badge-tag-tooltip">
      <Content.Segmented label="表示バージョン">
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
      </Content.Segmented>
      <Surface.Preview className="phone-frame">
        <Layout.Stack gap={"group"} as="section">
          <p data-salience="primary">承認待ちリスト</p>
          <Layout.Row className="mc-filter-row" gap={"pair"}>
            {FILTERS.map((label) =>
              before ? (
                <button
                  key={label}
                  type="button"
                  className="mc-fake-chip"
                  onClick={() => toggleFilter(label)}
                >
                  {label}
                </button>
              ) : (
                <Surface.Button
                  key={label}
                  type="button"
                  className={selected.includes(label) ? "mc-chip mc-chip-on" : "mc-chip"}
                  data-salience={selected.includes(label) ? "primary" : "secondary"}
                  aria-pressed={selected.includes(label)}
                  onClick={() => toggleFilter(label)}
                >
                  {selected.includes(label) ? "✓ " : null}
                  {label}
                </Surface.Button>
              ),
            )}
            {before ? (
              <>
                <span className="mc-fake-chip">承認済み</span>
                <span className="mc-fake-chip">請求済</span>
              </>
            ) : (
              <>
                <span className="mc-tag" data-salience="metadata">
                  承認済み
                </span>
                <span className="mc-tag" data-salience="metadata">
                  請求済
                </span>
              </>
            )}
          </Layout.Row>
          <Layout.Row className="mc-badges" gap={"pair"}>
            <TabBadge
              before={before}
              label={before ? "受信箱" : "承認待ち"}
              count={before ? 999 : 120}
              dot={false}
              onPress={() => setLog(before ? "受信箱を開きます。" : "承認待ちを開きます。")}
            />
            <TabBadge
              before={before}
              label="お知らせ"
              count={before ? 412 : 0}
              dot={!before}
              onPress={() => setLog("お知らせを開きます。")}
            />
            {before ? (
              <TabBadge
                before={before}
                label="更新"
                count={128}
                dot={false}
                onPress={() => setLog("更新を開きます。")}
              />
            ) : null}
          </Layout.Row>
          <Layout.Stack className="mc-fee-row" gap={"atom"}>
            <p data-salience="secondary">振込手数料: {before ? "無料" : "月3回まで無料"}</p>
            {before ? (
              <p
                className="mc-hover-only"
                data-salience="metadata"
                title="月3回まで。4回目以降は220円"
              >
                ※ ホバーでしか読めない条件（タッチ非対応）
              </p>
            ) : (
              <>
                <button
                  type="button"
                  className="mc-help-trigger"
                  onClick={() => setHelpOpen((o) => !o)}
                >
                  {helpOpen ? "詳細を閉じる" : "条件を見る"}
                </button>
                {helpOpen ? (
                  <p className="mc-help-panel" data-salience="supporting">
                    毎月1日に無料回数がリセットされます。4回目以降は1件あたり220円（税込）がかかります。
                  </p>
                ) : null}
              </>
            )}
          </Layout.Stack>
        </Layout.Stack>
      </Surface.Preview>
      {log ? <Content.Caption salience="supporting">{log}</Content.Caption> : null}
      <Content.Caption salience="supporting">
        {before
          ? "Before：Chip と Tag が同じ見た目、赤バッジ乱用、重要条件が hover 専用。"
          : "After：ピル Chip と小角丸 Tag を分離、99+ とドット、タップで開くヘルプ。"}
      </Content.Caption>
      <Content.Caption salience="supporting">
        Before と After を切り替え、Chip と Tag の視覚的区別・Badge
        の使い分け・モバイルで開けるヘルプ展開の違いを触って確認してください。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
function TabBadge({
  before,
  label,
  count,
  dot,
  onPress,
}: {
  before: boolean;
  label: string;
  count: number;
  dot: boolean;
  onPress: () => void;
}) {
  const display = before
    ? count > 99
      ? "999+"
      : count > 0
        ? String(count)
        : null
    : count > 99
      ? "99+"
      : count > 0
        ? String(count)
        : null;
  return (
    <button
      type="button"
      className="mc-tab-badge-btn"
      onClick={onPress}
      aria-label={display ? `${label} ${display}件` : label}
    >
      {label}
      {before && display ? (
        <span className="mc-badge-bad" data-salience="metadata">
          {display}
        </span>
      ) : null}
      {!before && display ? (
        <span className="mc-badge-num" data-salience="metadata">
          {display}
        </span>
      ) : null}
      {!before && dot && !display ? <span className="mc-badge-dot" aria-hidden="true" /> : null}
    </button>
  );
}
