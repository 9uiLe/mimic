import { useRef, useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

type Version = "before" | "after";
type DemoKind = "tabs" | "accordion" | "stepper";
const TAB_ITEMS = [
  { id: "overview", label: "概要", body: "注文番号 #2048 の配送状況と支払い方法の概要です。" },
  {
    id: "items",
    label: "商品明細",
    body: "ワイヤレスキーボード（1点）・USB-Cケーブル（2点）の計3点。",
  },
  { id: "shipping", label: "配送履歴", body: "12月26日 09:15 東京ベースを出発しました。" },
  { id: "invoice", label: "領収書", body: "宛名変更とPDFダウンロードが可能です。" },
  { id: "support", label: "返品・相談", body: "到着から30日以内であれば返品手続きを行えます。" },
  { id: "reviews", label: "レビュー", body: "購入商品の評価とコメントを投稿できます。" },
] as const;
const FAQ_ITEMS = [
  {
    id: "q1",
    q: "配送先の住所は注文後に変更できますか？",
    a: "発送準備前であれば、注文詳細の「配送履歴」タブから変更できます。",
  },
  {
    id: "q2",
    q: "領収書の宛名を法人名にできますか？",
    a: "はい。「領収書」タブからいつでも宛名・但し書きを再発行できます。",
  },
  {
    id: "q3",
    q: "複数商品の一部だけ返品できますか？",
    a: "商品明細ごとに個別の返品申請が可能です。",
  },
] as const;
const STEP_LABELS = ["配送先", "支払い", "確認", "完了"] as const;
export default function TabsAccordionStepperDemo() {
  const [version, setVersion] = useState<Version>("before");
  const [kind, setKind] = useState<DemoKind>("tabs");
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [openAccBefore, setOpenAccBefore] = useState<string | null>("q1");
  const [openAccAfter, setOpenAccAfter] = useState<Record<string, boolean>>({
    q1: true,
    q2: false,
    q3: false,
  });
  const [stepIdx, setStepIdx] = useState(1);
  const [maxReached, setMaxReached] = useState(2);
  const [log, setLog] = useState("");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const before = version === "before";
  const selectedTab = TAB_ITEMS.find((t) => t.id === activeTab) ?? TAB_ITEMS[0];
  const activeTabIndex = TAB_ITEMS.findIndex((t) => t.id === activeTab);
  const selectTab = (id: string, label: string) => {
    setActiveTab(id);
    setLog(`「${label}」タブを選びました。`);
  };
  const onOrderTablistKeyDown = (event: {
    key: string;
    preventDefault: () => void;
    currentTarget: EventTarget & HTMLDivElement;
  }) => {
    if (before || kind !== "tabs") return;
    let nextIndex = activeTabIndex;
    if (event.key === "ArrowRight") {
      nextIndex = (activeTabIndex + 1) % TAB_ITEMS.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (activeTabIndex - 1 + TAB_ITEMS.length) % TAB_ITEMS.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = TAB_ITEMS.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    const next = TAB_ITEMS[nextIndex];
    if (!next) return;
    selectTab(next.id, next.label);
    tabRefs.current[nextIndex]?.focus({ preventScroll: true });
  };
  return (
    <Layout.DemoRoot
      demoId="tabs-accordion-stepper"
      demoState={version}
      theme="59-tabs-accordion-stepper"
    >
      <Layout.Stack gap={"cluster"}>
        <Content.Segmented label="部品種別">
          {(
            [
              ["tabs", "Tabs"],
              ["accordion", "Accordion"],
              ["stepper", "Stepper"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={kind === key}
              onClick={() => setKind(key)}
            >
              {label}
            </button>
          ))}
        </Content.Segmented>
        <Content.Segmented label="表示バージョン">
          <button
            type="button"
            role="tab"
            aria-selected={version === "before"}
            onClick={() => setVersion("before")}
          >
            Before（よくある崩れ）
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={version === "after"}
            onClick={() => setVersion("after")}
          >
            After（整理された設計）
          </button>
        </Content.Segmented>
      </Layout.Stack>

      <Surface.Preview className="phone-frame tas-stage">
        {kind === "tabs" ? (
          before ? (
            <Layout.Stack data-spacing-exempt="before-demo" gap={"group"}>
              <Layout.Row className="tas-tab-wrap-bad" gap={"atom"}>
                {TAB_ITEMS.map((t) => {
                  return (
                    <button
                      key={t.id}
                      type="button"
                      className="tas-tab-btn-bad"
                      onClick={() => selectTab(t.id, t.label)}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </Layout.Row>
              <p className="tas-panel tas-panel-bad" data-salience="secondary">
                {selectedTab.body}
              </p>
            </Layout.Stack>
          ) : (
            <Layout.Stack gap={"group"}>
              <div
                className="tas-tablist"
                role="tablist"
                aria-label="注文詳細"
                onKeyDown={onOrderTablistKeyDown}
              >
                {TAB_ITEMS.map((t, index) => {
                  const active = t.id === activeTab;
                  return (
                    <button
                      key={t.id}
                      id={`tas-tab-${t.id}`}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-controls={`tas-panel-${t.id}`}
                      tabIndex={active ? 0 : -1}
                      ref={(node) => {
                        tabRefs.current[index] = node;
                      }}
                      className={active ? "tas-tab-btn tas-tab-btn-on" : "tas-tab-btn"}
                      onClick={() => selectTab(t.id, t.label)}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
              {TAB_ITEMS.map((t) => {
                const active = t.id === activeTab;
                return (
                  <div
                    key={t.id}
                    id={`tas-panel-${t.id}`}
                    role="tabpanel"
                    aria-labelledby={`tas-tab-${t.id}`}
                    hidden={!active}
                    className="tas-panel"
                    data-salience="secondary"
                  >
                    {active ? t.body : null}
                  </div>
                );
              })}
            </Layout.Stack>
          )
        ) : null}

        {kind === "accordion" ? (
          before ? (
            <Layout.Stack data-spacing-exempt="before-demo" gap={"pair"}>
              {FAQ_ITEMS.map((item) => {
                const isOpen = openAccBefore === item.id;
                return (
                  <Layout.Stack key={item.id} className="tas-acc-card-bad" gap={"atom"}>
                    <Layout.Row className="tas-acc-head-bad" gap={"pair"}>
                      <span data-salience="secondary">{item.q}</span>
                      <button
                        type="button"
                        className="tas-acc-icon-bad"
                        aria-expanded={isOpen}
                        onClick={() => {
                          setOpenAccBefore(isOpen ? null : item.id);
                          setLog(isOpen ? "項目を閉じました。" : `「${item.q}」を開きました。`);
                        }}
                      >
                        {isOpen ? "−" : "+"}
                      </button>
                    </Layout.Row>
                    {isOpen ? (
                      <p className="tas-acc-body-bad" data-salience="metadata">
                        {item.a}
                      </p>
                    ) : null}
                  </Layout.Stack>
                );
              })}
            </Layout.Stack>
          ) : (
            <Layout.Stack className="tas-acc-list" gap={"atom"}>
              {FAQ_ITEMS.map((item) => {
                const isOpen = Boolean(openAccAfter[item.id]);
                return (
                  <Layout.Stack key={item.id} className="tas-acc-row" gap={"atom"}>
                    <button
                      type="button"
                      className="tas-acc-trigger"
                      aria-expanded={isOpen}
                      onClick={() => {
                        setOpenAccAfter({ ...openAccAfter, [item.id]: !isOpen });
                        setLog(
                          isOpen
                            ? "項目を閉じました。"
                            : `「${item.q}」を開きました（他は開いたまま）。`,
                        );
                      }}
                    >
                      <span data-salience="primary">{item.q}</span>
                      <span
                        className="tas-chevron"
                        aria-hidden="true"
                        data-open={isOpen ? "true" : "false"}
                      >
                        ▸
                      </span>
                    </button>
                    {isOpen ? (
                      <p className="tas-acc-body" data-salience="secondary">
                        {item.a}
                      </p>
                    ) : null}
                  </Layout.Stack>
                );
              })}
            </Layout.Stack>
          )
        ) : null}

        {kind === "stepper" ? (
          before ? (
            <Layout.Stack data-spacing-exempt="before-demo" gap={"group"}>
              <p data-salience="metadata">
                Step {stepIdx + 1}：{STEP_LABELS[stepIdx]}
              </p>
              <Layout.Row className="tas-step-labels-bad" gap={"pair"}>
                {STEP_LABELS.map((label, idx) => (
                  <span key={label} data-salience={idx === stepIdx ? "primary" : "metadata"}>
                    {label}
                  </span>
                ))}
              </Layout.Row>
              <Layout.Row gap={"pair"}>
                <button
                  type="button"
                  className="tas-step-nav-bad"
                  onClick={() => {
                    const next = Math.max(0, stepIdx - 1);
                    setStepIdx(next);
                    setLog(`ステップ ${next + 1} に戻りました。`);
                  }}
                >
                  戻る
                </button>
                <button
                  type="button"
                  className="tas-step-next-bad"
                  onClick={() => {
                    const next = Math.min(STEP_LABELS.length - 1, stepIdx + 1);
                    setStepIdx(next);
                    setLog(`ステップ ${next + 1} へ進みました。`);
                  }}
                >
                  次へ
                </button>
              </Layout.Row>
            </Layout.Stack>
          ) : (
            <Layout.Stack gap={"group"}>
              <Layout.Row className="tas-stepper" gap={"pair"}>
                {STEP_LABELS.map((label, idx) => {
                  const isDone = idx < stepIdx;
                  const isCurrent = idx === stepIdx;
                  const canJump = idx <= maxReached && !isCurrent;
                  return (
                    <Layout.Row key={label} className="tas-step-cell" gap={"atom"}>
                      <button
                        type="button"
                        className="tas-step-node-btn"
                        aria-current={isCurrent ? "step" : undefined}
                        aria-disabled={!canJump && !isCurrent ? true : undefined}
                        onClick={() => {
                          if (isCurrent) {
                            setLog("現在のステップです。");
                            return;
                          }
                          if (!canJump) {
                            setLog("未到達のステップには進めません。");
                            return;
                          }
                          setStepIdx(idx);
                          setLog(`完了済みステップ「${label}」へ戻りました。`);
                        }}
                      >
                        <span
                          className={
                            isCurrent
                              ? "tas-step-dot tas-step-dot-current"
                              : isDone
                                ? "tas-step-dot tas-step-dot-done"
                                : "tas-step-dot"
                          }
                        >
                          {isDone ? "✓" : String(idx + 1)}
                        </span>
                        <span
                          data-salience={isCurrent ? "primary" : isDone ? "secondary" : "metadata"}
                        >
                          {label}
                        </span>
                      </button>
                      {idx < STEP_LABELS.length - 1 ? (
                        <span
                          className={
                            idx < stepIdx ? "tas-step-line tas-step-line-done" : "tas-step-line"
                          }
                          aria-hidden="true"
                        />
                      ) : null}
                    </Layout.Row>
                  );
                })}
              </Layout.Row>
              <p className="tas-panel" data-salience="secondary">
                現在（{stepIdx + 1} / {STEP_LABELS.length}）：
                <strong>{STEP_LABELS[stepIdx]}</strong>— 完了済み（✓）を押すと直接戻れます。
              </p>
              <Layout.Row gap={"pair"}>
                <button
                  type="button"
                  className="tas-step-nav"
                  onClick={() => {
                    if (stepIdx === 0) {
                      setLog("先頭ステップのため戻れません。");
                      return;
                    }
                    const next = Math.max(0, stepIdx - 1);
                    setStepIdx(next);
                    setLog(`ステップ ${next + 1} に戻りました。`);
                  }}
                >
                  前のステップへ
                </button>
                <button
                  type="button"
                  className="tas-step-next"
                  onClick={() => {
                    if (stepIdx === STEP_LABELS.length - 1) {
                      setLog("最終ステップです。");
                      return;
                    }
                    const next = Math.min(STEP_LABELS.length - 1, stepIdx + 1);
                    setStepIdx(next);
                    if (next > maxReached) setMaxReached(next);
                    setLog(`ステップ ${next + 1} へ進みました。`);
                  }}
                >
                  次へ進む
                </button>
              </Layout.Row>
            </Layout.Stack>
          )
        ) : null}
      </Surface.Preview>

      {log ? (
        <p role="status" data-salience="metadata">
          {log}
        </p>
      ) : null}
      <p data-salience="supporting">
        {kind === "tabs" && before
          ? "Before：6個のタブが折り返し、押しにくく、見出しと本文の対応が崩れます。"
          : kind === "tabs"
            ? "After：1行横スクロール・44px 以上・下線で選択中を示します。"
            : kind === "accordion" && before
              ? "Before：24px のアイコンだけが押せ、排他展開で比較できません。"
              : kind === "accordion"
                ? "After：行全体タップ・複数同時展開・シェブロンで状態を示します。"
                : before
                  ? "Before：完了/現在/未到達が区別できず、完了ステップへ戻れません。"
                  : "After：3状態とコネクタ線で道のりが一目で分かり、完了済みへ戻れます。"}
      </p>
      <Content.Caption salience="supporting">
        部品と Before / After
        を切り替えて、タップ領域・折り返し・開閉状態・進捗表現の違いを触って確認してください。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
