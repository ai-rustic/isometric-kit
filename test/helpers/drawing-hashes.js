import { createHash } from "node:crypto";
import { CATALOG, assetSVG, AWS_CATALOG, awsAssetSVG, AZURE_CATALOG, azureAssetSVG, GCP_CATALOG, gcpAssetSVG, EMBEDDED_CATALOG, embeddedAssetSVG } from "../../src/index.js";

/** One fingerprint per drawing, over its CSS-variable, light and dark output. */
export function drawingHashes() {
  const out = {};
  for (const [names, draw] of [[Object.keys(CATALOG), assetSVG], [Object.keys(AWS_CATALOG), awsAssetSVG], [Object.keys(AZURE_CATALOG), azureAssetSVG], [Object.keys(GCP_CATALOG), gcpAssetSVG], [Object.keys(EMBEDDED_CATALOG), embeddedAssetSVG]]) {
    for (const name of names) {
      const svg = [null, "light", "dark"].map((theme) => draw(name, { theme })).join("\n");
      out[name] = createHash("sha256").update(svg).digest("hex").slice(0, 16);
    }
  }
  return out;
}
