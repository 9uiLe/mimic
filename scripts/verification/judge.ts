// Six rendered checks: numbers, clipping, font size, contrast, overlap, 390px overflow.

export type TextRow = {
  text: string;
  fontSize: number;
  fontWeight: string;
  contrast: number | null;
  clipped: boolean;
  covered: boolean;
  role: string;
};

export type ViewMeasure = {
  viewport: number;
  scrollWidth: number;
  innerWidth: number;
  overflowX: boolean;
  texts: TextRow[];
};

export type MeasureReport = {
  views: ViewMeasure[];
};

export type Failure = {
  check: 'numbers' | 'clipped' | 'font-size' | 'contrast' | 'overlap' | 'overflow-x';
  viewport: number;
  text?: string;
  missing?: string[];
  extra?: string[];
  fontSize?: number;
  role?: string;
  contrast?: number | null;
  minimum?: number;
  detail?: string;
};

export type Judgment = {
  pass: boolean;
  failures: Failure[];
};

export function expectedFigures(source: unknown): string[] {
  const found = new Set<string>();
  const walk = (value: unknown): void => {
    if (typeof value === 'number') {
      found.add(String(value));
      return;
    }
    if (typeof value === 'string') {
      for (const match of value.match(/\d{3,}/g) ?? []) found.add(match);
      return;
    }
    if (Array.isArray(value)) {
      for (const item of value) walk(item);
      return;
    }
    if (value && typeof value === 'object') {
      for (const item of Object.values(value)) walk(item);
    }
  };
  walk(source);
  return [...found];
}

export function visibleFigures(texts: TextRow[]): string[] {
  const blob = texts.map((row) => row.text).join(' ');
  return blob.replace(/,/g, '').match(/\d{3,}/g) ?? [];
}

export function fontMinimum(role: string): number {
  return role === 'note' ? 12 : 16;
}

// Under 18px stays at 4.5. Bold does not lower that bar.
export function contrastMinimum(fontSize: number): number {
  return fontSize >= 18 ? 3 : 4.5;
}

export function judgeTask(report: MeasureReport, source: unknown): Judgment {
  const failures: Failure[] = [];
  const figures = expectedFigures(source);
  const widths = new Set(report.views.map((view) => view.viewport));
  if (!widths.has(390)) {
    failures.push({ check: 'overflow-x', viewport: 390, detail: 'not-measured' });
  }
  for (const view of report.views) {
    const seen = new Set(visibleFigures(view.texts));
    const missing = figures.filter((item) => !seen.has(item));
    const extra = [...seen].filter((item) => !figures.includes(item));
    if (missing.length > 0 || extra.length > 0) {
      failures.push({ check: 'numbers', viewport: view.viewport, missing, extra });
    }
    if (view.viewport === 390 && view.overflowX) {
      failures.push({ check: 'overflow-x', viewport: 390 });
    }
    for (const row of view.texts) {
      if (row.clipped) {
        failures.push({ check: 'clipped', viewport: view.viewport, text: row.text });
      }
      if (row.covered) {
        failures.push({ check: 'overlap', viewport: view.viewport, text: row.text });
      }
      const minimumSize = fontMinimum(row.role);
      if (!(row.fontSize >= minimumSize)) {
        failures.push({
          check: 'font-size',
          viewport: view.viewport,
          text: row.text,
          fontSize: row.fontSize,
          role: row.role === 'note' ? 'note' : 'body',
          minimum: minimumSize,
        });
      }
      const minimumContrast = contrastMinimum(row.fontSize);
      if (!(typeof row.contrast === 'number' && row.contrast >= minimumContrast)) {
        failures.push({
          check: 'contrast',
          viewport: view.viewport,
          text: row.text,
          contrast: row.contrast,
          minimum: minimumContrast,
        });
      }
    }
  }
  return { pass: failures.length === 0, failures };
}
