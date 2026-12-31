import { useState } from "react";
import { Content, Inset, Layout, Surface } from "../../../demo-kit";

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
      state={cue === "colorOnly" ? "before" : "after"}
      theme="05-color-contrast"
    >
      <Content.Segmented
        label="週間記録の見分け方"
        value={cue}
        options={[
          { value: "colorOnly", label: "色だけで区別" },
          { value: "colorAndLabel", label: "色＋記号と文字" },
        ]}
        onChange={setCue}
      />
      <Content.Switch
        label="色覚シミュレーションをオンにする"
        checked={simulate}
        onChange={setSimulate}
      />
      <Surface.Preview gap="group" data-simulate={simulate ? "on" : "off"}>
        <svg width="0" height="0" aria-hidden="true">
          <filter id="week-deuteranopia">
            <feColorMatrix
              type="matrix"
              values="0.367 0.861 -0.228 0 0  0.280 0.673 0.047 0 0  -0.012 0.043 0.969 0 0  0 0 0 1 0"
            />
          </filter>
        </svg>
        <p data-salience="secondary">今週の調理記録</p>
        <Layout.Row gap="pair">
          {DAYS.map((item) => {
            const mark = item.state === "done" ? "✓" : item.state === "missed" ? "×" : "–";
            const word = item.state === "done" ? "済" : item.state === "missed" ? "未" : "予定";
            return (
              <Inset.Pad
                inset="pair"
                gap="atom"
                hook="week-day"
                key={item.day}
                data-state={item.state}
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
              </Inset.Pad>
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
