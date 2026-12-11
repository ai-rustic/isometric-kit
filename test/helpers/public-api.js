import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { AWS_SERVICES, AZURE_SERVICES, GCP_SERVICES, themeCSS } from "../../src/index.js";

const pkg = JSON.parse(readFileSync(new URL("../../package.json", import.meta.url), "utf8"));

const keysOf = (objects) => [...new Set(objects.flatMap((o) => Object.keys(o)))].sort();

/**
 * What users of the package can rely on: export names per import path, the
 * keys of catalog data and scene items per cloud pack, and the theme tokens.
 * @returns {Promise<{exports: Record<string, string[]>, keys: Record<string, {meta: string[], item: string[]}>, themeCSS: string}>}
 */
export async function publicApi() {
  const exports = {};
  for (const path of Object.keys(pkg.exports)) {
    if (path === "./package.json") continue;
    exports[path] = Object.keys(await import(`@ai-rustic/isometric-kit${path.slice(1)}`)).sort();
  }
  const keys = {};
  for (const [provider, services] of Object.entries({ aws: AWS_SERVICES, azure: AZURE_SERVICES, gcp: GCP_SERVICES })) {
    keys[provider] = { meta: keysOf(services.map((make) => make.meta)), item: keysOf(services.map((make) => make())) };
  }
  return { exports, keys, themeCSS: createHash("sha256").update(themeCSS()).digest("hex") };
}
