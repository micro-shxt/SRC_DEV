import { spawnSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const manifest = JSON.parse(await readFile(resolve(root, "config/deployment-manifest.json"), "utf8"));
let failed = false;
for (const site of manifest.sites) {
  console.log(`\n=== Deploying ${site.id} ===`);
  const run = spawnSync(process.execPath, [resolve(root, "scripts/deploy-site.mjs"), site.id], {
    cwd: root,
    env: process.env,
    stdio: "inherit",
  });
  if (run.status !== 0) failed = true;
}
process.exitCode = failed ? 1 : 0;
