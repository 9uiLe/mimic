import { Layout, Surface } from "../../demo-kit";
import type { Axis, PersonalityVisual, Profile } from "./demos/personalityProfiles";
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
  personality: PersonalityVisual;
}) {
  const radius = String(profile.radius);
  return (
    <Surface.Card
      as="article"
      className="personality-card"
      data-personality={personality}
      data-radius={radius}
      gap="pair"
    >
      <p data-salience="metadata">{profile.kicker}</p>
      <p data-salience="primary">{profile.title}</p>
      <p data-salience="secondary">{profile.detail}</p>
      <Layout.Row className="personality-amount-row">
        <span data-salience="secondary">{profile.amountLabel}</span>
        <span data-salience="primary">{profile.amount}</span>
      </Layout.Row>
      <Surface.PrimaryButton
        data-demo-intentional="preview"
        data-radius={radius}
        className="personality-cta"
      >
        {profile.button}
      </Surface.PrimaryButton>
      <p className="personality-note" data-salience="metadata">
        {profile.note}
      </p>
    </Surface.Card>
  );
}
export function SpectrumRow({ axis }: { axis: Axis }) {
  return (
    <div className="personality-spectrum-row">
      <Layout.Row className="personality-spectrum-labels">
        <span data-salience="secondary">{axis.left}</span>
        <span data-salience="primary" className="personality-axis-value">
          {(axis.value > 0 ? "+" : "") + String(axis.value)}
        </span>
        <span data-salience="secondary">{axis.right}</span>
      </Layout.Row>
      <div
        className="personality-spectrum-track"
        aria-hidden="true"
        data-axis-value={String(axis.value)}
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
    ["tracking", profile.tracking],
    ["border", profile.border],
  ];
  return (
    <div className="personality-token-lines">
      <p data-salience="primary" className="personality-token-heading">
        トークンへの翻訳
      </p>
      {rows.map(([label, value]) => (
        <Layout.Row key={label} className="personality-token-line">
          <span data-salience="secondary">{label}</span>
          <span data-salience="primary">{value}</span>
        </Layout.Row>
      ))}
    </div>
  );
}
