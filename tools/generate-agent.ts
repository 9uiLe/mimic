import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { catalog, completeThemes, glossary, hub, rules } from "../content/index.ts";
import { PLATFORM_IDS, type PlatformId } from "../schema/ids.ts";

const root = join(import.meta.dir, "..");
const outDir = join(root, "site/public/agent");
mkdirSync(outDir, { recursive: true });

const pagesBase = "https://9uile.github.io/mimic";

function platformMarkdown(platform: PlatformId): string {
  const lines = [
    `# mimic guardrails — ${platform}`,
    "",
    "このファイルは content/ から決定的に生成される。手で編集しない。",
    "",
    "## 完成テーマ",
    "",
  ];
  for (const theme of completeThemes) {
    const lane = theme.platforms[platform];
    lines.push(`### ${theme.id} ${theme.titleJa}（${theme.titleEn}）`);
    lines.push("");
    lines.push(`- ページ: ${pagesBase}/themes/${theme.slug}/`);
    if (lane.applicability === "not-applicable") {
      lines.push(`- このレーン: 対象外`);
      lines.push(`- 理由: ${lane.notApplicableReason}`);
      lines.push("");
      continue;
    }
    lines.push(`- 役割: ${lane.role}`);
    lines.push(`- 検知: ${lane.detection.detect} / 自動修正: ${lane.detection.autofix}`);
    lines.push(`- 手段: ${lane.detection.tools.join(", ")}`);
    lines.push("- 原則:");
    for (const item of lane.principles) lines.push(`  - ${item}`);
    lines.push("- ガードレール:");
    for (const item of lane.guardrails) lines.push(`  - ${item}`);
    lines.push("");
    lines.push(`\`\`\`${lane.codeExample.language}`);
    lines.push(lane.codeExample.code);
    lines.push("```");
    lines.push("");
  }
  lines.push("## ルール");
  lines.push("");
  for (const rule of rules.filter((item) =>
    (item.platforms as readonly string[]).includes(platform),
  )) {
    lines.push(`- \`${rule.id}\`: ${rule.title}（検知 ${rule.detect} / 自動修正 ${rule.autofix}）`);
    lines.push(`  - ${rule.guardrail}`);
  }
  lines.push("");
  return lines.join("\n");
}

const rulesJson = {
  generatedFrom: "content/",
  pagesBase,
  hub: hub.title,
  platforms: PLATFORM_IDS,
  catalog: catalog.map((theme) => ({
    id: theme.id,
    slug: theme.slug,
    status: theme.status,
    titleJa: theme.titleJa,
    titleEn: theme.titleEn,
    lanes: theme.lanes,
  })),
  glossary: glossary.map((term) => ({
    id: term.id,
    ja: term.ja,
    en: term.en,
  })),
  rules,
};

const llms = [
  "# mimic",
  "",
  "> デザインを言語化しにくいエンジニアと、その人が使う AI が、画面の問題・理由・直し方・機械で守れる範囲を判断するための知識ベース。",
  "",
  "## 人が読むサイト",
  "",
  `- 学習ハブ: ${pagesBase}/`,
  `- ガードレール: ${pagesBase}/guardrails/`,
  `- 用語集: ${pagesBase}/glossary/`,
  "",
  "## AI 向け生成物",
  "",
  `- ルール台帳: ${pagesBase}/agent/rules.json`,
  `- Web PC: ${pagesBase}/agent/web-desktop.md`,
  `- Web モバイル: ${pagesBase}/agent/web-mobile.md`,
  `- iOS: ${pagesBase}/agent/ios.md`,
  `- Android: ${pagesBase}/agent/android.md`,
  "",
  "## 完成テーマ",
  "",
  ...completeThemes.map(
    (theme) => `- ${theme.id} ${theme.titleJa}: ${pagesBase}/themes/${theme.slug}/`,
  ),
  "",
  "## 使い方",
  "",
  "対象プラットフォームの markdown と rules.json を読み、ルール ID で指摘する。正本はリポジトリの content/。",
  "",
].join("\n");

writeFileSync(join(outDir, "rules.json"), `${JSON.stringify(rulesJson, null, 2)}\n`);
writeFileSync(join(outDir, "llms.txt"), llms);
for (const platform of PLATFORM_IDS) {
  writeFileSync(join(outDir, `${platform}.md`), platformMarkdown(platform));
}
writeFileSync(
  join(outDir, "index.md"),
  [
    "# mimic agent outputs",
    "",
    "- [llms.txt](./llms.txt)",
    "- [rules.json](./rules.json)",
    ...PLATFORM_IDS.map((id) => `- [${id}.md](./${id}.md)`),
    "",
  ].join("\n"),
);
console.log(`wrote agent outputs to ${outDir}`);
