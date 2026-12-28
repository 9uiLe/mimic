import { describe, expect, test } from "bun:test";
import { checkCopyCounts, scanCopyCounts } from "../tools/copy-count-check";

const interpolatedHub =
  "`" +
  "$" +
  "{complete.length}テーマを" +
  "$" +
  "{curriculum.categories.length}カテゴリで公開中。`";
const interpolatedGlossary =
  "summary={`全" + "$" + "{terms.length}語を" + "$" + "{groupedTerms.length}カテゴリで収録。`}";

describe("collection-count copy", () => {
  test("repository page and hub copy omit changeable collection counts", async () => {
    expect(await checkCopyCounts()).toEqual([]);
  });

  test("rejects interpolated and hardcoded theme/category counts in summaries", () => {
    expect(scanCopyCounts("site/src/pages/index.astro", interpolatedHub).length).toBeGreaterThan(0);
    expect(
      scanCopyCounts("content/curriculum.ts", "全6カテゴリ・71テーマの学習サイトです。").length,
    ).toBeGreaterThan(0);
    expect(
      scanCopyCounts("site/src/pages/glossary/index.astro", interpolatedGlossary).length,
    ).toBeGreaterThan(0);
  });

  test("allows live filter counters and chip labels", () => {
    expect(scanCopyCounts("site/src/pages/glossary/index.astro", "{terms.length}語")).toEqual([]);
    expect(scanCopyCounts("site/src/pages/guardrails/index.astro", "{rules.length}件")).toEqual([]);
    expect(
      scanCopyCounts("site/src/pages/glossary/index.astro", "{category.title}（{items.length}）"),
    ).toEqual([]);
  });
});
