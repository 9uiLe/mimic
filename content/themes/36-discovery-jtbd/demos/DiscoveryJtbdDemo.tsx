import { useState } from "react";
import { Content, Inset, Layout, Surface } from "../../../demo-kit";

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
    <Layout.DemoRoot data-crap-exempt="preview-demo" demoId="discovery-jtbd" state={framing}>
      <Content.Segmented label="仕様の書き方">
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
      </Content.Segmented>

      {!before ? (
        <Content.Segmented label="試作の忠実度">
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
        </Content.Segmented>
      ) : null}

      <Surface.Preview as="article" gap="pair" hook="plan-card">
        {before ? (
          <>
            <h3 data-salience="primary">要件：レシピ一覧にフィルターボタンを追加する</h3>
            <Layout.Stack gap="cluster" data-crap-exempt="preview-demo">
              <Surface.Preview as="ul" hook="activity-list">
                <Inset.Pad as="li" inset="pair">
                  一覧の右上にフィルターボタンを置く。
                </Inset.Pad>
                <Inset.Pad as="li" inset="pair">
                  調理時間、材料、ジャンルで絞り込める。
                </Inset.Pad>
                <Inset.Pad as="li" inset="pair">
                  適用ボタンで結果を更新する。
                </Inset.Pad>
              </Surface.Preview>
              <Surface.Preview
                gap="group"
                hook="preview-card"
                data-spacing-exempt="before-demo"
                data-typography-exempt="before-demo"
              >
                <Layout.Row gap="atom" style={{ justifyContent: "space-between" }}>
                  <span className="muted" data-salience="metadata">
                    レシピ一覧
                  </span>
                  <span className="badge">フィルター</span>
                </Layout.Row>
                <div className="metric" style={{ height: "var(--space-8)" }} aria-hidden="true" />
                <div className="metric" style={{ height: "var(--space-8)" }} aria-hidden="true" />
                <div
                  className="metric"
                  style={{ width: "80%", height: "var(--space-8)" }}
                  aria-hidden="true"
                />
              </Surface.Preview>
            </Layout.Stack>
          </>
        ) : (
          <>
            <h3 data-salience="focal">忙しい平日の夜に、15分で作れる献立を迷わず決めたい</h3>
            <Layout.Stack gap="cluster" data-crap-exempt="preview-demo">
              <Surface.Preview as="ul" hook="activity-list">
                <Inset.Pad as="li" inset="pair">
                  <strong data-salience="primary">状況：</strong>
                  仕事から帰り、時間も気力も少ない。
                </Inset.Pad>
                <Inset.Pad as="li" inset="pair">
                  <strong data-salience="primary">片付けたい用事：</strong>
                  冷蔵庫にあるもので、短時間で作れる一品を決める。
                </Inset.Pad>
                <Inset.Pad as="li" inset="pair">
                  <strong data-salience="primary">最も危うい仮定：</strong>
                  候補を3つに絞ると、選ぶ負担が減る。
                </Inset.Pad>
                <Inset.Pad as="li" inset="pair">
                  <strong data-salience="primary">成功の目安：</strong>
                  5人中4人が、2分以内に献立を決められる。
                </Inset.Pad>
                <Inset.Pad as="li" inset="pair">
                  <strong data-salience="primary">今回の実験：</strong>
                  {fidelity === "lofi"
                    ? "紙のスケッチで候補3件提示（Lo-fi）"
                    : "作り込んだ試作で候補3件提示（Hi-fi）"}
                </Inset.Pad>
              </Surface.Preview>

              {fidelity === "lofi" ? (
                <Surface.Preview gap="group" hook="preview-card">
                  <p className="muted" data-salience="metadata">
                    紙のスケッチ（Lo-fi）：今夜の候補
                  </p>
                  <Layout.Row gap="atom">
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
                  </Layout.Row>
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
                </Surface.Preview>
              ) : (
                <Surface.Preview gap="group" hook="preview-card">
                  <h4 data-salience="primary">今夜の候補（15分以内）</h4>
                  {CANDIDATES.map((item) => (
                    <Layout.Row
                      as="button"
                      gap="atom"
                      hook={picked === item.name ? "cta-primary" : "cta-secondary"}
                      key={item.name}
                      type="button"
                      aria-pressed={picked === item.name}
                      style={{ width: "100%", justifyContent: "space-between", textAlign: "left" }}
                      onClick={() => setPicked(item.name)}
                    >
                      <span>{item.name}</span>
                      <span className="muted" data-salience="metadata">
                        {item.detail}
                      </span>
                    </Layout.Row>
                  ))}
                </Surface.Preview>
              )}

              {picked !== "" ? (
                <p className="muted" data-salience="supporting">
                  「{picked}
                  」が選ばれました。観察するのは見た目の好みより、迷わず決められたかどうかです。
                </p>
              ) : null}
            </Layout.Stack>
          </>
        )}
      </Surface.Preview>

      <Content.Caption salience="supporting">
        <strong>{before ? "Before：機能から始まる仕様" : "After：JTBD による課題の定義"}</strong>
        <br />
        {before
          ? "誰が・どんな状況で困っているかが書かれておらず、成功の基準もないため、作ったあとで良し悪しを判断できません。"
          : fidelity === "lofi"
            ? "方向がまだ不確かなときは Lo-fi で早く安く確かめます。作り込みが少ないほど案を捨てやすくなります。"
            : "方向が決まり操作の細部を確かめたいときは Hi-fi で、読みやすさと決める流れを観察します。"}
      </Content.Caption>
      <Content.Caption salience="supporting">
        レシピアプリの改善案を例にします。機能から始まる仕様と、用事から始まる課題定義を切り替えてください。After
        では、試作の忠実度も切り替えられます。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
