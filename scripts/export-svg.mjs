// Writes every catalog asset and every scene step as static .svg files,
// in both themes: dist/svg/<theme>/<name>.svg
// AWS assets: dist/svg/<theme>/aws/<group>/<id>.svg
// AWS assets drawn after the icons: dist/svg/<theme>/aws-icons/<group>/<id>.svg
import { mkdir, writeFile } from "node:fs/promises";
import { CATALOG, assetSVG, secureMessage, stepSVG, AWS_CATALOG, awsAssetSVG, AWS_ICON_CATALOG, awsIconAssetSVG } from "../src/index.js";

const out = process.argv[2] ?? "dist/svg";
let count = 0;
for (const theme of ["light", "dark"]) {
  const dir = `${out}/${theme}`;
  await mkdir(dir, { recursive: true });
  for (const name of Object.keys(CATALOG)) {
    await writeFile(`${dir}/${name}.svg`, assetSVG(name, { theme, background: true }));
    count++;
  }
  for (const [name, make] of Object.entries(AWS_CATALOG)) {
    const awsDir = `${dir}/aws/${make.meta.group}`;
    await mkdir(awsDir, { recursive: true });
    await writeFile(`${awsDir}/${make.meta.id}.svg`, awsAssetSVG(name, { theme, background: true }));
    count++;
  }
  for (const [name, make] of Object.entries(AWS_ICON_CATALOG)) {
    const iconDir = `${dir}/aws-icons/${make.meta.group}`;
    await mkdir(iconDir, { recursive: true });
    await writeFile(`${iconDir}/${make.meta.id}.svg`, awsIconAssetSVG(name, { theme, background: true }));
    count++;
  }
  for (let s = 1; s <= secureMessage.steps.length; s++) {
    await writeFile(`${dir}/scene-secure-message-${s}.svg`, stepSVG(secureMessage, s, { theme, idPrefix: `scene-${s}` }));
    count++;
  }
}
console.log(`Wrote ${count} SVG files to ${out}/`);
