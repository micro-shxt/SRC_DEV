import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const manifest = JSON.parse(await readFile(resolve(root, "config/deployment-manifest.json"), "utf8"));
console.log(JSON.stringify(manifest, null, 2));
