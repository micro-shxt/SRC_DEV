import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const cli = resolve(root, "node_modules/.bin/vercel");
const tokenSet = Boolean(process.env.VERCEL_TOKEN);
const scope = process.env.VERCEL_SCOPE;
console.log(`VERCEL_TOKEN: ${tokenSet ? "set" : "unset"}`);
console.log(`VERCEL_SCOPE: ${scope ? "set" : "unset"}`);
const version = spawnSync(cli, ["--version"], { encoding: "utf8", cwd: root });
if (version.status !== 0) {
  console.error("Vercel CLI unavailable.");
  process.exit(1);
}
console.log(`Vercel CLI: ${version.stdout.trim()}`);
const whoami = spawnSync(cli, ["whoami"], {
  encoding: "utf8",
  cwd: root,
  env: process.env,
});
console.log(whoami.stdout.trim());
if (whoami.status !== 0) {
  console.error(whoami.stderr.trim());
  console.error("Authentication unavailable. Set VERCEL_TOKEN as a Codespaces secret or run `npx vercel login`.");
  process.exit(1);
}
if (!scope) {
  console.log("No VERCEL_SCOPE configured. Personal scope may be used; if a team scope is intended, set VERCEL_SCOPE.");
}
