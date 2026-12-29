import { useState } from "react";
import { ConfirmCard, SpectrumPairs } from "../PersonalityShared";
import { PROFILES } from "./personalityProfiles";

type DemoMode = "before" | "after";

export default function PersonalityCompareDemo() {
  const [mode, setMode] = useState<DemoMode>("before");

  return (
    <div className="demo" data-demo-id="personality-compare" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
        role="tablist"
        aria-label="曖昧な形容詞と This-Not-That の比較"
      >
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
      </div>
      <div
        className="preview-frame"
        data-preview-frame=""
        data-coupling="cluster"
        data-inset="group"
        data-crap-scope=""
      >
        {mode === "before" ? <BeforePanel /> : <AfterPanel />}
      </div>
      <p className="demo-note" data-salience="supporting">
        Before は「おしゃれで使いやすい・モダン」だけで人格が割れた状態です。After は This-Not-That
        と4軸から、角丸・枠・コピーが同じ人格に揃った確認画面です。
      </p>

      <p className="demo-note" data-salience="supporting">
        Before は「おしゃれで使いやすい・モダン」だけで人格を決めた状態です。After
        は、同じ確認画面を This-Not-That
        と4軸で決めた状態です。切り替えて、角丸、色、コピーが揃うかを見てください。
      </p>
    </div>
  );
}

function BeforePanel() {
  return (
    <div
      className="preview-card personality-compare-before"
      data-demo-panel="before"
      data-spacing-exempt="before-demo"
      data-typography-exempt="before-demo"
      data-crap-exempt="before-demo"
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
    </div>
  );
}

function AfterPanel() {
  const profile = PROFILES.sincere;
  return (
    <div className="preview-card" data-demo-panel="after">
      <SpectrumPairs pairs={profile.pairs} />
      <ConfirmCard profile={profile} personality="sincere" />
      <p data-salience="secondary">
        境界が書いてあるので、角丸
        6px、構造のある枠、抑えたアクセント、丁寧で短い「送金を確定する」が同じ人格から出ます。
      </p>
    </div>
  );
}
