import { useState } from "react";

type DemoMode = "before" | "after";

const ALL_OPTIONS = [
  "並び順: おすすめ順",
  "価格帯: 〜¥3,000",
  "在庫ありのみ: ON",
  "配送スピード: 当日便",
  "出品元: 公式のみ",
  "ポイント還元率: 5%以上",
  "レビュー評価: ★4.0以上",
  "レビュー件数: 50件以上",
  "パッケージ状態: 新品のみ",
  "ギフト包装対応: 指定なし",
  "海外発送を含む: OFF",
  "クーポン適用可のみ: OFF",
] as const;

const SORT_OPTIONS = ["おすすめ順", "安い順", "新着順"] as const;
const PRICE_OPTIONS = ["指定なし", "〜¥3,000", "〜¥10,000"] as const;

export default function FilterDisclosureDemo() {
  const [mode, setMode] = useState<DemoMode>("before");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [sort, setSort] = useState<string>("おすすめ順");
  const [price, setPrice] = useState<string>("〜¥3,000");
  const isAfter = mode === "after";

  return (
    <div className="demo" data-demo-id="filter-disclosure" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="フィルタ画面の表示切替"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => {
            setMode("before");
            setShowAdvanced(false);
          }}
        >
          Before（12項目を全表示）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => setMode("after")}
        >
          After（段階的開示）
        </button>
      </div>

      {!isAfter ? (
        <div
          className="preview-card"
          data-coupling="pair"
          data-inset="group"
          data-spacing-exempt="before-demo"
        >
          <p className="text-danger" data-salience="supporting">
            Before: 12個の絞り込み条件を最初から全部並べる（選択肢の洪水）
          </p>
          <p className="muted" data-salience="metadata">
            検索フィルタ（全12項目が一律に露出）
          </p>
          <FilterChipGrid options={ALL_OPTIONS} />
          <p className="text-danger" data-salience="supporting">
            90%のユーザーが使う「並び順・価格帯」が、1%しか使わない「海外発送・パッケージ状態」と同じ重みで埋もれてしまい、判断が止まります。
          </p>
        </div>
      ) : (
        <div className="preview-card" data-coupling="pair" data-inset="group">
          <p className="text-success" data-salience="supporting">
            After: 主要3項目のみ表示 ＋ 必要時だけ開く「詳細設定」
          </p>
          <h4 data-salience="primary">よく使う条件（3項目に厳選）</h4>
          <div
            className="segmented"
            data-layout="row"
            data-coupling="atom"
            role="tablist"
            aria-label="並び順"
          >
            {SORT_OPTIONS.map((s) => (
              <button
                key={s}
                type="button"
                role="tab"
                aria-selected={sort === s}
                onClick={() => setSort(s)}
              >
                {s}
              </button>
            ))}
          </div>
          <div
            className="segmented"
            data-layout="row"
            data-coupling="atom"
            role="tablist"
            aria-label="価格帯"
          >
            {PRICE_OPTIONS.map((p) => (
              <button
                key={p}
                type="button"
                role="tab"
                aria-selected={price === p}
                onClick={() => setPrice(p)}
              >
                {p}
              </button>
            ))}
          </div>
          <label className="toggle" data-coupling="atom" data-inset="group">
            <input
              type="checkbox"
              role="switch"
              aria-checked={showAdvanced}
              checked={showAdvanced}
              onChange={(event) => setShowAdvanced(event.target.checked)}
            />
            詳細条件を表示する（残り9項目）
          </label>
          {showAdvanced ? <FilterChipGrid options={ALL_OPTIONS.slice(3)} subdued /> : null}
        </div>
      )}

      <p className="demo-note" data-salience="supporting">
        EC や検索アプリのフィルタ画面を比較します。After
        では「詳細条件を表示する」トグルを切り替えることで、上級者向けの9項目を犠牲にせず初期画面をすっきり保てます。
      </p>
    </div>
  );
}

function FilterChipGrid({ options, subdued }: { options: readonly string[]; subdued?: boolean }) {
  return (
    <div data-layout="row" data-coupling="atom" data-inset="group">
      {options.map((opt) => (
        <span key={opt} className="status-pill" data-salience={subdued ? "secondary" : "primary"}>
          {opt}
        </span>
      ))}
    </div>
  );
}
