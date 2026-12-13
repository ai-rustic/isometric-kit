// Cross-platform test runner compatible with Node >= 18 (Node 20 does not
// expand quoted globs in `node --test "test/*.test.js"`).
import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const testDir = join(root, "test");
const files = readdirSync(testDir)
  .filter((name) => name.endsWith(".test.js"))
  .sort()
  .map((name) => join(testDir, name));

const result = spawnSync(
  process.execPath,
  ["--test", ...process.argv.slice(2), ...files],
  { stdio: "inherit" },
);

process.exit(result.status ?? 1);
