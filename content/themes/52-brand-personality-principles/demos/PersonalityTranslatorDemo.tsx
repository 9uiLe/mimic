import { useState } from "react";
import { ConfirmCard, SpectrumRow, TokenLines } from "../PersonalityShared";
import { type Personality, PROFILES, type Profile } from "./personalityProfiles";

const PERSONALITY_TABS: { value: Personality; label: string }[] = [
  { value: "sincere", label: "誠実・実務的" },
  { value: "warm", label: "温かみ・日常的" },
  { value: "sharp", label: "先進・シャープ" },
];

type DemoMode = "before" | "after";

const AVERAGE_PROFILE: Profile = {
  name: "平均化された人格（未決定）",
  category: "どのプロダクトにも当てはまる",
  emotion: "利用の瞬間が共有されておらず、形容詞だけが並ぶ。",
  axes: [
    { left: "フォーマル", right: "カジュアル", value: 0 },
    { left: "静か", right: "活発", value: 0 },
    { left: "安心", right: "先進", value: 0 },
    { left: "実務", right: "遊び心", value: 0 },
  ],
  pairs: [
    { is: "親しみやすい", not: "（否定側なし）" },
    { is: "モダン", not: "（否定側なし）" },
    { is: "使いやすい", not: "（否定側なし）" },
  ],
  radius: 8,
  chroma: "未設定",
  motion: "未設定",
  copyTone: "汎用的",
  spacing: "16px",
  tracking: "0",
  border: "汎用カード",
  kicker: "確認",
  title: "この内容で続行します",
  detail: "人格トークン未翻訳",
  amountLabel: "項目",
  amount: "—",
  button: "続行する",
  note: "角丸・色・コピーが画面ごとにぶれる",
};

export default function PersonalityTranslatorDemo() {
  const [mode, setMode] = useState<DemoMode>("after");
  const [personality, setPersonality] = useState<Personality>("sincere");
  const profile = mode === "before" ? AVERAGE_PROFILE : PROFILES[personality];

  return (
    <div className="demo" data-demo-id="personality-translate" data-demo-state={mode}>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="pair"
        role="tablist"
        aria-label="トークン翻訳の有無"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "before"}
          onClick={() => setMode("before")}
        >
          Before（トークン未翻訳）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "after"}
          onClick={() => setMode("after")}
        >
          After（リアルタイム翻訳）
        </button>
      </div>
      {mode === "after" ? (
        <div
          className="segmented"
          data-layout="row"
          data-coupling="pair"
          role="tablist"
          aria-label="ブランド人格の切替"
        >
          {PERSONALITY_TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={personality === tab.value}
              onClick={() => setPersonality(tab.value)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      ) : null}
      <div data-coupling="cluster" data-inset="group" data-crap-scope="">
        {mode === "before" ? (
          <div
            data-demo-panel="before"
            data-spacing-exempt="before-demo"
            data-typography-exempt="before-demo"
            data-crap-exempt="before-demo"
          >
            <TranslatorBody profile={profile} personality="average" before />
          </div>
        ) : (
          <div data-demo-panel="after">
            <TranslatorBody profile={profile} personality={personality} before={false} />
          </div>
        )}
      </div>
      <p className="demo-note" data-salience="supporting">
        Before は4軸が真ん中でトークンが未固定の状態です。After
        では人格を切り替えるとカード・スペクトラム・This-Not-That・トークン値が同時に変わります。
      </p>
    </div>
  );
}

function TranslatorBody({
  profile,
  personality,
  before,
}: {
  profile: Profile;
  personality: Personality | "average";
  before: boolean;
}) {
  return (
    <div className="personality-translator-body">
      <header className="personality-translator-intro">
        <p data-salience="primary">{profile.name}</p>
        <p data-salience="secondary">{profile.category}</p>
        <p data-salience="secondary">利用の瞬間：{profile.emotion}</p>
      </header>
      <ConfirmCard profile={profile} personality={before ? "average" : personality} />
      <section
        className="personality-translator-block"
        aria-labelledby="spectrum-heading-translate"
      >
        <h3 id="spectrum-heading-translate" data-salience="primary">
          4軸スペクトラム（-2〜+2）
        </h3>
        {profile.axes.map((axis) => (
          <SpectrumRow key={axis.left} axis={axis} />
        ))}
      </section>
      <section className="personality-translator-block" aria-labelledby="pairs-heading-translate">
        <h3 id="pairs-heading-translate" data-salience="primary">
          This-Not-That
        </h3>
        {profile.pairs.map((pair) => (
          <p key={pair.is} data-salience="secondary">
            {pair.is}だが、{pair.not}ではない
          </p>
        ))}
      </section>
      <TokenLines profile={profile} />
    </div>
  );
}
