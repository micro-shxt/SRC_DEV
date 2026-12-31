import { spawnSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve, sep } from "node:path";

const root = resolve(import.meta.dirname, "..");
const siteId = process.argv[2];
const manifest = JSON.parse(await readFile(resolve(root, "config/deployment-manifest.json"), "utf8"));
const site = manifest.sites.find((entry) => entry.id === siteId);
const result = {
  applicationId: siteId ?? null,
  applicationDirectory: site?.directory ?? null,
  vercelProjectName: site?.projectName ?? null,
  deploymentEnvironment: "preview",
  deploymentUrl: null,
  deploymentStatus: "blocked",
  httpVerification: null,
  buildResult: "not_started",
  missingEnvironmentVariables: [],
  errors: [],
  deploymentTimestamp: new Date().toISOString(),
};

function fail(message) {
  result.errors.push(message);
  return result;
}

if (!site) fail(`Unknown application ID: ${siteId}`);
if (site) {
  const dir = resolve(root, site.directory);
  if (dir !== root && !dir.startsWith(root + sep)) fail("Application directory escapes repository root.");
  try {
    await readFile(resolve(dir, "package.json"), "utf8");
  } catch {
    fail("Application directory or package.json is missing.");
  }
  if (!site.framework || !site.buildCommand || !site.packageManager) fail("Manifest framework/build configuration is incomplete.");
  result.missingEnvironmentVariables = site.requiredEnvironmentVariables.filter((key) => !process.env[key]);
  if (result.missingEnvironmentVariables.length) fail(`Missing required environment variables: ${result.missingEnvironmentVariables.join(", ")}`);
}

const cli = resolve(root, "node_modules/.bin/vercel");
const whoami = spawnSync(cli, ["whoami"], { encoding: "utf8", cwd: root, env: process.env });
if (whoami.status !== 0) fail("Vercel authentication unavailable. Set VERCEL_TOKEN or run `npx vercel login`.");

if (!result.errors.length && site) {
  const dir = resolve(root, site.directory);
  const args = ["--cwd", dir];
  if (process.env.VERCEL_SCOPE) args.push("--scope", process.env.VERCEL_SCOPE);
  args.push(
    "deploy",
    "--environment=preview",
    "--project", site.projectName,
    "--create-if-missing",
    "--yes",
    "--json",
  );
  const deployment = spawnSync(cli, args, { encoding: "utf8", cwd: root, env: process.env, maxBuffer: 20 * 1024 * 1024 });
  result.buildResult = deployment.status === 0 ? "success" : "failed";
  if (deployment.status !== 0) fail(deployment.stderr.trim() || deployment.stdout.trim() || "Vercel deploy failed.");
  const output = `${deployment.stdout}\n${deployment.stderr}`;
  let url = null;
  try {
    const parsed = JSON.parse(deployment.stdout);
    url = parsed.url ?? parsed.deploymentUrl ?? parsed.deployment?.url ?? null;
  } catch {
    const match = output.match(/https:\/\/[A-Za-z0-9.-]+\.vercel\.app(?:\/[^\s"'`]*)?/);
    url = match?.[0] ?? null;
  }
  if (!url) fail("Vercel CLI succeeded but did not return a deployment URL.");
  if (url && !url.startsWith("https://")) fail("Deployment URL is not HTTPS.");
  result.deploymentUrl = url;
  if (url) {
    try {
      const response = await fetch(url, { redirect: "follow" });
      result.httpVerification = { status: response.status, ok: response.ok, finalUrl: response.url };
      if (!response.ok) fail(`HTTP verification returned ${response.status}.`);
    } catch (error) {
      result.httpVerification = { status: null, ok: false, error: error.message };
      fail(`HTTP verification failed: ${error.message}`);
    }
  }
  if (!result.errors.length) result.deploymentStatus = "success";
}

await mkdir(resolve(root, "deployment-results"), { recursive: true });
const resultsPath = resolve(root, "deployment-results/results.json");
let results = [];
try {
  results = JSON.parse(await readFile(resultsPath, "utf8"));
} catch {
  results = [];
}
const index = results.findIndex((entry) => entry.applicationId === siteId);
if (index >= 0) results[index] = result;
else results.push(result);
await writeFile(resultsPath, JSON.stringify(results, null, 2) + "\n");
console.log(JSON.stringify(result, null, 2));
process.exitCode = result.deploymentStatus === "success" ? 0 : 1;
