import { useState } from "react";
import { Content, Layout, Surface } from "../../../demo-kit";
import { ConfirmCard, SpectrumPairs } from "../PersonalityShared";
import { PROFILES } from "./personalityProfiles";

type DemoMode = "before" | "after";
export default function PersonalityCompareDemo() {
  const [mode, setMode] = useState<DemoMode>("before");
  return (
    <Layout.DemoRoot demoId="personality-compare" demoState={mode}>
      <Content.Segmented label="曖昧な形容詞と This-Not-That の比較">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => setMode("before")}
        >
          Before（曖昧な形容詞）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => setMode("after")}
        >
          After（This-Not-That）
        </button>
      </Content.Segmented>
      <Surface.Preview data-crap-scope="" gap={"cluster"}>
        {mode === "before" ? <BeforePanel /> : <AfterPanel />}
      </Surface.Preview>
      <Content.Caption salience="supporting">
        Before は「おしゃれで使いやすい・モダン」だけで人格が割れた状態です。After は This-Not-That
        と4軸から、角丸・枠・コピーが同じ人格に揃った確認画面です。
      </Content.Caption>

      <Content.Caption salience="supporting">
        Before は「おしゃれで使いやすい・モダン」だけで人格を決めた状態です。After
        は、同じ確認画面を This-Not-That
        と4軸で決めた状態です。切り替えて、角丸、色、コピーが揃うかを見てください。
      </Content.Caption>
    </Layout.DemoRoot>
  );
}
function BeforePanel() {
  return (
    <Surface.Preview
      data-spacing-exempt="before-demo"
      data-typography-exempt="before-demo"
      data-crap-exempt="before-demo"
      data-demo-panel="before"
      className="preview-card personality-compare-before"
    >
      <ul className="personality-chip-row">
        <li>
          <span className="personality-chip">おしゃれ</span>
        </li>
        <li>
          <span className="personality-chip">使いやすい</span>
        </li>
        <li>
          <span className="personality-chip">モダン</span>
        </li>
      </ul>
      <article className="personality-card personality-card--before">
        <p data-salience="metadata">確認</p>
        <p data-salience="primary">やっほー、これで保存しちゃお</p>
        <p data-salience="secondary">角は鋭く、面はネオン、言葉だけがくだけている</p>
        <button
          type="button"
          className="personality-cta personality-cta--before"
          data-demo-intentional="preview"
        >
          保存しちゃお
        </button>
      </article>
      <p data-salience="secondary">
        同じ「モダン」でも、人によって角丸・色・コピーの解釈がぶつかり、画面の中で人格が割れます。
      </p>
    </Surface.Preview>
  );
}
function AfterPanel() {
  const profile = PROFILES.sincere;
  return (
    <Surface.Preview data-demo-panel="after" className="preview-card">
      <SpectrumPairs pairs={profile.pairs} />
      <ConfirmCard profile={profile} personality="sincere" />
      <p data-salience="secondary">
        境界が書いてあるので、角丸
        6px、構造のある枠、抑えたアクセント、丁寧で短い「送金を確定する」が同じ人格から出ます。
      </p>
    </Surface.Preview>
  );
}
