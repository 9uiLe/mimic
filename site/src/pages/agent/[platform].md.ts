import type { APIRoute } from "astro";
import { PLATFORM_IDS } from "../../../../schema/ids";
import { getAgentOutputs } from "../../../../tools/generate-agent";

export function getStaticPaths() {
  return PLATFORM_IDS.map((platform) => ({ params: { platform } }));
}

export const GET: APIRoute = async ({ params }) => {
  const files = await getAgentOutputs();
  const key = `${params.platform}.md`;
  const body = files[key];
  if (!body) return new Response("Not found", { status: 404 });
  return new Response(body, {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
};
