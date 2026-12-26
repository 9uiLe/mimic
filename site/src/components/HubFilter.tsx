import { useMemo, useState } from "react";

type ThemeCard = {
  id: string;
  slug: string;
  phase: number;
  phaseLabel: string;
  title: string;
  status: "complete" | "planned";
  href: string;
};

type Filter = "all" | "p1-2" | "p3-4" | "p5-6" | "p7-9" | "p10-11";

export default function HubFilter({ themes }: { themes: ThemeCard[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const filtered = useMemo(() => {
    return themes.filter((theme) => {
      if (filter === "all") return true;
      if (filter === "p1-2") return theme.phase <= 2;
      if (filter === "p3-4") return theme.phase >= 3 && theme.phase <= 4;
      if (filter === "p5-6") return theme.phase >= 5 && theme.phase <= 6;
      if (filter === "p7-9") return theme.phase >= 7 && theme.phase <= 9;
      return theme.phase >= 10;
    });
  }, [filter, themes]);

  return (
    <div>
      <div
        className="segmented"
        data-layout="row"
        data-coupling="pair"
        role="tablist"
        aria-label="フェーズ絞り込み"
      >
        {(
          [
            ["all", "すべて"],
            ["p1-2", "Phase 1–2"],
            ["p3-4", "Phase 3–4"],
            ["p5-6", "Phase 5–6"],
            ["p7-9", "Phase 7–9"],
            ["p10-11", "Phase 10–11"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={filter === value}
            onClick={() => setFilter(value)}
          >
            {label}
          </button>
        ))}
      </div>
      <div data-layout="card-grid" data-coupling="group">
        {filtered.map((theme) =>
          theme.status === "complete" ? (
            <a
              key={theme.id}
              className="theme-card"
              data-status={theme.status}
              data-archetype="LearningHubCard"
              data-coupling="pair"
              data-inset="group"
              href={theme.href}
            >
              <span className="status-pill" data-slot="status" data-salience="metadata">
                公開中
              </span>
              <h3 data-slot="title" data-salience="primary">
                {theme.id}. {theme.title}
              </h3>
              <p data-slot="summary" data-salience="supporting">
                {theme.phaseLabel}
              </p>
            </a>
          ) : (
            <article
              key={theme.id}
              className="theme-card"
              data-status={theme.status}
              data-archetype="LearningHubCard"
              data-coupling="pair"
              data-inset="group"
            >
              <span className="status-pill" data-slot="status" data-salience="metadata">
                準備中
              </span>
              <h3 data-slot="title" data-salience="primary">
                {theme.id}. {theme.title}
              </h3>
              <p data-slot="summary" data-salience="supporting">
                {theme.phaseLabel} ・ このリリースでは未実装
              </p>
            </article>
          ),
        )}
      </div>
    </div>
  );
}
