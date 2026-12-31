import { useEffect, useRef, useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

const TAB_LABELS = ["おすすめ", "新着", "人気", "保存済み"];

type Panel = "before" | "after";

function readLefts(row: HTMLDivElement | null, tabs: (HTMLButtonElement | null)[]): number[] {
  if (!row) return [];
  const base = row.getBoundingClientRect().left;
  return tabs.map((tab) => (tab ? tab.getBoundingClientRect().left - base : 0));
}

function maxDelta(prev: number[] | null, next: number[]): number {
  if (!prev || prev.length !== next.length) return 0;
  let max = 0;
  for (let i = 0; i < next.length; i += 1) {
    max = Math.max(max, Math.abs((next[i] ?? 0) - (prev[i] ?? 0)));
  }
  return Math.round(max * 10) / 10;
}

export default function WeightShiftDemo() {
  const [panel, setPanel] = useState<Panel>("before");
  const [beforeSel, setBeforeSel] = useState(0);
  const [afterSel, setAfterSel] = useState(0);
  const [beforeShift, setBeforeShift] = useState<number | null>(null);
  const [afterShift, setAfterShift] = useState<number | null>(null);

  const beforeRow = useRef<HTMLDivElement | null>(null);
  const afterRow = useRef<HTMLDivElement | null>(null);
  const beforeTabs = useRef<(HTMLButtonElement | null)[]>([]);
  const afterTabs = useRef<(HTMLButtonElement | null)[]>([]);
  const beforePrev = useRef<number[] | null>(null);
  const afterPrev = useRef<number[] | null>(null);

  useEffect(() => {
    const selectedIndex = beforeSel;
    const now = readLefts(beforeRow.current, beforeTabs.current);
    if (beforePrev.current && selectedIndex >= 0) {
      setBeforeShift(maxDelta(beforePrev.current, now));
    }
    beforePrev.current = now;
  }, [beforeSel]);

  useEffect(() => {
    const selectedIndex = afterSel;
    const now = readLefts(afterRow.current, afterTabs.current);
    if (afterPrev.current && selectedIndex >= 0) {
      setAfterShift(maxDelta(afterPrev.current, now));
    }
    afterPrev.current = now;
    const selected = afterTabs.current[afterSel];
    const row = afterRow.current;
    if (selected && row) {
      const rect = selected.getBoundingClientRect();
      const base = row.getBoundingClientRect().left;
      row.style.setProperty("--tac-ind-x", `${rect.left - base + 10}px`);
      row.style.setProperty("--tac-ind-w", `${Math.max(0, rect.width - 20)}`);
    }
  }, [afterSel]);

  return (
    <Layout.DemoRoot
      data-spacing-exempt="preview-demo"
      demoId="weight-shift"
      state={panel}
      theme="70-tabs-accordion-stepper-micro-craft"
    >
      <Surface.Preview
        gap="pair"
        panel="before"
        hook="tac-stage"
        data-variant="before"
        data-typography-exempt="before-demo"
        onPointerDown={() => setPanel("before")}
      >
        <p className="tac-tag" data-salience="metadata">
          BEFORE：選択タブを太字にするだけ
        </p>
        <div ref={beforeRow} role="tablist" aria-label="Before のタブ" className="tac-tab-row">
          {TAB_LABELS.map((label, i) => {
            const isSel = i === beforeSel;
            return (
              <button
                key={label}
                type="button"
                role="tab"
                aria-selected={isSel}
                className="tac-tab"
                data-selected={isSel ? "true" : "false"}
                ref={(el) => {
                  beforeTabs.current[i] = el;
                }}
                onClick={() => {
                  setPanel("before");
                  setBeforeSel(i);
                }}
              >
                {label}
              </button>
            );
          })}
        </div>
        <p data-salience="secondary">「{TAB_LABELS[beforeSel]}」の内容を表示中</p>
        <Content.Measurement salience="metadata">
          {beforeShift === null
            ? "タブを押すと、ほかのタブが動いた量を測ります"
            : `切り替えで動いたタブの最大移動量：${beforeShift.toFixed(1)} px`}
        </Content.Measurement>
      </Surface.Preview>

      <Surface.Preview
        gap="pair"
        panel="after"
        hook="tac-stage"
        data-variant="after"
        onPointerDown={() => setPanel("after")}
      >
        <p className="tac-tag" data-salience="metadata">
          AFTER：太字ゴーストで幅を予約＋滑る下線
        </p>
        <div
          ref={afterRow}
          role="tablist"
          aria-label="After のタブ"
          className="tac-tab-row tac-tab-row-after"
          data-active-index={String(afterSel)}
        >
          {TAB_LABELS.map((label, i) => {
            const isSel = i === afterSel;
            return (
              <button
                key={label}
                type="button"
                role="tab"
                aria-selected={isSel}
                className="tac-tab"
                data-selected={isSel ? "true" : "false"}
                data-ghost="true"
                ref={(el) => {
                  afterTabs.current[i] = el;
                }}
                onClick={() => {
                  setPanel("after");
                  setAfterSel(i);
                }}
              >
                <span className="tac-ghost" data-label={label}>
                  {label}
                </span>
              </button>
            );
          })}
          <span className="tac-indicator" aria-hidden="true" />
        </div>
        <p data-salience="secondary">「{TAB_LABELS[afterSel]}」の内容を表示中</p>
        <Content.Measurement salience="metadata">
          {afterShift === null
            ? "タブを押すと、ほかのタブが動いた量を測ります"
            : `切り替えで動いたタブの最大移動量：${afterShift.toFixed(1)} px`}
        </Content.Measurement>
      </Surface.Preview>
    </Layout.DemoRoot>
  );
}
