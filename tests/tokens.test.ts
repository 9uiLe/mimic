import { describe, expect, test } from "bun:test";
import tokens from "../content/tokens/tokens.json";
import { parseTokens } from "../schema/tokens";

describe("token schema", () => {
  test("accepts the repository token table", () => {
    expect(parseTokens(tokens).type.h1.size.$value).toBe("24px");
    expect(parseTokens(tokens).duration.fast.$value).toBe("220ms");
    expect(parseTokens(tokens).duration.slow.$value).toBe("850ms");
  });

  test("rejects indistinguishable ink lightness", () => {
    const clone = structuredClone(tokens);
    clone.color["ink-tertiary"].$value = "oklch(0.42 0.018 260)";
    expect(() => parseTokens(clone)).toThrow();
  });

  test("rejects unsafe token values and keys", () => {
    const commented = structuredClone(tokens);
    commented.color.bg.$value = "oklch(0.985 0.008 95) /* leak */";
    expect(() => parseTokens(commented)).toThrow();

    const newline = structuredClone(tokens);
    newline.color.ink.$value = "oklch(0.24 0.02 260)\n";
    expect(() => parseTokens(newline)).toThrow();

    const badKey = structuredClone(tokens) as typeof tokens & {
      color: typeof tokens.color & { Bad_Key?: { $type: string; $value: string } };
    };
    badKey.color.Bad_Key = { $type: "color", $value: "oklch(0.5 0.02 260)" };
    expect(() => parseTokens(badKey)).toThrow();
  });
});
