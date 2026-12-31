import { useEffect, useRef, useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";

type Scenario = "notify" | "sort" | "pref";
type Version = "before" | "after";
const PREFS = [
  "北海道",
  "青森県",
  "岩手県",
  "宮城県",
  "秋田県",
  "山形県",
  "福島県",
  "茨城県",
  "栃木県",
  "群馬県",
  "埼玉県",
  "千葉県",
  "東京都",
  "神奈川県",
  "新潟県",
  "富山県",
  "石川県",
  "福井県",
  "山梨県",
  "長野県",
  "岐阜県",
  "静岡県",
  "愛知県",
  "三重県",
  "滋賀県",
  "京都府",
  "大阪府",
  "兵庫県",
  "奈良県",
  "和歌山県",
  "鳥取県",
  "島根県",
  "岡山県",
  "広島県",
  "山口県",
  "徳島県",
  "香川県",
  "愛媛県",
  "高知県",
  "福岡県",
  "佐賀県",
  "長崎県",
  "熊本県",
  "大分県",
  "宮崎県",
  "鹿児島県",
  "沖縄県",
];
const SORTS = ["新しい順", "人気順", "調理時間が短い順"];
function SwitchControl({
  on,
  onToggle,
  label,
}: {
  on: boolean;
  onToggle: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      className="control-switch"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onToggle}
    >
      <span className="control-switch-knob" />
    </button>
  );
}
export default function ControlSelectionDemo() {
  const [scenario, setScenario] = useState<Scenario>("notify");
  const [version, setVersion] = useState<Version>("before");
  const before = version === "before";
  const [applied, setApplied] = useState(true);
  const [draft, setDraft] = useState(true);
  const [sort, setSort] = useState(SORTS[0]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [pref, setPref] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [query, setQuery] = useState("");
  const openPrefRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const resetDemoState = () => {
    setApplied(true);
    setDraft(true);
    setSort(SORTS[0]);
    setMenuOpen(false);
    setPref(null);
    setSheetOpen(false);
    setQuery("");
  };
  useEffect(() => {
    if (!sheetOpen) return;
    const dialog = dialogRef.current;
    const first = searchRef.current ?? dialog?.querySelector<HTMLElement>("button, input");
    first?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setSheetOpen(false);
      openPrefRef.current?.focus({ preventScroll: true });
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [sheetOpen]);
  const dirty = draft !== applied;
  const filtered = PREFS.filter((p) => query.trim() === "" || p.includes(query.trim()));
  let title = "設定";
  if (scenario === "sort") title = "レシピ一覧";
  if (scenario === "pref") title = "配送先の入力";
  const note = (() => {
    if (scenario === "notify") {
      return before
        ? "即時反映を約束するスイッチに、確定操作用の「保存」を組み合わせています。保存せずに画面を離れると設定が元のまま残ります。"
        : "スイッチは切り替えた瞬間に反映します。保存ボタンも「保存し忘れ」も生まれません。";
    }
    if (scenario === "sort") {
      return before
        ? "3択しかないのにドロップダウンに畳んでいます。選択肢を見るために開く操作が増え、ほかの並び順が分かりません。"
        : "2〜4個の排他選択はセグメントで全部見せます。比較と切り替えが1タップで済みます。";
    }
    return before
      ? "47個のラジオボタンを画面に並べています。フォームが長くなり、下の入力欄が画面外へ押し出されます。"
      : "6個以上の排他選択は1行に畳み、検索付きシートで選びます。フォームは短く保たれます。";
  })();
  return (
    <Layout.DemoRoot demoId="control-selection" demoState={version}>
      <Content.Segmented label="場面">
        {(
          [
            ["notify", "通知ON/OFF（即時反映）"],
            ["sort", "並び順（3択・排他）"],
            ["pref", "都道府県選択（47択）"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={scenario === value}
            onClick={() => {
              resetDemoState();
              setScenario(value);
            }}
          >
            {label}
          </button>
        ))}
      </Content.Segmented>
      <Content.Segmented label="Before / After">
        <button
          type="button"
          role="tab"
          aria-selected={before}
          onClick={() => {
            resetDemoState();
            setVersion("before");
          }}
        >
          Before（合わないコントロール）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!before}
          onClick={() => {
            resetDemoState();
            setVersion("after");
          }}
        >
          After（合うコントロール）
        </button>
      </Content.Segmented>

      <Surface.Preview
        data-spacing-exempt={before ? "before-demo" : undefined}
        data-typography-exempt={before ? "before-demo" : undefined}
        data-demo-panel={before ? "before" : undefined}
        className="phone-frame control-phone"
      >
        <Content.Caption className="demo-kicker" salience="metadata">
          {title}
        </Content.Caption>
        <Surface.Card inset={"group"} gap={"group"} className="phone-body">
          {scenario === "notify" ? (
            <>
              <Layout.Row className="settings-row" gap={"atom"}>
                <span data-salience="secondary">新着レシピの通知</span>
                <SwitchControl
                  label="新着レシピの通知"
                  on={before ? draft : applied}
                  onToggle={() => (before ? setDraft(!draft) : setApplied(!applied))}
                />
              </Layout.Row>
              <Surface.Card
                data-salience="supporting"
                role="status"
                inset={"group"}
                as="p"
                className="status"
              >
                {before
                  ? dirty
                    ? `スイッチは動きましたが、実際の通知は「${applied ? "オン" : "オフ"}」のままです。保存を押さないと反映されません。`
                    : `現在の通知：${applied ? "オン" : "オフ"}。スイッチを切り替えてみてください。`
                  : `現在の通知：${applied ? "オン" : "オフ"}。切り替えた瞬間に反映されます。`}
              </Surface.Card>
              {before ? (
                <Surface.PrimaryButton disabled={!dirty} onClick={() => setApplied(draft)}>
                  保存
                </Surface.PrimaryButton>
              ) : null}
            </>
          ) : null}

          {scenario === "sort" ? (
            <>
              <p className="muted" data-salience="metadata">
                並び順
              </p>
              {before ? (
                <>
                  <button
                    type="button"
                    className="plan-row"
                    aria-expanded={menuOpen}
                    onClick={() => setMenuOpen(!menuOpen)}
                  >
                    <span data-salience="secondary">{sort}</span>
                    <span className="muted" aria-hidden>
                      {menuOpen ? "▲" : "▼"}
                    </span>
                  </button>
                  {menuOpen ? (
                    <Layout.Stack
                      className="dropdown-panel"
                      role="listbox"
                      aria-label="並び順"
                      gap={"atom"}
                    >
                      {SORTS.map((s) => (
                        <Surface.Button
                          key={s}
                          type="button"
                          role="option"
                          aria-selected={s === sort}
                          onClick={() => {
                            setSort(s);
                            setMenuOpen(false);
                          }}
                        >
                          {s}
                        </Surface.Button>
                      ))}
                    </Layout.Stack>
                  ) : null}
                  <p className="muted" data-salience="supporting" role="status">
                    表示中：{sort}。3つの選択肢のうち2つは、ドロップダウンを開くまで見えません。
                  </p>
                </>
              ) : (
                <>
                  <Content.Segmented label="並び順" className="sort-segments">
                    {SORTS.map((s) => (
                      // biome-ignore lint/a11y/useSemanticElements: segmented sort control uses radio pattern
                      <button
                        key={s}
                        type="button"
                        role="radio"
                        aria-checked={s === sort}
                        onClick={() => setSort(s)}
                      >
                        {s}
                      </button>
                    ))}
                  </Content.Segmented>
                  <p className="muted text-success" data-salience="supporting" role="status">
                    表示中：{sort}。3つの選択肢が常に見えていて、1タップで切り替えられます。
                  </p>
                </>
              )}
            </>
          ) : null}

          {scenario === "pref" && before ? (
            <>
              <p className="muted" data-salience="metadata">
                お住まいの都道府県（47個のラジオボタン）
              </p>
              <div className="pref-radio-scroll" role="radiogroup" aria-label="都道府県">
                {PREFS.map((p) => (
                  // biome-ignore lint/a11y/useSemanticElements: long radio list in before demo
                  <button
                    key={p}
                    type="button"
                    className="pref-radio-row"
                    role="radio"
                    aria-checked={p === pref}
                    onClick={() => setPref(p)}
                  >
                    <span
                      className="pref-radio-dot"
                      data-selected={p === pref ? "true" : undefined}
                    />
                    {p}
                  </button>
                ))}
              </div>
              <p className="muted" data-salience="supporting" role="status">
                {pref ? `選択中：${pref}。` : "未選択。"}
                47行がフォームの大半を占め、下の住所欄が画面の外へ押し出されます。
              </p>
              <p className="muted pref-ghost-field" data-salience="metadata">
                市区町村・番地（この下に続くはずの入力欄）
              </p>
            </>
          ) : null}

          {scenario === "pref" && !before ? (
            <>
              <button
                ref={openPrefRef}
                type="button"
                className="plan-row pref-picker-row"
                onClick={() => setSheetOpen(true)}
              >
                <span data-salience="secondary">お住まいの都道府県</span>
                <span className="muted">{pref ?? "選択してください"} ›</span>
              </button>
              {sheetOpen ? (
                <Surface.Preview
                  ref={dialogRef}
                  role="dialog"
                  aria-label="都道府県を選択"
                  gap={"pair"}
                  className="preview-card pref-sheet"
                >
                  <Layout.Row gap={"atom"}>
                    <strong data-salience="primary">都道府県を選択</strong>
                    <Surface.Button
                      type="button"
                      onClick={() => {
                        setSheetOpen(false);
                        openPrefRef.current?.focus({ preventScroll: true });
                      }}
                    >
                      閉じる
                    </Surface.Button>
                  </Layout.Row>
                  {/* biome-ignore lint/a11y/noLabelWithoutControl: kit Field/Slider renders the native control */}
                  <label className="pref-search" data-salience="secondary">
                    <span>検索</span>
                    <Surface.Field
                      ref={searchRef}
                      type="search"
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      placeholder="例：東京"
                    />
                  </label>
                  <Layout.Stack className="pref-sheet-list" gap={"atom"}>
                    {filtered.length === 0 ? (
                      <p className="muted" data-salience="supporting">
                        一致する都道府県がありません。
                      </p>
                    ) : (
                      filtered.map((p) => (
                        <Surface.Button
                          key={p}
                          type="button"
                          onClick={() => {
                            setPref(p);
                            setSheetOpen(false);
                            setQuery("");
                            openPrefRef.current?.focus({ preventScroll: true });
                          }}
                        >
                          <span>{p}</span>
                          {p === pref ? <span className="text-accent">✓</span> : null}
                        </Surface.Button>
                      ))
                    )}
                  </Layout.Stack>
                </Surface.Preview>
              ) : null}
              <Surface.Card
                data-salience="supporting"
                role="status"
                inset={"group"}
                as="p"
                className="status"
              >
                {pref ? `選択中：${pref}。` : "未選択。行をタップしてシートを開いてください。"}
                フォーム上は1行に収まり、シート内の検索で目的の県まで絞り込めます。
              </Surface.Card>
              <p className="muted pref-ghost-field" data-salience="metadata">
                市区町村・番地（すぐ下に続けて入力できます）
              </p>
            </>
          ) : null}
        </Surface.Card>
      </Surface.Preview>

      <Content.Caption salience="supporting">
        <strong>
          {before
            ? "Before：選択の性質に合わないコントロール"
            : "After：選択の性質に合うコントロール"}
        </strong>{" "}
        {note}
      </Content.Caption>

      <Layout.Stack gap={"pair"} as="table">
        <thead>
          <tr>
            <th scope="col">選択の性質</th>
            <th scope="col">推奨</th>
            <th scope="col">避ける</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>二値・即時反映</td>
            <td>スイッチ</td>
            <td>保存ボタン付きスイッチ</td>
          </tr>
          <tr>
            <td>複数選択・送信で確定</td>
            <td>チェックボックス</td>
            <td>スイッチの羅列</td>
          </tr>
          <tr>
            <td>排他・2〜4択</td>
            <td>セグメントコントロール</td>
            <td>選択肢を隠すドロップダウン</td>
          </tr>
          <tr>
            <td>排他・6択以上</td>
            <td>検索付きシート・ピッカー</td>
            <td>ラジオボタンの長い一覧</td>
          </tr>
        </tbody>
      </Layout.Stack>
      <Content.Caption salience="supporting">
        3つの場面と、Before / After
        を切り替えてください。画面の中のスイッチ、ドロップダウン、ラジオボタン、シートは実際に操作できます。最初は「通知ON/OFF」の
        Before を表示しています。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
