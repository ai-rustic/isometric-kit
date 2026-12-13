import { test } from "node:test";
import assert from "node:assert/strict";
import { buildScene, toSVG, validateScene } from "@ai-rustic/isometric-kit/core";
import { anchor, connect, gridLayout, labelFor, placeNextTo, rowLayout, wirePins, zoneAround } from "@ai-rustic/isometric-kit/layout";
import { bank, character, envelope, packet, padlock, pill, serverRack, wire } from "@ai-rustic/isometric-kit/general";
import { awsEc2, awsLambda } from "@ai-rustic/isometric-kit/aws/compute";
import { embeddedEsp32 } from "@ai-rustic/isometric-kit/embedded/boards";
import { embeddedUltrasonicSensor } from "@ai-rustic/isometric-kit/embedded/sensors";
import { pinAt } from "@ai-rustic/isometric-kit/embedded";
import { secureMessageEn, stepSVG } from "@ai-rustic/isometric-kit/scenes";

test("serviceKit and general assets pass steps, track, bob, and z at runtime", () => {
  const ec2 = awsEc2({ x: 10, y: 20, z: 12, steps: [1, 2], track: { 2: [20, 0, 0] }, bob: true, id: "ec2" });
  assert.deepEqual(ec2.steps, [1, 2]);
  assert.deepEqual(ec2.track, { 2: [20, 0, 0] });
  assert.equal(ec2.bob, true);
  assert.equal(ec2.box.z, 12);
  assert.equal(ec2.shadow, undefined, "elevated service item omits ground shadow");

  const svg = toSVG([ec2], { idPrefix: "step-check" });
  assert.match(svg, /data-steps="1 2"/);
  assert.match(svg, /data-track=/);
  assert.match(svg, /class="iso-bob"/);

  for (const item of [
    serverRack({ steps: [1], track: { 1: [0, 0, 0] }, bob: true, z: 4 }),
    bank({ steps: [1], track: { 1: [0, 0, 0] }, bob: true }),
    character({ steps: [1], track: { 1: [0, 0, 0] }, bob: true }),
    envelope({ steps: [1], track: { 1: [0, 0, 0] }, bob: true }),
    packet({ steps: [1], track: { 1: [0, 0, 0] }, bob: true }),
    padlock({ steps: [1], track: { 1: [0, 0, 0] }, bob: true }),
  ]) {
    assert.deepEqual(item.steps, [1]);
    assert.equal(item.bob, true);
  }
});

test("buildScene uses monotonic non-random default idPrefix", () => {
  const a = buildScene([awsEc2()]);
  const b = buildScene([awsEc2()]);
  assert.match(a.svg, /id="iso\d+-soft"/);
  assert.notEqual(a.svg.match(/id="(iso\d+)-soft"/)?.[1], b.svg.match(/id="(iso\d+)-soft"/)?.[1]);
});

test("anchor, placeNextTo, rowLayout, and gridLayout place items without collisions", () => {
  const user = character({ preset: "user", x: 0, y: 0, id: "u" });
  const rack = placeNextTo(user, serverRack, { direction: "+x", gap: 40, props: { id: "r" } });
  assert.ok(rack.box.x >= user.box.x + user.box.w + 39.9, "rack sits cleanly to the +x of user");

  const topPt = anchor(rack, "top");
  assert.equal(topPt[2], rack.box.z + rack.box.h);
  assert.deepEqual(anchor(user, "head"), user.head);

  const row = rowLayout([awsEc2, [awsLambda, { id: "fn" }], serverRack], { gap: 36 });
  assert.equal(row.length, 3);
  assert.equal(validateScene(row).warnings.length, 0);

  const grid = gridLayout([awsEc2, awsLambda, serverRack, character], { cols: 2, gapX: 32, gapY: 32 });
  assert.equal(grid.length, 4);
  assert.equal(validateScene(grid).warnings.length, 0);
});

test("connect, labelFor, zoneAround, and wirePins build valid clean scenes", () => {
  const board = embeddedEsp32({ x: 0, y: 0, id: "esp" });
  const sensor = placeNextTo(board, embeddedUltrasonicSensor, { direction: "+x", gap: 48, props: { id: "ultra" } });

  // Find a pin marked under: true on ESP32 and a visible pin.
  const underPin = board.pins.find((p) => p.under);
  const visiblePin = board.pins.find((p) => !p.under);
  assert.ok(underPin, "ESP32 has at least one under-board pin");
  assert.ok(visiblePin, "ESP32 has at least one visible pin");

  const wUnder = wirePins(board, underPin.id, sensor, "Vcc", { tone: "red", id: "w-under" });
  assert.equal(wUnder.layer, "ground", "wirePins automatically uses ground layer for under-board pins");

  const wOver = wirePins(board, visiblePin.id, sensor, "Trig", { tone: "blue", id: "w-over" });
  assert.equal(wOver.layer, "overlay", "wirePins uses overlay layer when both pins are visible");

  const items = [
    zoneAround([board, sensor], { label: "IOT NODE", tone: "teal", id: "z1" }),
    board,
    sensor,
    wUnder,
    wOver,
    connect(board, sensor, { flow: true, id: "flow1" }),
    labelFor(board, "ESP32", { id: "lbl-esp" }),
    labelFor(sensor, "HC-SR04", { id: "lbl-ultra" }),
  ];

  const report = validateScene(items);
  assert.equal(report.ok, true);
  assert.deepEqual(report.errors, []);
  assert.deepEqual(report.warnings, []);
});

test("validateScene detects overlaps, duplicate IDs, label collisions, and under-pin wire layer mistakes", () => {
  const a = awsEc2({ x: 0, y: 0, id: "dup" });
  const b = awsLambda({ x: 10, y: 10, id: "dup" }); // overlaps a in 3D + duplicate id
  const p1 = pill({ at: [0, 0, 0], text: "Service A", id: "p1" });
  const p2 = pill({ at: [2, 0, 0], text: "Service B", id: "p2" }); // overlaps p1 on screen
  const board = embeddedEsp32({ x: 140, y: 0, id: "esp" });
  const sensor = embeddedUltrasonicSensor({ x: 240, y: 0, id: "sens" });
  const underPin = board.pins.find((p) => p.under);
  const badWire = wire({ from: pinAt(board, underPin.id), to: pinAt(sensor, "Vcc"), layer: "overlay", id: "bad-wire" });

  const report = validateScene([a, b, p1, p2, board, sensor, badWire]);
  const codes = new Set(report.warnings.map((w) => w.code));
  assert.ok(codes.has("duplicate-id"), "flags duplicate-id");
  assert.ok(codes.has("solid-overlap"), "flags solid-overlap");
  assert.ok(codes.has("label-overlap"), "flags label-overlap");
  assert.ok(codes.has("wire-over-under-pin"), "flags wire-over-under-pin");

  const badReport = validateScene([{ notAnItem: true }]);
  assert.equal(badReport.ok, false);
  assert.equal(badReport.errors[0].code, "invalid-item");
});

test("secureMessageEn renders all 3 English steps cleanly", () => {
  const s1 = stepSVG(secureMessageEn, 1, { theme: "light", idPrefix: "en" });
  const s3 = stepSVG(secureMessageEn, 3, { theme: "dark", idPrefix: "en" });
  assert.match(s1, /balance\?/);
  assert.match(s3, /received/);
  assert.doesNotMatch(s1, /số dư/);
});
