import { describe, expect, test } from "bun:test";
import { intentionalMarkError } from "./demo-intentional";

describe("data-demo-intentional exemptions", () => {
  test("accepts only the preview value", () => {
    expect(intentionalMarkError("plan-card", "preview", null)).toBe(null);
    expect(intentionalMarkError("plan-card", "skip", null)).toContain('exactly "preview"');
    expect(intentionalMarkError("plan-card", "true", null)).toContain('exactly "preview"');
    expect(intentionalMarkError("plan-card", "", null)).toContain('exactly "preview"');
  });

  test("rejects preview marks on tabs", () => {
    expect(intentionalMarkError("plan-card", "preview", "tab")).toContain("must not mark a tab");
  });
});
