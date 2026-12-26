import { describe, expect, test } from "bun:test";
import { resolve } from "node:path";
import { decodePreviewPath, resolvePreviewFile } from "../tools/preview-path";

const root = resolve("/tmp/mimic-dist");

describe("preview path safety", () => {
  test("rejects malformed URI encoding", () => {
    expect(decodePreviewPath("/mimic/%E0%A4%A")).toEqual({ ok: false });
    expect(resolvePreviewFile(root, "/mimic/%E0%A4%A")).toEqual({ status: 400 });
  });

  test("rejects path traversal even with a shared prefix", () => {
    expect(resolvePreviewFile(root, "/mimic/../mimic-dist-evil/secret")).toEqual({ status: 404 });
    expect(resolvePreviewFile(root, "/mimic/%2e%2e/secret")).toEqual({ status: 404 });
  });

  test("resolves files inside the dist root", () => {
    const resolved = resolvePreviewFile(root, "/mimic/index.html");
    expect(resolved).toEqual({ status: 200, file: resolve(root, "index.html") });
  });
});
