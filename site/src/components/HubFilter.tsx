import { useMemo, useState } from "react";

type ThemeCard = {
  id: string;
  slug: string;
  phase: number;
  phaseLabel: string;
  title: string;
  status: "complete" | "queued";
  href: string;
};

type Filter = "all" | "p1-2" | "p3-4" | "p5-6" | "p7-9";

export default function HubFilter({ themes }: { themes: ThemeCard[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const filtered = useMemo(() => {
    return themes.filter((theme) => {
      if (filter === "all") return true;
      if (filter === "p1-2") return theme.phase <= 2;
      if (filter === "p3-4") return theme.phase >= 3 && theme.phase <= 4;
      if (filter === "p5-6") return theme.phase >= 5 && theme.phase <= 6;
      return theme.phase >= 7;
    });
  }, [filter, themes]);

  return (
    <div>
      <div className="segmented" role="tablist" aria-label="フェーズ絞り込み">
        {(
          [
            ["all", "すべて"],
            ["p1-2", "Phase 1–2"],
            ["p3-4", "Phase 3–4"],
            ["p5-6", "Phase 5–6"],
            ["p7-9", "Phase 7–9"],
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
      <div className="theme-grid">
        {filtered.map((theme) =>
          theme.status === "complete" ? (
            <a key={theme.id} className="theme-card" data-status={theme.status} href={theme.href}>
              <span className="status-pill">公開中</span>
              <h3>
                {theme.id}. {theme.title}
              </h3>
              <p className="muted">{theme.phaseLabel}</p>
            </a>
          ) : (
            <article key={theme.id} className="theme-card" data-status={theme.status}>
              <span className="status-pill">準備中</span>
              <h3>
                {theme.id}. {theme.title}
              </h3>
              <p className="muted">{theme.phaseLabel} ・ このリリースでは未実装</p>
            </article>
          ),
        )}
      </div>
    </div>
  );
}
