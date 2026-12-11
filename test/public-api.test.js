import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { publicApi } from "./helpers/public-api.js";

// Recorded on main before the Embedded pack (COMP-965). New exports are fine; a missing one breaks users.
const before = JSON.parse(readFileSync(new URL("./fixtures/public-api.json", import.meta.url), "utf8"));

test("existing exports, catalog keys and theme tokens stay as recorded (COMP-965)", async () => {
  const now = await publicApi();
  for (const [path, names] of Object.entries(before.exports)) {
    assert.deepEqual(names.filter((n) => !now.exports[path]?.includes(n)), [], `${path}: missing exports`);
  }
  assert.deepEqual(now.keys, before.keys);
  assert.equal(now.themeCSS, before.themeCSS);
});
