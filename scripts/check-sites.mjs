import { access, readFile } from "node:fs/promises";
import { resolve, sep } from "node:path";

const root = resolve(import.meta.dirname, "..");
const manifest = JSON.parse(await readFile(resolve(root, "config/deployment-manifest.json"), "utf8"));
let failed = false;
for (const site of manifest.sites) {
  const dir = resolve(root, site.directory);
  const missing = [];
  if (dir !== root && !dir.startsWith(root + sep)) missing.push("unsafe directory");
  try {
    await access(dir);
  } catch {
    missing.push("directory");
  }
  try {
    const pkg = JSON.parse(await readFile(resolve(dir, "package.json"), "utf8"));
    if (!pkg.name) missing.push("package name");
  } catch {
    missing.push("package.json");
  }
  if (!site.framework || !site.buildCommand || !site.packageManager) missing.push("manifest configuration");
  const envMissing = site.requiredEnvironmentVariables.filter((key) => !process.env[key]);
  console.log(`[${site.id}] ${missing.length ? "FAIL" : "OK"}${missing.length ? `: ${missing.join(", ")}` : ""}`);
  if (envMissing.length) console.log(`  missing env: ${envMissing.join(", ")}`);
  if (missing.length) failed = true;
}
process.exitCode = failed ? 1 : 0;
