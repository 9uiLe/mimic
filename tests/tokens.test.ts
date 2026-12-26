import { describe, expect, test } from "bun:test";
import tokens from "../content/tokens/tokens.json";
import { parseTokens } from "../schema/tokens";

describe("token schema", () => {
  test("accepts the repository token table", () => {
    expect(parseTokens(tokens).type.h1.size.$value).toBe("24px");
  });

  test("rejects indistinguishable ink lightness", () => {
    const clone = structuredClone(tokens);
    clone.color["ink-tertiary"].$value = "oklch(0.42 0.018 260)";
    expect(() => parseTokens(clone)).toThrow();
  });
});
