import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import type { APIRoute } from "astro";
import { generateAgentOutputs } from "../../../../tools/generate-agent";
import { DIST } from "../../../../tools/paths";

export const GET: APIRoute = async () => {
  await mkdir(join(DIST, "agent"), { recursive: true });
  const files = await generateAgentOutputs(join(DIST, "agent"));
  return new Response(files["llms.txt"], {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
