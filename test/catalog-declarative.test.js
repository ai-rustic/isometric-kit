import { test } from "node:test";
import assert from "node:assert/strict";
import { AWS_DESC_EN, getAssetInfo, getCatalog, resolveAsset, searchCatalog } from "@ai-rustic/isometric-kit/catalog";
import { buildDeclarativeScene, renderDeclarativeSVG, SCENE_SCHEMA } from "@ai-rustic/isometric-kit/declarative";

test("catalog indexes all packs with English descriptions and valid subpath exports", async () => {
  const all = getCatalog();
  const packs = new Set(all.map((e) => e.pack));
  for (const p of ["general", "aws", "azure", "gcp", "embedded", "icons"]) {
    assert.ok(packs.has(p), `catalog includes pack ${p}`);
  }
  assert.ok(all.length >= 940, `expected >= 940 catalog entries, got ${all.length}`);

  // Every AWS service has an English description in AWS_DESC_EN.
  const awsItems = all.filter((e) => e.pack === "aws");
  for (const item of awsItems) {
    const shortId = item.id.replace(`aws-${item.group}-`, "");
    assert.ok(AWS_DESC_EN[shortId], `missing AWS_DESC_EN for ${item.id}`);
  }

  // Spot-check that importPath actually exports exportName across all packs.
  const samples = [
    getAssetInfo("server-rack"),
    getAssetInfo("aws-compute-lambda"),
    getAssetInfo("aws-networking-vpc"),
    getAssetInfo("azure-compute-functions"),
    getAssetInfo("gcp-serverless-cloud-run"),
    getAssetInfo("embedded-boards-esp32"),
  ];
  for (const s of samples) {
    assert.ok(s, "sample exists");
    const mod = await import(s.importPath);
    assert.equal(typeof mod[s.exportName], "function", `${s.importPath} exports ${s.exportName}`);
  }
});

test("searchCatalog supports multi-token, pack, group, and pin filtering", () => {
  const esp = searchCatalog("esp32", { pack: "embedded" });
  assert.equal(esp[0]?.id, "embedded-boards-esp32");
  assert.ok(esp[0]?.pins?.length > 0);

  const sdaParts = searchCatalog("", { pack: "embedded", hasPin: "SDA" });
  assert.ok(sdaParts.length >= 2, "multiple embedded components expose an SDA pin");
  assert.ok(sdaParts.every((p) => p.pins.some((pin) => pin.id.toLowerCase() === "sda")));

  const byExport = getAssetInfo("awsLambda");
  assert.equal(byExport?.id, "aws-compute-lambda");

  assert.throws(() => resolveAsset("aws-nonexistent-widget"), /Unknown asset/);
});

test("declarative JSON scene renderer supports relative placement, zones, arrows, pin wires, and validation", () => {
  assert.equal(SCENE_SCHEMA.title, "IsometricKitScene");

  const spec = {
    title: "IoT Edge to Cloud",
    options: { theme: "light", idPrefix: "iot-test" },
    nodes: [
      { id: "esp", asset: "embedded-boards-esp32", x: 0, y: 0, label: "ESP32" },
      { id: "sensor", asset: "embeddedUltrasonicSensor", nextTo: { node: "esp", direction: "+x", gap: 52 }, label: "HC-SR04" },
      { id: "iot", asset: "aws-iot-core", nextTo: { node: "sensor", direction: "+x", gap: 64 }, label: "AWS IoT Core" },
    ],
    zones: [
      { id: "edge", wrap: ["esp", "sensor"], label: "EDGE HARDWARE", tone: "teal" },
    ],
    links: [
      { kind: "wire", from: { node: "esp", pin: "5V" }, to: { node: "sensor", pin: "Vcc" }, tone: "red" },
      { kind: "wire", from: { node: "esp", pin: "IO5" }, to: { node: "sensor", pin: "Trig" }, tone: "blue" },
      { kind: "arrow", from: "sensor", to: "iot", flow: true },
    ],
  };

  const result = buildDeclarativeScene(spec);
  assert.equal(result.validation.ok, true);
  assert.deepEqual(result.validation.warnings, []);
  assert.match(result.svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  assert.match(result.svg, /EDGE HARDWARE/);
  assert.match(result.svg, /AWS IoT Core/);

  const shortcut = renderDeclarativeSVG(spec, { theme: "dark" });
  assert.match(shortcut, /#1b1916/);
});
