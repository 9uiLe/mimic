import { z } from "zod";
import { PHASE_COUNT, THEME_COUNT } from "./ids";
import { type CatalogThemeMeta, catalogThemeMetaSchema, catalogThemeSchema } from "./theme";

const nonEmpty = z.string().trim().min(1);

export const phaseSchema = z.object({
  id: z.number().int().min(1).max(PHASE_COUNT),
  title: nonEmpty,
  summary: nonEmpty,
});

export type Phase = z.infer<typeof phaseSchema>;

const curriculumHubSchema = z.object({
  title: nonEmpty,
  summary: nonEmpty,
  audience: nonEmpty,
  pillars: z.array(nonEmpty).length(4),
});

export const curriculumCatalogSchema = z.object({
  hub: curriculumHubSchema,
  phases: z.array(phaseSchema).min(1).max(PHASE_COUNT),
  themes: z.array(catalogThemeMetaSchema).min(1).max(THEME_COUNT),
});

export const expandedCurriculumCatalogSchema = z.object({
  hub: curriculumHubSchema,
  phases: z.array(phaseSchema).length(PHASE_COUNT),
  themes: z.array(catalogThemeMetaSchema).length(THEME_COUNT),
});

export const curriculumSchema = z.object({
  hub: curriculumHubSchema,
  phases: z.array(phaseSchema).length(PHASE_COUNT),
  themes: z.array(catalogThemeSchema).length(THEME_COUNT),
});

export type CurriculumCatalog = z.infer<typeof curriculumCatalogSchema>;
export type Curriculum = z.infer<typeof curriculumSchema>;

export const PHASE_12: Phase = {
  id: 12,
  title: "Phase 12：視覚クラフト・構造・運用ガバナンス",
  summary: "光学補正、アイコンと写真、IA、知覚性能、キーボード操作、デザインシステム運用。",
};

export const UPCOMING_CATALOG_THEMES: CatalogThemeMeta[] = [
  {
    id: "59",
    slug: "59-tabs-accordion-stepper",
    phase: 11,
    title: {
      ja: "タブ・アコーディオン・ステッパーの設計",
      en: "Tabs / Accordion / Stepper",
    },
    summary: "同じ階層の切替、段階的な開閉、手順の進行を部品ごとに分ける。",
  },
  {
    id: "60",
    slug: "60-popover-dropdown-context-menu",
    phase: 11,
    title: {
      ja: "ポップオーバー・ドロップダウン・コンテキストメニューの設計",
      en: "Popover / Dropdown / Context Menu",
    },
    summary: "一時的な補助面、選択リスト、対象依存の操作メニューを取り違えない。",
  },
  {
    id: "61",
    slug: "61-datetime-picker-slider",
    phase: 11,
    title: {
      ja: "日時ピッカー・スライダー・範囲入力の設計",
      en: "Date & Time Picker / Slider",
    },
    summary: "日時と連続値・範囲を、精度と入力手段に合わせて選ぶ。",
  },
  {
    id: "62",
    slug: "62-avatar-media-carousel",
    phase: 11,
    title: {
      ja: "アバター・画像コンテナ・カルーセルの設計",
      en: "Avatar / Media / Carousel",
    },
    summary: "人物・画像枠・複数メディア送りを、欠けと操作の責任まで含めて設計する。",
  },
  {
    id: "53",
    slug: "53-optical-alignment-detail",
    phase: 12,
    title: {
      ja: "光学補正とディテールの仕上げ",
      en: "Optical Alignment",
    },
    summary: "幾何的な中央ではなく、見た目の重心・入れ子角丸・オーバーシュートで揃える。",
  },
  {
    id: "54",
    slug: "54-iconography-imagery",
    phase: 12,
    title: {
      ja: "アイコン・写真・メディアの設計",
      en: "Iconography & Imagery",
    },
    summary: "アイコンと写真の役割、切り抜き、代替テキスト、密度を体系化する。",
  },
  {
    id: "55",
    slug: "55-ia-ooui",
    phase: 12,
    title: {
      ja: "情報アーキテクチャとオブジェクト指向UI",
      en: "IA & OOUI",
    },
    summary: "オブジェクトと操作を先に決め、画面都合の手続きUIを避ける。",
  },
  {
    id: "56",
    slug: "56-perceived-performance",
    phase: 12,
    title: {
      ja: "知覚パフォーマンスと楽観的UI",
      en: "Perceived Performance",
    },
    summary: "待ち時間の感じ方、楽観的更新、CLS を体験品質として設計する。",
  },
  {
    id: "57",
    slug: "57-keyboard-focus-undo",
    phase: 12,
    title: {
      ja: "キーボード操作・フォーカス管理・Undo/Redo 設計",
      en: "Keyboard Navigation & Focus",
    },
    summary: "到達順、フォーカスの閉じ込めと復帰、取り消し可能な操作を設計する。",
  },
  {
    id: "58",
    slug: "58-design-system-governance",
    phase: 12,
    title: {
      ja: "デザインシステムの運用・ガバナンスと移行戦略",
      en: "Design System Governance",
    },
    summary: "部品の採用、例外、廃止、移行を個人判断ではなく運用で回す。",
  },
];

const HUB_COUNT_PATTERN = /全\d+フェーズ・\d+テーマ/;

export function expandCurriculumCatalog(catalog: CurriculumCatalog): CurriculumCatalog {
  const phases = [...catalog.phases];
  if (!phases.some((phase) => phase.id === PHASE_12.id)) {
    phases.push(PHASE_12);
  }
  phases.sort((left, right) => left.id - right.id);

  const themes = [...catalog.themes];
  const present = new Set(themes.map((theme) => theme.id));
  for (const upcoming of UPCOMING_CATALOG_THEMES) {
    if (present.has(upcoming.id)) continue;
    const insertAt = themes.findIndex((theme) => theme.phase > upcoming.phase);
    if (insertAt === -1) themes.push(upcoming);
    else themes.splice(insertAt, 0, upcoming);
    present.add(upcoming.id);
  }

  const summary = HUB_COUNT_PATTERN.test(catalog.hub.summary)
    ? catalog.hub.summary.replace(
        HUB_COUNT_PATTERN,
        `全${PHASE_COUNT}フェーズ・${THEME_COUNT}テーマ`,
      )
    : catalog.hub.summary;

  return {
    hub: { ...catalog.hub, summary },
    phases,
    themes,
  };
}
