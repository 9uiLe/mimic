import type { Axis, Personality, Profile } from "./demos/personalityProfiles";

export function SpectrumPairs({ pairs }: { pairs: Profile["pairs"] }) {
  return (
    <div className="personality-pairs">
      {pairs.map((pair) => (
        <p key={pair.is} data-salience="secondary">
          {pair.is}だが、{pair.not}ではない
        </p>
      ))}
    </div>
  );
}

export function ConfirmCard({
  profile,
  personality,
}: {
  profile: Profile;
  personality: Personality;
}) {
  return (
    <article
      className="personality-card"
      data-personality={personality}
      style={{ borderRadius: profile.radius }}
    >
      <p data-salience="metadata">{profile.kicker}</p>
      <p data-salience="primary">{profile.title}</p>
      <p data-salience="secondary">{profile.detail}</p>
      <div className="personality-amount-row" data-layout="row">
        <span data-salience="secondary">{profile.amountLabel}</span>
        <span data-salience="primary">{profile.amount}</span>
      </div>
      <button
        type="button"
        className="personality-cta cta-primary"
        data-demo-intentional="preview"
        style={{ borderRadius: profile.radius }}
      >
        {profile.button}
      </button>
      <p className="personality-note" data-salience="metadata">
        {profile.note}
      </p>
    </article>
  );
}

export function SpectrumRow({ axis }: { axis: Axis }) {
  return (
    <div className="personality-spectrum-row">
      <div className="personality-spectrum-labels" data-layout="row">
        <span data-salience="secondary">{axis.left}</span>
        <span data-salience="primary" className="personality-axis-value">
          {(axis.value > 0 ? "+" : "") + String(axis.value)}
        </span>
        <span data-salience="secondary">{axis.right}</span>
      </div>
      <div
        className="personality-spectrum-track"
        aria-hidden="true"
        style={{ ["--spectrum-pct" as string]: `${((axis.value + 2) / 4) * 100}%` }}
      >
        <span className="personality-spectrum-mid" />
        <span className="personality-spectrum-thumb" />
      </div>
    </div>
  );
}

export function TokenLines({ profile }: { profile: Profile }) {
  const rows: [string, string][] = [
    ["radius", `${profile.radius}px`],
    ["chroma", profile.chroma],
    ["motion", profile.motion],
    ["copy tone", profile.copyTone],
    ["spacing", profile.spacing],
    ["border", profile.border],
  ];
  return (
    <div className="personality-token-lines">
      <p data-salience="primary" className="personality-token-heading">
        トークンへの翻訳
      </p>
      {rows.map(([label, value]) => (
        <div key={label} className="personality-token-line" data-layout="row">
          <span data-salience="secondary">{label}</span>
          <span data-salience="primary">{value}</span>
        </div>
      ))}
    </div>
  );
}
