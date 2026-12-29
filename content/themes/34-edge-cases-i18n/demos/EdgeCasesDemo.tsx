import { type ReactNode, useState } from "react";

type DemoMode = "before" | "after";
type DataCase = "normal" | "long" | "empty" | "rtl";

const CASES: Record<
  DataCase,
  { title: string; author: string; savedCount: number; rtl: boolean; label: string }
> = {
  normal: {
    label: "通常データ",
    title: "鶏むね肉の香味だれ",
    author: "小林",
    savedCount: 128,
    rtl: false,
  },
  long: {
    label: "超長文（ドイツ語・長い日本語）",
    title:
      "Rindfleischetikettierungsüberwachungsaufgabenübertragungsgesetz 風ローストビーフと季節野菜のごちそうプレート",
    author: "Donaudampfschifffahrtsgesellschaftskapitän",
    savedCount: 1_234_567,
    rtl: false,
  },
  empty: {
    label: "数値ゼロ・空データ",
    title: "",
    author: "",
    savedCount: 0,
    rtl: false,
  },
  rtl: {
    label: "RTL（右から左）",
    title: "وصفة الدجاج بالخضار المشوية",
    author: "سارة الأحمد",
    savedCount: 42,
    rtl: true,
  },
};

const CASE_KEYS = ["normal", "long", "empty", "rtl"] as const satisfies readonly DataCase[];

export default function EdgeCasesDemo() {
  const [mode, setMode] = useState<DemoMode>("before");
  const [dataCase, setDataCase] = useState<DataCase>("long");
  const before = mode === "before";

  return (
    <div className="demo" data-demo-id="edge-cases" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="データの極端な例"
      >
        {CASE_KEYS.map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={dataCase === key}
            onClick={() => setDataCase(key)}
          >
            {CASES[key].label}
          </button>
        ))}
      </div>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="レイアウト切替"
      >
        <button type="button" role="tab" aria-selected={before} onClick={() => setMode("before")}>
          Before（固定レイアウト）
        </button>
        <button type="button" role="tab" aria-selected={!before} onClick={() => setMode("after")}>
          After（適応レイアウト）
        </button>
      </div>
      <RecipeCard key={`${dataCase}-${mode}`} dataCase={dataCase} before={before} />

      <p className="demo-note" data-salience="supporting">
        レシピカードに入れるデータを切り替え、固定レイアウトと、内容に合わせて変わるレイアウトを比べてください。最初は長い訳文を表示しています。
      </p>
    </div>
  );
}

function RecipeCard({ dataCase, before }: { dataCase: DataCase; before: boolean }) {
  const [tapNote, setTapNote] = useState("");
  const sample = CASES[dataCase];
  const title = sample.title === "" ? (before ? "" : "タイトル未設定のレシピ") : sample.title;
  const authorLabel =
    sample.author === ""
      ? before
        ? ""
        : "投稿者不明"
      : before
        ? `投稿者：${sample.author}`
        : `投稿者：${sample.author}`;
  const countLabel =
    sample.savedCount === 0
      ? before
        ? "0件保存"
        : "まだ保存されていません"
      : `${sample.savedCount.toLocaleString("ja-JP")}件が保存`;

  const note = before
    ? dataCase === "normal"
      ? "通常データでは問題なく見えます。固定レイアウトの弱点は、データが変わったときに初めて現れます。"
      : dataCase === "long"
        ? "長い単語が折り返されず、タイトルと投稿者名が途中で切れます。横並びの「詳細」「保存」も幅に収まらず欠けることがあります。"
        : dataCase === "empty"
          ? "タイトルと投稿者が空欄のまま残り、「0件保存」という不自然な表示になっています。"
          : "右から左に読む言語でも左から右の並びのままで、矢印の向きも進む方向と逆になっています。"
    : dataCase === "normal"
      ? "通常データでも、適応レイアウトで同じ情報が読めます。"
      : dataCase === "long"
        ? "長い単語も途中で折り返し、文字は縦に伸びます。ボタンは下の行に回るので切れません。"
        : dataCase === "empty"
          ? "空の項目には代わりの文言を置き、「0件」は意味の伝わる言葉に言い換えています。"
          : "並び順が右から左に反転し、進む方向を示す矢印も反転しています。";

  const detailArrow = sample.rtl && !before ? "→ 詳細" : "詳細 →";

  return (
    <article
      className="preview-frame"
      data-preview-frame=""
      data-coupling="group"
      data-inset="group"
      data-spacing-exempt={before ? "before-demo" : undefined}
      data-typography-exempt={before ? "before-demo" : undefined}
      data-crap-exempt={before ? "before-demo" : undefined}
    >
      <p className="muted" data-salience="metadata">
        {before ? "Before：固定レイアウト" : "After：内容に合わせて変わるレイアウト"}
      </p>
      <div
        dir={sample.rtl && !before ? "rtl" : "ltr"}
        data-layout="row"
        data-coupling="pair"
        style={{
          flexWrap: before ? "nowrap" : "wrap",
          alignItems: before ? "center" : "flex-start",
          overflow: before ? "hidden" : "visible",
        }}
      >
        <MotionBlock before={before}>
          <div
            aria-hidden="true"
            style={{
              width: 48,
              height: 48,
              flex: "0 0 48px",
              borderRadius: 8,
              background: "var(--color-bg-subtle)",
            }}
          />
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 4,
              flex: "1 1 auto",
              minWidth: 0,
              width: before ? 150 : "auto",
              overflow: before ? "hidden" : "visible",
            }}
          >
            <strong
              data-salience="primary"
              style={{
                whiteSpace: before ? "nowrap" : "normal",
                overflow: before ? "hidden" : "visible",
                textOverflow: before ? "ellipsis" : "clip",
                overflowWrap: "anywhere",
                minHeight: before && title === "" ? 20 : undefined,
              }}
            >
              {title}
            </strong>
            <span
              data-salience="secondary"
              style={{
                whiteSpace: before ? "nowrap" : "normal",
                overflow: before ? "hidden" : "visible",
                overflowWrap: "anywhere",
                minHeight: before && authorLabel === "" ? 18 : undefined,
              }}
            >
              {authorLabel}
            </span>
            <span
              data-salience="supporting"
              className={before && sample.savedCount === 0 ? "muted" : undefined}
            >
              {countLabel}
            </span>
          </div>
        </MotionBlock>
        <div
          className="ec-recipe-actions"
          data-layout="row"
          data-coupling="atom"
          style={{
            flexWrap: "wrap",
            width: before ? "auto" : "100%",
            flex: before ? "0 0 auto" : "1 1 auto",
          }}
        >
          <button
            type="button"
            style={{ whiteSpace: "nowrap" }}
            onClick={() => setTapNote(`「${detailArrow}」をタップしました。`)}
          >
            {detailArrow}
          </button>
          <button type="button" onClick={() => setTapNote("保存をタップしました。")}>
            保存
          </button>
        </div>
      </div>
      {tapNote ? (
        <p
          className="status"
          data-salience="secondary"
          data-demo-intentional="preview"
          role="status"
        >
          {tapNote}
        </p>
      ) : null}
      <p className="status" data-salience="secondary" role="status">
        {note}
      </p>
      <p className="demo-note" data-salience="supporting">
        最長の訳文・空データ・RTL・大きな数値を標準のプレビュー条件にすると、固定寸法の弱点を早い段階で見つけられます。
      </p>
    </article>
  );
}

function MotionBlock({ before, children }: { before: boolean; children: ReactNode }) {
  return (
    <div
      data-layout="row"
      data-coupling="atom"
      style={{
        flexWrap: before ? "nowrap" : "wrap",
        alignItems: "flex-start",
        width: "100%",
        minWidth: 0,
      }}
    >
      {children}
    </div>
  );
}
