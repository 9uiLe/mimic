import { describe, expect, test } from "bun:test";
import {
  findDuplicatePlatformMarkdown,
  normalizePlatformMarkdown,
} from "../tools/platform-markdown";

const themeA = {
  id: "02",
  slug: "02-crap-principles",
  title: { ja: "CRAP原則", en: "CRAP Principles" },
};
const themeB = {
  id: "03",
  slug: "03-other-theme",
  title: { ja: "別テーマ", en: "Other Theme" },
};

describe("platform markdown duplicates", () => {
  test("rejects identical markdown across themes after normalizing numbers and titles", () => {
    const messages = findDuplicatePlatformMarkdown([
      {
        slug: themeA.slug,
        platform: "web-desktop",
        theme: themeA,
        text: "02 CRAP原則 では余白を揃える。テーマ 02 の Web デスクトップ。",
      },
      {
        slug: themeB.slug,
        platform: "web-desktop",
        theme: themeB,
        text: "03 別テーマ では余白を揃える。テーマ 03 の Web デスクトップ。",
      },
    ]);
    expect(messages.length).toBeGreaterThan(0);
  });

  test("does not strip theme ids or titles from unrelated substrings", () => {
    expect(normalizePlatformMarkdown("102 と CRAP原則論 を残す", themeA)).toContain("102");
    expect(normalizePlatformMarkdown("102 と CRAP原則論 を残す", themeA)).toContain("CRAP原則論");
  });

  test("allows distinct platform guidance", () => {
    expect(
      findDuplicatePlatformMarkdown([
        {
          slug: themeA.slug,
          platform: "web-desktop",
          theme: themeA,
          text: "デスクトップではホバーとキーボードフォーカスを両方見せる。",
        },
        {
          slug: themeB.slug,
          platform: "web-desktop",
          theme: themeB,
          text: "デスクトップでは比較表の列見出しを固定する。",
        },
      ]),
    ).toEqual([]);
  });
});
