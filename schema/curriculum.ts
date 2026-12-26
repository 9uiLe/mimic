import { z } from "zod";
import { CATEGORY_COUNT, CATEGORY_IDS, THEME_COUNT } from "./ids";
import {
  catalogThemeMetaSchema,
  catalogThemeSchema,
  categoryIdSchema,
  themeIdSchema,
} from "./theme";

const nonEmpty = z.string().trim().min(1);

export const categorySchema = z.object({
  id: categoryIdSchema,
  title: nonEmpty,
  summary: nonEmpty,
  themeIds: z.array(themeIdSchema).min(1),
});

const curriculumHubSchema = z.object({
  title: nonEmpty,
  summary: nonEmpty,
  audience: nonEmpty,
  pillars: z.array(nonEmpty).length(4),
});

export function flattenCategoryThemeIds(
  categories: readonly { themeIds: readonly string[] }[],
): string[] {
  return categories.flatMap((category) => [...category.themeIds]);
}

export function themesInDeclaredOrder<T extends { id: string }>(
  categories: readonly { themeIds: readonly string[] }[],
  themes: readonly T[],
): T[] {
  const byId = new Map(themes.map((theme) => [theme.id, theme]));
  return flattenCategoryThemeIds(categories).flatMap((id) => {
    const theme = byId.get(id);
    return theme ? [theme] : [];
  });
}

function refineCurriculumCatalog(
  catalog: {
    categories: z.infer<typeof categorySchema>[];
    themes: Array<{ id: string; category: z.infer<typeof categoryIdSchema> }>;
  },
  ctx: z.RefinementCtx,
): void {
  const categoryIds = catalog.categories.map((category) => category.id);
  if (categoryIds.join(",") !== CATEGORY_IDS.join(",")) {
    ctx.addIssue({
      code: "custom",
      path: ["categories"],
      message: `Curriculum categories must follow the declared CATEGORY_IDS order.`,
    });
  }
  if (new Set(categoryIds).size !== CATEGORY_COUNT) {
    ctx.addIssue({
      code: "custom",
      path: ["categories"],
      message: `Curriculum must register exactly ${CATEGORY_COUNT} unique categories.`,
    });
  }

  const declaredIds = flattenCategoryThemeIds(catalog.categories);
  if (new Set(declaredIds).size !== declaredIds.length) {
    ctx.addIssue({
      code: "custom",
      path: ["categories"],
      message: "Category themeIds must not contain duplicates.",
    });
  }

  const registeredIds = catalog.themes.map((theme) => theme.id);
  if (declaredIds.length !== THEME_COUNT || registeredIds.length !== THEME_COUNT) {
    ctx.addIssue({
      code: "custom",
      path: ["themes"],
      message: `Category themeIds and catalog themes must each list exactly ${THEME_COUNT} ids.`,
    });
  }
  if (declaredIds.join(",") !== registeredIds.join(",")) {
    ctx.addIssue({
      code: "custom",
      path: ["themes"],
      message: "Catalog themes must follow the declared category themeIds order.",
    });
  }

  const categoryByThemeId = new Map<string, z.infer<typeof categoryIdSchema>>();
  for (const category of catalog.categories) {
    for (const themeId of category.themeIds) {
      if (categoryByThemeId.has(themeId)) {
        ctx.addIssue({
          code: "custom",
          path: ["categories"],
          message: `Theme ${themeId} is assigned to more than one category.`,
        });
      }
      categoryByThemeId.set(themeId, category.id);
    }
  }

  for (const [index, theme] of catalog.themes.entries()) {
    const assigned = categoryByThemeId.get(theme.id);
    if (!assigned) {
      ctx.addIssue({
        code: "custom",
        path: ["themes", index, "id"],
        message: `Catalog theme ${theme.id} is missing from category themeIds.`,
      });
      continue;
    }
    if (theme.category !== assigned) {
      ctx.addIssue({
        code: "custom",
        path: ["themes", index, "category"],
        message: `Catalog theme ${theme.id} category ${theme.category} must match ${assigned}.`,
      });
    }
  }
}

export const curriculumCatalogSchema = z
  .object({
    hub: curriculumHubSchema,
    categories: z.array(categorySchema).length(CATEGORY_COUNT),
    themes: z.array(catalogThemeMetaSchema).length(THEME_COUNT),
  })
  .superRefine(refineCurriculumCatalog);

export const curriculumSchema = z
  .object({
    hub: curriculumHubSchema,
    categories: z.array(categorySchema).length(CATEGORY_COUNT),
    themes: z.array(catalogThemeSchema).length(THEME_COUNT),
  })
  .superRefine(refineCurriculumCatalog);

export type CurriculumCategory = z.infer<typeof categorySchema>;
export type CurriculumCatalog = z.infer<typeof curriculumCatalogSchema>;
export type Curriculum = z.infer<typeof curriculumSchema>;
