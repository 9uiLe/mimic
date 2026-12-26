import type { APIRoute } from "astro";
import { getAgentOutputs } from "../../../../tools/generate-agent";

export const GET: APIRoute = async () => {
  const files = await getAgentOutputs();
  return new Response(files["rules.json"], {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
};
