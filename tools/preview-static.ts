import { extname, resolve } from "node:path";
import { resolvePreviewFile } from "./preview-path";

const root = resolve(import.meta.dir, "../site/dist");
const types: Record<string, string> = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
};

Bun.serve({
  hostname: "127.0.0.1",
  port: Number(process.env.PREVIEW_PORT ?? 4321),
  async fetch(request) {
    const url = new URL(request.url);
    const resolved = resolvePreviewFile(root, url.pathname);
    if (resolved.status === 400) {
      return new Response("Bad Request", { status: 400 });
    }
    if (resolved.status !== 200) {
      return new Response("Not found", { status: 404 });
    }

    const file = Bun.file(resolved.file);
    if (!(await file.exists())) {
      return new Response("Not found", { status: 404 });
    }

    return new Response(file, {
      headers: {
        "content-type": types[extname(resolved.file)] ?? "application/octet-stream",
      },
    });
  },
});
