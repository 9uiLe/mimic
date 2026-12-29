import { useState } from "react";

type Version = "before" | "after";
type Direction = "a" | "b" | "c";
type Accent = "blue" | "green" | "orange";

const CRITERIA = [
  { key: "find", label: "あとで見つけやすい", weight: 3 },
  { key: "effort", label: "保存の手間が少ない", weight: 2 },
  { key: "remember", label: "作る日まで忘れない", weight: 3 },
  { key: "cost", label: "既存の構造に無理なく載る", weight: 1 },
];

const DIRECTIONS: Record<
  Direction,
  { name: string; idea: string; scores: number[]; note: string }
> = {
  a: {
    name: "A. 保存リスト型",
    idea: "レシピ詳細のブックマークで保存し、専用の「保存済み」タブに一覧で集める。",
    scores: [4, 5, 2, 5],
    note: "保存は1タップで済み、既存の一覧画面に載せやすい。ただし保存が増えるほど埋もれ、「いつ作るか」は決まらない。",
  },
  b: {
    name: "B. 献立カレンダー型",
    idea: "保存するときに「作る日」を割り当て、カレンダー上で予定として見せる。",
    scores: [4, 3, 5, 3],
    note: "作る日が決まるので忘れにくい。一方で、保存のたびに日付を選ぶ手間が増え、日付を決められない保存には向かない。",
  },
  c: {
    name: "C. 買い物連携型",
    idea: "保存と同時に材料を買い物リストへ送り、買い物の場面でレシピを思い出させる。",
    scores: [3, 4, 4, 2],
    note: "買い物という実際の行動に結びつく。ただし買い物リストを使わない利用者には届かず、既存機能との連携コストが大きい。",
  },
};

const DIRECTION_IDS = ["a", "b", "c"] as const satisfies readonly Direction[];

function total(direction: Direction): number {
  return DIRECTIONS[direction].scores.reduce((sum, score, index) => {
    const criterion = CRITERIA[index];
    return sum + (criterion ? score * criterion.weight : 0);
  }, 0);
}

function MiniPreview({ direction, accent }: { direction: Direction | "single"; accent: Accent }) {
  const accentClass =
    accent === "green" ? "accent-green" : accent === "orange" ? "accent-orange" : "accent-blue";

  if (direction === "single") {
    return (
      <div
        className={`preview-card diverge-single ${accentClass}`}
        data-coupling="pair"
        data-inset="group"
      >
        <p className="muted" data-salience="metadata">
          レシピ詳細
        </p>
        <div className="preview-media" aria-hidden />
        <button
          type="button"
          className={`cta-primary diverge-save ${accentClass}`}
          data-demo-intentional="preview"
        >
          保存する
        </button>
      </div>
    );
  }

  if (direction === "a") {
    return (
      <div className="preview-card" data-coupling="pair" data-inset="group">
        <p className="muted" data-salience="metadata">
          保存済みタブ
        </p>
        <p className="muted" data-salience="metadata">
          すべて / 作りたい
        </p>
        {["鶏の照り焼き", "野菜のスープ", "鮭のホイル焼き"].map((title) => (
          <p key={title} data-salience="secondary">
            {title}
          </p>
        ))}
        <p className="muted diverge-nav" data-salience="metadata">
          ホーム · 保存済み · 検索
        </p>
      </div>
    );
  }

  if (direction === "b") {
    return (
      <div className="preview-card" data-coupling="pair" data-inset="group">
        <p className="muted" data-salience="metadata">
          今週の献立
        </p>
        <div className="diverge-week" aria-hidden>
          {["月", "火", "水", "木", "金", "土", "日"].map((day) => (
            <span key={day} className="diverge-day">
              {day}
            </span>
          ))}
        </div>
        <p data-salience="secondary">水曜：鶏の照り焼き</p>
        <p data-salience="secondary">土曜：野菜のスープ</p>
        <p className="muted" data-salience="metadata">
          保存時に「作る日」を選ぶ
        </p>
      </div>
    );
  }

  return (
    <div className="preview-card" data-coupling="pair" data-inset="group">
      <p className="muted" data-salience="metadata">
        買い物リスト
      </p>
      {[
        ["鶏もも肉", "鶏の照り焼き"],
        ["玉ねぎ", "野菜のスープ"],
        ["鮭", "鮭のホイル焼き"],
      ].map(([item, recipe]) => (
        <p key={item} data-salience="secondary">
          ☐ {item}
          <span className="muted"> → {recipe}</span>
        </p>
      ))}
      <p className="muted" data-salience="metadata">
        保存すると材料がリストに追加される
      </p>
    </div>
  );
}

export default function DivergeConvergeDemo() {
  const [version, setVersion] = useState<Version>("before");
  const [accent, setAccent] = useState<Accent>("blue");
  const [focus, setFocus] = useState<Direction>("b");
  const before = version === "before";

  const resetAccent = () => setAccent("blue");
  const resetFocus = () => setFocus("b");

  const ranked = [...DIRECTION_IDS].sort((left, right) => total(right) - total(left));
  const best: Direction = ranked[0] ?? "a";

  return (
    <div className="demo" data-demo-id="diverge-converge" data-demo-state={version}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="Before / After"
      >
        <button
          type="button"
          role="tab"
          aria-selected={before}
          onClick={() => {
            setVersion("before");
            resetAccent();
            resetFocus();
          }}
        >
          Before（早期収束）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!before}
          onClick={() => {
            setVersion("after");
            resetAccent();
            resetFocus();
          }}
        >
          After（3方向の発散と評価）
        </button>
      </div>

      {before ? (
        <>
          <div
            className="diverge-before-wrap"
            data-spacing-exempt="before-demo"
            data-typography-exempt="before-demo"
          >
            <MiniPreview direction="single" accent={accent} />
          </div>
          <p className="muted" data-salience="supporting">
            レビューで議論されていること：保存ボタンの色
          </p>
          <div
            className="segmented"
            data-layout="row"
            data-coupling="group"
            role="tablist"
            aria-label="ボタンの色"
          >
            {(
              [
                ["blue", "青"],
                ["green", "緑"],
                ["orange", "オレンジ"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={accent === value}
                onClick={() => setAccent(value)}
              >
                {label}
              </button>
            ))}
          </div>
          <p className="demo-note" data-salience="supporting">
            <strong>Before：早期収束（Premature Convergence）</strong>{" "}
            最初に思いついた「詳細画面に保存ボタンを置く」案だけを仕上げています。議論はボタンの色に偏り、保存したレシピをあとでどう見つけるかという構造は検討されません。
          </p>
        </>
      ) : (
        <>
          <p className="muted" data-salience="supporting">
            課題：レシピを保存しても、あとで見返されず作られない。構造の異なる3案をタップして、評価の内訳を比べてください。
          </p>
          <div className="diverge-directions" data-coupling="pair">
            {DIRECTION_IDS.map((direction) => {
              const selected = direction === focus;
              return (
                <div
                  key={direction}
                  className="diverge-direction-card"
                  data-selected={selected ? "true" : undefined}
                >
                  <button
                    type="button"
                    className="diverge-direction-heading"
                    aria-pressed={selected}
                    onClick={() => setFocus(direction)}
                  >
                    <strong data-salience="primary">
                      {DIRECTIONS[direction].name}
                      {direction === best ? "（加重スコア最上位）" : ""}
                    </strong>
                    <span className="muted" data-salience="secondary">
                      {DIRECTIONS[direction].idea}
                    </span>
                  </button>
                  <MiniPreview direction={direction} accent="blue" />
                </div>
              );
            })}
          </div>
          <h3 data-salience="primary">評価軸と加重スコア</h3>
          <div className="diverge-scores" data-coupling="pair">
            {DIRECTION_IDS.map((direction) => {
              const selected = direction === focus;
              return (
                <div
                  key={direction}
                  className="diverge-score-card"
                  data-selected={selected ? "true" : undefined}
                >
                  <div data-layout="row" data-coupling="atom">
                    <strong data-salience="primary">{DIRECTIONS[direction].name}</strong>
                    <span data-salience="secondary">合計 {total(direction)} / 45</span>
                  </div>
                  <p className="muted" data-salience="supporting">
                    {CRITERIA.map((criterion, index) => (
                      <span key={criterion.key}>
                        {criterion.label}（×{criterion.weight}）：
                        {DIRECTIONS[direction].scores[index]}
                        {" · "}
                      </span>
                    ))}
                  </p>
                  <p className="muted" data-salience="supporting">
                    {DIRECTIONS[direction].note}
                  </p>
                </div>
              );
            })}
          </div>
          <p className="demo-note" data-salience="supporting">
            <strong>After：発散してから、明示した基準で収束</strong>{" "}
            評価軸と重みは案を見る前に決めています。点数が最も高い {DIRECTIONS[best].name}{" "}
            を選ぶ理由を、あとから誰でもたどれます。スコアは判断の材料であり、自動的に正解を決めるものではありません。
          </p>
          <table data-coupling="pair">
            <thead>
              <tr>
                <th scope="col">観点</th>
                <th scope="col">Before</th>
                <th scope="col">After</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>検討した構造</td>
                <td>1案</td>
                <td>3案（リスト・カレンダー・買い物）</td>
              </tr>
              <tr>
                <td>レビューの話題</td>
                <td>ボタンの色</td>
                <td>どこに置き、どう思い出させるか</td>
              </tr>
              <tr>
                <td>決定の説明</td>
                <td>「これが良いと思う」</td>
                <td>点数と、捨てた理由を示せる</td>
              </tr>
            </tbody>
          </table>
        </>
      )}
      <p className="demo-note" data-salience="supporting">
        Before / After を切り替えてください。Before
        ではボタンの色を変えられますが、画面の構造は変わりません。After
        では3つの構造案をタップして、評価の内訳を比べられます。最初は Before を表示しています。
      </p>
    </div>
  );
}
