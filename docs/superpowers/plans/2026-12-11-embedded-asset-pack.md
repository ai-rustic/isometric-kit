# Embedded Asset Pack Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add 48 isometric electronics components with usable pin positions to `@ai-rustic/isometric-kit`, without changing any existing drawing or export.

**Architecture:** The Embedded pack is a fourth client of the shared `serviceKit()`, which gains two opt-in settings. Each component declares its contacts once; that declaration feeds both the drawing and the pin data. `pinAt(item, id)` turns pin data into a world point for the existing `arrow()`.

**Tech Stack:** Plain ES modules, JSDoc types, `node --test`, `playwright-core` with the system Chrome. No new dependency.

**Spec:** `docs/superpowers/specs/2026-12-11-embedded-asset-pack-design.md` (approved 2026-12-11). Section numbers below (§) refer to it.

## Global Constraints

- Everything in the repository for this work is in English: code, comments, data, tests, documents, commits, PR.
- Zero runtime dependencies. Node `>=18`. ES modules only.
- All 873 existing drawings, all existing export names, `themeCSS()` and all cloud `meta` and item keys stay identical.
- Footprint 56 × 56 (`SPAN`); every drawn part stays within ±28 of the centre; height (`propH`) at most 50.
- No base plate, name label, badge, logo, letter or digit in a drawing. No new colour token.
- Header pitch at least 1.9 world units.
- Work in the worktree `isometric-kit-comp-965`, branch `feat/COMP-965-embedded-assets`. One PR into `main`. Never merge it.
- Commit subject: `<type>(COMP-965): <summary>`. A `feat` body has three lines: `Flow:`, `Done:`, `Verified:`. No tool or agent credit lines in commits or the PR.
- Run `npm test` before every commit. It must end with `# fail 0`.

## Review Focus

Inputs the spec implies but does not test. Each has a test in the named task.

1. **A pin name in the wrong case or spelling** (`"trig"`, `"GND1"`): `pinAt` throws and lists the valid ids; it never returns `undefined`, which would crash later inside `arrow()`. (Task 2)
2. **An item copied with a spread to add `steps` or `track`**: `pinAt({ ...item, steps: [2] }, id)` equals the result for the original. (Task 4)
3. **Pin ids with special characters** (`R/W`, `LED+`, `A-`): they work in `pinAt`, in valid XML attributes and in showcase search. (Tasks 2, 8, 12)
4. **The caller changes a returned position** (`const p = pinAt(...); p[2] += 5`): the next call still returns the original. (Task 2)
5. **Show pins is on while the user copies or downloads SVG**: the exported SVG has no pin dots. (Task 12)

## Refinements of the spec

Two details changed while planning. They do not change the result for users.

- §4.4 gives `row()` a separate `key` list. The plan uses `null` instead: `ids: ["3V3", "EN", null, …]`, where `null` is a contact that is drawn but has no data. Long headers repeat labels such as `GND`, so a name list would be ambiguous.
- A prop draws contacts straight after the surface that carries them, before taller parts. Drawing them last would always pass the "nothing covers a pin" check and hide real mistakes.

## File Structure

| File | Task | Responsibility |
|---|---|---|
| `test/helpers/public-api.js`, `test/fixtures/public-api.json`, `test/public-api.test.js` | 1 | Baseline of existing exports, keys and CSS tokens |
| `test/helpers/drawing-hashes.js`, `test/fixtures/drawing-hashes.json` | 1, 13 | Drawing fingerprints: Google Cloud, later Embedded |
| `src/assets/shared/pins.js`, `test/pins.test.js` | 2 | `row()`, `contacts()`, `pinAt()`, pin types |
| `src/assets/shared/service-kit.js`, `test/service-kit.test.js` | 3 | `noun` and `hardware` settings |
| `src/assets/embedded/{groups,kit,parts,index}.js` | 4 | Groups, kit instance, shared shapes, registry |
| `src/assets/embedded/<group>.js` × 7 | 4–11 | Layouts, drawings, factories |
| `test/embedded.test.js`, `test/fixtures/embedded-pins.js` | 4–11 | Catalog and pin checks |
| `scripts/contact-sheet.mjs` | 4 | PNG sheet of chosen drawings in both themes, for visual review |
| `scripts/check-browser.mjs` | 4, 12 | Clipping, pin visibility, showcase tab |
| `showcase/registry.js`, `showcase/app.js`, `showcase/styles.css`, `index.html` | 12 | Tab, search, pin table, pin dots, palette, notice |
| `scripts/export-svg.mjs`, `test/static-svg.test.js`, `test/exports.test.js`, `package.json` | 4–11, 13 | Export and import paths |
| `README.md`, `PRODUCT.md`, `docs/flows/*` | 13 | User documents |

---

### Task 1: Record the baselines

**Files:**
- Create: `test/helpers/public-api.js`, `test/fixtures/public-api.json`, `test/public-api.test.js`
- Modify: `test/helpers/drawing-hashes.js`, `test/fixtures/drawing-hashes.json`, `test/drawing-hashes.test.js` (title), `scripts/snapshot-drawings.mjs` (comment)

**Interfaces:**
- Produces: `publicApi(): Promise<{ exports: Record<string, string[]>, keys: Record<"aws"|"azure"|"gcp", { meta: string[], item: string[] }>, themeCSS: string }>` — sorted export names per subpath in `package.json#exports`; the sorted union of `Object.keys` over every service's `meta` and item; SHA-256 of `themeCSS()`.

- [ ] **Step 1: Install dev tools in the worktree.** `node_modules` is a link to the main folder, which has no `typescript`. Run `rm node_modules && npm ci`. Expected: `node_modules/typescript` exists, `git status --short` is empty.
- [ ] **Step 2: Add Google Cloud to `drawingHashes()`** with `[Object.keys(GCP_CATALOG), gcpAssetSVG]`. Run `npm test`. Expected: the fingerprint test fails and lists `gcp-…` names only.
- [ ] **Step 3: Run `node scripts/snapshot-drawings.mjs`.** Expected: `Wrote 873 fingerprints`, and `git diff test/fixtures/drawing-hashes.json` has additions only, apart from the comma on the previous last line.
- [ ] **Step 4: Write `publicApi()`, save its result once as `public-api.json`, and add the test:**

```js
test("existing exports, catalog keys and theme tokens stay as recorded (COMP-965)", async () => {
  const now = await publicApi();
  for (const [path, names] of Object.entries(before.exports)) {
    assert.deepEqual(names.filter((n) => !now.exports[path]?.includes(n)), [], `${path}: missing exports`);
  }
  assert.deepEqual(now.keys, before.keys);
  assert.equal(now.themeCSS, before.themeCSS);
});
```

- [ ] **Step 5: Run `npm test`.** Expected: `# pass 119`, `# fail 0`.
- [ ] **Step 6: Commit** `test(COMP-965): record Google Cloud fingerprints and the public API`.

---

### Task 2: Pin data and `pinAt`

**Files:**
- Create: `src/assets/shared/pins.js`, `test/pins.test.js`

**Interfaces:**
- Produces, all in `pins.js`:
  - `PIN_KINDS`: frozen `["power", "ground", "signal", "passive"]`
  - types `PinKind`, `Pin` as in §4.1
  - `row({ ids, from, step, kinds = {}, kind = "signal", look = "top", size = 1.3 }): Contact[]`. `ids: (string|null)[]`; contact `n` is at `from + n * step`; `kinds[id] ?? kind` is its kind. `look` is `"top" | "left" | "right"` (a square of half-width `size` on that face) or `"round"` (a 12-point disc in screen space, for wire ends).
  - `contacts(rows: Contact[][]): Readonly<{ pins: readonly Pin[], draw(ctx, c, k?: number): string }>`. `pins` has the named contacts in order. `draw` paints all rows, or only row `k`.
  - `pinAt(item, id): [number, number, number]`
- Every contact is one `<path>` whose vertices are symmetric around the contact point, filled `metal-top` with an `ink` outline. A named contact is wrapped in `<g data-pin="…">` with the id escaped by `esc()`.

- [ ] **Step 1: Write the failing tests:**

```js
const layout = contacts([
  row({ ids: ["VCC", null, "R/W", "LED+"], from: [-9, 14, 3], step: [6, 0, 0], kinds: { VCC: "power" } }),
  row({ ids: ["A-"], from: [10, -5, 8], step: [0, 2, 0], kind: "passive", look: "round" }),
]);
const item = { box: { x: 100, y: 40, z: 0, w: 56, d: 56, h: 20 }, pins: layout.pins };

test("row and contacts give named pins in order", () => {
  assert.deepEqual(layout.pins, [
    { id: "VCC", kind: "power", at: [-9, 14, 3] },
    { id: "R/W", kind: "signal", at: [3, 14, 3] },
    { id: "LED+", kind: "signal", at: [9, 14, 3] },
    { id: "A-", kind: "passive", at: [10, -5, 8] },
  ]);
});

test("pinAt gives the world point, and changing it does not change the data", () => {
  const p = pinAt(item, "VCC");
  assert.deepEqual(p, [119, 82, 3]);
  p[2] += 5;
  assert.deepEqual(pinAt(item, "VCC"), [119, 82, 3]);
  assert.throws(() => { layout.pins[0].at[2] = 9; }, TypeError);
});

test("pinAt explains a wrong id and an item without pins", () => {
  assert.throws(() => pinAt(item, "vcc"), /Unknown pin "vcc".*VCC, R\/W, LED\+, A-/);
  assert.throws(() => pinAt({ box: item.box }, "VCC"), /has no pins/);
  assert.throws(() => pinAt({ box: item.box, pins: [] }, "VCC"), /has no pins/);
  assert.throws(() => pinAt(undefined, "VCC"), /has no pins/);
});

test("contacts rejects duplicate ids and unknown kinds", () => {
  const one = { ids: ["GND"], from: [0, 0, 0], step: [1, 0, 0] };
  assert.throws(() => contacts([row(one), row(one)]), /Duplicate pin id "GND"/);
  assert.throws(() => contacts([row({ ...one, kind: "analog" })]), /Unknown pin kind "analog"/);
});

test("every look is centred on its point, and unnamed contacts carry no data-pin", () => {
  const ctx = createContext({ theme: "light" });
  for (const look of ["top", "left", "right", "round"]) {
    const l = contacts([row({ ids: ["R/W", null], from: [4, -7, 9], step: [3, 0, 0], look })]);
    const svg = l.draw(ctx, { x: 28, y: 28, z: 0 });
    assert.equal(svg.match(/data-pin=/g).length, 1);
    assert.equal(svg.match(/<path /g).length, 2);
    const [sx, sy] = pinCentre(svg, "R/W");
    const [px, py] = ctx.P(32, 21, 9);
    assert.ok(Math.hypot(sx - px, sy - py) < 0.05, look);
  }
});
```

  `pinCentre(svg, id)` goes into `test/helpers/pin-centre.js`: it finds the one `data-pin` group and returns the mean of its path vertices. It throws when there is not exactly one.
- [ ] **Step 2: Run `node --test test/pins.test.js`.** Expected: FAIL, module not found.
- [ ] **Step 3: Implement `pins.js`.** `pinAt` uses `box.x + box.w / 2 + at[0]`, the same for `y`, and `box.z + at[2]`.
- [ ] **Step 4: Run `npm test`.** Expected: `# fail 0`.
- [ ] **Step 5: Commit** `feat(COMP-965): add pin layouts and pinAt`.

---

### Task 3: Kit settings `noun` and `hardware`

**Files:**
- Modify: `src/assets/shared/service-kit.js`
- Create: `test/service-kit.test.js`

**Interfaces:**
- Consumes: `Pin` from Task 2.
- Produces:
  - `serviceKit({ provider, label, groupOf, sources = false, noun = "service", hardware = false })`
  - With `hardware`: a definition needs `part` (non-empty string), `keywords` (non-empty array) and `pins` (array, may be empty). `meta` gets frozen `part`, `keywords`, `pins`; the item gets `pins`.
  - Types `ComponentMeta = ServiceMeta & { part: string, keywords: readonly string[], pins: readonly Pin[] }` and `ComponentFactory` (its `meta` is `ComponentMeta`; its items have `pins`).

- [ ] **Step 1: Write the failing tests:**

```js
const groupOf = (key) => { if (key !== "g") throw new Error(`Unknown group: ${key}`); return { key }; };
const def = { id: "x", group: "g", name: "X", desc: "A part", part: "P-1", keywords: ["p1"], pins: [], prop: () => "<g/>" };

test("a hardware kit uses its noun and carries part, keywords and pins", () => {
  const pins = Object.freeze([Object.freeze({ id: "1", kind: "passive", at: Object.freeze([0, 0, 0]) })]);
  const make = serviceKit({ provider: "hw", label: "HW", groupOf, noun: "component", hardware: true }).service({ ...def, pins });
  assert.equal(make().kind, "hw-component");
  assert.equal(make().attrs, 'data-hw-group="g" data-hw-component="x"');
  assert.equal(make().pins, pins);
  assert.deepEqual(make.meta, { id: "x", group: "g", name: "X", desc: "A part", refersTo: null, part: "P-1", keywords: ["p1"], pins });
});

test("a hardware kit rejects a definition without part, keywords or pins", () => {
  const { service } = serviceKit({ provider: "hw", label: "HW", groupOf, noun: "component", hardware: true });
  for (const key of ["part", "keywords", "pins"]) {
    assert.throws(() => service({ ...def, [key]: undefined }), new RegExp(`HW component x: missing ${key}`));
  }
  assert.throws(() => service({ ...def, keywords: [] }), /missing keywords/);
  assert.doesNotThrow(() => service({ ...def, pins: [] }));
});

test("a default kit adds no hardware keys", () => {
  const make = serviceKit({ provider: "c", label: "C", groupOf }).service(def);
  assert.deepEqual(Object.keys(make.meta), ["id", "group", "name", "desc", "refersTo"]);
  assert.equal("pins" in make(), false);
  assert.equal(make().kind, "c-service");
});
```

- [ ] **Step 2: Run `node --test test/service-kit.test.js`.** Expected: the first two tests FAIL.
- [ ] **Step 3: Implement the two settings.** Update the file header comment, which now covers hardware packs too.
- [ ] **Step 4: Run `npm test`.** Expected: `# fail 0`, including the Task 1 baselines.
- [ ] **Step 5: Commit** `feat(COMP-965): let the shared kit describe hardware components`.

---

### Task 4: Pack skeleton and three sample drawings

**Files:**
- Create: `src/assets/embedded/{groups,kit,parts,boards,sensors,displays-controls,index}.js`, `test/embedded.test.js`, `test/fixtures/embedded-pins.js`, `scripts/contact-sheet.mjs`
- Modify: `src/assets/index.js`, `package.json` (exports), `test/exports.test.js`, `test/static-svg.test.js`, `scripts/check-browser.mjs`

**Interfaces:**
- Consumes: Tasks 2 and 3.
- Produces:
  - `EMBEDDED_GROUPS`, `embeddedGroup(key)`: the 7 groups of §5 in order; codes `BOARDS`, `SENSORS`, `ACTUATORS`, `DISPLAYS`, `CONNECT`, `POWER`, `BASICS`; `color` from `GROUP_MATERIALS`; error `Unknown Embedded group: …`.
  - `kit.js`: `embeddedKit`, and `componentsOf(group): (def) => ComponentFactory`, which calls `embeddedKit.service({ ...def, group })`.
  - Factory name = `embedded` + PascalCase of the id: `esp32` → `embeddedEsp32`, `cellular-4g-module` → `embeddedCellular4gModule`.
  - Group list name = `EMBEDDED_` + key in upper snake case + `_COMPONENTS`, for example `EMBEDDED_DISPLAYS_CONTROLS_COMPONENTS`.
  - `index.js`: `EMBEDDED_COMPONENTS`, `embeddedComponentsOf`, `embeddedAssetName`, `EMBEDDED_CATALOG`, `embeddedAssetSVG(name, opts)`; re-exports groups, group files and `pinAt`.
  - `parts.js`, each returning an SVG fragment (extend only when two components need a shape):
    - `pcb(ctx, { x, y, z, w, d, h = 2.4, r = 1.5, material })`
    - `can(ctx, { x, y, z, w, d, h })` — metal radio shield
    - `usb(ctx, { x, y, z, w, d, h, side })` — socket, `side` is `"left" | "right"`
    - `terminal(ctx, { x, y, z, n, pitch, side, material = "blue" })` — screw terminal block
    - `lead(ctx, pts)` — bent metal wire through world points
  - `test/fixtures/embedded-pins.js`: `EMBEDDED_PINS: Record<id, { rows: string[][], kinds: Record<pinId, PinKind>, view?: "top" | "front" }>`, copied from §6. `kinds` lists only pins that are not `signal`. `view: "top"` marks a two-sided part listed left side first, top to bottom. `view: "front"` marks a part whose pins are listed left to right as seen by the viewer.
  - `scripts/contact-sheet.mjs <out.png> [--pins] <catalog name>…`: renders the named drawings at 3× scale, light row above dark row. `--pins` adds a dot per key pin, coloured by kind.

| id | desc | part | keywords |
|---|---|---|---|
| `esp32` | Wi-Fi and Bluetooth development board | Espressif ESP32-DevKitC V4 | esp32, devkitc, wroom-32e, wifi, bluetooth, espressif |
| `ultrasonic-sensor` | Measures distance with sound | HC-SR04 | hc-sr04, distance, sonar, range |
| `led` | Light-emitting diode | 5 mm round LED (Kingbright WP7113) | led, 5mm, diode, light, indicator |

- [ ] **Step 1: Write `test/embedded.test.js`.** It loops over `CATALOG`, a name list per group that starts with these three and grows in Tasks 5–11. Tests and their assertions:
  - *groups*: 7 groups, `no` 1–7, keys and materials exactly as §5, no `nameVi` key, unknown key throws.
  - *catalog*: names per group equal `CATALOG` in order; every factory is exported under the derived name; ids and names are unique; `part`, `keywords`, `desc` are non-empty.
  - *drawings*: no two are equal, and none equals a drawing of the other four catalogs. Compare with the `drawing()` helper of `test/gcp.test.js`, moved to `test/helpers/drawing.js` and imported by the AWS, Azure, Google Cloud and Embedded tests that define it today.
  - *pins*: ids equal `EMBEDDED_PINS[id].rows.flat()`; kinds match; every component has an entry.
  - *pin geometry*: `|at.x| ≤ 28`, `|at.y| ≤ 28`, `0 ≤ at.z ≤ propH`; each row moves in one constant direction; for `view: "top"`, `dir.x * off.y - dir.y * off.x < 0`, where `dir` runs along row 1 and `off` goes from row 1 to row 2 (a mirrored board fails); for `view: "front"`, the row runs toward `+x`.
  - *pin centre*: for items at `(0, 0)` and `(130, -40)`, `pinCentre(svg, id)` is within 0.05 px of `scene.ctx.P(...pinAt(item, id))` from `buildScene`.
  - *rendering*: all themes, no `NaN|undefined|Infinity`, no negative size, no `var(` in static themes, no `<text`, no `data-aws-|data-azure-|data-gcp-`, `propH ≤ 50`.
  - *spread*: `pinAt({ ...embeddedLed(), steps: [2] }, "Anode")` equals `pinAt(embeddedLed(), "Anode")`.
  - *scene*: the §4.2 example renders; its arrow markup comes after the solids.
- [ ] **Step 2: Extend the shared tests.** `static-svg.test.js` gains the Embedded catalog. `exports.test.js` checks `./embedded`, `./embedded/groups` and, for each group that has components, `./embedded/<key>`; `general`, `aws`, `azure` and `gcp` have no `EMBEDDED_CATALOG`.
- [ ] **Step 3: Run `npm test`.** Expected: FAIL, missing exports.
- [ ] **Step 4: Implement the skeleton** (`groups.js`, `kit.js`, `index.js` with the notice from Task 13, package paths, `src/assets/index.js`).
- [ ] **Step 5: Draw the three components** by the Drawing procedure below, with shapes from §5 and pins from §6.1, §6.2 and §6.4.
- [ ] **Step 6: Run `npm test`.** Expected: `# fail 0`.
- [ ] **Step 7: Extend `scripts/check-browser.mjs`.** Add the pack to the clipping audit. Add the check `every key pin is visible`: at 4× size, `document.elementFromPoint` at each projected pin must be inside the `data-pin` group with that id. Run `npm run check:browser`. Expected: `All browser checks passed`.
- [ ] **Step 8: Commit** `feat(COMP-965): add the Embedded pack with three sample components`, and push.
- [ ] **Step 9: Sample milestone. STOP.** Attach to the issue: the sheet without dots, the sheet with dots, and one scene in both themes where `Trig` and `Echo` connect to `IO5` and `IO18` of the ESP32. Ask the owner to approve the look. Set the issue to `blocked`. **Do not start Task 5 before approval.** Changes requested here are applied to the procedure and the samples first.

#### Drawing procedure (Tasks 4–11)

For each component:

1. Open the source in §6.8 and confirm pin order and orientation. If it disagrees with §6, correct the spec in the same commit and say so in the commit body.
2. Declare the layout with `contacts([row(…)])`. Use the true number of contacts; `null` for those without data.
3. Draw back to front with the core solids, `shared/parts.js`, `shared/props.js` and `embedded/parts.js`. Start the prop with one comment line that says what it shows, as existing props do.
4. Draw contacts right after the surface that carries them.
5. Render a sheet with `scripts/contact-sheet.mjs --pins` and look at it in both themes. Ask: can I name the part without its title? Is its dominant shape (§5) the first thing I see? Is it different from every other component so far? Redraw until all three are yes.

---

### Tasks 5–11: The remaining 45 components

Each task is one group with the same steps. The tables give the exact data; names and ids come from §5, pins from §6, shapes from §5.

**Files for each task:** create or extend `src/assets/embedded/<group>.js`; extend `index.js`, `CATALOG` in `test/embedded.test.js`, `EMBEDDED_PINS`, and `package.json` with the group path when the file is new.

**Interfaces:** consumes everything from Task 4; produces the factories and the group list named by its rules.

**Steps for each task:**

- [ ] **Step 1:** Add the group's names to `CATALOG` (full §5 order) and its pins to `EMBEDDED_PINS`. Run `node --test test/embedded.test.js`. Expected: FAIL on the missing names.
- [ ] **Step 2:** Draw each component by the Drawing procedure.
- [ ] **Step 3:** Run `npm test` and `npm run check:browser`. Expected: `# fail 0` and `All browser checks passed`.
- [ ] **Step 4:** Render one sheet of the whole group and check it beside the sheets of earlier groups.
- [ ] **Step 5:** Commit `feat(COMP-965): draw the <group name> components`, and push.

#### Task 5: Boards & Microcontrollers (7 more)

`view: "top"` for all eight boards. Before drawing the Blue Pill, confirm from a board photo that `VB` faces `3.3` (§6.1).

| id | desc | part | keywords |
|---|---|---|---|
| `arduino-uno` | Classic microcontroller board for beginners | Arduino UNO R3 (A000066) | arduino, uno, r3, atmega328p, avr |
| `arduino-nano` | Small breadboard-friendly Arduino board | Arduino Nano (A000005) | arduino, nano, atmega328p, avr |
| `esp8266` | Low-cost Wi-Fi development board | NodeMCU DevKit V1.0 (ESP-12E) | esp8266, nodemcu, esp-12e, wifi, espressif |
| `raspberry-pi-pico` | Compact RP2040 microcontroller board | Raspberry Pi Pico (RP2040) | raspberry pi, pico, rp2040 |
| `raspberry-pi-5` | Single-board computer that runs Linux | Raspberry Pi 5 | raspberry pi, pi 5, sbc, linux, gpio |
| `stm32-blue-pill` | Compact ARM Cortex-M3 board | STM32F103C8T6 Blue Pill | stm32, blue pill, stm32f103c8t6, arm, cortex-m3 |
| `microcontroller-chip` | Microcontroller in a through-hole package | Microchip ATmega328P (28-pin SPDIP) | mcu, microcontroller, atmega328p, avr, dip, ic |

#### Task 6: Sensors (7 more)

`view: "front"` for `temperature-humidity-sensor`.

| id | desc | part | keywords |
|---|---|---|---|
| `temperature-humidity-sensor` | Measures air temperature and humidity | AM2302 (DHT22) | dht22, am2302, dht11, temperature, humidity |
| `motion-sensor` | Detects people by infrared heat | HC-SR501 | hc-sr501, pir, motion, infrared, presence |
| `light-sensor` | Changes resistance with light | GL5528 photoresistor | gl5528, ldr, photoresistor, photocell, cds, light |
| `gas-sensor` | Detects smoke and flammable gas | MQ-2 module | mq-2, mq-135, gas, smoke, lpg |
| `soil-moisture-sensor` | Measures water in soil | Capacitive soil moisture sensor (DFRobot SEN0193) | soil, moisture, capacitive, sen0193, plant |
| `accelerometer-imu` | Measures movement and rotation | GY-521 (MPU-6050) | mpu-6050, mpu6050, gy-521, imu, accelerometer, gyroscope |
| `camera-module` | Captures photos and video | Raspberry Pi Camera Module 3 | camera, csi, imx708, raspberry pi, video |

#### Task 7: Actuators (6)

| id | desc | part | keywords |
|---|---|---|---|
| `servo-motor` | Turns to a set angle | SG90 | sg90, mg90s, servo, pwm |
| `dc-motor` | Geared motor that drives wheels | TT gear motor, 3–6 V | tt motor, dc motor, gearbox, wheel |
| `stepper-motor` | Turns in small exact steps | NEMA 17 bipolar (Pololu 2267) | nema 17, 17hs4401, stepper, bipolar |
| `motor-driver` | Controls the speed and direction of two motors | L298N module | l298n, h-bridge, motor driver |
| `relay-module` | Switches a high-power load | 1-channel 5 V relay (SRD-05VDC-SL-C) | relay, srd-05vdc, switch, 5v |
| `water-pump` | Moves water through a tube | Submersible 3 V DC pump | pump, water, submersible, irrigation |

#### Task 8: Displays & Controls (7 more)

`view: "front"` for `oled-display`, `lcd-display` and `keypad`. The `lcd-display` entry pins down `R/W`, `LED+` and `LED-` (Review Focus 3); the XML check covers the attributes.

| id | desc | part | keywords |
|---|---|---|---|
| `led-strip` | Strip of individually controlled colour LEDs | WS2812B strip | ws2812b, neopixel, rgb, led strip, addressable |
| `oled-display` | Small bright graphic screen | 0.96-inch SSD1306 (I²C) | ssd1306, oled, i2c, 128x64, display |
| `lcd-display` | Two-line character screen | TC1602A 16 × 2 LCD | lcd1602, 1602, hd44780, tc1602a, character, display |
| `push-button` | Closes a circuit while pressed | Omron B3F tactile switch | button, tactile, switch, b3f |
| `potentiometer` | Knob that sets an analog value | Bourns PTV09 | potentiometer, pot, knob, 10k, b10k |
| `keypad` | Sixteen keys for codes and menus | 4 × 4 membrane keypad (Parallax 27899) | keypad, 4x4, matrix, membrane |
| `buzzer` | Makes a warning sound | Active 5 V buzzer | buzzer, ky-012, beep, alarm, sound |

#### Task 9: Connectivity (6)

`view: "top"` for `wifi-bluetooth-module`, `lora-module` and `rs485-can-transceiver`.

| id | desc | part | keywords |
|---|---|---|---|
| `wifi-bluetooth-module` | Radio module for Wi-Fi and Bluetooth | Espressif ESP32-WROOM-32E | wifi, bluetooth, ble, wroom-32e, esp32, radio |
| `lora-module` | Long-range, low-power radio | HopeRF RFM95W | lora, lorawan, rfm95w, sx1276, ra-02, radio |
| `cellular-4g-module` | Mobile network connection | Waveshare SIM7600E-H 4G HAT | 4g, lte, sim7600, cellular, modem, sim |
| `gps-module` | Finds position by satellite | GY-NEO6MV2 (u-blox NEO-6M) | gps, gnss, neo-6m, u-blox, location |
| `rfid-reader` | Reads contactless cards and tags | RFID-RC522 (NXP MFRC522) | rfid, rc522, mfrc522, nfc, card |
| `rs485-can-transceiver` | Links devices over a long two-wire bus | SN75176B (RS-485) | rs-485, rs485, max485, can bus, sn65hvd230, tja1050, modbus |

#### Task 10: Power (6)

| id | desc | part | keywords |
|---|---|---|---|
| `li-ion-battery` | Rechargeable lithium cell | 18650 cell (Panasonic NCR18650B) | 18650, li-ion, lithium, battery, cell |
| `aa-battery-holder` | Holds four AA batteries | 4 × AA holder, 6 V | aa, battery holder, 6v |
| `charger-module` | Charges one lithium cell from USB | TP4056 with protection | tp4056, charger, lithium, usb-c |
| `buck-converter` | Steps voltage down efficiently | LM2596S module | lm2596, buck, step-down, regulator, dc-dc |
| `power-adapter` | Turns mains power into low voltage | Mean Well GST25A | adapter, power supply, barrel, 5.5x2.1, mains |
| `solar-panel` | Makes power from sunlight | 6 V, 1 W panel | solar, panel, photovoltaic, pv |

#### Task 11: Basic Components (6)

`view: "front"` for `transistor`, with the flat side toward the viewer. `breadboard` has `pins: []`; add the test *exactly one component has no pins: the breadboard*, and *`pinAt(embeddedBreadboard(), "+")` throws /has no pins/*.

| id | desc | part | keywords |
|---|---|---|---|
| `breadboard` | Connects parts without solder | 400-point solderless breadboard | breadboard, solderless, prototype, 400 |
| `resistor` | Limits current | Axial through-hole resistor | resistor, ohm, 220, 10k |
| `capacitor` | Stores and smooths charge | Radial aluminium electrolytic capacitor | capacitor, electrolytic, farad, filter |
| `diode` | Lets current flow one way | 1N4007 | 1n4007, diode, rectifier |
| `transistor` | Switches or amplifies current | onsemi P2N2222A (TO-92) | 2n2222, p2n2222a, bc547, npn, to-92 |
| `crystal-oscillator` | Gives a steady clock signal | HC-49/US crystal | crystal, 16mhz, hc-49, clock, quartz |

After this task the totals test is complete: `[8, 8, 6, 8, 6, 6, 6]`, 48 in all.

---

### Task 12: Showcase

**Files:**
- Modify: `showcase/registry.js`, `showcase/app.js`, `showcase/styles.css`, `index.html`, `scripts/check-browser.mjs`

**Interfaces:**
- Consumes: the Embedded registry, `pinAt`.
- Produces: `serviceItems({ …, domain = "cloud" })` (keyword) and `servicePackEntry({ …, noun = "service" })` (description). An Embedded item also has `pins` (from `meta`) and `part`; its keywords include `meta.part`, `meta.keywords` and every pin id. `pinDots(sceneItem)` returns one overlay item with a dot per pin: `power` red, `ground` ink, `signal` blue, `passive` metal.

- [ ] **Step 1: Write the failing browser checks.** Give `checkShowcaseTab` a `group` parameter instead of the fixed `databases`, and keep the three cloud calls on `databases`. Add:
  - the Embedded tab: 48 components; query `hc-sr04` finds `Ultrasonic Sensor` only; group `sensors` shows 8; both themes captured;
  - in that tab, query `r/w` finds `LCD Display` only, and query `cloud` finds nothing;
  - open the ESP32: `#inspector-pins` has one row per key pin, the first reading `3V3`, `power` and its position;
  - with `#inspector-pins-toggle` pressed, the stage has one `.pin-dot` per key pin per pane; after that, the SVG from **Copy SVG** contains no `pin-dot` (Review Focus 5);
  - open the Breadboard: the section reads `No electrical pins` and the switch is hidden; open Amazon EC2: the section is hidden.
- [ ] **Step 2: Run `npm run check:browser`.** Expected: FAIL on the new checks only.
- [ ] **Step 3: Implement.** The switch lives in `state.inspector.showPins` (default `false`, reset when another item opens), not in `opts`, because `opts` feeds the export. Only `renderInspectorStage()` adds `pinDots`. The tab follows Google Cloud; the palette tab `Embedded Palette (7)` follows `Google Cloud Palette (19)`. New styles follow `DESIGN.md`: 1 px hairlines, no nested card.
- [ ] **Step 4: Run `npm run check:browser` and `npm test`.** Expected: all pass. Look at the inspector capture at 1400 px and 390 px wide: no horizontal scroll, readable table.
- [ ] **Step 5: Commit** `feat(COMP-965): show the Embedded pack and its pins in the showcase`.

---

### Task 13: Export, documents, notices and final baselines

**Files:**
- Modify: `scripts/export-svg.mjs`, `test/helpers/drawing-hashes.js`, `test/fixtures/drawing-hashes.json`, `test/embedded.test.js`, `package.json`, `README.md`, `PRODUCT.md`, `index.html`, `src/assets/embedded/index.js`, `docs/flows/README.md`, header comments in `src/assets/index.js`, `service-kit.js`, `shared/parts.js`
- Create: `docs/flows/embedded-component-assets.md`

- [ ] **Step 1: Add the language test.** It reads every file in `src/assets/embedded`, `src/assets/shared/pins.js`, the Embedded tests and fixture, the flow document, the spec and this plan, and fails on any Vietnamese letter. Build the pattern from code point numbers, never from literal letters, so the test file passes its own check: U+0102–0103, U+0110–0111, U+0128–0129, U+0168–0169, U+01A0–01A1, U+01AF–01B0 and U+1EA0–1EF9.
- [ ] **Step 2: Add `["embedded", EMBEDDED_CATALOG, embeddedAssetSVG]` to the export script.** Run `npm run export:svg`. Expected: the count grows by 96, and `dist/svg/light/embedded/boards/esp32.svg` exists.
- [ ] **Step 3: Write the flow document** with the headings of `gcp-service-assets.md`: Purpose, Diagram, Steps, Groups and component counts, Pin rules (§4.3, §4.5, evidence levels), Adding a new component, Adding another domain (§7.4), Limitations (§12), Changelog. Add its row to the index.
- [ ] **Step 4: Update the README**: introduction, the §4.2 example, import paths, counts, structure table, and the sentence *"Pin data supports illustration; it is not a wiring reference."* Update `package.json` `description` and add the keywords `embedded`, `electronics`, `arduino`, `esp32`, `raspberry-pi`. Add Embedded to the pack list in `PRODUCT.md`.
- [ ] **Step 5: Add the trademark notice** to the README, the showcase popover and `embedded/index.js`. Read each owner's current trademark page first and use its owner name:

  > Arduino is a trademark of Arduino S.r.l. Raspberry Pi is a trademark of Raspberry Pi Ltd. Espressif, ESP32 and ESP8266 are trademarks of Espressif Systems (Shanghai) Co., Ltd. STM32 is a trademark of STMicroelectronics International N.V. or its affiliates. All other product names and brands are property of their respective owners.

  Extend the "not affiliated with or endorsed by" sentence with these four owners.
- [ ] **Step 6: Add Embedded to `drawingHashes()`** and run `node scripts/snapshot-drawings.mjs`. Expected: `Wrote 921 fingerprints`, additions only.
- [ ] **Step 7: Run `npm test`.** Expected: `# fail 0`. Commit `docs(COMP-965): document and export the Embedded pack`.

---

### Task 14: Full verification and pull request

- [ ] **Step 1: Run and read the full output of** `npm run build:types`, `npm test` (after the build, so declaration files are checked), `npm run check:browser`, `npm run export:svg`, `npm pack --dry-run`. Expected: no error; the package lists `src/assets/embedded/` and `dist/types/assets/embedded/`.
- [ ] **Step 2: Check the types from outside.** In a temporary folder, type-check with `strict`: `const p: [number, number, number] = pinAt(embeddedEsp32(), "IO18")` and `embeddedEsp32.meta.pins[0].kind`. Expected: no error.
- [ ] **Step 3: Review all 48 drawings** on one sheet per group in both themes. Apply the three questions of the Drawing procedure across the whole pack. Fix and repeat.
- [ ] **Step 4: Get an independent review** of the whole branch with superpowers:requesting-code-review. Fix Critical and Important findings, then repeat Step 1.
- [ ] **Step 5: Merge `origin/main` into the branch if it moved**, and repeat Step 1.
- [ ] **Step 6: Open the PR** into `main` titled `feat(COMP-965): add the Embedded asset pack`. The body is in English: flow diagram, what changed, verification, limitations, review guide by commit. Set the issue's `pr_url`, attach the group sheets, and move the issue to `in_review`. Do not merge.
