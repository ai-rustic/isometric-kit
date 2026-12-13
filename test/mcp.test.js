import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createMcpHandler, MCP_RESOURCES, MCP_TOOLS } from "@ai-rustic/isometric-kit/mcp";

const CLI = fileURLToPath(new URL("../bin/isometric-kit.mjs", import.meta.url));

test("MCP handler supports initialize, ping, tools/list, and resources/list", async () => {
  const handle = createMcpHandler();

  const init = await handle({
    jsonrpc: "2.0",
    id: 1,
    method: "initialize",
    params: { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "test", version: "1.0.0" } },
  });
  assert.equal(init.result.protocolVersion, "2025-03-26");
  assert.equal(init.result.serverInfo.name, "@ai-rustic/isometric-kit");
  assert.ok(init.result.capabilities.tools);
  assert.ok(init.result.capabilities.resources);

  const notif = await handle({ jsonrpc: "2.0", method: "notifications/initialized" });
  assert.equal(notif, null);

  const ping = await handle({ jsonrpc: "2.0", id: 2, method: "ping" });
  assert.deepEqual(ping.result, {});

  const tools = await handle({ jsonrpc: "2.0", id: 3, method: "tools/list" });
  assert.equal(tools.result.tools.length, MCP_TOOLS.length);
  assert.ok(tools.result.tools.some((t) => t.name === "search_assets"));
  assert.ok(tools.result.tools.some((t) => t.name === "render_scene"));

  const resources = await handle({ jsonrpc: "2.0", id: 4, method: "resources/list" });
  assert.equal(resources.result.resources.length, MCP_RESOURCES.length);
});

test("MCP tools search, inspect, list_packs, schema, validate, and render work end-to-end", async () => {
  const handle = createMcpHandler();

  const searchRes = await handle({
    jsonrpc: "2.0",
    id: 10,
    method: "tools/call",
    params: { name: "search_assets", arguments: { query: "esp32", pack: "embedded", limit: 3 } },
  });
  const searchData = JSON.parse(searchRes.result.content[0].text);
  assert.ok(searchData.count >= 1);
  assert.equal(searchData.results[0].id, "embedded-boards-esp32");

  const inspectRes = await handle({
    jsonrpc: "2.0",
    id: 11,
    method: "tools/call",
    params: { name: "inspect_asset", arguments: { id: "embedded-boards-esp32" } },
  });
  const inspectData = JSON.parse(inspectRes.result.content[0].text);
  assert.equal(inspectData.exportName, "embeddedEsp32");
  assert.equal(inspectData.importPath, "@ai-rustic/isometric-kit/embedded/boards");
  assert.ok(inspectData.pins.length > 0);
  assert.ok(inspectData.snippet.includes("embeddedEsp32"));

  const packsRes = await handle({
    jsonrpc: "2.0",
    id: 12,
    method: "tools/call",
    params: { name: "list_packs", arguments: { pack: "embedded" } },
  });
  const packsData = JSON.parse(packsRes.result.content[0].text);
  assert.equal(packsData.total, 66);
  assert.ok(packsData.packs.embedded.groups.boards.count > 0);

  const schemaRes = await handle({
    jsonrpc: "2.0",
    id: 13,
    method: "tools/call",
    params: { name: "get_scene_schema", arguments: {} },
  });
  assert.equal(JSON.parse(schemaRes.result.content[0].text).title, "IsometricKitScene");

  const scene = {
    title: "MCP Test Scene",
    options: { idPrefix: "mcp-test", grid: true, background: true },
    nodes: [
      { id: "board", asset: "embedded-boards-esp32", x: 0, y: 0, label: "ESP32" },
      { id: "sensor", asset: "embedded-sensors-ultrasonic-sensor", nextTo: { node: "board", direction: "+x", gap: 48 }, label: "HC-SR04" },
    ],
    links: [
      { kind: "wire", from: { node: "board", pin: "5V" }, to: { node: "sensor", pin: "Vcc" }, tone: "red" },
      { kind: "wire", from: { node: "board", pin: "IO5" }, to: { node: "sensor", pin: "Trig" }, tone: "blue" },
    ],
  };

  const valRes = await handle({
    jsonrpc: "2.0",
    id: 14,
    method: "tools/call",
    params: { name: "validate_scene", arguments: { scene, checkElectrical: true } },
  });
  const valData = JSON.parse(valRes.result.content[0].text);
  assert.equal(valData.ok, true);
  assert.deepEqual(valData.errors, []);

  const tmpDir = mkdtempSync(join(tmpdir(), "iso-mcp-test-"));
  try {
    const outPath = join(tmpDir, "out.svg");
    const renderRes = await handle({
      jsonrpc: "2.0",
      id: 15,
      method: "tools/call",
      params: { name: "render_scene", arguments: { scene, theme: "light", outPath } },
    });
    const renderData = JSON.parse(renderRes.result.content[0].text);
    assert.equal(renderData.ok, true);
    assert.ok(renderData.width > 0 && renderData.height > 0);
    const written = readFileSync(outPath, "utf8");
    assert.match(written, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }

  const badRes = await handle({
    jsonrpc: "2.0",
    id: 16,
    method: "tools/call",
    params: { name: "inspect_asset", arguments: { id: "does-not-exist-xyz" } },
  });
  assert.equal(badRes.result.isError, true);
});

test("MCP resources/read returns schema, catalog summary, and guide", async () => {
  const handle = createMcpHandler();
  for (const uri of ["isometric://schema", "isometric://catalog/summary", "isometric://guide"]) {
    const res = await handle({ jsonrpc: "2.0", id: uri, method: "resources/read", params: { uri } });
    assert.equal(res.result.contents.length, 1);
    assert.equal(res.result.contents[0].uri, uri);
    assert.ok(res.result.contents[0].text.length > 50);
  }
});

test("CLI `isometric-kit mcp` speaks newline-delimited JSON-RPC over stdio", async () => {
  const child = spawn(process.execPath, [CLI, "mcp"], { stdio: ["pipe", "pipe", "pipe"] });
  const lines = [];
  let stderr = "";

  child.stderr.setEncoding("utf8");
  child.stderr.on("data", (d) => { stderr += d; });

  const done = new Promise((resolve, reject) => {
    let buf = "";
    child.stdout.setEncoding("utf8");
    child.stdout.on("data", (chunk) => {
      buf += chunk;
      let idx;
      while ((idx = buf.indexOf("\n")) !== -1) {
        const line = buf.slice(0, idx).trim();
        buf = buf.slice(idx + 1);
        if (line) lines.push(JSON.parse(line));
      }
    });
    child.on("error", reject);
    child.on("close", (code) => resolve(code));
  });

  child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-03-26" } }) + "\n");
  child.stdin.write(JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }) + "\n");
  child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "search_assets", arguments: { query: "lambda", pack: "aws", limit: 1 } } }) + "\n");
  child.stdin.end();

  const exitCode = await done;
  assert.equal(exitCode, 0, stderr);
  assert.equal(lines.length, 2);
  assert.equal(lines[0].id, 1);
  assert.equal(lines[0].result.serverInfo.name, "@ai-rustic/isometric-kit");
  assert.equal(lines[1].id, 2);
  const payload = JSON.parse(lines[1].result.content[0].text);
  assert.equal(payload.results[0].id, "aws-compute-lambda");
});
