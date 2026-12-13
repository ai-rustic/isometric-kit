#!/usr/bin/env node
/**
 * CLI for @ai-rustic/isometric-kit — built for fast developer workflows and
 * AI coding agents (search, inspect, validate, render, schema, catalog).
 *
 * Usage:
 *   isometric-kit search <query> [--pack <p>] [--group <g>] [--pin <id>] [--limit <n>] [--json]
 *   isometric-kit inspect <id-or-export> [--json]
 *   isometric-kit render <scene.json|-> [-o <out.svg>] [--theme light|dark|tokens] [--validate] [--json]
 *   isometric-kit validate <scene.json|-> [--json]
 *   isometric-kit schema
 *   isometric-kit catalog [--pack <p>] [--json]
 *   isometric-kit mcp
 */

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { getAssetInfo, getCatalog, searchCatalog } from "../src/catalog/index.js";
import { buildDeclarativeScene, SCENE_SCHEMA } from "../src/declarative/index.js";
import { startMcpServer } from "../src/mcp/index.js";

const argv = process.argv.slice(2);
const cmd = argv[0];

function parseFlags(args) {
  const flags = {};
  const pos = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "-") {
      pos.push(a);
    } else if (a.startsWith("--")) {
      const k = a.slice(2);
      const next = args[i + 1];
      if (!next || next.startsWith("-")) {
        flags[k] = true;
      } else {
        flags[k] = next;
        i++;
      }
    } else if (a === "-o" && args[i + 1]) {
      flags.out = args[++i];
    } else {
      pos.push(a);
    }
  }
  return { flags, pos };
}

async function readJsonInput(filePath) {
  if (!filePath || filePath === "-") {
    const chunks = [];
    for await (const chunk of process.stdin) chunks.push(chunk);
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  }
  return JSON.parse(await readFile(filePath, "utf8"));
}

function usage() {
  console.log(`@ai-rustic/isometric-kit CLI

Commands:
  search <query>     Search 940+ assets by name, keyword, pack, group, or pin
                     Flags: --pack <general|aws|azure|gcp|embedded|icons> --group <g> --pin <id> --limit <n> --json
  inspect <id>       Show exact exportName, subpath import, footprint, pins, and JS snippet
                     Flags: --json
  render <file|->    Render a declarative JSON scene to SVG
                     Flags: -o/--out <file.svg> --theme <light|dark|tokens> --validate --json
  validate <file|->  Validate a declarative JSON scene for overlaps, bad pins, or errors
                     Flags: --json
  schema             Print the JSON Schema for declarative scenes
  catalog            List catalog summary or full entries (--pack <p> --json)
  mcp                Start the stdio MCP (Model Context Protocol) server for AI clients
`);
}

if (!cmd || cmd === "-h" || cmd === "--help" || cmd === "help") {
  usage();
  process.exit(0);
}

const { flags, pos } = parseFlags(argv.slice(1));

try {
  if (cmd === "search") {
    const query = pos.join(" ");
    const results = searchCatalog(query, {
      pack: typeof flags.pack === "string" ? flags.pack : undefined,
      group: typeof flags.group === "string" ? flags.group : undefined,
      hasPin: typeof flags.pin === "string" ? flags.pin : undefined,
      limit: flags.limit != null ? Number(flags.limit) : 20,
    });
    if (flags.json) {
      console.log(JSON.stringify(results, null, 2));
    } else if (!results.length) {
      console.log(`No assets matched "${query}".`);
    } else {
      for (const r of results) {
        const pinTag = r.pins?.length ? ` [${r.pins.length} pins]` : "";
        console.log(`${r.id.padEnd(38)} ${r.exportName.padEnd(28)} ${r.importPath}${pinTag}`);
        console.log(`  ${r.name} — ${r.desc}`);
      }
      console.log(`\n${results.length} result(s). Use "isometric-kit inspect <id>" for full details.`);
    }
  } else if (cmd === "inspect") {
    const target = pos[0];
    if (!target) throw new Error("Provide an asset id or exportName: isometric-kit inspect <id>");
    const info = getAssetInfo(target);
    if (!info) {
      const suggestions = searchCatalog(target.replace(/[-_]/g, " "), { limit: 5 }).map((e) => e.id);
      throw new Error(`Asset "${target}" not found.${suggestions.length ? ` Similar: ${suggestions.join(", ")}` : ""}`);
    }
    const snippet = info.pack === "icons"
      ? `import { toSVG } from "@ai-rustic/isometric-kit/core";\nimport { pill } from "@ai-rustic/isometric-kit/general";\n\nconst svg = toSVG(pill({ at: [0, 0, 0], text: "${info.id.replace(/^icon-/, "")}", icon: "${info.id.replace(/^icon-/, "")}" }));`
      : `import { toSVG } from "@ai-rustic/isometric-kit/core";\nimport { ${info.exportName} } from "${info.importPath}";\n\nconst svg = toSVG(${info.exportName}({ x: 0, y: 0 }), { theme: "light" });`;
    if (flags.json) {
      console.log(JSON.stringify({ ...info, snippet }, null, 2));
    } else {
      console.log(`${info.name} (${info.id})`);
      console.log(`  Description: ${info.desc}`);
      console.log(`  Pack / Group: ${info.pack} / ${info.group} (${info.groupName})`);
      console.log(`  Export:      ${info.exportName}`);
      console.log(`  Import:      ${info.importPath}`);
      if (info.footprint) console.log(`  Footprint:   ${info.footprint.w} × ${info.footprint.d} × ${info.footprint.h} (w × d × h)`);
      if (info.part) console.log(`  Ref part:    ${info.part}`);
      if (info.pins?.length) {
        console.log(`  Pins (${info.pins.length}):`);
        for (const p of info.pins) {
          console.log(`    - ${p.id.padEnd(10)} ${p.kind.padEnd(8)} at=[${p.at.join(", ")}]${p.under ? " (under board -> use layer: \"ground\")" : ""}`);
        }
      }
      console.log(`\nSnippet:\n${snippet}`);
    }
  } else if (cmd === "render" || cmd === "validate") {
    const file = pos[0];
    if (!file) throw new Error(`Provide a scene JSON file or "-": isometric-kit ${cmd} <scene.json|->`);
    const spec = await readJsonInput(file);
    const themeOpt = flags.theme === "tokens" ? null : typeof flags.theme === "string" ? flags.theme : undefined;
    const res = buildDeclarativeScene(spec, themeOpt !== undefined ? { theme: /** @type {any} */ (themeOpt) } : {});

    if (cmd === "validate") {
      if (flags.json) {
        console.log(JSON.stringify(res.validation, null, 2));
      } else {
        console.log(`Valid: ${res.validation.ok} (${res.validation.errors.length} error(s), ${res.validation.warnings.length} warning(s))`);
        console.log(`Frame: ${res.width} × ${res.height} px · ${res.validation.stats.total} items (${res.validation.stats.solids} solids)`);
        for (const e of res.validation.errors) console.error(`  ERROR [${e.code}]: ${e.message}`);
        for (const w of res.validation.warnings) console.warn(`  WARN  [${w.code}]: ${w.message}`);
      }
      process.exit(res.validation.ok ? 0 : 1);
    }

    const outFile = typeof flags.out === "string" ? flags.out : null;
    if (outFile) {
      await mkdir(dirname(outFile), { recursive: true });
      await writeFile(outFile, res.svg, "utf8");
    }
    if (flags.json) {
      console.log(JSON.stringify({
        out: outFile,
        width: res.width,
        height: res.height,
        validation: res.validation,
        ...(outFile ? {} : { svg: res.svg }),
      }, null, 2));
    } else if (outFile) {
      console.log(`Wrote ${outFile} (${res.width} × ${res.height} px)`);
      if (flags.validate || res.validation.warnings.length || !res.validation.ok) {
        for (const e of res.validation.errors) console.error(`  ERROR [${e.code}]: ${e.message}`);
        for (const w of res.validation.warnings) console.warn(`  WARN  [${w.code}]: ${w.message}`);
      }
    } else {
      process.stdout.write(res.svg);
      if (flags.validate && res.validation.warnings.length) {
        for (const w of res.validation.warnings) console.error(`WARN [${w.code}]: ${w.message}`);
      }
    }
    if (!res.validation.ok) process.exit(1);
  } else if (cmd === "schema") {
    console.log(JSON.stringify(SCENE_SCHEMA, null, 2));
  } else if (cmd === "catalog") {
    const all = getCatalog().filter((e) => !flags.pack || e.pack === flags.pack);
    if (flags.json) {
      console.log(JSON.stringify(all, null, 2));
    } else {
      const counts = {};
      for (const e of all) counts[e.pack] = (counts[e.pack] ?? 0) + 1;
      console.log(`Total assets: ${all.length}`);
      for (const [k, v] of Object.entries(counts)) console.log(`  ${k.padEnd(12)} ${v}`);
    }
  } else if (cmd === "mcp") {
    await startMcpServer();
  } else {
    throw new Error(`Unknown command "${cmd}". Run "isometric-kit --help" for usage.`);
  }
} catch (err) {
  console.error(`Error: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
}
