import { extname, join, normalize, resolve } from "node:path";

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
  port: 4321,
  async fetch(request) {
    const url = new URL(request.url);
    let pathname = decodeURIComponent(url.pathname);
    if (pathname === "/mimic") pathname = "/mimic/";
    if (!pathname.startsWith("/mimic/")) {
      return new Response("Not found", { status: 404 });
    }

    let relativePath = pathname.slice("/mimic/".length);
    if (relativePath === "" || relativePath.endsWith("/")) {
      relativePath += "index.html";
    }

    const resolved = normalize(join(root, relativePath));
    if (!resolved.startsWith(root)) {
      return new Response("Not found", { status: 404 });
    }

    const file = Bun.file(resolved);
    if (!(await file.exists())) {
      return new Response("Not found", { status: 404 });
    }

    return new Response(file, {
      headers: {
        "content-type": types[extname(resolved)] ?? "application/octet-stream",
      },
    });
  },
});
