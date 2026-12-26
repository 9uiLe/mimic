import { isAbsolute, relative, resolve, sep } from "node:path";

export function decodePreviewPath(pathname: string): { ok: true; path: string } | { ok: false } {
  try {
    return { ok: true, path: decodeURIComponent(pathname) };
  } catch {
    return { ok: false };
  }
}

export function resolvePreviewFile(
  root: string,
  pathname: string,
): { status: 200; file: string } | { status: 400 | 404 } {
  const decoded = decodePreviewPath(pathname);
  if (!decoded.ok) return { status: 400 };

  let path = decoded.path;
  if (path === "/mimic") path = "/mimic/";
  if (!path.startsWith("/mimic/")) return { status: 404 };

  let relativePath = path.slice("/mimic/".length);
  if (relativePath === "" || relativePath.endsWith("/")) {
    relativePath += "index.html";
  }

  const resolved = resolve(root, relativePath);
  const rel = relative(root, resolved);
  if (!rel || rel.startsWith(`..${sep}`) || rel === ".." || isAbsolute(rel)) {
    return { status: 404 };
  }
  return { status: 200, file: resolved };
}
