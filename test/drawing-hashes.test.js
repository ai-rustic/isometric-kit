import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { drawingHashes } from "./helpers/drawing-hashes.js";

const before = JSON.parse(readFileSync(new URL("./fixtures/drawing-hashes.json", import.meta.url), "utf8"));

test("base, AWS, Azure, Google Cloud and Embedded drawings are identical to the recorded ones, in every theme (COMP-963, COMP-964, COMP-965)", () => {
  // Changed a drawing on purpose? Run `node scripts/snapshot-drawings.mjs` and commit the new fingerprints.
  const now = drawingHashes();
  assert.deepEqual(Object.keys(now).filter((n) => now[n] !== before[n]), [], "changed or new drawings");
  assert.deepEqual(Object.keys(before).filter((n) => !(n in now)), [], "missing drawings");
});
