import { useEffect, useRef, useState } from "react";

type Version = "before" | "after";

const PREFECTURES = [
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
];

const INGREDIENTS = [
  "鶏むね肉",
  "鶏もも肉",
  "豚こま切れ肉",
  "鮭",
  "えび",
  "豆腐",
  "卵",
  "玉ねぎ",
  "長ねぎ",
  "じゃがいも",
  "にんじん",
  "キャベツ",
  "もやし",
  "大根",
  "ブロッコリー",
  "ほうれん草",
  "チーズ",
  "バター",
];

export default function SelectPickerDemo() {
  const [version, setVersion] = useState<Version>("before");

  return (
    <div
      className="demo"
      data-demo-id="select-picker-panel"
      data-demo-state={version}
      data-theme="45-select-picker-combobox"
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
          aria-selected={version === "before"}
          onClick={() => setVersion("before")}
        >
          Before（検索なしの長い一覧）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={version === "after"}
          onClick={() => setVersion("after")}
        >
          After（数に応じた提示）
        </button>
      </div>
      <PickerPanel version={version} />

      <p className="demo-note" data-salience="supporting">
        Before と After
        を切り替えて、選択の場面を比べてください。一覧を開き、検索し、項目を選び、チップで外せます。
      </p>
    </div>
  );
}

function PickerPanel({ version }: { version: Version }) {
  const before = version === "before";
  const [log, setLog] = useState("");

  const [beforeOpen, setBeforeOpen] = useState(false);
  const [beforePick, setBeforePick] = useState("");

  const [timing, setTiming] = useState("平日の夜");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string[]>(["鶏むね肉", "玉ねぎ"]);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const wasSheetOpenRef = useRef(false);

  useEffect(() => {
    if (!sheetOpen) {
      if (wasSheetOpenRef.current) triggerRef.current?.focus({ preventScroll: true });
      return;
    }
    wasSheetOpenRef.current = true;
    const panel = sheetRef.current;
    const focusable = panel?.querySelector<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    );
    focusable?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setSheetOpen(false);
      setLog("Escape で選択シートを閉じました。");
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [sheetOpen]);

  const q = query.trim();
  const filtered = INGREDIENTS.filter((it) => q === "" || it.includes(q));

  return (
    <div data-coupling="group" data-inset="group">
      <div className="phone-frame" data-inset="group">
        <div
          className="picker-demo-main"
          data-coupling="pair"
          data-inset="group"
          inert={sheetOpen ? true : undefined}
          aria-hidden={sheetOpen ? true : undefined}
          data-spacing-exempt={before ? "before-demo" : undefined}
        >
          {before ? (
            <>
              <p data-salience="primary">よく使う食材（複数選択）</p>
              <button
                type="button"
                className="picker-trigger"
                aria-expanded={beforeOpen}
                onClick={() => setBeforeOpen((o) => !o)}
              >
                <span className="picker-trigger-ellipsis">
                  {beforePick || "北海道産の朝採れ新鮮野菜セット・九州産の…"}
                </span>
                <span aria-hidden="true">▾</span>
              </button>
              {beforeOpen ? (
                <div
                  className="picker-before-list"
                  data-typography-exempt="before-demo"
                  data-spacing-exempt="before-demo"
                >
                  {PREFECTURES.map((p) => (
                    <button
                      key={p}
                      type="button"
                      className="picker-before-row"
                      onClick={() => {
                        setBeforePick(p);
                        setBeforeOpen(false);
                        setLog(`「${p}」だけ選べました。複数選択や検索はできません。`);
                      }}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              ) : null}
            </>
          ) : (
            <>
              <p data-salience="primary">献立を考えるタイミング（3択）</p>
              <div
                className="picker-segmented segmented"
                role="tablist"
                aria-label="献立を考えるタイミング"
                data-layout="row"
                data-coupling="atom"
              >
                {["平日の夜", "週末", "いつでも"].map((n) => (
                  <button
                    key={n}
                    type="button"
                    role="tab"
                    aria-selected={timing === n}
                    onClick={() => {
                      setTiming(n);
                      setLog(`タイミングを「${n}」にしました。一覧を開かず比較できます。`);
                    }}
                  >
                    {n}
                  </button>
                ))}
              </div>

              <p data-salience="primary">よく使う食材（複数選択・47件相当）</p>
              {selected.length > 0 ? (
                <div className="picker-chips" data-layout="row" data-coupling="atom">
                  {selected.map((s) => (
                    <span key={s} className="picker-chip" data-salience="metadata">
                      {s}
                      <button
                        type="button"
                        aria-label={`${s} を選択から外す`}
                        onClick={() => {
                          setSelected((prev) => prev.filter((x) => x !== s));
                          setLog(`チップから「${s}」を外しました。`);
                        }}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              ) : null}
              <button
                ref={triggerRef}
                type="button"
                className="picker-trigger"
                aria-expanded={sheetOpen}
                onClick={() => {
                  setSheetOpen((open) => {
                    setLog(open ? "選択シートを閉じました。" : "食材選択シートを開きました。");
                    return !open;
                  });
                }}
              >
                <span>{selected.length === 0 ? "食材を選ぶ" : `${selected.length}件選択中`}</span>
                <span aria-hidden="true">選ぶ ›</span>
              </button>
            </>
          )}
        </div>

        {sheetOpen && !before ? (
          <>
            <div
              className="picker-backdrop"
              aria-hidden="true"
              onClick={() => setSheetOpen(false)}
            ></div>
            <div
              ref={sheetRef}
              className="picker-sheet"
              role="dialog"
              aria-modal="true"
              aria-labelledby="picker-sheet-title"
              data-coupling="pair"
              data-inset="group"
            >
              <p id="picker-sheet-title" data-salience="primary">
                食材を選ぶ（シート）
              </p>
              <label className="picker-search-label" data-salience="secondary">
                食材名で検索
                <input
                  type="search"
                  className="picker-search"
                  placeholder="例：鶏"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setLog(
                      e.target.value
                        ? `「${e.target.value}」で絞り込み中。`
                        : "検索をクリアしました。",
                    );
                  }}
                />
              </label>
              <div className="picker-sheet-list">
                {filtered.map((it) => {
                  const on = selected.includes(it);
                  return (
                    <label key={it} className="picker-sheet-row">
                      <input
                        type="checkbox"
                        checked={on}
                        onChange={() => {
                          setSelected((prev) =>
                            on ? prev.filter((x) => x !== it) : [...prev, it],
                          );
                          setLog(`「${it}」を${on ? "外しました" : "追加しました"}。`);
                        }}
                      />
                      <span>{it}</span>
                      <span aria-hidden="true">{on ? "✓" : ""}</span>
                    </label>
                  );
                })}
                {filtered.length === 0 ? (
                  <p data-salience="supporting">
                    「{q}」に一致する食材はありません。表記を変えるか、別の言葉で探してください。
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                className="cta-primary picker-done"
                onClick={() => {
                  setSheetOpen(false);
                  setQuery("");
                  setLog(`完了（${selected.length}件）。シートを閉じました。`);
                }}
              >
                完了（{selected.length}件）
              </button>
            </div>
          </>
        ) : null}
      </div>
      {log ? (
        <p className="demo-note" data-salience="supporting" role="status">
          {log}
        </p>
      ) : null}
      <p className="demo-note" data-salience="supporting">
        {before
          ? "Before：長い一覧をスクロールし、表示は省略され、複数選択もできません。"
          : "After：3択はセグメント、食材は検索シートとチップ。シート中は背面を inert にしています。"}
      </p>
    </div>
  );
}
