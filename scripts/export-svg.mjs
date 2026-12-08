// Writes every catalog asset and every scene step as static .svg files,
// in both themes: dist/svg/<theme>/<name>.svg
import { mkdir, writeFile } from "node:fs/promises";
import { CATALOG, assetSVG, secureMessage, stepSVG } from "../src/index.js";

const out = process.argv[2] ?? "dist/svg";
let count = 0;
for (const theme of ["light", "dark"]) {
  const dir = `${out}/${theme}`;
  await mkdir(dir, { recursive: true });
  for (const name of Object.keys(CATALOG)) {
    await writeFile(`${dir}/${name}.svg`, assetSVG(name, { theme, background: true }));
    count++;
  }
  for (let s = 1; s <= secureMessage.steps.length; s++) {
    await writeFile(`${dir}/scene-secure-message-${s}.svg`, stepSVG(secureMessage, s, { theme, idPrefix: `scene-${s}` }));
    count++;
  }
}
console.log(`Wrote ${count} SVG files to ${out}/`);
