export type ThemeCssIssue = { code: string; message: string };

export function themeScopeSelector(slug: string): string {
  return `[data-theme="${slug}"]`;
}

export function checkScopedThemeCss(slug: string, css: string): ThemeCssIssue[] {
  const issues: ThemeCssIssue[] = [];
  const decoded = decodeCssEscapes(stripCssComments(css));

  if (/@import\b/i.test(decoded)) {
    issues.push({
      code: "css.unsafe",
      message: `${slug} styles.css contains an unsafe construct`,
    });
  }
  if (/url\(\s*['"]?(?:https?:|\/\/|data:)/i.test(decoded)) {
    issues.push({
      code: "css.unsafe",
      message: `${slug} styles.css contains an unsafe construct`,
    });
  }
  if (/expression\s*\(|javascript\s*:|behavior\s*:|-moz-binding\b|@charset\b/i.test(decoded)) {
    issues.push({
      code: "css.unsafe",
      message: `${slug} styles.css contains an unsafe construct`,
    });
  }

  const scope = themeScopeSelector(slug);
  const compoundSuffix =
    "(?:\\.[A-Za-z0-9_-]+|#[A-Za-z0-9_-]+|\\[[^\\]]+\\]|::?[A-Za-z0-9_-]+(?:\\([^)]*\\))?)";
  const selectorPattern = new RegExp(
    `^\\[data-theme="${escapeRegExp(slug)}"\\]${compoundSuffix}*(?!\\s*[+~])(?:\\s*>|\\s|$)`,
  );

  try {
    walkStylesheet(decoded, {
      onSelector(selector) {
        if (!selectorPattern.test(selector)) {
          issues.push({
            code: "css.unscoped",
            message: `${slug} styles.css selector must start with ${scope}: ${selector}`,
          });
        }
      },
      onKeyframes(name) {
        if (!name.startsWith(`${slug}-`)) {
          issues.push({
            code: "css.unscoped",
            message: `${slug} styles.css @keyframes ${name} must start with ${slug}-`,
          });
        }
      },
    });
  } catch (error) {
    issues.push({
      code: "css.unsafe",
      message: `${slug} styles.css could not be parsed (${error instanceof Error ? error.message : "parse failed"})`,
    });
  }

  return issues;
}

function stripCssComments(css: string): string {
  let output = "";
  let i = 0;
  while (i < css.length) {
    if (css[i] === "/" && css[i + 1] === "*") {
      const end = css.indexOf("*/", i + 2);
      const block = end === -1 ? css.slice(i) : css.slice(i, end + 2);
      output += block.replace(/[^\n]/g, " ");
      i += block.length;
      continue;
    }
    if (css[i] === '"' || css[i] === "'") {
      const quoted = readQuoted(css, i);
      output += quoted.text;
      i = quoted.next;
      continue;
    }
    output += css[i];
    i += 1;
  }
  return output;
}

function decodeCssEscapes(css: string): string {
  return css.replace(/\\([0-9a-fA-F]{1,6}\s?|.)/g, (_match, body: string) => {
    if (/^[0-9a-fA-F]{1,6}\s?$/.test(body)) {
      const code = Number.parseInt(body.trim(), 16);
      if (!Number.isFinite(code) || code > 0x10ffff) return "\uFFFD";
      return String.fromCodePoint(code);
    }
    return body;
  });
}

function walkStylesheet(
  css: string,
  handlers: { onSelector: (selector: string) => void; onKeyframes: (name: string) => void },
): void {
  let i = 0;
  while (i < css.length) {
    i = skipWs(css, i);
    if (i >= css.length) break;
    if (css[i] === "@") {
      i = readAtRule(css, i, handlers);
      continue;
    }
    const selectorEnd = findSelectorEnd(css, i);
    if (selectorEnd < 0) break;
    const selectors = splitSelectors(css.slice(i, selectorEnd));
    for (const selector of selectors) handlers.onSelector(selector);
    i = skipBlock(css, selectorEnd);
  }
}

function readAtRule(
  css: string,
  start: number,
  handlers: { onSelector: (selector: string) => void; onKeyframes: (name: string) => void },
): number {
  let i = start + 1;
  const nameStart = i;
  while (i < css.length && /[A-Za-z-]/.test(css[i] ?? "")) i += 1;
  const name = css.slice(nameStart, i).toLowerCase();
  i = skipWs(css, i);
  if (name === "keyframes" || name === "-webkit-keyframes") {
    const identStart = i;
    while (i < css.length && /[A-Za-z0-9_-]/.test(css[i] ?? "")) i += 1;
    handlers.onKeyframes(css.slice(identStart, i));
    i = skipWs(css, i);
    return css[i] === "{" ? skipBlock(css, i) : i;
  }
  if (name === "media" || name === "supports" || name === "layer" || name === "container") {
    const brace = findUnquoted(css, i, "{");
    if (brace < 0) return css.length;
    const inner = extractBlock(css, brace);
    walkStylesheet(inner.body, handlers);
    return inner.next;
  }
  if (css[i] === "{") return skipBlock(css, i);
  const semi = findUnquoted(css, i, ";");
  return semi < 0 ? css.length : semi + 1;
}

function findSelectorEnd(css: string, start: number): number {
  return findUnquoted(css, start, "{");
}

function splitSelectors(raw: string): string[] {
  const selectors: string[] = [];
  let current = "";
  let depth = 0;
  for (let i = 0; i < raw.length; i += 1) {
    const char = raw[i] ?? "";
    if (char === '"' || char === "'") {
      const quoted = readQuoted(raw, i);
      current += quoted.text;
      i = quoted.next - 1;
      continue;
    }
    if (char === "(" || char === "[") depth += 1;
    if (char === ")" || char === "]") depth = Math.max(0, depth - 1);
    if (char === "," && depth === 0) {
      const selector = current.trim();
      if (selector) selectors.push(selector);
      current = "";
      continue;
    }
    current += char;
  }
  const last = current.trim();
  if (last) selectors.push(last);
  return selectors;
}

function skipBlock(css: string, openIndex: number): number {
  return extractBlock(css, openIndex).next;
}

function extractBlock(css: string, openIndex: number): { body: string; next: number } {
  let depth = 0;
  for (let i = openIndex; i < css.length; i += 1) {
    const char = css[i] ?? "";
    if (char === '"' || char === "'") {
      i = readQuoted(css, i).next - 1;
      continue;
    }
    if (char === "{") depth += 1;
    if (char === "}") {
      depth -= 1;
      if (depth === 0) {
        return { body: css.slice(openIndex + 1, i), next: i + 1 };
      }
    }
  }
  throw new Error("unclosed block");
}

function findUnquoted(css: string, start: number, target: string): number {
  for (let i = start; i < css.length; i += 1) {
    const char = css[i] ?? "";
    if (char === '"' || char === "'") {
      i = readQuoted(css, i).next - 1;
      continue;
    }
    if (char === target) return i;
  }
  return -1;
}

function readQuoted(css: string, start: number): { text: string; next: number } {
  const quote = css[start];
  let i = start + 1;
  let text = quote ?? "";
  while (i < css.length) {
    const char = css[i] ?? "";
    text += char;
    if (char === "\\") {
      text += css[i + 1] ?? "";
      i += 2;
      continue;
    }
    if (char === quote) return { text, next: i + 1 };
    i += 1;
  }
  return { text, next: css.length };
}

function skipWs(css: string, start: number): number {
  let i = start;
  while (i < css.length && /\s/.test(css[i] ?? "")) i += 1;
  return i;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
