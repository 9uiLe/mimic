import { existsSync, statSync } from "node:fs";
import { join, normalize } from "node:path";

const root = join(import.meta.dir, "..");
const dist = join(root, "site/dist");
const port = Number(process.env.PORT ?? "4173");

function fileFor(urlPath: string): string | null {
  let path = decodeURIComponent(urlPath);
  if (path.startsWith("/mimic")) path = path.slice("/mimic".length) || "/";
  if (path.endsWith("/")) path += "index.html";
  const resolved = normalize(join(dist, path));
  if (!resolved.startsWith(dist)) return null;
  if (existsSync(resolved) && statSync(resolved).isFile()) return resolved;
  const asIndex = join(resolved, "index.html");
  if (existsSync(asIndex)) return asIndex;
  return null;
}

Bun.serve({
  port,
  fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === "/") {
      return Response.redirect("/mimic/", 302);
    }
    const file = fileFor(url.pathname);
    if (!file) return new Response("Not found", { status: 404 });
    return new Response(Bun.file(file));
  },
});

console.log(`serving ${dist} at http://127.0.0.1:${port}/mimic/`);
