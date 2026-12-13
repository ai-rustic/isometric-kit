/**
 * Zero-dependency Model Context Protocol (MCP) stdio server for
 * `@ai-rustic/isometric-kit`.
 *
 * Exposes catalog discovery, asset/pin inspection, scene schema lookup,
 * layout/electrical validation, and declarative SVG rendering as structured
 * MCP tools and resources over JSON-RPC 2.0 stdio transport.
 */

import { readFileSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { getAssetInfo, getCatalog, searchCatalog } from "../catalog/index.js";
import { buildDeclarativeScene, SCENE_SCHEMA } from "../declarative/index.js";

const PKG = JSON.parse(
  readFileSync(new URL("../../package.json", import.meta.url), "utf8"),
);

const SUPPORTED_PROTOCOL_VERSIONS = ["2025-06-18", "2025-03-26", "2024-11-05"];
const DEFAULT_PROTOCOL_VERSION = "2025-03-26";

/**
 * MCP tool definitions exposed by `@ai-rustic/isometric-kit`.
 */
export const MCP_TOOLS = Object.freeze([
  {
    name: "search_assets",
    description:
      "Search 960+ isometric assets across General, AWS, Azure, Google Cloud, Embedded Electronics, and Icons by keyword, pack, group, or pin name.",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Free-text search query (e.g. 'esp32', 'lambda', 'redis', 'ultrasonic'). Empty string lists assets matching filters.",
          default: "",
        },
        pack: {
          type: "string",
          enum: ["general", "aws", "azure", "gcp", "embedded", "icons"],
          description: "Optional pack filter.",
        },
        group: {
          type: "string",
          description: "Optional group slug filter (e.g. 'compute', 'boards', 'sensors', 'databases').",
        },
        pin: {
          type: "string",
          description: "Optional embedded pin name filter (e.g. 'SDA', '5V', 'GND', 'Trig').",
        },
        limit: {
          type: "integer",
          minimum: 1,
          maximum: 100,
          default: 20,
          description: "Maximum number of results to return (default 20, max 100).",
        },
      },
    },
  },
  {
    name: "inspect_asset",
    description:
      "Inspect an asset by catalog ID or exportName to get its exact tree-shakeable importPath, footprint (w x d x h), embedded pins (including under-board flags), and a ready-to-use JS snippet.",
    inputSchema: {
      type: "object",
      required: ["id"],
      properties: {
        id: {
          type: "string",
          description: "Catalog ID (e.g. 'embedded-boards-esp32', 'aws-compute-lambda') or exportName (e.g. 'embeddedEsp32').",
        },
      },
    },
  },
  {
    name: "list_packs",
    description:
      "List all available asset packs and their groups with asset counts for quick catalog discovery.",
    inputSchema: {
      type: "object",
      properties: {
        pack: {
          type: "string",
          enum: ["general", "aws", "azure", "gcp", "embedded", "icons"],
          description: "Optional pack filter to inspect groups within one pack.",
        },
      },
    },
  },
  {
    name: "get_scene_schema",
    description:
      "Return the JSON Schema (Draft 2020-12) for declarative isometric-kit scenes accepted by validate_scene and render_scene.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
  {
    name: "validate_scene",
    description:
      "Validate a declarative isometric scene JSON spec for unknown assets, bad pin IDs, 3D solid overlaps, label collisions, under-board wire layer mistakes, and optional electrical power-to-ground shorts.",
    inputSchema: {
      type: "object",
      required: ["scene"],
      properties: {
        scene: {
          type: "object",
          description: "Declarative IsometricKitScene JSON object (see get_scene_schema).",
        },
        checkElectrical: {
          type: "boolean",
          description: "Enable electrical sanity checks (power-to-ground shorts, self-loops).",
        },
      },
    },
  },
  {
    name: "render_scene",
    description:
      "Render a declarative IsometricKitScene JSON object into an isometric SVG. Optionally writes the SVG directly to outPath and always returns frame dimensions and validation results.",
    inputSchema: {
      type: "object",
      required: ["scene"],
      properties: {
        scene: {
          type: "object",
          description: "Declarative IsometricKitScene JSON object (see get_scene_schema).",
        },
        theme: {
          type: "string",
          enum: ["light", "dark", "tokens"],
          description: "Theme mode: 'light' or 'dark' for standalone static SVG, or 'tokens' for live CSS custom properties.",
        },
        outPath: {
          type: "string",
          description: "Optional file path to write the rendered SVG to. When omitted, the full SVG string is returned in the response.",
        },
      },
    },
  },
]);

/**
 * MCP resource definitions exposed by `@ai-rustic/isometric-kit`.
 */
export const MCP_RESOURCES = Object.freeze([
  {
    uri: "isometric://schema",
    name: "Declarative Scene JSON Schema",
    description: "Draft 2020-12 JSON Schema for declarative isometric-kit scenes.",
    mimeType: "application/schema+json",
  },
  {
    uri: "isometric://catalog/summary",
    name: "Asset Catalog Summary",
    description: "Asset counts broken down by pack and group across all 960+ isometric assets.",
    mimeType: "application/json",
  },
  {
    uri: "isometric://guide",
    name: "AI Agent Quick Guide",
    description: "Coordinate conventions, recommended workflow, and critical pitfalls for composing isometric diagrams.",
    mimeType: "text/markdown",
  },
]);

function summarizeCatalog(packFilter) {
  const all = getCatalog().filter((entry) => !packFilter || entry.pack === packFilter);
  /** @type {Record<string, { total: number, groups: Record<string, { name: string, count: number }> }>} */
  const packs = {};
  for (const entry of all) {
    if (!packs[entry.pack]) packs[entry.pack] = { total: 0, groups: {} };
    packs[entry.pack].total++;
    const g = packs[entry.pack].groups;
    if (!g[entry.group]) g[entry.group] = { name: entry.groupName, count: 0 };
    g[entry.group].count++;
  }
  return { package: PKG.name, version: PKG.version, total: all.length, packs };
}

function snippetFor(info) {
  if (info.pack === "icons") {
    const iconName = info.id.replace(/^icon-/, "");
    return `import { toSVG } from "@ai-rustic/isometric-kit/core";\nimport { pill } from "@ai-rustic/isometric-kit/general";\n\nconst svg = toSVG(pill({ at: [0, 0, 0], text: "${iconName}", icon: "${iconName}" }));`;
  }
  return `import { toSVG } from "@ai-rustic/isometric-kit/core";\nimport { ${info.exportName} } from "${info.importPath}";\n\nconst svg = toSVG(${info.exportName}({ x: 0, y: 0 }), { theme: "light" });`;
}

const AGENT_GUIDE = `# @ai-rustic/isometric-kit — Agent Quick Guide

## Coordinate Convention
- 30° isometric projection: \`+x\` down-right, \`+y\` down-left, \`+z\` up.
- Visible faces: \`top (+z)\`, \`left (+y)\`, \`right (+x)\`.
- Scale: \`1\` world unit ≈ \`1\` screen px (standard cloud/embedded footprint is \`56 × 56\`).

## Recommended Workflow
1. Call \`search_assets\` to find exact asset IDs (never guess export names or pin IDs).
2. Call \`inspect_asset\` to check footprint dimensions and pin names (note \`under: true\` pins).
3. Compose a declarative JSON scene using \`nextTo\` relative placement, \`zones\` with \`wrap\`, and \`links\` (\`kind: "arrow"\` or \`kind: "wire"\`).
4. Call \`validate_scene\` (with \`checkElectrical: true\` for circuits) until \`ok: true\` with no unintended warnings.
5. Call \`render_scene\` with \`theme: "light"\` or \`"dark"\` (and optional \`outPath\`).

## Pitfalls
- Embedded pins marked \`under: true\` lie beneath their board: declarative \`kind: "wire"\` and \`wirePins()\` automatically place those wires on \`layer: "ground"\`.
- Pass \`idPrefix\` in \`scene.options\` when deterministic SVG IDs are needed.
`;

/**
 * Execute an MCP tool call and return an MCP `CallToolResult`.
 *
 * @param {string} name
 * @param {Record<string, any>} [args]
 * @returns {Promise<{ content: Array<{ type: "text", text: string }>, isError?: boolean }>}
 */
export async function callMcpTool(name, args = {}) {
  const input = args && typeof args === "object" ? args : {};
  try {
    if (name === "search_assets") {
      const limit = Math.min(Math.max(Number(input.limit ?? 20) || 20, 1), 100);
      const results = searchCatalog(typeof input.query === "string" ? input.query : "", {
        pack: typeof input.pack === "string" ? input.pack : undefined,
        group: typeof input.group === "string" ? input.group : undefined,
        hasPin: typeof input.pin === "string" ? input.pin : undefined,
        limit,
      });
      return {
        content: [{ type: "text", text: JSON.stringify({ count: results.length, results }, null, 2) }],
      };
    }

    if (name === "inspect_asset") {
      const target = typeof input.id === "string" ? input.id.trim() : "";
      if (!target) throw new Error("Missing required parameter: id");
      const info = getAssetInfo(target);
      if (!info) {
        const similar = searchCatalog(target.replace(/[-_]/g, " "), { limit: 5 }).map((e) => e.id);
        throw new Error(`Asset "${target}" not found.${similar.length ? ` Similar: ${similar.join(", ")}` : ""}`);
      }
      return {
        content: [{ type: "text", text: JSON.stringify({ ...info, snippet: snippetFor(info) }, null, 2) }],
      };
    }

    if (name === "list_packs") {
      const pack = typeof input.pack === "string" ? input.pack : undefined;
      return {
        content: [{ type: "text", text: JSON.stringify(summarizeCatalog(pack), null, 2) }],
      };
    }

    if (name === "get_scene_schema") {
      return {
        content: [{ type: "text", text: JSON.stringify(SCENE_SCHEMA, null, 2) }],
      };
    }

    if (name === "validate_scene") {
      if (!input.scene || typeof input.scene !== "object") {
        throw new Error("Missing required parameter: scene (object)");
      }
      const spec = input.checkElectrical !== undefined
        ? { ...input.scene, options: { ...(input.scene.options ?? {}), checkElectrical: Boolean(input.checkElectrical) } }
        : input.scene;
      const res = buildDeclarativeScene(spec);
      return {
        content: [{
          type: "text",
          text: JSON.stringify({
            ok: res.validation.ok,
            width: res.width,
            height: res.height,
            errors: res.validation.errors,
            warnings: res.validation.warnings,
            stats: res.validation.stats,
          }, null, 2),
        }],
        ...(res.validation.ok ? {} : { isError: true }),
      };
    }

    if (name === "render_scene") {
      if (!input.scene || typeof input.scene !== "object") {
        throw new Error("Missing required parameter: scene (object)");
      }
      const themeOpt = input.theme === "tokens" ? null : typeof input.theme === "string" ? input.theme : undefined;
      const res = buildDeclarativeScene(
        input.scene,
        themeOpt !== undefined ? { theme: /** @type {any} */ (themeOpt) } : {},
      );
      const outPath = typeof input.outPath === "string" && input.outPath.trim() ? resolve(input.outPath.trim()) : null;
      if (outPath) {
        await mkdir(dirname(outPath), { recursive: true });
        await writeFile(outPath, res.svg, "utf8");
      }
      return {
        content: [{
          type: "text",
          text: JSON.stringify({
            ok: res.validation.ok,
            outPath,
            width: res.width,
            height: res.height,
            validation: res.validation,
            ...(outPath ? {} : { svg: res.svg }),
          }, null, 2),
        }],
        ...(res.validation.ok ? {} : { isError: true }),
      };
    }

    throw new Error(`Unknown tool "${name}".`);
  } catch (err) {
    return {
      isError: true,
      content: [{ type: "text", text: `Error: ${err instanceof Error ? err.message : String(err)}` }],
    };
  }
}

/**
 * Create a JSON-RPC 2.0 request handler for the MCP server.
 * Useful both for stdio transport and direct in-process testing.
 *
 * @returns {(msg: Record<string, any>) => Promise<Record<string, any> | null>}
 */
export function createMcpHandler() {
  return async function handleMessage(msg) {
    if (!msg || typeof msg !== "object" || msg.jsonrpc !== "2.0" || typeof msg.method !== "string") {
      return {
        jsonrpc: "2.0",
        id: msg?.id ?? null,
        error: { code: -32600, message: "Invalid JSON-RPC 2.0 request." },
      };
    }

    const isNotification = msg.id === undefined;
    const ok = (result) => (isNotification ? null : { jsonrpc: "2.0", id: msg.id, result });
    const fail = (code, message) => (isNotification ? null : { jsonrpc: "2.0", id: msg.id, error: { code, message } });

    const { method, params } = msg;

    if (method === "initialize") {
      const requested = typeof params?.protocolVersion === "string" ? params.protocolVersion : DEFAULT_PROTOCOL_VERSION;
      const protocolVersion = SUPPORTED_PROTOCOL_VERSIONS.includes(requested) ? requested : DEFAULT_PROTOCOL_VERSION;
      return ok({
        protocolVersion,
        capabilities: {
          tools: {},
          resources: {},
        },
        serverInfo: {
          name: PKG.name,
          version: PKG.version,
        },
      });
    }

    if (method === "notifications/initialized" || method === "notifications/cancelled") {
      return null;
    }

    if (method === "ping") {
      return ok({});
    }

    if (method === "tools/list") {
      return ok({ tools: MCP_TOOLS });
    }

    if (method === "tools/call") {
      if (typeof params?.name !== "string") return fail(-32602, "tools/call requires params.name");
      return ok(await callMcpTool(params.name, params.arguments));
    }

    if (method === "resources/list") {
      return ok({ resources: MCP_RESOURCES });
    }

    if (method === "resources/read") {
      const uri = typeof params?.uri === "string" ? params.uri : "";
      if (uri === "isometric://schema") {
        return ok({
          contents: [{ uri, mimeType: "application/schema+json", text: JSON.stringify(SCENE_SCHEMA, null, 2) }],
        });
      }
      if (uri === "isometric://catalog/summary") {
        return ok({
          contents: [{ uri, mimeType: "application/json", text: JSON.stringify(summarizeCatalog(), null, 2) }],
        });
      }
      if (uri === "isometric://guide") {
        return ok({
          contents: [{ uri, mimeType: "text/markdown", text: AGENT_GUIDE }],
        });
      }
      return fail(-32602, `Unknown resource URI: ${uri}`);
    }

    return fail(-32601, `Method not found: ${method}`);
  };
}

/**
 * Start the MCP server on the given streams (defaults to process.stdin / process.stdout).
 * Supports newline-delimited JSON-RPC messages (standard MCP stdio transport).
 *
 * @param {{ input?: NodeJS.ReadableStream, output?: NodeJS.WritableStream }} [io]
 * @returns {Promise<void>}
 */
export function startMcpServer(io = {}) {
  const input = io.input ?? process.stdin;
  const output = io.output ?? process.stdout;
  const handle = createMcpHandler();

  return new Promise((resolveDone) => {
    let buffer = "";
    let pending = Promise.resolve();

    const processLine = (line) => {
      const trimmed = line.trim();
      if (!trimmed) return;
      pending = pending.then(async () => {
        let msg;
        try {
          msg = JSON.parse(trimmed);
        } catch {
          output.write(JSON.stringify({
            jsonrpc: "2.0",
            id: null,
            error: { code: -32700, message: "Parse error: invalid JSON." },
          }) + "\n");
          return;
        }
        const reply = await handle(msg);
        if (reply) output.write(JSON.stringify(reply) + "\n");
      });
    };

    input.setEncoding("utf8");
    input.on("data", (chunk) => {
      buffer += chunk;
      let idx;
      while ((idx = buffer.indexOf("\n")) !== -1) {
        const line = buffer.slice(0, idx);
        buffer = buffer.slice(idx + 1);
        processLine(line);
      }
    });

    input.on("end", () => {
      if (buffer.trim()) processLine(buffer);
      pending.finally(() => resolveDone());
    });
  });
}
