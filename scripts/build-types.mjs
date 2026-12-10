// Emits TypeScript declaration files (.d.ts) from src/**/*.js into dist/types/.
import { execFileSync } from "node:child_process";
import { rmSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = resolve(root, "dist/types");
const require = createRequire(import.meta.url);
const tsPkgDir = dirname(require.resolve("typescript/package.json"));
const tsc = resolve(tsPkgDir, "bin/tsc");

rmSync(outDir, { recursive: true, force: true });
execFileSync(process.execPath, [tsc, "-p", resolve(root, "tsconfig.json")], { stdio: "inherit" });
