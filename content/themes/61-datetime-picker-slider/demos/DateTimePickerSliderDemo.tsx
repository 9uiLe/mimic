import { type ChangeEvent, type ReactNode, useState } from "react";

type Version = "before" | "after";
type DemoKind = "date" | "slider";

const CAL_YEAR = 2026;
const CAL_MONTH_INDEX = 11;
const DEC_DAYS = Array.from({ length: 31 }, (_, i) => i + 1);
const CAL_LEADING_BLANKS = new Date(CAL_YEAR, CAL_MONTH_INDEX, 1).getDay();
const CAL_LEADING_SLOTS = Array.from(
  { length: CAL_LEADING_BLANKS },
  (_, idx) => `2026-12-pad-${idx}`,
);
const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

export default function DateTimePickerSliderDemo() {
  const [version, setVersion] = useState<Version>("before");
  const [kind, setKind] = useState<DemoKind>("date");

  return (
    <div
      className="demo"
      data-demo-id="date-slider-picker"
      data-demo-state={version}
      data-theme="61-datetime-picker-slider"
      data-layout="stack"
      data-coupling="cluster"
    >
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="デモ種別"
      >
        <button
          type="button"
          role="tab"
          aria-selected={kind === "date"}
          onClick={() => setKind("date")}
        >
          日時入力（生年月日 vs 予約）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={kind === "slider"}
          onClick={() => setKind("slider")}
        >
          スライダー・範囲入力
        </button>
      </div>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="表示バージョン"
      >
        <button
          type="button"
          role="tab"
          aria-selected={version === "before"}
          onClick={() => setVersion("before")}
        >
          Before（使いにくい設計）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={version === "after"}
          onClick={() => setVersion("after")}
        >
          After（用途適合＆高精度）
        </button>
      </div>
      <PickerPanel version={version} kind={kind} />

      <p className="demo-note" data-salience="supporting">
        日時入力とスライダーそれぞれの Before / After
        を触って、操作回数と指での止めやすさの違いを体験してください。
      </p>
    </div>
  );
}

function PickerPanel({ version, kind }: { version: Version; kind: DemoKind }) {
  const before = version === "before";

  const [calMonthBack, setCalMonthBack] = useState(0);
  const [birthYear, setBirthYear] = useState("1995");
  const [birthMonth, setBirthMonth] = useState("4");
  const [birthDay, setBirthDay] = useState("18");
  const [rangeStart, setRangeStart] = useState(12);
  const [rangeEnd, setRangeEnd] = useState(15);

  const [rawSlider, setRawSlider] = useState(12347.82);
  const [steppedBudget, setSteppedBudget] = useState(12500);

  const minV = 1000;
  const maxV = 30000;
  const stepV = 500;
  const handleDayClick = (d: number) => {
    if (rangeStart !== rangeEnd) {
      setRangeStart(d);
      setRangeEnd(d);
      return;
    }
    if (d < rangeStart) setRangeStart(d);
    else setRangeEnd(d);
  };

  const displayYear = 2026 - Math.floor(calMonthBack / 12);
  const displayMonth = 12 - (calMonthBack % 12);
  const monthsRemaining = Math.max(0, 372 - calMonthBack);

  let panel: React.ReactNode;
  let note: string;

  if (kind === "date") {
    if (before) {
      panel = (
        <div data-layout="stack" data-coupling="group">
          <p data-salience="primary">生年月日を選択してください（カレンダー固定）</p>
          <div className="dtp-nav-row">
            <button
              type="button"
              className="dtp-nav-btn"
              aria-label="前の月"
              onClick={() => setCalMonthBack(calMonthBack + 1)}
            >
              ‹
            </button>
            <span data-salience="primary" className="dtp-range-label">
              {displayYear}年 {displayMonth}月
            </span>
            <button
              type="button"
              className="dtp-nav-btn"
              aria-label="次の月"
              onClick={() => setCalMonthBack(Math.max(0, calMonthBack - 1))}
            >
              ›
            </button>
          </div>
          <p className="dtp-warn" data-salience="secondary">
            1995年まで戻るには「‹」をあと約 {monthsRemaining}{" "}
            回押す必要があります（年ジャンプなし）。
          </p>
        </div>
      );
      note =
        "Before：遠くの既知の日付（生年月日）に月間カレンダーを強制すると、何百回も前月ボタンを押す羽目になり離脱の原因になります。";
    } else {
      panel = (
        <div data-layout="stack" data-coupling="cluster">
          <MotionlessSection title="1. 遠い既知の日付（生年月日）→ 数値入力で完了">
            <div className="dtp-split-row">
              <input
                className="dtp-num-input dtp-num-input-year"
                type="text"
                inputMode="numeric"
                aria-label="年"
                autoComplete="bday-year"
                value={birthYear}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setBirthYear(e.target.value)}
              />
              <span data-salience="secondary">年</span>
              <input
                className="dtp-num-input dtp-num-input-md"
                type="text"
                inputMode="numeric"
                aria-label="月"
                autoComplete="bday-month"
                value={birthMonth}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setBirthMonth(e.target.value)}
              />
              <span data-salience="secondary">月</span>
              <input
                className="dtp-num-input dtp-num-input-md"
                type="text"
                inputMode="numeric"
                aria-label="日"
                autoComplete="bday-day"
                value={birthDay}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setBirthDay(e.target.value)}
              />
              <span data-salience="secondary">日</span>
            </div>
          </MotionlessSection>
          <MotionlessSection title="2. 近い予約期間（曜日が重要）→ カレンダー範囲選択">
            <div className="dtp-range-row">
              <span data-salience="primary">12月の宿泊</span>
              <span className="dtp-range-label" data-salience="primary">
                12/{rangeStart} – 12/{rangeEnd}
              </span>
            </div>
            <div className="dtp-cal-grid">
              {WEEKDAYS.map((w) => (
                <span key={w} className="dtp-cal-head" data-salience="metadata">
                  {w}
                </span>
              ))}
              {CAL_LEADING_SLOTS.map((slot) => (
                <span key={slot} className="dtp-cal-spacer" aria-hidden="true" />
              ))}
              {DEC_DAYS.map((d) => {
                const isEdge = d === rangeStart || d === rangeEnd;
                const inRange = d > rangeStart && d < rangeEnd;
                const className = [
                  "dtp-day-btn",
                  isEdge ? "dtp-day-edge" : "",
                  inRange ? "dtp-day-in-range" : "",
                ]
                  .filter(Boolean)
                  .join(" ");
                return (
                  <button
                    key={d}
                    type="button"
                    className={className}
                    aria-label={`12月${d}日`}
                    aria-pressed={isEdge || inRange}
                    onClick={() => handleDayClick(d)}
                  >
                    <span className="dtp-day-num" data-salience={isEdge ? "primary" : "metadata"}>
                      {d}
                    </span>
                  </button>
                );
              })}
            </div>
          </MotionlessSection>
        </div>
      );
      note =
        "After：生年月日は数値入力で即完了、宿泊のように曜日・期間が重要な選択だけにカレンダーを使い分けます。";
    }
  } else if (before) {
    panel = (
      <div data-layout="stack" data-coupling="group">
        <p data-salience="primary">月額予算の上限</p>
        <input
          className="dtp-range-thin"
          type="range"
          min={minV}
          max={maxV}
          step={0.01}
          value={rawSlider}
          aria-label="月額予算の上限"
          onChange={(e) => setRawSlider(Number(e.target.value))}
        />
        <p data-salience="metadata">現在値の常時表示なし・内部値: {rawSlider.toFixed(2)} 円</p>
      </div>
    );
    note =
      "Before：数値ラベルがなく、0.01 円刻みのため指でちょうど 15,000 円に合わせられません。トラックも細く掴みにくい設計です。";
  } else {
    panel = (
      <div data-layout="stack" data-coupling="group">
        <div className="dtp-range-row">
          <span data-salience="primary">月額予算の上限（500円刻み）</span>
          <span className="dtp-readout-large" aria-live="polite">
            ¥{steppedBudget.toLocaleString()}
          </span>
        </div>
        <div className="dtp-step-row">
          <button
            type="button"
            className="dtp-step-btn"
            aria-label="500円減らす"
            onClick={() => setSteppedBudget(Math.max(minV, steppedBudget - stepV))}
          >
            <span data-salience="primary">−</span>
          </button>
          <input
            className="dtp-range-after"
            type="range"
            min={minV}
            max={maxV}
            step={stepV}
            value={steppedBudget}
            aria-label="月額予算の上限"
            aria-valuemin={minV}
            aria-valuemax={maxV}
            aria-valuenow={steppedBudget}
            aria-valuetext={`${steppedBudget.toLocaleString()}円`}
            onChange={(e) => setSteppedBudget(Number(e.target.value))}
          />
          <button
            type="button"
            className="dtp-step-btn"
            aria-label="500円増やす"
            onClick={() => setSteppedBudget(Math.min(maxV, steppedBudget + stepV))}
          >
            <span data-salience="primary">＋</span>
          </button>
        </div>
        <div className="dtp-tick-row" data-salience="metadata">
          <span>¥1,000</span>
          <span>¥15,000</span>
          <span>¥30,000</span>
        </div>
      </div>
    );
    note =
      "After：見た目 22px のツマミに対して高さ 44px の当たり判定を確保。500 円刻み・常時数値・−/＋で指でも正確な値を選べます。";
  }

  return (
    <div data-layout="stack" data-coupling="pair">
      {before ? (
        <div
          className="phone-frame dtp-stage"
          data-layout="stack"
          data-demo-panel="before"
          data-spacing-exempt="before-demo"
        >
          {panel}
        </div>
      ) : (
        <div className="phone-frame dtp-stage" data-layout="stack" data-demo-panel="after">
          {panel}
        </div>
      )}
      <p className="dtp-note" data-salience="secondary">
        {note}
      </p>
    </div>
  );
}

function MotionlessSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div data-layout="stack" data-coupling="pair">
      <p data-salience="primary">{title}</p>
      {children}
    </div>
  );
}
