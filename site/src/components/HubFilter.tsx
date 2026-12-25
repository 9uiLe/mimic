import { useMemo, useState } from "react";

type Item = {
  id: string;
  slug: string;
  titleJa: string;
  titleEn: string;
  phase: number;
  phaseTitle: string;
  status: "complete" | "queued";
  summary: string;
};

export default function HubFilter({ items, base }: { items: Item[]; base: string }) {
  const [filter, setFilter] = useState<"all" | "p1-2" | "p3-4" | "p5-6" | "p7-9">("all");
  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (filter === "all") return true;
      if (filter === "p1-2") return item.phase <= 2;
      if (filter === "p3-4") return item.phase >= 3 && item.phase <= 4;
      if (filter === "p5-6") return item.phase >= 5 && item.phase <= 6;
      return item.phase >= 7;
    });
  }, [filter, items]);

  return (
    <div>
      <fieldset className="filter-bar" aria-label="フェーズ絞り込み">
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
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
          >
            {label}
          </button>
        ))}
      </fieldset>
      <div className="theme-grid">
        {filtered.map((item) => (
          <a
            key={item.id}
            className="theme-card"
            data-status={item.status}
            href={`${base}themes/${item.slug}/`}
          >
            <span className="status">{item.status === "complete" ? "公開" : "準備中"}</span>
            <strong>
              {item.id} {item.titleJa}
            </strong>
            <p className="muted">
              Phase {item.phase}：{item.phaseTitle} ／ {item.titleEn}
            </p>
            <p>{item.summary}</p>
          </a>
        ))}
      </div>
    </div>
  );
}
