import type { CompleteTheme } from "../schema/theme";

export type PlatformMarkdownDoc = {
  slug: string;
  platform: string;
  text: string;
  theme: Pick<CompleteTheme, "id" | "slug" | "title">;
};

export function normalizePlatformMarkdown(
  text: string,
  theme: Pick<CompleteTheme, "id" | "slug" | "title">,
): string {
  let normalized = text;
  const replacements = [theme.slug, theme.title.ja, theme.title.en, theme.id];
  for (const token of replacements) {
    if (!token) continue;
    normalized = replaceBounded(normalized, token);
  }
  return normalized
    .replace(new RegExp(`テーマ\\s*${escapeRegExp(theme.id)}(?!\\d)`, "g"), "テーマ")
    .replace(/\s+/g, " ")
    .trim();
}

export function findDuplicatePlatformMarkdown(docs: PlatformMarkdownDoc[]): string[] {
  const messages: string[] = [];
  const rawSeen = new Map<string, string>();
  const normalizedSeen = new Map<string, string>();

  for (const doc of docs) {
    const rawKey = `${doc.platform}::${doc.text.trim()}`;
    const previousRaw = rawSeen.get(rawKey);
    if (previousRaw && previousRaw !== doc.slug) {
      messages.push(
        `${doc.slug} ${doc.platform} markdown duplicates ${previousRaw} ${doc.platform}`,
      );
    } else {
      rawSeen.set(rawKey, doc.slug);
    }

    const normalized = normalizePlatformMarkdown(doc.text, doc.theme);
    const normalizedKey = `${doc.platform}::${normalized}`;
    const previousNormalized = normalizedSeen.get(normalizedKey);
    if (previousNormalized && previousNormalized !== doc.slug) {
      messages.push(
        `${doc.slug} ${doc.platform} markdown duplicates ${previousNormalized} after normalizing theme numbers and titles`,
      );
    } else {
      normalizedSeen.set(normalizedKey, doc.slug);
    }
  }

  return [...new Set(messages)];
}

function replaceBounded(text: string, token: string): string {
  const escaped = escapeRegExp(token);
  return text.replace(
    new RegExp(`(^|[^\\p{L}\\p{N}_-])${escaped}(?=$|[^\\p{L}\\p{N}_-])`, "gu"),
    "$1 ",
  );
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
