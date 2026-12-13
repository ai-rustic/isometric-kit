# @ai-rustic/isometric-kit

Procedural 30° isometric SVG asset library for visual explainers and architecture diagrams: rounded solids with crisp thin ink outlines, pastel materials, warm cream paper ground, pill labels, characters on circular pedestals, cloud architecture illustrations for AWS (30 groups), Azure (19 groups), and Google Cloud (19 groups), and 66 electronic components across 8 groups (boards, sensors, actuators, displays, connectivity, power, basic components, and interfaces) whose pins you can wire together. Supports both light and dark themes.

Written in pure JavaScript (ES modules) with `0` runtime dependencies and bundled TypeScript declarations (`.d.ts`) for every subpath export. Runs in both browsers and Node.js (`>= 18`).

## Installation

```bash
npm install @ai-rustic/isometric-kit
```

## Using with AI Coding Agents (Skills, CLI & MCP)

Give Claude Code, Cursor, Codex, Antigravity, Windsurf, or Claude Desktop structured access to all 960+ assets, pin maps, layout validation, and declarative SVG rendering:

- **Agent Skills + Plugin (recommended for coding agents)**: install [`ai-rustic/isometric-skills`](https://github.com/ai-rustic/isometric-skills) to add the `isometric-diagram` workflow skill (plus custom-asset drawing and browser verification) and auto-register the MCP server in Claude Code:

  ```bash
  # Universal (Claude Code, Codex, Cursor, Copilot, Antigravity, Gemini CLI, OpenCode)
  npx skills add ai-rustic/isometric-skills --skill "*"
  ```

- **MCP Server (Claude Desktop, Cursor, Claude Code, VS Code, Antigravity)**: zero-dependency stdio MCP server exposing `search_assets`, `inspect_asset`, `list_packs`, `get_scene_schema`, `validate_scene`, and `render_scene`:

  ```json
  {
    "mcpServers": {
      "isometric-kit": {
        "command": "npx",
        "args": ["-y", "@ai-rustic/isometric-kit", "mcp"]
      }
    }
  }
  ```

  Or in Claude Code: `claude mcp add isometric-kit -- npx -y @ai-rustic/isometric-kit mcp`

- **CLI (`--json`)**: works immediately with any shell-capable agent via `npx @ai-rustic/isometric-kit search|inspect|schema|validate|render|catalog`. See [AGENTS.md](https://github.com/ai-rustic/isometric-kit/blob/main/AGENTS.md) and [llms.txt](https://github.com/ai-rustic/isometric-kit/blob/main/llms.txt).

## Usage

```js
import { toSVG, serverRack, bank, character, pill, arrow, themeCSS } from "@ai-rustic/isometric-kit";

// Single asset: each factory returns a scene item; toSVG renders it to an SVG string.
const svg = toSVG(serverRack());

// Composing a scene: depth sorting and frame bounds are calculated automatically.
const scene = toSVG([
  character({ preset: "user", x: 0, y: 120 }),
  serverRack({ x: 90, y: 40 }),
  bank({ x: 200, y: -20 }),
  arrow({ from: [0, 120, 30], to: [109, 74, 50], lift: 10 }),
  pill({ at: [0, 120, 0], offset: [0, 26], text: "user", icon: "user" }),
], { grid: true, background: true });

// Live SVGs use --iso-* CSS custom properties. Inject the theme stylesheet once:
document.head.insertAdjacentHTML("beforeend", `<style>${themeCSS()}</style>`);
// Dark theme: set data-iso-theme="dark" on an ancestor element.
```

Static SVG export (plain hex colors, no CSS required): `toSVG(item, { theme: "light" | "dark" })`.

AWS service assets: every service is a factory function returning a scene item just like the base assets. Drawings carry no labels; add `pill(...)` when needed.

```js
import { toSVG, awsEc2, awsLambda, AWS_CATALOG, awsAssetSVG } from "@ai-rustic/isometric-kit";

const svg = toSVG([awsEc2({ x: 0, y: 0 }), awsLambda({ x: 120, y: 0 })]);
awsLambda.meta; // { id, name: "AWS Lambda", desc, group: "compute", refersTo }
```

Azure service assets follow the same API. Services with the same role as an AWS service reuse the AWS drawing; `meta.source` records the original drawing.

```js
import { toSVG, azureFunctions, azureCosmosDb, AZURE_CATALOG, azureAssetSVG } from "@ai-rustic/isometric-kit";

const svg = toSVG([azureFunctions({ x: 0, y: 0 }), azureCosmosDb({ x: 120, y: 0 })]);
azureFunctions.meta; // { id, name: "Azure Functions", desc, descEn, group: "compute", refersTo, source: { level: "reuse", from: "aws/compute/lambda", name: "AWS Lambda" } }
```

Google Cloud service assets work the same way. Services with the same role reuse an AWS or Azure drawing.

```js
import { toSVG, gcpCloudRun, gcpModelGarden, GCP_CATALOG, gcpAssetSVG } from "@ai-rustic/isometric-kit";

const svg = toSVG([gcpCloudRun({ x: 0, y: 0 }), gcpModelGarden({ x: 120, y: 0 })]);
gcpCloudRun.meta.source; // { level: "reuse", from: "aws/compute/app-runner", name: "AWS App Runner" }
```

Embedded components list their key pins. `pinAt(item, id)` gives the world point of a pin, so a wire ends exactly on it. `wire()` links two pins; the dashed `arrow()` shows which way data flows.

```js
import { toSVG, embeddedUltrasonicSensor, embeddedEsp32, cloud, wire, arrow, pinAt } from "@ai-rustic/isometric-kit";

const board = embeddedEsp32({ x: 0, y: 0 });
const sensor = embeddedUltrasonicSensor({ x: 96, y: -6 });

const svg = toSVG([
  board,
  sensor,
  cloud({ x: -18, y: -118 }),
  wire({ from: pinAt(board, "5V"), to: pinAt(sensor, "Vcc"), tone: "red", lift: -14 }),
  wire({ from: pinAt(board, "IO5"), to: pinAt(sensor, "Trig"), tone: "blue", lift: -6 }),
  wire({ from: pinAt(board, "IO18"), to: pinAt(sensor, "Echo"), tone: "yellow", lift: 1 }),
  wire({ from: pinAt(board, "GND2"), to: pinAt(sensor, "GND"), tone: "purple", lift: 2 }),
  arrow({ from: [28, 2, 22], to: [22, -62, 22], lift: 10, gap: 6, layer: "overlay" }),
], { grid: true, background: true });

embeddedEsp32.meta.pins; // [{ id: "3V3", kind: "power", at: [x, y, z], under: true }, ...]
```

Jumper wires come in three types: `ends: "male-female"`, `"male-male"` and `"female-female"` (default), and support multi-point routing via `via: [[x, y, z], ...]`. Use `breadboardHole(bb, "E12")` (or `"top+5"`, `"bot-10"`) to plug wires directly into breadboard holes, `wirePins(a, pinA, b, pinB)` for automatic under-board grounding and standard wire colors, and `pinLabel(item, pinId)` for compact pin callouts. A pin with `under: true` lies below its own board; give a wire to it `layer: "ground"`. Pin data supports illustration; it is not a wiring reference. Pass `{ checkElectrical: true }` to `validateScene()` for optional power-to-ground short warnings.

To add a new group or service, see [docs/flows/aws-service-assets.md](https://github.com/ai-rustic/isometric-kit/blob/main/docs/flows/aws-service-assets.md), [docs/flows/azure-service-assets.md](https://github.com/ai-rustic/isometric-kit/blob/main/docs/flows/azure-service-assets.md), [docs/flows/gcp-service-assets.md](https://github.com/ai-rustic/isometric-kit/blob/main/docs/flows/gcp-service-assets.md), and [docs/flows/embedded-component-assets.md](https://github.com/ai-rustic/isometric-kit/blob/main/docs/flows/embedded-component-assets.md). The last one also explains how to add another domain.

> **Trademarks.** Amazon Web Services, AWS, and AWS service names are trademarks of Amazon.com, Inc. or its affiliates. Microsoft, Azure, and the names of Microsoft products and services are trademarks of the Microsoft group of companies. Google, Google Cloud, and the names of Google products and services are trademarks of Google LLC. Arduino is a trademark of Arduino S.r.l. Raspberry Pi is a trademark of Raspberry Pi Ltd. Espressif, ESP32 and ESP8266 are names or trademarks of Espressif Systems (Shanghai) Co., Ltd. STM32 is a name or trademark of STMicroelectronics or its affiliates. All other third-party product names, services, and trademarks (such as Red Hat, Oracle, GitHub, VMware, NetApp, SAP, Apache, Grafana, Prometheus, Kubernetes, etc.) are the property of their respective owners. The assets in this repository are original procedural illustrations depicting functionality and contain no official vendor icons or logos. This project is not affiliated with or endorsed by Amazon, Microsoft, Google, Arduino, Raspberry Pi, Espressif, STMicroelectronics, or any trademark owner mentioned.

Multi-step interactive scene with Prev/Next controls (English by default, customizable via `labels`):

```js
import { mountStepScene, secureMessageEn } from "@ai-rustic/isometric-kit/scenes";

mountStepScene(document.querySelector("#demo"), secureMessageEn, {
  labels: { prev: "← Prev", next: "Next →" },
});
```

## Layout helpers & scene validation

Instead of calculating 3D coordinates by hand, use `@ai-rustic/isometric-kit/layout` and `validateScene()` from `@ai-rustic/isometric-kit/core`:

```js
import { toSVG, validateScene } from "@ai-rustic/isometric-kit/core";
import { placeNextTo, connect, wirePins, labelFor, zoneAround } from "@ai-rustic/isometric-kit/layout";
import { embeddedEsp32 } from "@ai-rustic/isometric-kit/embedded/boards";
import { embeddedUltrasonicSensor } from "@ai-rustic/isometric-kit/embedded/sensors";

const board = embeddedEsp32({ x: 0, y: 0, id: "esp32" });
const sensor = placeNextTo(board, embeddedUltrasonicSensor, { direction: "+x", gap: 48, props: { id: "sensor" } });
const items = [
  zoneAround([board, sensor], { label: "EDGE NODE", tone: "teal" }),
  board,
  sensor,
  wirePins(board, "5V", sensor, "Vcc", { tone: "red" }), // auto-selects layer: "ground" for `under: true` pins
  wirePins(board, "IO5", sensor, "Trig", { tone: "blue" }),
  labelFor(board, "ESP32"),
  labelFor(sensor, "HC-SR04"),
];

const report = validateScene(items); // checks 3D solid overlap, label overlap, under-board wire layers
const svg = toSVG(items, { theme: "light", grid: true, background: true });
```

## CLI & Declarative JSON scenes (DX & AI Agents)

Search 940+ assets, inspect exact export names/pins, validate layouts, or render declarative JSON scenes from the terminal:

```bash
npx isometric-kit search "esp32" --json
npx isometric-kit inspect embedded-boards-esp32 --json
npx isometric-kit schema
npx isometric-kit render diagram.json -o diagram.svg --theme light --validate
npx isometric-kit validate diagram.json --json
```

See [AGENTS.md](https://github.com/ai-rustic/isometric-kit/blob/main/AGENTS.md) and [llms.txt](https://github.com/ai-rustic/isometric-kit/blob/main/llms.txt) for AI coding agent integration guides.

## Subpath exports (tree-shakeable imports)

Instead of importing the full package (all 425 AWS services, 188 Azure services, 225 Google Cloud services, and 66 Embedded components), import only what you need:

| Import path | Contents |
|---|---|
| `@ai-rustic/isometric-kit` | Full library (core + General assets + AWS + Azure + Google Cloud + Embedded + scenes) |
| `@ai-rustic/isometric-kit/core` | Drawing core only: projection, shapes, palette, scene builder, `validateScene` |
| `@ai-rustic/isometric-kit/layout` | Semantic layout & connection helpers: `anchor`, `placeNextTo`, `rowLayout`, `gridLayout`, `connect`, `wirePins`, `pinLabel`, `labelFor`, `zoneAround` |
| `@ai-rustic/isometric-kit/catalog` | Unified searchable manifest across all packs (`getCatalog`, `searchCatalog`, `getAssetInfo`, `resolveAsset`, `importPathFor`) |
| `@ai-rustic/isometric-kit/catalog.json` | Pre-generated static JSON asset & pin manifest (`dist/catalog.json`) |
| `@ai-rustic/isometric-kit/declarative` | Declarative JSON scene renderer & schema (`SCENE_SCHEMA`, `buildDeclarativeScene`, `renderDeclarativeSVG`) |
| `@ai-rustic/isometric-kit/mcp` | Zero-dependency MCP stdio server (`createMcpHandler`, `startMcpServer`, `MCP_TOOLS`, `MCP_RESOURCES`) |
| `@ai-rustic/isometric-kit/general` | General vendor-neutral assets only (servers, networking, data, clients, characters, security, zones, annotations; no cloud provider packs loaded) |
| `@ai-rustic/isometric-kit/assets/base` | Alias of `@ai-rustic/isometric-kit/general` |
| `@ai-rustic/isometric-kit/assets` | All assets (General + AWS + Azure + Google Cloud + Embedded) |
| `@ai-rustic/isometric-kit/aws` | All 30 AWS service groups |
| `@ai-rustic/isometric-kit/aws/groups` | `AWS_GROUPS` list and `awsGroup` lookup |
| `@ai-rustic/isometric-kit/aws/<group>` | Single AWS service group (e.g., `compute`, `networking`, `developer-tools`, …) |
| `@ai-rustic/isometric-kit/azure` | All 19 Azure service groups |
| `@ai-rustic/isometric-kit/azure/groups` | `AZURE_GROUPS` list and `azureGroup` lookup |
| `@ai-rustic/isometric-kit/azure/<group>` | Single Azure service group (e.g., `compute`, `identity`, `devops`, …) |
| `@ai-rustic/isometric-kit/gcp` | All 19 Google Cloud service groups |
| `@ai-rustic/isometric-kit/gcp/groups` | `GCP_GROUPS` list and `gcpGroup` lookup |
| `@ai-rustic/isometric-kit/gcp/<group>` | Single Google Cloud service group (e.g., `compute`, `serverless`, `data-analytics`, …) |
| `@ai-rustic/isometric-kit/embedded` | All 8 Embedded component groups, `pinAt`, and `breadboardHole` |
| `@ai-rustic/isometric-kit/embedded/groups` | `EMBEDDED_GROUPS` list and `embeddedGroup` lookup |
| `@ai-rustic/isometric-kit/embedded/<group>` | Single Embedded group (e.g., `boards`, `sensors`, `displays-controls`, `interfaces`, …) |
| `@ai-rustic/isometric-kit/scenes` | Step scene player (`mountStepScene`, `stepSVG`, `secureMessage`, `secureMessageEn`) |

Example importing only the core engine and the AWS Compute group:

```js
import { toSVG } from "@ai-rustic/isometric-kit/core";
import { awsEc2, awsLambda } from "@ai-rustic/isometric-kit/aws/compute";

const svg = toSVG([awsEc2({ x: 0, y: 0 }), awsLambda({ x: 120, y: 0 })], { theme: "light" });
```

## TypeScript

Type declarations (`.d.ts`) are emitted from JSDoc annotations in `src/` into `dist/types/` via `npm run build:types` (and run automatically on `prepack` and `prepublishOnly`). Every entry point in `package.json#exports` includes matching `"types"` declarations.

## Local development

```bash
npm install            # installs dev tools (playwright-core, typescript)
npm run build:types    # emit TypeScript declarations into dist/types/
npm run build:catalog  # emit static asset manifest into dist/catalog.json
npm test               # run core, SVG export, layout, catalog, CLI, and subpath export tests
npm run preview        # start showcase server at http://127.0.0.1:5178/
npm run export:svg     # write static .svg files to dist/svg/<theme>/
npm run check:browser  # run headless Chrome verification; screenshots saved to artifacts/
```

## Project structure

| Directory | Contents |
|---|---|
| `src/core` | 30° projection, palette and themes, rounded boxes, cylinders, polyhedra, spheres, ground shadows, face transforms, depth sorting, scene builder |
| `src/assets` | General assets (`general.js` / `base.js`): servers, containers, cloud, bank, gateway, firewall, DNS, CDN, database, storage, cache, queue, monitor, laptop, browser, mobile, terminal, characters (4 presets), envelopes, packets, padlocks, key, shield, file, floor zones, pill labels, step badges, dashed arrows, jumper wires, and 22 line icons |
| `src/assets/aws` | AWS service assets: custom procedural illustrations by function, 30-group palette, one file per group |
| `src/assets/azure` | Azure service assets: reuses AWS drawings for equivalent roles, one file per group |
| `src/assets/gcp` | Google Cloud service assets: reuses AWS or Azure drawings for equivalent roles, one file per group |
| `src/assets/embedded` | Embedded components: boards, sensors, actuators, displays, radios, power and basic parts with pin data, one file per group |
| `src/assets/shared` | Shared geometry primitives, pin layouts, and the pack declaration kit used across packs |
| `src/scenes` | Multi-step scene player and the sample "secure message" scene |
| `preview/fonts` | Self-hosted JetBrains Mono font files for the local showcase |
| `scripts` | Type declaration build, SVG exporter, contact sheets for drawing reviews, local preview server, headless browser checks |
| `test` | Unit, regression, XML validity, and export tests (`node --test`) |
| `docs/flows` | Workflow and architecture documentation |

## Missing an asset?

The [isometric-skills](https://github.com/ai-rustic/isometric-skills) repository teaches an AI coding agent to draw new isometric objects in the same style and to check them in a browser. In Claude Code, run these commands one at a time:

```text
/plugin marketplace add ai-rustic/isometric-skills
/plugin install isometric-skills@isometric-skills
```

For Codex, Cursor, GitHub Copilot, Antigravity, OpenCode and other agents, run this in your project folder and pick your agent (needs Node 22.20 or later):

```bash
npx skills add ai-rustic/isometric-skills --skill "*"
```

## Coordinate convention

- `+x` points down-right, `+y` points down-left, `+z` points up.
- The viewer sees the top face, left face (`+y`), and right face (`+x`).
- One world unit is approximately one screen pixel.

## Limitations

- Static SVG exports do not embed font binaries. Systems without JetBrains Mono fall back to another monospace font.
- Depth sorting operates on item bounding boxes. Two items with intersecting bounding boxes fall back to center ordering, which may misorder rare overlap cases.

## License

Released under the **MIT** license — see [LICENSE](https://github.com/ai-rustic/isometric-kit/blob/main/LICENSE).

Third-party license notices: see [THIRD_PARTY_NOTICES.md](https://github.com/ai-rustic/isometric-kit/blob/main/THIRD_PARTY_NOTICES.md) (`hairline`, `ai-iso-skill`, `anatomy` — MIT; JetBrains Mono — SIL OFL 1.1).
