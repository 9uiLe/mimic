import {
  ARCHETYPE_SLOTS,
  ARCHETYPES,
  AXIS_CONTRACTS,
  COUPLING_LEVELS,
  COUPLING_PX,
  POLARITIES,
  SALIENCE_TIERS,
} from "../schema/crap";

export const crapDomain = {
  title: "CRAP Domain Model",
  summary:
    "Contrast / Repetition / Alignment / Proximity を場当たりの CSS ではなく、ドメイン原始型の決定的な射影として扱う。",
  pipeline: [
    "content/ semantic domain data",
    "CRAP Domain IR",
    "Layout Compiler",
    "GitHub Pages UI / AI outputs / Mechanical CRAP Invariant Gate",
  ],
  proximity: {
    law: "Same-kind inter-item gap must be >= 2x intra-item gap (heading-to-following-content gap is excluded). coupling is the gap between children; inset is padding inside a bordered container or a region inside one.",
    coupling: COUPLING_LEVELS.map((level) => ({
      level,
      px: COUPLING_PX[level],
      meaning:
        level === "atom"
          ? "label+value, icon+text"
          : level === "pair"
            ? "tightly coupled siblings"
            : level === "group"
              ? "items within one conceptual unit"
              : level === "cluster"
                ? "sub-groups within a section"
                : "major semantic boundary",
    })),
  },
  contrast: {
    law: "At most 1 focal element per screen/section. Typography is compiled from SalienceTier onto the compact 4-role system: focal=heading-1, primary=heading-2, secondary=body-1, supporting/metadata=body-2. Runtime hierarchy: focal > primary > secondary >= metadata.",
    salience: SALIENCE_TIERS,
    polarity: POLARITIES,
  },
  alignment: {
    law: "reading-spine blocks share a left edge within 1px. twin-comparison locks Before/After top edges on desktop. lane-matrix is 4 columns on desktop and stacked on mobile.",
    axes: AXIS_CONTRACTS,
  },
  repetition: {
    law: "Sibling instances of the same Archetype render identical slot order and structural contract.",
    archetypes: ARCHETYPES.map((name) => ({ name, slots: ARCHETYPE_SLOTS[name] })),
  },
} as const;
