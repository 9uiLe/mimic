import { type ComponentProps, useMemo, useState } from "react";

type DemoMode = "before" | "after";

interface ShopItem {
  id: string;
  name: string;
  area: "渋谷" | "新宿";
  price: number;
  openNow: boolean;
}

interface SearchFilter {
  area: string | null;
  maxPrice: number | null;
  openNowOnly: boolean;
}

interface RelaxationSuggestion {
  id: string;
  label: string;
  expectedCount: number;
  apply: () => void;
}

const SHOPS: ShopItem[] = [
  { id: "1", name: "焙煎珈琲 クラフト", area: "渋谷", price: 1200, openNow: true },
  { id: "2", name: "スタンド・エスプレッソ", area: "渋谷", price: 850, openNow: false },
  { id: "3", name: "静寂カフェ ノルディック", area: "新宿", price: 950, openNow: true },
  { id: "4", name: "ロースタリー 24", area: "渋谷", price: 1450, openNow: true },
];

const DEFAULT_AREA = "渋谷";
const DEFAULT_MAX_PRICE = 1000;

function matchesFilter(shop: ShopItem, filter: SearchFilter): boolean {
  if (filter.area && shop.area !== filter.area) return false;
  if (filter.maxPrice !== null && shop.price > filter.maxPrice) return false;
  if (filter.openNowOnly && !shop.openNow) return false;
  return true;
}

function countFor(filter: SearchFilter): number {
  return SHOPS.filter((shop) => matchesFilter(shop, filter)).length;
}

function buildRelaxations(
  current: SearchFilter,
  apply: (next: SearchFilter) => void,
): RelaxationSuggestion[] {
  const list: RelaxationSuggestion[] = [];
  if (current.maxPrice !== null) {
    const next = { ...current, maxPrice: null };
    const c = countFor(next);
    if (c > 0) {
      list.push({
        id: "price",
        label: "価格上限を外す",
        expectedCount: c,
        apply: () => apply(next),
      });
    }
  }
  if (current.area !== null) {
    const next = { ...current, area: null };
    const c = countFor(next);
    if (c > 0) {
      list.push({
        id: "area",
        label: "エリア指定を外す",
        expectedCount: c,
        apply: () => apply(next),
      });
    }
  }
  if (current.openNowOnly) {
    const next = { ...current, openNowOnly: false };
    const c = countFor(next);
    if (c > 0) {
      list.push({
        id: "open",
        label: "営業中のみを外す",
        expectedCount: c,
        apply: () => apply(next),
      });
    }
  }
  return list.sort((a, b) => b.expectedCount - a.expectedCount);
}

export default function SearchFilterDemo() {
  const [mode, setMode] = useState<DemoMode>("after");
  const [filter, setFilter] = useState<SearchFilter>({
    area: DEFAULT_AREA,
    maxPrice: DEFAULT_MAX_PRICE,
    openNowOnly: true,
  });
  const isBefore = mode === "before";

  const filtered = useMemo(
    () => (isBefore ? [] : SHOPS.filter((shop) => matchesFilter(shop, filter))),
    [filter, isBefore],
  );

  const relaxations = useMemo(
    () => (isBefore ? [] : buildRelaxations(filter, setFilter)),
    [filter, isBefore],
  );

  const activeChipCount = [
    filter.area !== null,
    filter.maxPrice !== null,
    filter.openNowOnly,
  ].filter(Boolean).length;

  const resetToZeroState = () => {
    setFilter({
      area: DEFAULT_AREA,
      maxPrice: DEFAULT_MAX_PRICE,
      openNowOnly: true,
    });
  };

  return (
    <div
      className="demo"
      data-demo-id="search-filter"
      data-demo-state={mode}
      data-coupling="cluster"
    >
      <div
        className="segmented"
        data-layout="row"
        data-coupling="pair"
        role="tablist"
        aria-label="検索 UX の Before / After"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => setMode("before")}
        >
          Before: 行き止まり 0 件
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => setMode("after")}
        >
          After: チップ＋回復提案
        </button>
      </div>

      <div
        className="search-preview"
        data-coupling="group"
        data-inset="group"
        data-spacing-exempt={isBefore ? "before-demo" : undefined}
        data-typography-exempt={isBefore ? "before-demo" : undefined}
      >
        <div className="search-bar" data-layout="row" data-coupling="pair" data-inset="pair">
          <span data-salience="secondary">検索: 「カフェ」</span>
          <span data-salience="metadata">
            {isBefore ? "絞込アイコンのみ" : `${filtered.length}件ヒット`}
          </span>
        </div>

        {!isBefore ? (
          <FilterChips data-coupling="pair" data-inset="pair">
            {filter.area !== null ? (
              <button
                type="button"
                className="filter-chip"
                onClick={() => setFilter((prev) => ({ ...prev, area: null }))}
              >
                エリア: {filter.area} ×
              </button>
            ) : null}
            {filter.maxPrice !== null ? (
              <button
                type="button"
                className="filter-chip"
                onClick={() => setFilter((prev) => ({ ...prev, maxPrice: null }))}
              >
                価格: 〜{filter.maxPrice.toLocaleString()}円 ×
              </button>
            ) : null}
            {filter.openNowOnly ? (
              <button
                type="button"
                className="filter-chip"
                onClick={() => setFilter((prev) => ({ ...prev, openNowOnly: false }))}
              >
                営業中のみ ×
              </button>
            ) : null}
            {activeChipCount < 3 ? (
              <button
                type="button"
                className="cta-secondary filter-chip"
                onClick={resetToZeroState}
              >
                0件状態に戻す
              </button>
            ) : null}
          </FilterChips>
        ) : null}

        <div className="search-results" data-coupling="pair" data-inset="pair">
          {isBefore ? (
            <div className="search-empty">
              <p data-salience="primary">検索結果は 0 件です</p>
              <p className="demo-note" data-salience="supporting">
                どの条件が効いているのか見えず、ユーザーはアプリに店舗がないと誤解して離脱する。
              </p>
            </div>
          ) : filtered.length === 0 ? (
            <EmptyRecovery data-inset="pair">
              <p data-salience="primary">3つの条件すべてに一致する店舗がありません</p>
              <p data-salience="secondary">
                条件を1つ緩めると見つかります（上のチップでも個別に解除可能）：
              </p>
              <RelaxActions data-coupling="atom">
                {relaxations.map((suggestion, index) => (
                  <button
                    key={suggestion.id}
                    type="button"
                    className={index === 0 ? "cta-primary" : "cta-secondary"}
                    onClick={suggestion.apply}
                  >
                    {suggestion.label}（{suggestion.expectedCount}件）
                  </button>
                ))}
              </RelaxActions>
            </EmptyRecovery>
          ) : (
            <ul className="shop-list" data-coupling="atom">
              {filtered.map((shop) => (
                <li key={shop.id} data-inset="pair">
                  <ShopRow>
                    <div>
                      <strong data-salience="primary">{shop.name}</strong>
                      <span data-salience="metadata">
                        {shop.area} · {shop.openNow ? "営業中" : "営業時間外"}
                      </span>
                    </div>
                    <span data-salience="secondary">¥{shop.price.toLocaleString()}</span>
                  </ShopRow>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <p className="demo-note" data-salience="supporting">
        After ではチップの ×
        と件数付き緩和ボタンが同じフィルター状態を更新します。リスト件数とボタン表示の件数が一致するか確認してください。
      </p>
    </div>
  );
}

function FilterChips(props: ComponentProps<"div">) {
  return <div className="filter-chips" {...props} />;
}

function EmptyRecovery(props: ComponentProps<"div">) {
  return <div {...props} />;
}

function RelaxActions(props: ComponentProps<"div">) {
  return <div className="relax-actions" {...props} />;
}

function ShopRow(props: ComponentProps<"div">) {
  return <div className="shop-row" data-layout="row" {...props} />;
}
