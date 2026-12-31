import { useEffect, useRef, useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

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

type Panel = "before" | "after";

export default function ScrollTabsDemo() {
  const [panel, setPanel] = useState<Panel>("after");
  const [fade, setFade] = useState(true);
  const [center, setCenter] = useState(true);
  const [sel, setSel] = useState(0);
  const [edges, setEdges] = useState({ left: false, right: true });
  const [info, setInfo] = useState("タブを押すと、移動先のスクロール位置を表示します");
  const scroller = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const updateEdges = (el: HTMLDivElement) => {
    const left = el.scrollLeft > 2;
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 2;
    setEdges((prev) => (prev.left === left && prev.right === right ? prev : { left, right }));
  };

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const left = el.scrollLeft > 2;
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 2;
    setEdges((prev) => (prev.left === left && prev.right === right ? prev : { left, right }));
  }, []);

  const select = (i: number) => {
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
        `「${TABS[i]}」の中心 ${Math.round(tabCenter)}px − 幅の半分 ${Math.round(el.clientWidth / 2)}px → 移動先 ${Math.round(target)}px`,
      );
    } else {
      setInfo(`自動センタリング OFF：「${TABS[i]}」を選んでも、並びは動きません`);
    }
    updateEdges(el);
  };

  return (
    <Layout.DemoRoot
      data-spacing-exempt="preview-demo"
      demoId="scroll-tabs"
      state={panel}
      theme="70-tabs-accordion-stepper-micro-craft"
    >
      <Content.Switch data-salience="supporting">
        <input
          type="checkbox"
          checked={fade}
          onChange={(e) => {
            const next = e.currentTarget.checked;
            setFade(next);
            if (next && center) setPanel("after");
            else setPanel("before");
          }}
        />
        端のフェードマスク
      </Content.Switch>
      <Content.Switch data-salience="supporting">
        <input
          type="checkbox"
          checked={center}
          onChange={(e) => {
            const next = e.currentTarget.checked;
            setCenter(next);
            if (fade && next) setPanel("after");
            else setPanel("before");
          }}
        />
        選択タブの自動センタリング
      </Content.Switch>
      <Surface.Preview
        gap="pair"
        hook="tac-scroll-shell"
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
              onClick={() => select(i)}
            >
              <span className="tac-ghost" data-label={label}>
                {label}
              </span>
            </button>
          ))}
        </div>
        <div className="tac-scroll-body">{CONTENT[sel]}</div>
      </Surface.Preview>
      <Layout.Row gap="group" hook="tac-edge-row">
        <Content.Measurement salience="metadata">
          左に続き：{edges.left ? `あり（フェード${fade ? "表示" : "OFF"}）` : "なし"}
        </Content.Measurement>
        <Content.Measurement salience="metadata">
          右に続き：{edges.right ? `あり（フェード${fade ? "表示" : "OFF"}）` : "なし"}
        </Content.Measurement>
      </Layout.Row>
      <p data-salience="secondary">{info}</p>
    </Layout.DemoRoot>
  );
}
