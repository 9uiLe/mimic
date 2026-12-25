import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import type { APIRoute } from "astro";
import { PLATFORM_IDS } from "../../../../schema/ids";
import { generateAgentOutputs } from "../../../../tools/generate-agent";
import { DIST } from "../../../../tools/paths";

export function getStaticPaths() {
  return PLATFORM_IDS.map((platform) => ({ params: { platform } }));
}

export const GET: APIRoute = async ({ params }) => {
  await mkdir(join(DIST, "agent"), { recursive: true });
  const files = await generateAgentOutputs(join(DIST, "agent"));
  const key = `${params.platform}.md`;
  const body = files[key];
  if (!body) return new Response("Not found", { status: 404 });
  return new Response(body, {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
};
