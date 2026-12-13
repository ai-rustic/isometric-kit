// Emits a static JSON manifest of all assets into dist/catalog.json for CLIs,
// IDEs, and AI coding agents to inspect without executing JS.
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { getCatalog } from "../src/catalog/index.js";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outPath = resolve(root, process.argv[2] ?? "dist/catalog.json");

const entries = getCatalog();
const counts = {};
for (const e of entries) counts[e.pack] = (counts[e.pack] ?? 0) + 1;

const payload = {
  package: "@ai-rustic/isometric-kit",
  schemaVersion: 1,
  total: entries.length,
  counts,
  coordinateConvention: {
    x: "down-right",
    y: "down-left",
    z: "up",
    visibleFaces: ["top (+z)", "left (+y)", "right (+x)"],
    unit: "1 world unit ≈ 1 screen px",
  },
  assets: entries,
};

await mkdir(dirname(outPath), { recursive: true });
await writeFile(outPath, JSON.stringify(payload, null, 2) + "\n", "utf8");
console.log(`Wrote ${entries.length} catalog entries to ${outPath}`);
