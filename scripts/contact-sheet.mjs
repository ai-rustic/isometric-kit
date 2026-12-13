// Draws a PNG sheet of chosen Embedded components for a visual review: the
// light theme in the top row, the dark theme below.
//
//   node scripts/contact-sheet.mjs <out.png> [--pins] <catalog name or group key>…
//
// --pins marks every key pin: red power, black ground, blue signal, grey passive.
// A hollow mark is a pin hidden under its own board.
import { mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname } from "node:path";
import { chromium } from "playwright-core";
import { EMBEDDED_CATALOG, embeddedComponentsOf, EMBEDDED_GROUPS, buildScene, embeddedAssetName, pinAt } from "../src/index.js";

const [out, ...args] = process.argv.slice(2);
const pins = args.includes("--pins");
const names = args.filter((a) => a !== "--pins").flatMap((a) => (EMBEDDED_GROUPS.some((g) => g.key === a) ? embeddedComponentsOf(a).map(embeddedAssetName) : [a]));
const DOT = { power: "#d93025", ground: "#111111", signal: "#1a73e8", passive: "#8a8a8a" };

function cell(name, theme) {
  if (!EMBEDDED_CATALOG[name]) throw new Error(`Unknown Embedded asset: ${name}`);
  const item = EMBEDDED_CATALOG[name]();
  const scene = buildScene([item], { theme, padding: 16, size: [124, 115], idPrefix: `${theme}-${name}` });
  const dots = !pins ? "" : item.pins.map((p) => {
    const [x, y] = scene.ctx.P(...pinAt(item, p.id));
    return `<circle cx="${x}" cy="${y}" r="1.1" ${p.under ? `fill="none" stroke="${DOT[p.kind]}" stroke-width="0.5" stroke-dasharray="0.9 0.5"` : `fill="${DOT[p.kind]}" stroke="#fff" stroke-width="0.4"`}/>`;
  }).join("");
  return `<figure>${scene.svg.replace("</svg>", `${dots}</svg>`)}<figcaption>${EMBEDDED_CATALOG[name].meta.name}</figcaption></figure>`;
}

const cols = Math.min(4, names.length);
const block = (theme, bg, ink) => `<section style="background:${bg};color:${ink}">${names.map((n) => cell(n, theme)).join("")}</section>`;
const html = `<style>body{margin:0;width:${cols * 420}px;font:600 18px sans-serif}section{display:grid;grid-template-columns:repeat(${cols},420px)}figure{margin:0;padding:8px 0 16px;text-align:center}svg{width:420px;height:390px}</style>` +
  block("light", "#f4ebe0", "#1d1b18") + block("dark", "#1b1916", "#f1e7d8");

const executablePath = [
  process.env.CHROME_PATH,
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
].find((p) => p && existsSync(p));
const browser = await chromium.launch({ executablePath, headless: true });
try {
  const page = await browser.newPage({ viewport: { width: cols * 420, height: 400 } });
  await page.setContent(html);
  await mkdir(dirname(out), { recursive: true });
  await page.locator("body").screenshot({ path: out });
} finally {
  await browser.close();
}
console.log(`Wrote ${names.length} drawings to ${out}`);
