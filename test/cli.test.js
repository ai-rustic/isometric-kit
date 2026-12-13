import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const CLI = fileURLToPath(new URL("../bin/isometric-kit.mjs", import.meta.url));
const run = (args, input) => execFileSync(process.execPath, [CLI, ...args], { encoding: "utf8", input });

test("CLI search, inspect, schema, and catalog return valid structured JSON", () => {
  const hits = JSON.parse(run(["search", "ultrasonic", "--pack", "embedded", "--json"]));
  assert.equal(hits[0].id, "embedded-sensors-ultrasonic-sensor");

  const info = JSON.parse(run(["inspect", "embedded-boards-esp32", "--json"]));
  assert.equal(info.exportName, "embeddedEsp32");
  assert.equal(info.importPath, "@ai-rustic/isometric-kit/embedded/boards");
  assert.ok(info.snippet.includes("@ai-rustic/isometric-kit/embedded/boards"));
  assert.ok(Array.isArray(info.pins) && info.pins.length > 0);

  const schema = JSON.parse(run(["schema"]));
  assert.equal(schema.title, "IsometricKitScene");

  const embeddedList = JSON.parse(run(["catalog", "--pack", "embedded", "--json"]));
  assert.equal(embeddedList.length, 66);
});

test("CLI validate and render work over stdin JSON", () => {
  const spec = JSON.stringify({
    title: "CLI Smoke Scene",
    options: { idPrefix: "cli-smoke" },
    nodes: [
      { id: "a", asset: "aws-compute-ec2", x: 0, y: 0, label: "EC2" },
      { id: "b", asset: "aws-databases-rds", nextTo: { node: "a", direction: "+x", gap: 56 }, label: "RDS" },
    ],
    links: [{ from: "a", to: "b", flow: true }],
  });

  const val = JSON.parse(run(["validate", "-", "--json"], spec));
  assert.equal(val.ok, true);
  assert.deepEqual(val.warnings, []);

  const rendered = JSON.parse(run(["render", "-", "--theme", "light", "--json"], spec));
  assert.equal(rendered.validation.ok, true);
  assert.match(rendered.svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  assert.ok(rendered.width > 0 && rendered.height > 0);
});
