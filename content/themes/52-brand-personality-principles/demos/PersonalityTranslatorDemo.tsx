import { useState } from "react";
import { ConfirmCard, SpectrumRow, TokenLines } from "../PersonalityShared";
import { type Personality, PROFILES, type Profile } from "./personalityProfiles";

const PERSONALITY_TABS: { value: Personality; label: string }[] = [
  { value: "sincere", label: "誠実・実務的" },
  { value: "warm", label: "温かみ・日常的" },
  { value: "sharp", label: "先進・シャープ" },
];

export default function PersonalityTranslatorDemo() {
  const [personality, setPersonality] = useState<Personality>("sincere");
  const profile = PROFILES[personality] ?? PROFILES.sincere;

  return (
    <div className="demo" data-demo-id="personality-translate" data-demo-state="after">
      <div
        className="segmented"
        data-layout="row"
        data-coupling="group"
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
      <div data-coupling="cluster" data-inset="group" data-crap-scope="">
        <div data-demo-panel="after">
          <TranslatorBody profile={profile} personality={personality} before={false} />
        </div>
      </div>
      <p className="demo-note" data-salience="secondary">
        同じ確認カードの骨格のまま、人格だけを切り替えます。カードの中身、4軸、This-Not-That、トークン値が一緒に変わります。
      </p>

      <p className="demo-note" data-salience="supporting">
        同じ確認カードの骨格のまま、人格だけを切り替えます。カードの中身、4軸、This-Not-That、トークン値が一緒に変わります。人格が変わると、角丸とコピーの調子が先に変わることを見てください。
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
