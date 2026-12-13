import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import * as kit from "../src/index.js";
import { EMBEDDED_PINS } from "./fixtures/embedded-pins.js";
import { drawing } from "./helpers/drawing.js";
import { pinCentre } from "./helpers/pin-centre.js";

const {
  EMBEDDED_GROUPS, EMBEDDED_COMPONENTS, EMBEDDED_CATALOG, GROUP_MATERIALS, CATALOG: GENERAL, AWS_CATALOG, AZURE_CATALOG, GCP_CATALOG,
  embeddedGroup, embeddedComponentsOf, embeddedAssetSVG, embeddedEsp32, embeddedLed, embeddedUltrasonicSensor,
  arrow, awsEc2, buildScene, cloud, pinAt, toSVG,
} = kit;

// The components of the Embedded pack by group, in order: [id, name].
const CATALOG = {
  boards: [
    ["arduino-uno", "Arduino Uno"], ["arduino-nano", "Arduino Nano"], ["esp32", "ESP32"], ["esp8266", "ESP8266"],
    ["raspberry-pi-pico", "Raspberry Pi Pico"], ["raspberry-pi-5", "Raspberry Pi 5"], ["stm32-blue-pill", "STM32 Blue Pill"],
    ["microcontroller-chip", "Microcontroller Chip"], ["esp32-cam", "ESP32-CAM"],
  ],
  sensors: [
    ["temperature-humidity-sensor", "Temperature & Humidity Sensor"], ["ultrasonic-sensor", "Ultrasonic Sensor"], ["motion-sensor", "Motion Sensor (PIR)"],
    ["light-sensor", "Light Sensor"], ["gas-sensor", "Gas Sensor"], ["soil-moisture-sensor", "Soil Moisture Sensor"],
    ["accelerometer-imu", "Accelerometer / IMU"], ["camera-module", "Camera Module"],
    ["bme280-sensor", "Barometric / Env Sensor"], ["current-sensor", "Current / Power Sensor"], ["microphone-module", "I2S Microphone"],
  ],
  actuators: [
    ["servo-motor", "Servo Motor"], ["dc-motor", "DC Motor"], ["stepper-motor", "Stepper Motor"], ["motor-driver", "Motor Driver"],
    ["relay-module", "Relay Module"], ["water-pump", "Water Pump"],
    ["stepper-driver", "Stepper Motor Driver"], ["solenoid-lock", "Solenoid Lock"], ["cooling-fan", "Cooling Fan"],
  ],
  "displays-controls": [
    ["led", "LED"], ["led-strip", "LED Strip"], ["oled-display", "OLED Display"], ["lcd-display", "LCD Display"], ["push-button", "Push Button"],
    ["potentiometer", "Potentiometer"], ["keypad", "Keypad"], ["buzzer", "Buzzer"],
    ["tft-display", "TFT Color Display"], ["rotary-encoder", "Rotary Encoder"],
  ],
  connectivity: [
    ["wifi-bluetooth-module", "Wi-Fi & Bluetooth Module"], ["lora-module", "LoRa Module"], ["cellular-4g-module", "4G Cellular Module"],
    ["gps-module", "GPS Module"], ["rfid-reader", "RFID Reader"], ["rs485-can-transceiver", "RS-485 / CAN Transceiver"],
    ["ethernet-module", "Ethernet Module"], ["can-bus-module", "CAN Bus Module"],
  ],
  power: [
    ["li-ion-battery", "Li-ion Battery"], ["aa-battery-holder", "AA Battery Holder"], ["charger-module", "Charger Module"],
    ["buck-converter", "Buck Converter"], ["power-adapter", "Power Adapter"], ["solar-panel", "Solar Panel"],
    ["boost-converter", "Boost Converter"], ["lipo-battery", "LiPo Battery"],
  ],
  "basic-components": [
    ["breadboard", "Breadboard"], ["resistor", "Resistor"], ["capacitor", "Capacitor"], ["diode", "Diode"], ["transistor", "Transistor"],
    ["crystal-oscillator", "Crystal Oscillator"], ["mosfet", "Power MOSFET"],
  ],
  interfaces: [
    ["microsd-module", "MicroSD Card Module"], ["rtc-module", "Real-Time Clock (RTC)"],
    ["level-shifter", "Logic Level Shifter"], ["usb-ttl-adapter", "USB-to-TTL Adapter"],
  ],
};

const idOf = (make) => make.meta.id;
const exportName = (id) => `embedded${id.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join("")}`;
const near = (a, b, msg) => assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.05, `${msg}: ${a} is not ${b}`);

test("there are 8 groups, numbered 1..8, each with an existing colour", () => {
  assert.deepEqual(EMBEDDED_GROUPS.map((g) => [g.no, g.key, g.name, g.material]), [
    [1, "boards", "Boards & Microcontrollers", "aws-healthcare"],
    [2, "sensors", "Sensors", "aws-storage"],
    [3, "actuators", "Actuators", "aws-compute"],
    [4, "displays-controls", "Displays & Controls", "aws-databases"],
    [5, "connectivity", "Connectivity", "aws-iot"],
    [6, "power", "Power", "aws-quantum"],
    [7, "basic-components", "Basic Components", "aws-management"],
    [8, "interfaces", "Interfaces & Modules", "aws-developer-tools"],
  ]);
  for (const g of EMBEDDED_GROUPS) {
    assert.equal(g.color, GROUP_MATERIALS[g.material], g.key);
    assert.ok(g.code && !("nameVi" in g), g.key);
  }
  assert.throws(() => embeddedGroup("nope"), /Unknown Embedded group: nope/);
});

test("every component of the catalog has an asset, in catalog order, under its own export name", () => {
  assert.deepEqual(Object.keys(CATALOG), EMBEDDED_GROUPS.map((g) => g.key));
  for (const [key, list] of Object.entries(CATALOG)) {
    assert.deepEqual(embeddedComponentsOf(key).map((m) => [m.meta.id, m.meta.name]), list, key);
    for (const make of embeddedComponentsOf(key)) {
      assert.equal(make.meta.group, key);
      assert.equal(kit[exportName(idOf(make))], make, exportName(idOf(make)));
    }
  }
  assert.deepEqual(EMBEDDED_GROUPS.map((g) => embeddedComponentsOf(g.key).length), [9, 11, 9, 10, 8, 8, 7, 4]);
  assert.equal(EMBEDDED_COMPONENTS.length, 66);
  assert.equal(EMBEDDED_COMPONENTS.length, Object.values(CATALOG).flat().length);
  assert.equal(Object.keys(EMBEDDED_CATALOG).length, EMBEDDED_COMPONENTS.length);
  assert.equal(new Set(EMBEDDED_COMPONENTS.map((m) => m.meta.name)).size, EMBEDDED_COMPONENTS.length);
  for (const { meta } of EMBEDDED_COMPONENTS) assert.ok(meta.desc && meta.part && meta.keywords.length, meta.id);
});

test("no Embedded drawing repeats another drawing of the kit", () => {
  const seen = new Map();
  for (const catalog of [AWS_CATALOG, AZURE_CATALOG, GCP_CATALOG]) for (const [name, make] of Object.entries(catalog)) seen.set(drawing(make), name);
  for (const [name, make] of Object.entries(GENERAL)) seen.set(drawing(make), name);
  for (const make of EMBEDDED_COMPONENTS) {
    const svg = drawing(make);
    assert.ok(!seen.has(svg), `${idOf(make)} draws the same as ${seen.get(svg)}`);
    seen.set(svg, idOf(make));
  }
});

test("pin ids, order and kinds follow the reference parts", () => {
  assert.deepEqual(Object.keys(EMBEDDED_PINS).sort(), EMBEDDED_COMPONENTS.map(idOf).sort());
  for (const make of EMBEDDED_COMPONENTS) {
    const { rows, kinds } = EMBEDDED_PINS[idOf(make)];
    assert.deepEqual(make.meta.pins.map((p) => p.id), rows.flat(), idOf(make));
    for (const p of make.meta.pins) assert.equal(p.kind, kinds[p.id] ?? "signal", `${idOf(make)} ${p.id}`);
    assert.equal(make().pins, make.meta.pins, idOf(make));
  }
});

test("pins lie on the component, in straight rows, and no board is mirrored", () => {
  for (const make of EMBEDDED_COMPONENTS) {
    const id = idOf(make), { rows, view } = EMBEDDED_PINS[id], at = Object.fromEntries(make.meta.pins.map((p) => [p.id, p.at]));
    for (const [pin, [x, y, z]] of Object.entries(at)) {
      assert.ok(Math.abs(x) <= 28 && Math.abs(y) <= 28 && z >= 0 && z <= make().box.h, `${id} ${pin}: ${[x, y, z]}`);
    }
    const dirs = rows.filter((r) => r.length > 1).map((r) => {
      const total = [0, 1, 2].map((k) => at[r.at(-1)][k] - at[r[0]][k]);
      for (let n = 1; n < r.length; n++) {
        const s = [0, 1, 2].map((k) => at[r[n]][k] - at[r[n - 1]][k]);
        assert.ok(Math.hypot(...s) >= 1.9 - 1e-9, `${id}: ${r[n]} is too close to ${r[n - 1]}`);
        const dot = s.reduce((sum, v, k) => sum + v * total[k], 0);
        assert.ok(dot > 0.99 * Math.hypot(...s) * Math.hypot(...total), `${id}: ${r[n]} leaves its row`);
      }
      return total;
    });
    if (view === "front") assert.ok(dirs[0][0] > 0 && dirs[0][1] === 0, `${id}: pins run left to right`);
    if (view === "top") {
      const [a, b] = [at[rows[0][0]], at[rows[1][0]]];
      assert.ok(dirs[0][0] * (b[1] - a[1]) - dirs[0][1] * (b[0] - a[0]) < 0, `${id}: mirrored`);
      assert.ok(dirs[0][0] * dirs[1][0] + dirs[0][1] * dirs[1][1] > 0, `${id}: both sides run the same way`);
    }
  }
});

test("every pin is drawn once, exactly where pinAt says", () => {
  for (const make of EMBEDDED_COMPONENTS) for (const [x, y] of [[0, 0], [130, -40]]) {
    const item = make({ x, y });
    const scene = buildScene([item], { idPrefix: "t", theme: "light" });
    for (const { id } of item.pins) near(pinCentre(scene.svg, id), scene.ctx.P(...pinAt(item, id)), `${idOf(make)} ${id}`);
    assert.equal((scene.svg.match(/data-pin=/g) ?? []).length, item.pins.length, idOf(make));
  }
});

test("every Embedded asset renders in every theme, without text", () => {
  for (const [name, make] of Object.entries(EMBEDDED_CATALOG)) {
    assert.ok(make().box.h <= 50, `${name}: too tall`);
    for (const theme of [null, "light", "dark"]) {
      const svg = embeddedAssetSVG(name, { theme });
      assert.ok(svg.includes(`data-embedded-group="${make.meta.group}" data-embedded-component="${make.meta.id}"`), name);
      assert.doesNotMatch(svg, /NaN|undefined|Infinity|<text|data-aws-|data-azure-|data-gcp-/, name);
      assert.doesNotMatch(svg, / (?:width|height|r|rx|ry)="-/, `${name}: negative size`);
      if (theme) assert.doesNotMatch(svg, /var\(/, name);
    }
  }
  assert.throws(() => embeddedAssetSVG("embedded-nope"), /Unknown Embedded asset/);
});

test("pinAt works on an item copied to add steps, and not on a cloud item", () => {
  assert.deepEqual(pinAt({ ...embeddedLed({ x: 9 }), steps: [2] }, "Anode"), pinAt(embeddedLed({ x: 9 }), "Anode"));
  assert.throws(() => pinAt(awsEc2(), "VCC"), /has no pins/);
});

test("a sensor, a board and a cloud share one scene, and the arrow on the pins stays on top", () => {
  const sensor = embeddedUltrasonicSensor({ x: 0, y: 0 });
  const board = embeddedEsp32({ x: 130, y: 0 });
  const svg = toSVG([
    sensor, board, cloud({ x: 260, y: 0 }),
    arrow({ from: pinAt(sensor, "Echo"), to: pinAt(board, "IO18"), lift: 12, gap: 3, layer: "overlay" }),
  ], { idPrefix: "t" });
  assert.ok(svg.indexOf("iso-arrow") > svg.lastIndexOf("data-pin="));
});

test("the legs of the ultrasonic sensor run straight down to the ground", () => {
  const ctx = kit.createContext({ theme: "light" });
  const svg = embeddedUltrasonicSensor().render(ctx);
  for (const { id, at } of embeddedUltrasonicSensor.meta.pins) {
    assert.equal(at[2], 0, `${id} ends on the ground`);
    const [x, y] = ctx.P(...pinAt(embeddedUltrasonicSensor(), id)).map((v) => v.toFixed(2));
    const leg = svg.match(new RegExp(`<path d="M${x} -?[\\d.]+L${x} ${y}"[^>]*>`));
    assert.ok(leg, `${id}: the leg is vertical`);
    assert.doesNotMatch(leg[0], /non-scaling-stroke/, `${id}: the leg grows with the drawing`);
  }
});

test("the ESP32 stands on its two pin rows, and every connection point is the lower end of its pin", () => {
  const ctx = kit.createContext({ theme: "light" });
  const svg = embeddedEsp32().render(ctx);
  for (const { id } of embeddedEsp32.meta.pins) {
    const [px, py, pz] = pinAt(embeddedEsp32(), id);
    assert.equal(pz, 0, `${id}: connects at the lower end`);
    const [x, y] = ctx.P(px, py, pz).map((v) => v.toFixed(2));
    assert.match(svg, new RegExp(`M${x} -?[\\d.]+L${x} ${y}`), `${id}: its leg reaches the ground`);
  }
  assert.equal(svg.match(/<path class="iso-legs" d="([^"]*)"/g).reduce((n, d) => n + d.split("M").length - 1, 0) / 2, 38, "2 x 19 legs");
});

test("exactly one component has no pins: the breadboard", () => {
  assert.deepEqual(EMBEDDED_COMPONENTS.filter((m) => !m.meta.pins.length).map(idOf), ["breadboard"]);
  assert.throws(() => pinAt(kit.embeddedBreadboard(), "+"), /has no pins/);
});

test("everything written for the Embedded pack is in English", () => {
  // Letters that only Vietnamese uses, as code points so that this file passes its own check.
  const ranges = [[0x102, 0x103], [0x110, 0x111], [0x128, 0x129], [0x168, 0x169], [0x1a0, 0x1a1], [0x1af, 0x1b0], [0x1ea0, 0x1ef9]];
  const vietnamese = new RegExp(`[${ranges.map(([a, b]) => `\\u{${a.toString(16)}}-\\u{${b.toString(16)}}`).join("")}]`, "u");
  assert.match(String.fromCodePoint(0x1ec7), vietnamese);
  const root = new URL("../", import.meta.url);
  const files = [
    ...readdirSync(new URL("src/assets/embedded/", root)).map((f) => `src/assets/embedded/${f}`),
    "src/assets/shared/pins.js", "src/assets/annotations.js", "scripts/contact-sheet.mjs",
    "test/embedded.test.js", "test/pins.test.js", "test/wire.test.js", "test/service-kit.test.js", "test/fixtures/embedded-pins.js",
    "docs/flows/embedded-component-assets.md",
    "docs/superpowers/specs/2026-12-11-embedded-asset-pack-design.md", "docs/superpowers/plans/2026-12-11-embedded-asset-pack.md",
  ];
  assert.ok(files.length > 20);
  for (const f of files) assert.doesNotMatch(readFileSync(new URL(f, root), "utf8"), vietnamese, f);
  for (const { meta } of EMBEDDED_COMPONENTS) assert.doesNotMatch(JSON.stringify(meta), vietnamese, meta.id);
});

test("pins that face each other on the real part face each other here", () => {
  for (const make of EMBEDDED_COMPONENTS) {
    const { facing } = EMBEDDED_PINS[idOf(make)];
    if (!facing) continue;
    const [a, b] = facing.map((id) => make.meta.pins.find((p) => p.id === id).at);
    assert.ok(Math.min(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])) < 1.5, `${idOf(make)}: ${facing.join(" and ")} are not across from each other`);
  }
});

const markup = (make) => make().render(kit.createContext({ theme: "light" }));

test("the resistor is one smooth body with four painted rings, not a stack of discs", () => {
  const rings = [...markup(kit.embeddedResistor).matchAll(/<g class="iso-ring">(.*?)<\/g>/g)].map((m) => m[1]);
  assert.equal(rings.length, 4);
  for (const ring of rings) assert.doesNotMatch(ring, /stroke="#1d1b18"/, "a painted ring has no outline of its own");
});

test("the water pump follows the owner's picture: square body, four screws, ribbed inlet and outlet, water jet, USB plug", () => {
  const svg = markup(kit.embeddedWaterPump);
  assert.equal((svg.match(/<g class="iso-screw">/g) ?? []).length, 4);
  for (const part of ["inlet", "outlet", "water", "usb"]) assert.equal((svg.match(new RegExp(`<g class="iso-${part}">`, "g")) ?? []).length, 1, part);
  assert.ok(svg.indexOf("iso-water") > svg.indexOf("iso-outlet"), "the water stands on the outlet");
});
