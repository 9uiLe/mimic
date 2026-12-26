export type ThemeCssIssue = { code: string; message: string };

const UNSAFE_CSS =
  /@import\b|expression\s*\(|javascript\s*:|behavior\s*:|-moz-binding\b|@charset\b/i;

export function themeScopeSelector(slug: string): string {
  return `[data-theme="${slug}"]`;
}

export function checkScopedThemeCss(slug: string, css: string): ThemeCssIssue[] {
  const issues: ThemeCssIssue[] = [];
  const scope = themeScopeSelector(slug);
  if (UNSAFE_CSS.test(css)) {
    issues.push({
      code: "css.unsafe",
      message: `${slug} styles.css contains an unsafe construct`,
    });
  }

  const stripped = css.replace(/\/\*[\s\S]*?\*\//g, "");
  for (const selector of collectSelectors(stripped)) {
    if (!selector.includes(scope) && !selector.includes(`[data-theme='${slug}']`)) {
      issues.push({
        code: "css.unscoped",
        message: `${slug} styles.css selector must include ${scope}: ${selector}`,
      });
    }
  }
  return issues;
}

function collectSelectors(css: string): string[] {
  const selectors: string[] = [];
  const blocks = css.split("}");
  for (const block of blocks) {
    const brace = block.lastIndexOf("{");
    if (brace === -1) continue;
    const raw = block.slice(0, brace).trim();
    if (!raw) continue;
    const header = raw.split("{").pop()?.trim() ?? raw;
    if (!header || header.startsWith("@")) {
      if (/^@(media|supports|layer|container)\b/.test(header)) continue;
      if (/^@keyframes\b/.test(header) || /^@font-face\b/.test(header)) continue;
      continue;
    }
    if (/^(from|to|\d+%)$/.test(header)) continue;
    for (const part of header.split(",")) {
      const selector = part.trim();
      if (selector) selectors.push(selector);
    }
  }
  return selectors;
}
