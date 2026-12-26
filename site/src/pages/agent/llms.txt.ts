import type { APIRoute } from "astro";
import { getAgentOutputs } from "../../../../tools/generate-agent";

export const GET: APIRoute = async () => {
  const files = await getAgentOutputs();
  return new Response(files["llms.txt"], {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
