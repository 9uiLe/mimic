import { useMemo, useState } from "react";
import { HUB_FILTERS, type HubFilterId, themeMatchesHubFilter } from "../lib/hub-filter";

type ThemeCard = {
  id: string;
  slug: string;
  phase: number;
  phaseLabel: string;
  title: string;
  status: "complete" | "planned";
  href: string;
};

export default function HubFilter({ themes }: { themes: ThemeCard[] }) {
  const [filter, setFilter] = useState<HubFilterId>("all");
  const filtered = useMemo(() => {
    return themes.filter((theme) => themeMatchesHubFilter(theme.phase, filter));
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
        {HUB_FILTERS.map(([value, label]) => (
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
