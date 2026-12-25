import { spawnSync } from "node:child_process";

const result = spawnSync("bunx", ["playwright", "test"], { stdio: "inherit" });
process.exit(result.status ?? 1);
