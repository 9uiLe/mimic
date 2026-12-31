import { useEffect, useMemo, useRef, useState } from "react";
import { Content, Inset, Layout, Surface } from "../../../demo-kit";

type Version = "before" | "after";
type Meal = "breakfast" | "lunch" | "dinner";
const MEAL_OPTIONS = ["breakfast", "lunch", "dinner"] as const satisfies readonly Meal[];
const MEAL_LABEL: Record<Meal, string> = {
  breakfast: "朝食のリマインド",
  lunch: "昼食のリマインド",
  dinner: "夕食のリマインド",
};
type Period = "day" | "week" | "month";
const PERIOD_OPTIONS = [
  ["day", "日"],
  ["week", "週"],
  ["month", "月"],
] as const satisfies readonly (readonly [Period, string])[];
export default function SelectionControlsDemo() {
  const [version, setVersion] = useState<Version>("before");
  return (
    <Layout.DemoRoot
      demoId="selection-controls-panel"
      demoState={version}
      theme="44-selection-controls"
    >
      <Content.Segmented label="表示バージョン">
        <button
          type="button"
          role="tab"
          aria-selected={version === "before"}
          onClick={() => setVersion("before")}
        >
          Before（使い分けなし）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={version === "after"}
          onClick={() => setVersion("after")}
        >
          After（使い分けあり）
        </button>
      </Content.Segmented>
      <SettingsPanel version={version} />

      <Content.Caption salience="supporting">
        Before と After
        を切り替えて、同じ通知設定の画面を比べてください。各コントロールは実際に操作できます。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
type ParentMealState = "unchecked" | "checked" | "indeterminate";
function ParentMealCheckbox({
  parentState,
  onToggle,
}: {
  parentState: ParentMealState;
  onToggle: () => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    const el = inputRef.current;
    if (el) el.indeterminate = parentState === "indeterminate";
  }, [parentState]);
  return (
    <label className="sel-check-row">
      <input
        type="checkbox"
        className="sel-checkbox-sr-only"
        checked={parentState === "checked"}
        ref={(el) => {
          inputRef.current = el;
          if (el) el.indeterminate = parentState === "indeterminate";
        }}
        onChange={onToggle}
      />
      <span className={`sel-box ${parentState}`} aria-hidden="true" />
      <span>すべて</span>
      <span data-salience="metadata">{parentState === "indeterminate" ? "一部選択" : ""}</span>
    </label>
  );
}
function SettingsPanel({ version }: { version: Version }) {
  const before = version === "before";
  const [log, setLog] = useState("");
  const [notifyCheck, setNotifyCheck] = useState(false);
  const [darkSwitch, setDarkSwitch] = useState(false);
  const [meals, setMeals] = useState<Record<Meal, boolean>>({
    breakfast: true,
    lunch: false,
    dinner: true,
  });
  const parentState = useMemo(() => {
    const vals = Object.values(meals);
    const n = vals.filter(Boolean).length;
    if (n === 0) return "unchecked" as const;
    if (n === vals.length) return "checked" as const;
    return "indeterminate" as const;
  }, [meals]);
  const [delivery, setDelivery] = useState<"push" | "email">("push");
  const [period, setPeriod] = useState<Period>("week");
  const toggleParent = () => {
    const allOn = parentState === "checked";
    setMeals({ breakfast: !allOn, lunch: !allOn, dinner: !allOn });
    setLog(allOn ? "「すべて」を押して3つ解除しました。" : "「すべて」を押して3つ選択しました。");
  };
  return (
    <Inset.Pad inset={"group"} gap={"group"}>
      <Surface.Preview
        data-spacing-exempt={before ? "before-demo" : undefined}
        gap={"pair"}
        className="sel-demo-panel"
      >
        {before ? (
          <>
            <p data-salience="primary">通知設定</p>
            <label className="sel-before-row" data-salience="secondary">
              <input
                type="checkbox"
                className="sel-before-box"
                checked={notifyCheck}
                onChange={(e) => {
                  setNotifyCheck(e.target.checked);
                  setLog(
                    "16px のチェックボックスを押しました。即時反映の設定にチェックボックスが使われています。",
                  );
                }}
              />
              通知を受け取る
            </label>
            <label className="sel-before-row">
              <span data-salience="secondary">ダークモード</span>
              <input
                type="checkbox"
                role="switch"
                aria-checked={darkSwitch}
                className="sel-before-switch"
                checked={darkSwitch}
                onChange={(e) => {
                  setDarkSwitch(e.target.checked);
                  setLog("スイッチ風の見た目ですが、切り替えても保存されません。");
                }}
              />
            </label>
            <Surface.PrimaryButton
              onClick={() =>
                setLog("「保存」を押しました。スイッチは切り替えた時点で反映されるべきです。")
              }
              className="sel-before-save"
            >
              保存
            </Surface.PrimaryButton>
          </>
        ) : (
          <>
            <p data-salience="primary">通知設定（即時反映はスイッチ）</p>
            <div className="sel-after-row">
              <label className="sel-switch-label">
                <span>通知を受け取る</span>
                <input
                  type="checkbox"
                  role="switch"
                  aria-checked={notifyCheck}
                  className="sel-switch-input"
                  checked={notifyCheck}
                  onChange={(e) => {
                    setNotifyCheck(e.target.checked);
                    setLog("スイッチを切り替えました。切り替えた時点で設定が反映されます。");
                  }}
                />
              </label>
            </div>

            <p data-salience="primary">リマインドする食事（保留する複数選択）</p>
            <ParentMealCheckbox parentState={parentState} onToggle={toggleParent} />
            {MEAL_OPTIONS.map((key) => (
              <label key={key} className="sel-check-row">
                <input
                  type="checkbox"
                  className="sel-checkbox-sr-only"
                  checked={meals[key]}
                  onChange={() => {
                    setMeals((m) => ({ ...m, [key]: !m[key] }));
                    setLog(`「${MEAL_LABEL[key]}」を切り替えました。`);
                  }}
                />
                <span
                  className={`sel-box ${meals[key] ? "checked" : "unchecked"}`}
                  aria-hidden="true"
                />
                <span>{MEAL_LABEL[key]}</span>
              </label>
            ))}

            <p data-salience="primary">受け取り方法（排他的な1つ）</p>
            <Layout.Stack role="radiogroup" aria-label="受け取り方法" gap={"atom"}>
              {(
                [
                  ["push", "プッシュ通知"],
                  ["email", "メール"],
                ] as const
              ).map(([id, label]) => (
                <label key={id} className="sel-radio-row">
                  <input
                    type="radio"
                    name="delivery"
                    checked={delivery === id}
                    onChange={() => {
                      setDelivery(id);
                      setLog(`「${label}」を選びました。`);
                    }}
                  />
                  {label}
                </label>
              ))}
            </Layout.Stack>

            <p data-salience="primary">表示期間（セグメンテッド）</p>
            <Content.Segmented label="表示期間" className="sel-segmented">
              {PERIOD_OPTIONS.map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={period === id}
                  onClick={() => {
                    setPeriod(id);
                    setLog(`表示期間を「${label}」に切り替えました。`);
                  }}
                >
                  {label}
                </button>
              ))}
            </Content.Segmented>
          </>
        )}
      </Surface.Preview>
      {log ? (
        <Content.Caption role="status" salience="supporting">
          {log}
        </Content.Caption>
      ) : null}
      <Content.Caption salience="supporting">
        {before
          ? "Before：即時設定にチェックボックス、スイッチの下に保存ボタン。印は小さく、親に一部選択がありません。"
          : "After：スイッチ・チェックボックス・ラジオ・セグメントで形と反映タイミングが一致します。行全体が 44px 以上です。"}
      </Content.Caption>
    </Inset.Pad>
  );
}
