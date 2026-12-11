// Writes every catalog asset and every scene step as static .svg files,
// in both themes: dist/svg/<theme>/<name>.svg
// Service packs: dist/svg/<theme>/<aws|azure|gcp|embedded>/<group>/<id>.svg
import { mkdir, writeFile } from "node:fs/promises";
import { CATALOG, assetSVG, secureMessage, stepSVG, AWS_CATALOG, awsAssetSVG, AZURE_CATALOG, azureAssetSVG, GCP_CATALOG, gcpAssetSVG, EMBEDDED_CATALOG, embeddedAssetSVG } from "../src/index.js";

const out = process.argv[2] ?? "dist/svg";
const packs = [["aws", AWS_CATALOG, awsAssetSVG], ["azure", AZURE_CATALOG, azureAssetSVG], ["gcp", GCP_CATALOG, gcpAssetSVG], ["embedded", EMBEDDED_CATALOG, embeddedAssetSVG]];
let count = 0;
for (const theme of ["light", "dark"]) {
  const dir = `${out}/${theme}`;
  await mkdir(dir, { recursive: true });
  for (const name of Object.keys(CATALOG)) {
    await writeFile(`${dir}/${name}.svg`, assetSVG(name, { theme, background: true }));
    count++;
  }
  for (const [pack, catalog, assetSVGOf] of packs) for (const [name, make] of Object.entries(catalog)) {
    const packDir = `${dir}/${pack}/${make.meta.group}`;
    await mkdir(packDir, { recursive: true });
    await writeFile(`${packDir}/${make.meta.id}.svg`, assetSVGOf(name, { theme, background: true }));
    count++;
  }
  for (let s = 1; s <= secureMessage.steps.length; s++) {
    await writeFile(`${dir}/scene-secure-message-${s}.svg`, stepSVG(secureMessage, s, { theme, idPrefix: `scene-${s}` }));
    count++;
  }
}
console.log(`Wrote ${count} SVG files to ${out}/`);
