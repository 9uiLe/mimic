import { useState } from "react";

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
    <div
      className="demo"
      data-demo-id="week-record"
      data-demo-state={cue === "colorOnly" ? "before" : "after"}
      data-theme="05-color-contrast"
    >
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="週間記録の見分け方"
      >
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
      </div>
      <label className="toggle">
        <input
          type="checkbox"
          role="switch"
          aria-checked={simulate}
          checked={simulate}
          onChange={(event) => setSimulate(event.target.checked)}
        />
        色覚シミュレーションをオンにする
      </label>
      <div
        className="preview-frame"
        data-preview-frame=""
        data-coupling="group"
        data-simulate={simulate ? "on" : "off"}
      >
        <svg width="0" height="0" aria-hidden="true">
          <filter id="week-deuteranopia">
            <feColorMatrix
              type="matrix"
              values="0.367 0.861 -0.228 0 0  0.280 0.673 0.047 0 0  -0.012 0.043 0.969 0 0  0 0 0 1 0"
            />
          </filter>
        </svg>
        <p data-salience="secondary">今週の調理記録</p>
        <div data-layout="row" data-coupling="pair">
          {DAYS.map((item) => {
            const mark = item.state === "done" ? "✓" : item.state === "missed" ? "×" : "–";
            const word = item.state === "done" ? "済" : item.state === "missed" ? "未" : "予定";
            return (
              <div
                key={item.day}
                className="week-day"
                data-state={item.state}
                data-coupling="atom"
                data-inset="pair"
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
              </div>
            );
          })}
        </div>
      </div>
      <p className="demo-note" data-salience="secondary">
        色だけで区別していると、シミュレーションをオンにしたときに「済」と「未」の違いがわかりにくくなります。記号と文字を添えると、色の見え方に関係なく、どの日が済んでいてどの日が未実施かを読めます。
      </p>
    </div>
  );
}
