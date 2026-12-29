import { useState } from "react";

const TAB_LABELS = ["おすすめ", "新着", "人気", "保存済み"];

type Version = "before" | "after";

export default function WeightShiftDemo() {
  const [version, setVersion] = useState<Version>("after");
  const [sel, setSel] = useState(0);
  const before = version === "before";

  return (
    <div
      className="demo"
      data-demo-id="weight-shift"
      data-demo-state={version}
      data-theme="70-tabs-accordion-stepper-micro-craft"
    >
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
          aria-selected={before}
          onClick={() => setVersion("before")}
        >
          Before（太字だけ）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!before}
          onClick={() => setVersion("after")}
        >
          After（ゴースト＋下線）
        </button>
      </div>
      {before ? (
        <div className="tac-stage" data-variant="before" data-typography-exempt="before-demo">
          <p className="tac-tag" data-salience="metadata">
            BEFORE：選択タブを太字にするだけ
          </p>
          <div role="tablist" aria-label="Before のタブ" className="tac-tab-row">
            {TAB_LABELS.map((label, i) => {
              const isSel = i === sel;
              return (
                <button
                  key={label}
                  type="button"
                  role="tab"
                  aria-selected={isSel}
                  className="tac-tab"
                  data-selected={isSel ? "true" : "false"}
                  onClick={() => setSel(i)}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <p data-salience="secondary">「{TAB_LABELS[sel]}」の内容を表示中</p>
          <p data-salience="metadata">太字化で右のタブが横にずれます（レイアウトシフト）。</p>
        </div>
      ) : (
        <div className="tac-stage" data-variant="after">
          <p className="tac-tag" data-salience="metadata">
            AFTER：ゴースト太字で幅を予約＋滑る下線
          </p>
          <div
            role="tablist"
            aria-label="After のタブ"
            className="tac-tab-row tac-tab-row-after"
            data-active-index={String(sel)}
          >
            {TAB_LABELS.map((label, i) => {
              const isSel = i === sel;
              return (
                <button
                  key={label}
                  type="button"
                  role="tab"
                  aria-selected={isSel}
                  className="tac-tab"
                  data-selected={isSel ? "true" : "false"}
                  data-ghost="true"
                  onClick={() => setSel(i)}
                >
                  <span className="tac-ghost" data-label={label}>
                    {label}
                  </span>
                </button>
              );
            })}
            <span className="tac-indicator" aria-hidden="true" />
          </div>
          <p data-salience="secondary">「{TAB_LABELS[sel]}」の内容を表示中</p>
          <p data-salience="metadata">幅は固定のまま、下線だけが滑って移動します。</p>
        </div>
      )}
    </div>
  );
}
