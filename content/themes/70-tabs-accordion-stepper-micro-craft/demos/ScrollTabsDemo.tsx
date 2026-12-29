import { useRef, useState } from "react";

const TABS = [
  "すべて",
  "和食",
  "洋食",
  "中華",
  "カフェ",
  "スイーツ",
  "パン",
  "ドリンク",
  "お弁当",
  "エスニック",
];
const CONTENT = [
  "今日のおすすめをまとめて表示しています。",
  "だし巻き卵、肉じゃが、鮭の西京焼き。",
  "きのこのクリームパスタ、ローストチキン。",
  "麻婆豆腐、青椒肉絲、エビチリ。",
  "季節のラテと、焼き立てのスコーン。",
  "いちごのショートケーキ、プリン。",
  "クロワッサン、あんぱん、食パン。",
  "ほうじ茶、レモネード、ジンジャーエール。",
  "鮭弁当、唐揚げ弁当、幕の内弁当。",
  "ガパオライス、フォー、ビビンバ。",
];

type Version = "before" | "after";

export default function ScrollTabsDemo() {
  const [version, setVersion] = useState<Version>("after");
  const [fade, setFade] = useState(true);
  const [center, setCenter] = useState(true);
  const [sel, setSel] = useState(0);
  const [edges, setEdges] = useState({ left: false, right: true });
  const [info, setInfo] = useState("タブを押すとスクロール位置を表示します");
  const scroller = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const before = version === "before";

  const updateEdges = (el: HTMLDivElement) => {
    const left = el.scrollLeft > 2;
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 2;
    setEdges({ left, right });
  };

  const selectAfter = (i: number) => {
    setSel(i);
    const el = scroller.current;
    const tab = tabRefs.current[i];
    if (!el || !tab) return;
    if (center) {
      const tabCenter = tab.offsetLeft + tab.offsetWidth / 2;
      const raw = tabCenter - el.clientWidth / 2;
      const max = Math.max(0, el.scrollWidth - el.clientWidth);
      const target = Math.min(max, Math.max(0, raw));
      el.scrollLeft = target;
      setInfo(
        `「${TABS[i]}」の中心 ${Math.round(tabCenter)}px − 半分 ${Math.round(el.clientWidth / 2)}px → ${Math.round(target)}px`,
      );
    } else {
      setInfo(`自動センタリング OFF：「${TABS[i]}」を選んでも並びは動きません`);
    }
    updateEdges(el);
  };

  const selectBefore = (i: number) => {
    setSel(i);
    setInfo(`Before：「${TABS[i]}」を選んでも端の続きが分かりにくいままです`);
  };

  return (
    <div
      className="demo"
      data-demo-id="scroll-tabs"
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
          Before（素の横並び）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!before}
          onClick={() => setVersion("after")}
        >
          After（フェード＋センタリング）
        </button>
      </div>
      {before ? (
        <div
          className="tac-scroll-shell"
          data-fade="false"
          data-edge-left="false"
          data-edge-right="false"
        >
          <div
            className="tac-scroll-tabs tac-scroll-tabs-plain"
            role="tablist"
            aria-label="カテゴリ"
          >
            {TABS.map((label, i) => (
              <button
                key={label}
                type="button"
                role="tab"
                aria-selected={i === sel}
                className="tac-scroll-tab"
                data-selected={i === sel ? "true" : "false"}
                onClick={() => selectBefore(i)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="tac-scroll-body">{CONTENT[sel]}</div>
        </div>
      ) : (
        <>
          <label className="tac-toggle" data-salience="supporting">
            <input
              type="checkbox"
              checked={fade}
              onChange={(e) => setFade(e.currentTarget.checked)}
            />
            端のフェードマスク
          </label>
          <label className="tac-toggle" data-salience="supporting">
            <input
              type="checkbox"
              checked={center}
              onChange={(e) => setCenter(e.currentTarget.checked)}
            />
            選択タブの自動センタリング
          </label>
          <div
            className="tac-scroll-shell"
            data-fade={fade ? "true" : "false"}
            data-edge-left={edges.left ? "true" : "false"}
            data-edge-right={edges.right ? "true" : "false"}
          >
            <div
              ref={scroller}
              className="tac-scroll-tabs"
              role="tablist"
              aria-label="カテゴリ"
              onScroll={(e) => updateEdges(e.currentTarget)}
            >
              {TABS.map((label, i) => (
                <button
                  key={label}
                  type="button"
                  role="tab"
                  aria-selected={i === sel}
                  className="tac-scroll-tab"
                  data-selected={i === sel ? "true" : "false"}
                  ref={(el) => {
                    tabRefs.current[i] = el;
                  }}
                  onClick={() => selectAfter(i)}
                >
                  <span className="tac-ghost" data-label={label}>
                    {label}
                  </span>
                </button>
              ))}
            </div>
            <div className="tac-scroll-body">{CONTENT[sel]}</div>
          </div>
        </>
      )}
      <p data-salience="secondary">{info}</p>
    </div>
  );
}
