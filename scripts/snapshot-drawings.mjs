// Writes the fingerprint (SHA-256) of every base, AWS, Azure, Google Cloud and Embedded drawing to
// test/fixtures/drawing-hashes.json. test/drawing-hashes.test.js compares
// against it, so a refactor cannot change an existing drawing by accident.
//
//   node scripts/snapshot-drawings.mjs      run only when a drawing is meant to change
import { writeFileSync } from "node:fs";
import { drawingHashes } from "../test/helpers/drawing-hashes.js";

const out = new URL("../test/fixtures/drawing-hashes.json", import.meta.url);
const hashes = drawingHashes();
writeFileSync(out, JSON.stringify(hashes, null, 1) + "\n");
console.log(`Wrote ${Object.keys(hashes).length} fingerprints`);
