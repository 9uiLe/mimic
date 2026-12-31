import { useMemo, useState } from "react";
import { Content, Inset, Layout, Surface } from "../../../demo-kit";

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
    <Layout.DemoRoot data-spacing-exempt="preview-demo" demoId="search-filter" state={mode}>
      <Content.Segmented
        label="検索 UX の Before / After"
        value={mode}
        options={[
          { value: "before", label: "Before: 行き止まり 0 件" },
          { value: "after", label: "After: チップ＋回復提案" },
        ]}
        onChange={setMode}
      />

      <Surface.Preview
        gap="group"
        hook="search-preview"
        data-spacing-exempt={isBefore ? "before-demo" : undefined}
        data-typography-exempt={isBefore ? "before-demo" : undefined}
      >
        <Inset.Pad inset="pair" gap="pair" hook="search-bar" row>
          <span data-salience="secondary">検索: 「カフェ」</span>
          <span data-salience="metadata">
            {isBefore ? "絞込アイコンのみ" : `${filtered.length}件ヒット`}
          </span>
        </Inset.Pad>

        {!isBefore ? (
          <Inset.Pad inset="pair" gap="pair" hook="filter-chips">
            {filter.area !== null ? (
              <Surface.Button
                variant="secondary"
                inset="4/16"
                hook="filter-chip"
                type="button"
                onClick={() => setFilter((prev) => ({ ...prev, area: null }))}
              >
                エリア: {filter.area} ×
              </Surface.Button>
            ) : null}
            {filter.maxPrice !== null ? (
              <Surface.Button
                variant="secondary"
                inset="4/16"
                hook="filter-chip"
                type="button"
                onClick={() => setFilter((prev) => ({ ...prev, maxPrice: null }))}
              >
                価格: 〜{filter.maxPrice.toLocaleString()}円 ×
              </Surface.Button>
            ) : null}
            {filter.openNowOnly ? (
              <Surface.Button
                variant="secondary"
                inset="4/16"
                hook="filter-chip"
                type="button"
                onClick={() => setFilter((prev) => ({ ...prev, openNowOnly: false }))}
              >
                営業中のみ ×
              </Surface.Button>
            ) : null}
            {activeChipCount < 3 ? (
              <Surface.Button
                variant="secondary"
                inset="4/16"
                hook="filter-chip"
                type="button"
                onClick={resetToZeroState}
              >
                0件状態に戻す
              </Surface.Button>
            ) : null}
          </Inset.Pad>
        ) : null}

        <Inset.Pad inset="group" gap="pair" hook="search-results">
          {isBefore ? (
            <div className="search-empty">
              <p data-salience="primary">検索結果は 0 件です</p>
              <Content.Caption salience="supporting">
                どの条件が効いているのか見えず、ユーザーはアプリに店舗がないと誤解して離脱する。
              </Content.Caption>
            </div>
          ) : filtered.length === 0 ? (
            <Inset.Pad inset="pair">
              <p data-salience="primary">3つの条件すべてに一致する店舗がありません</p>
              <p data-salience="secondary">
                条件を1つ緩めると見つかります（上のチップでも個別に解除可能）：
              </p>
              <Layout.Stack gap="pair" hook="relax-actions">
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
              </Layout.Stack>
            </Inset.Pad>
          ) : (
            <Inset.Pad as="ul" inset="0" gap="pair" hook="shop-list">
              {filtered.map((shop) => (
                <Inset.Pad as="li" inset="pair" key={shop.id}>
                  <div className="shop-row" data-layout="row">
                    <div>
                      <strong data-salience="primary">{shop.name}</strong>
                      <span data-salience="metadata">
                        {shop.area} · {shop.openNow ? "営業中" : "営業時間外"}
                      </span>
                    </div>
                    <span data-salience="secondary">¥{shop.price.toLocaleString()}</span>
                  </div>
                </Inset.Pad>
              ))}
            </Inset.Pad>
          )}
        </Inset.Pad>
      </Surface.Preview>

      <Content.Caption salience="supporting">
        After ではチップの ×
        と件数付き緩和ボタンが同じフィルター状態を更新します。リスト件数とボタン表示の件数が一致するか確認してください。
      </Content.Caption>
      <Content.Caption salience="supporting">
        3つの条件が重なって 0 件になっている検索画面です。After
        に切り替えて、チップの「×」や条件緩和ボタンを実際にタップして回復体験を確かめてみてください。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
