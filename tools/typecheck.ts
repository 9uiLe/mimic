import { join } from "node:path";
import { ROOT } from "./paths";

const tsc = join(ROOT, "node_modules/@typescript/native/bin/tsc");
const proc = Bun.spawn([tsc, "--noEmit", ...process.argv.slice(2)], {
  cwd: ROOT,
  stdout: "inherit",
  stderr: "inherit",
  stdin: "inherit",
});
process.exit(await proc.exited);
