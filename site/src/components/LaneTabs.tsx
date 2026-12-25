import { useState } from "react";

type Lane =
  | {
      applicability: "applicable";
      role: string;
      principles: string[];
      constraints: string[];
      interactions: string[];
      detection: { detect: string; autofix: string; tools: string[]; notes: string };
      guardrails: string[];
      codeExample: { language: string; title: string; code: string };
    }
  | {
      applicability: "not-applicable";
      role: "n/a";
      notApplicableReason: string;
    };

const LABELS = {
  "web-desktop": "Web PC",
  "web-mobile": "Web モバイル",
  ios: "iOS",
  android: "Android",
} as const;

export default function LaneTabs({ platforms }: { platforms: Record<keyof typeof LABELS, Lane> }) {
  const [active, setActive] = useState<keyof typeof LABELS>("web-desktop");
  const lane = platforms[active];

  return (
    <div>
      <div className="lane-tabs" role="tablist" aria-label="プラットフォーム">
        {(Object.keys(LABELS) as Array<keyof typeof LABELS>).map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={active === id}
            onClick={() => setActive(id)}
          >
            {LABELS[id]}
          </button>
        ))}
      </div>
      <section className="lane" role="tabpanel">
        {lane.applicability === "not-applicable" ? (
          <>
            <p>
              <strong>対象外</strong>
            </p>
            <p>{lane.notApplicableReason}</p>
          </>
        ) : (
          <>
            <p className="muted">役割: {lane.role}</p>
            <h3>原則</h3>
            <ul>
              {lane.principles.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <h3>制約</h3>
            <ul>
              {lane.constraints.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <h3>インタラクション</h3>
            <ul>
              {lane.interactions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <h3>機械検知</h3>
            <p>
              検知 {lane.detection.detect} ／ 自動修正 {lane.detection.autofix}
            </p>
            <p>手段: {lane.detection.tools.join("、")}</p>
            <p>{lane.detection.notes}</p>
            <h3>ガードレール</h3>
            <ul>
              {lane.guardrails.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <h3>{lane.codeExample.title}</h3>
            <pre>
              <code>{lane.codeExample.code}</code>
            </pre>
          </>
        )}
      </section>
    </div>
  );
}
