# AGENTS.md — Guide for AI Coding Agents

This file gives coding agents the shortest reliable path to **discover**, **compose**, **validate**, and **extend** `@ai-rustic/isometric-kit`.

## 1. Mental Model & Coordinate Convention

- **30° isometric projection** (`src/core/projection.js`):
  - `+x`: down-right on screen
  - `+y`: down-left on screen
  - `+z`: straight up
  - Visible box faces: `top` (`+z`), `left` (`+y`, front-left), `right` (`+x`, front-right).
  - Scale: `1` world unit ≈ `1` screen px. Standard cloud/embedded footprint is `56 × 56` (`SPAN = 56`).
- **Themes**:
  - Live SVGs (`theme: null`, default) emit `--iso-*` CSS custom properties with light fallbacks. Inject `themeCSS()` once; switch dark mode with `data-iso-theme="dark"`.
  - Static SVGs (`theme: "light"` or `"dark"`) emit plain hex colors and strict XML valid for `<img>` and vector editors.
- **Embedded (`@ai-rustic/isometric-kit/embedded`)**: 66 components across 8 groups, `pinAt()`, `breadboardHole(bb, "E12")`, multi-point `wire({ via })`, `wirePins()` (auto wire color + under-board `layer: "ground"`), and `pinLabel()`.

## 2. Fast Discovery (Do Not Guess Export Names or Pin IDs)

Use the CLI or catalog API before writing code:

```bash
# Search 940+ assets across general, aws, azure, gcp, embedded, icons
npx isometric-kit search "esp32" --json
npx isometric-kit search "redis" --pack aws --json
npx isometric-kit search "" --pack embedded --pin SDA --json

# Inspect exact exportName, tree-shakeable importPath, footprint, and pins
npx isometric-kit inspect embedded-boards-esp32 --json
npx isometric-kit inspect aws-compute-lambda --json
```

Or programmatically via `@ai-rustic/isometric-kit/catalog`:

```js
import { searchCatalog, getAssetInfo } from "@ai-rustic/isometric-kit/catalog";
const hits = searchCatalog("ultrasonic", { pack: "embedded" });
const esp = getAssetInfo("embedded-boards-esp32"); // { exportName, importPath, footprint, pins }
```

A pre-generated static manifest also lives at `dist/catalog.json` (`@ai-rustic/isometric-kit/catalog.json`, built via `npm run build:catalog`).

## 3. Preferred Composition Workflow (Avoid Manual 3D Math)

### Option A — Declarative JSON + CLI (lowest error rate for agents)

Print the JSON Schema with `npx isometric-kit schema`, then render and validate in one command:

```bash
npx isometric-kit render diagram.json -o diagram.svg --theme light --validate
npx isometric-kit validate diagram.json --json
npx isometric-kit mcp   # zero-dependency stdio MCP server (search_assets, inspect_asset, validate_scene, render_scene)
```

### Option B — Tree-shakeable JS + Semantic Layout Helpers

Prefer subpath imports + `@ai-rustic/isometric-kit/layout` over manual coordinates and the root barrel:

```js
import { toSVG, validateScene } from "@ai-rustic/isometric-kit/core";
import { placeNextTo, connect, wirePins, labelFor, zoneAround } from "@ai-rustic/isometric-kit/layout";
import { embeddedEsp32 } from "@ai-rustic/isometric-kit/embedded/boards";
import { embeddedUltrasonicSensor } from "@ai-rustic/isometric-kit/embedded/sensors";

const board = embeddedEsp32({ x: 0, y: 0, id: "esp32" });
const sensor = placeNextTo(board, embeddedUltrasonicSensor, { direction: "+x", gap: 48, props: { id: "hcsr04" } });
const items = [
  zoneAround([board, sensor], { label: "EDGE NODE", tone: "teal" }),
  board,
  sensor,
  wirePins(board, "5V", sensor, "Vcc", { tone: "red" }),      // auto layer: "ground" if pin is `under: true`
  wirePins(board, "IO5", sensor, "Trig", { tone: "blue" }),
  labelFor(board, "ESP32"),
  labelFor(sensor, "HC-SR04"),
];

const report = validateScene(items); // fast (<5ms), catches solid-overlap, label-overlap, wire-over-under-pin
const svg = toSVG(items, { theme: "light", grid: true, background: true, idPrefix: "edge-node" });
```

## 4. Critical Rules & Pitfalls

1. **Under-board pins & electrical sanity**: Embedded pins with `under: true` sit beneath their board. Use `wirePins()` (auto-selects `layer: "ground"` and standard red/charcoal/blue cable colors) or explicitly pass `layer: "ground"` to `wire()`. Pass `{ checkElectrical: true }` to `validateScene()` to catch direct power-to-ground shorts. Use `wire({ via: [[x, y, z], ...] })` for clean multi-segment wire routing and `breadboardHole(bb, "E12")` to plug into breadboards.
2. **Step scenes (`steps`, `track`, `bob`)**: Supported on all General, AWS, Azure, GCP, and Embedded items. Pass `idPrefix` explicitly when generating deterministic SVGs for tests/snapshots.
3. **Missing an asset?** Install the companion drawing skills from `ai-rustic/isometric-skills` (`npx skills add ai-rustic/isometric-skills --skill "*"`).

## 5. Repository Contributor Verification

Before concluding any change in this repository, run:

```bash
npm run build:types    # regenerate dist/types/**/*.d.ts (required by test/exports.test.js)
npm run build:catalog  # regenerate dist/catalog.json
npm test               # unit, XML validity, public-api, drawing-hash, and CLI tests
npm run check:browser  # headless Chrome visual, pin-visibility, and showcase audit
```

**Invariants enforced by tests:**
- `test/drawing-hashes.test.js`: Existing default asset drawings must not change unexpectedly (run `node scripts/snapshot-drawings.mjs` only for intentional visual updates).
- `test/public-api.test.js`: Never remove existing exports, change default AWS/Azure/GCP `.meta` / item keys, or mutate `themeCSS()`.
- `test/exports.test.js`: Every entry in `package.json#exports` (except raw `.json` exports like `./package.json` and `./catalog.json`) must declare `{ "types": "./dist/types/....d.ts", "default": "./src/....js" }` in that exact order, CLI bins must use LF line endings, and domain packs must not leak cross-pack catalogs.
