import { useState } from "react";

type Framing = "before" | "after";
type Fidelity = "lofi" | "hifi";

const CANDIDATES = [
  { name: "香味だれ鶏", detail: "12分・鶏むね肉、ねぎ" },
  { name: "レンジ蒸し", detail: "8分・鶏むね肉、キャベツ" },
  { name: "卵とじ", detail: "10分・卵、玉ねぎ" },
];

export default function DiscoveryJtbdDemo() {
  const [framing, setFraming] = useState<Framing>("before");
  const [fidelity, setFidelity] = useState<Fidelity>("lofi");
  const [picked, setPicked] = useState("");

  const before = framing === "before";

  return (
    <div className="demo" data-demo-id="discovery-jtbd" data-demo-state={framing}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="仕様の書き方"
      >
        <button
          type="button"
          role="tab"
          aria-selected={before}
          onClick={() => {
            setFraming("before");
            setPicked("");
          }}
        >
          Before（機能から始める）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!before}
          onClick={() => {
            setFraming("after");
            setPicked("");
          }}
        >
          After（JTBD から始める）
        </button>
      </div>

      {!before ? (
        <div
          className="segmented"
          data-layout="row"
          data-coupling="group"
          role="tablist"
          aria-label="試作の忠実度"
        >
          <button
            type="button"
            role="tab"
            aria-selected={fidelity === "lofi"}
            onClick={() => {
              setFidelity("lofi");
              setPicked("");
            }}
          >
            Lo-fi（紙・ワイヤーフレーム）
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={fidelity === "hifi"}
            onClick={() => {
              setFidelity("hifi");
              setPicked("");
            }}
          >
            Hi-fi（作り込んだ試作）
          </button>
        </div>
      ) : null}

      <article className="plan-card" data-coupling="cluster" data-inset="group">
        {before ? (
          <>
            <h3 data-salience="primary">要件：レシピ一覧にフィルターボタンを追加する</h3>
            <ul className="activity-list" data-inset="group">
              <li data-inset="pair">一覧の右上にフィルターボタンを置く。</li>
              <li data-inset="pair">調理時間、材料、ジャンルで絞り込める。</li>
              <li data-inset="pair">適用ボタンで結果を更新する。</li>
            </ul>
            <div
              className="preview-card"
              data-inset="group"
              data-layout="stack"
              data-coupling="group"
              data-spacing-exempt="before-demo"
              data-typography-exempt="before-demo"
            >
              <div
                data-layout="row"
                data-coupling="atom"
                style={{ justifyContent: "space-between" }}
              >
                <span className="muted" data-salience="metadata">
                  レシピ一覧
                </span>
                <span className="badge">フィルター</span>
              </div>
              <div className="metric" style={{ height: "var(--space-8)" }} aria-hidden="true" />
              <div className="metric" style={{ height: "var(--space-8)" }} aria-hidden="true" />
              <div
                className="metric"
                style={{ width: "80%", height: "var(--space-8)" }}
                aria-hidden="true"
              />
            </div>
          </>
        ) : (
          <>
            <h3 data-salience="focal">忙しい平日の夜に、15分で作れる献立を迷わず決めたい</h3>
            <ul className="activity-list" data-inset="group">
              <li data-inset="pair">
                <strong data-salience="primary">状況：</strong>
                仕事から帰り、時間も気力も少ない。
              </li>
              <li data-inset="pair">
                <strong data-salience="primary">片付けたい用事：</strong>
                冷蔵庫にあるもので、短時間で作れる一品を決める。
              </li>
              <li data-inset="pair">
                <strong data-salience="primary">最も危うい仮定：</strong>
                候補を3つに絞ると、選ぶ負担が減る。
              </li>
              <li data-inset="pair">
                <strong data-salience="primary">成功の目安：</strong>
                5人中4人が、2分以内に献立を決められる。
              </li>
              <li data-inset="pair">
                <strong data-salience="primary">今回の実験：</strong>
                {fidelity === "lofi"
                  ? "紙のスケッチで候補3件提示（Lo-fi）"
                  : "作り込んだ試作で候補3件提示（Hi-fi）"}
              </li>
            </ul>

            {fidelity === "lofi" ? (
              <div
                className="preview-card"
                data-inset="group"
                data-layout="stack"
                data-coupling="group"
              >
                <p className="muted" data-salience="metadata">
                  紙のスケッチ（Lo-fi）：今夜の候補
                </p>
                <div data-layout="row" data-coupling="atom">
                  {CANDIDATES.map((item) => (
                    <button
                      key={item.name}
                      type="button"
                      aria-pressed={picked === item.name}
                      className={picked === item.name ? "cta-primary" : "cta-secondary"}
                      onClick={() => setPicked(item.name)}
                    >
                      {item.name}
                    </button>
                  ))}
                </div>
                <div
                  className="metric"
                  style={{ width: "70%", height: "var(--space-8)" }}
                  aria-hidden="true"
                />
                <div
                  className="metric"
                  style={{ width: "50%", height: "var(--space-8)" }}
                  aria-hidden="true"
                />
              </div>
            ) : (
              <div
                className="preview-card"
                data-inset="group"
                data-layout="stack"
                data-coupling="group"
              >
                <h4 data-salience="primary">今夜の候補（15分以内）</h4>
                {CANDIDATES.map((item) => (
                  <button
                    key={item.name}
                    type="button"
                    aria-pressed={picked === item.name}
                    data-layout="row"
                    data-coupling="atom"
                    className={picked === item.name ? "cta-primary" : "cta-secondary"}
                    style={{ width: "100%", justifyContent: "space-between", textAlign: "left" }}
                    onClick={() => setPicked(item.name)}
                  >
                    <span>{item.name}</span>
                    <span className="muted" data-salience="metadata">
                      {item.detail}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {picked !== "" ? (
              <p className="muted" data-salience="supporting">
                「{picked}
                」が選ばれました。観察するのは見た目の好みより、迷わず決められたかどうかです。
              </p>
            ) : null}
          </>
        )}
      </article>

      <p className="demo-note" data-salience="supporting">
        <strong>{before ? "Before：機能から始まる仕様" : "After：JTBD による課題の定義"}</strong>
        <br />
        {before
          ? "誰が・どんな状況で困っているかが書かれておらず、成功の基準もないため、作ったあとで良し悪しを判断できません。"
          : fidelity === "lofi"
            ? "方向がまだ不確かなときは Lo-fi で早く安く確かめます。作り込みが少ないほど案を捨てやすくなります。"
            : "方向が決まり操作の細部を確かめたいときは Hi-fi で、読みやすさと決める流れを観察します。"}
      </p>
      <p className="demo-note" data-salience="supporting">
        レシピアプリの改善案を例にします。機能から始まる仕様と、用事から始まる課題定義を切り替えてください。After
        では、試作の忠実度も切り替えられます。
      </p>
    </div>
  );
}
