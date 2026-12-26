import { describe, expect, test } from "bun:test";
import type { ResolvedContent } from "../tools/discover";
import { loadResolvedContent, resetResolvedContentCache } from "../tools/load-content";

describe("resolved content cache", () => {
  test("resets the cache after a rejected load so the next call retries", async () => {
    resetResolvedContentCache();
    let attempts = 0;
    const recovered = { themes: [] } as unknown as ResolvedContent;
    const loader = async () => {
      attempts += 1;
      if (attempts === 1) throw new Error("discover failed");
      return recovered;
    };

    await expect(loadResolvedContent(loader)).rejects.toThrow("discover failed");
    await expect(loadResolvedContent(loader)).resolves.toBe(recovered);
    expect(attempts).toBe(2);
    resetResolvedContentCache();
  });
});
