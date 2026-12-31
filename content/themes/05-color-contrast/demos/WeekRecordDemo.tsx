import { useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

type CueMode = "colorOnly" | "colorAndLabel";
const DAYS = [
  { day: "月", state: "done" },
  { day: "火", state: "done" },
  { day: "水", state: "missed" },
  { day: "木", state: "done" },
  { day: "金", state: "planned" },
] as const;
export default function WeekRecordDemo() {
  const [cue, setCue] = useState<CueMode>("colorAndLabel");
  const [simulate, setSimulate] = useState(false);
  return (
    <Layout.DemoRoot
      demoId="week-record"
      demoState={cue === "colorOnly" ? "before" : "after"}
      theme="05-color-contrast"
    >
      <Content.Segmented label="週間記録の見分け方">
        <button
          type="button"
          role="tab"
          aria-selected={cue === "colorOnly"}
          onClick={() => setCue("colorOnly")}
        >
          色だけで区別
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={cue === "colorAndLabel"}
          onClick={() => setCue("colorAndLabel")}
        >
          色＋記号と文字
        </button>
      </Content.Segmented>
      <Content.Switch
        label="色覚シミュレーションをオンにする"
        checked={simulate}
        onChange={(checked) => setSimulate(checked)}
      ></Content.Switch>
      <Surface.Preview data-simulate={simulate ? "on" : "off"} gap={"group"}>
        <svg width="0" height="0" aria-hidden="true">
          <filter id="week-deuteranopia">
            <feColorMatrix
              type="matrix"
              values="0.367 0.861 -0.228 0 0  0.280 0.673 0.047 0 0  -0.012 0.043 0.969 0 0  0 0 0 1 0"
            />
          </filter>
        </svg>
        <p data-salience="secondary">今週の調理記録</p>
        <Layout.Row gap={"pair"}>
          {DAYS.map((item) => {
            const mark = item.state === "done" ? "✓" : item.state === "missed" ? "×" : "–";
            const word = item.state === "done" ? "済" : item.state === "missed" ? "未" : "予定";
            return (
              <Surface.Card
                key={item.day}
                data-state={item.state}
                inset={"pair"}
                gap={"atom"}
                className="week-day"
              >
                <div>{item.day}</div>
                {cue === "colorAndLabel" ? (
                  <>
                    <div aria-hidden="true">{mark}</div>
                    <div>{word}</div>
                  </>
                ) : (
                  <div aria-hidden="true">●</div>
                )}
              </Surface.Card>
            );
          })}
        </Layout.Row>
      </Surface.Preview>
      <Content.Caption salience="secondary">
        色だけで区別していると、シミュレーションをオンにしたときに「済」と「未」の違いがわかりにくくなります。記号と文字を添えると、色の見え方に関係なく、どの日が済んでいてどの日が未実施かを読めます。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
