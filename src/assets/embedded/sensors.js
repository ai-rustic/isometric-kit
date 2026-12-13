/**
 * Embedded group 2 · Sensors.
 *
 * Sensors are named by what they measure; `part` is the common module their
 * pins follow. A module with a pin row on its edge stands on those pins, as in
 * a breadboard. Props draw around c = the centre of the footprint on the
 * ground and stay inside ±28.
 */

import { cylinder, onFace, roundedBox } from "../../core/shapes.js";
import { contacts, row } from "../shared/pins.js";
import { box2, circle, dot, fill2, line2, line3, panel, waves } from "../shared/parts.js";
import { slab } from "../shared/props.js";
import { componentsOf } from "./kit.js";
import { dome, ic, pcb, pinRow, terminal } from "./parts.js";

const component = componentsOf("sensors");
const f2 = (n) => n.toFixed(2);

/* ---------- pin layouts ---------- */

const RAILS = { VCC: "power", Vcc: "power", VDD: "power", GND: "ground" };
/** One row of legs along x, ending on the ground. */
const legRow = (ids, x, y, step, o = {}) => contacts([row({ ids, from: [x, y, 0], step: [step, 0, 0], kinds: RAILS, look: "round", size: 1.15, ...o })]);

// AM2302 / DHT22, seen from its slotted side. Leg 3 has no use of its own.
const HUMIDITY = legRow(["VDD", "DATA", null, "GND"], -8.4, 0, 5.6);
// HC-SR04, seen from the side of its two transducers.
const ULTRASONIC = legRow(["Vcc", "Trig", "Echo", "GND"], -7.5, -1.5, 5);
// HC-SR501, dome up, pins toward the viewer.
const MOTION = legRow(["GND", "OUT", "VCC"], -5.4, 14.5, 5.4);
const LIGHT = legRow(["1", "2"], -6, 0, 12, { kind: "passive", size: 1.3 });
const GAS = legRow(["VCC", "GND", "DOUT", "AOUT"], -8.1, 14, 5.4);
// The three contacts of the cable connector at the top of the probe.
const SOIL = contacts([row({ ids: ["GND", "VCC", "AOUT"], from: [-10.6, 2.2, 44], step: [4.6, 0, 0], kinds: RAILS, size: 1 })]);
const IMU = legRow(["VCC", "GND", "SCL", "SDA", "XDA", "XCL", "AD0", "INT"], -17.5, 13, 5);
// The end of the 15-way ribbon cable: one connector, so one pin.
const CAMERA = contacts([row({ ids: ["CSI"], from: [0, 23.8, 1.2], step: [0, 0, 0], size: 1.8 })]);
// Bosch BME280 I2C environmental breakout (temperature, humidity, barometric pressure).
const BME280 = legRow(["VCC", "GND", "SCL", "SDA"], -8.1, 12.5, 5.4);
// INA219 high-side I2C current and power sensor with screw terminal for load sensing.
const CURRENT = contacts([
  row({ ids: ["VCC", "GND", "SCL", "SDA"], from: [-8.1, 14, 0], step: [5.4, 0, 0], kinds: RAILS, look: "round", size: 1.15 }),
  row({ ids: ["VIN+", "VIN-"], from: [-2.9, -11.2, 21], step: [5.8, 0, 0], kind: "passive", look: "round", size: 1.3 }),
]);
// INMP441 omnidirectional I2S MEMS microphone breakout.
const MIC = legRow(["VDD", "GND", "SD", "WS", "SCK", "L/R"], -10.5, 12, 4.2);

/* ---------- props ---------- */

function humidityProp(ctx, c) {
  // A white case full of slots on four legs: air flows in, its warmth and damp are measured.
  const { x, y, z } = c, low = z + 11, w = 28, h = 31, d = 9;
  let out = pinRow(ctx, c, HUMIDITY, { top: low + 1, strip: false });
  out += roundedBox(ctx, { x: x - w / 2, y: y - d / 2, z: low, w, d, h, r: 1.6, material: "paperwhite" });
  let slots = "";
  for (let v = 0; v < 6; v++) for (let u = 0; u < 4; u++) slots += box2(ctx, 3 + u * 5.9, 8.4 + v * 3.6, 4.3, 1.9, "charcoal-top", { rx: 0.9, sw: 0.5 });
  return out + onFace(ctx, "left", x - w / 2, y + d / 2, low + h, slots + dot(ctx, w / 2, 4, 1.7, "stone-right", 0.8));
}

function ultrasonicProp(ctx, c) {
  // An upright board with two round transducers, like a pair of eyes: one sends a sound, the other hears it come back.
  // It stands on its four legs, as when it is plugged into a breadboard.
  const z = c.z, y = c.y - 5.4, f = y + 2.4, R = 9, low = z + 13, ez = low + 16;
  let out = panel(ctx, {
    x: c.x - 27, y, z: low, w: 54, h: 28, t: 2.4, material: "blue",
    draw: (w, h) => [[3, 3], [w - 3, 3], [3, h - 3], [w - 3, h - 3]].map(([u, v]) => dot(ctx, u, v, 1.3, "paperwhite-top", 0.6)).join(""),
  });
  // The timing crystal between the eyes.
  out += roundedBox(ctx, { x: c.x - 3.2, y: f, z: low + 21, w: 6.4, d: 2, h: 3.4, r: 1, material: "metal" });
  // The pin header under the lower edge, its legs straight down to the ground.
  out += pinRow(ctx, c, ULTRASONIC, { top: low, strip: false });
  out += roundedBox(ctx, { x: c.x - 10.5, y: f, z: low - 1.6, w: 21, d: 3, h: 4.6, r: 0.4, material: "charcoal" });
  for (const ox of [c.x - 14.5, c.x + 14.5]) {
    out += slab(ctx, { y: f, t: 11, material: "metal", pts: circle(ox, ez, R, 36), smooth: true });
    const mesh = [-4, 0, 4].map((k) => { const l = Math.sqrt(R * R * 0.5 - k * k); return `M${R + k} ${f2(R - l)}v${f2(2 * l)}M${f2(R - l)} ${R + k}h${f2(2 * l)}`; }).join("");
    out += onFace(ctx, "left", ox - R, f + 11, ez + R, dot(ctx, R, R, R * 0.76, "charcoal-top", 0.9) + line2(ctx, mesh, "metal-top", 0.7, 0.6));
  }
  return out;
}

function motionProp(ctx, c) {
  // A white dome cut into many small lenses, on a green board: it notices the warmth of a person who moves.
  const { x, y, z } = c, low = z + 11, top = low + 2.4;
  let out = pinRow(ctx, c, MOTION, { top: low });
  out += pcb(ctx, { x: x - 22, y: y - 17, z: low, w: 44, d: 34, material: "green" });
  out += roundedBox(ctx, { x: x - 15, y: y - 16, z: top, w: 30, d: 28, h: 2.4, r: 2, material: "paperwhite" });
  // The lens pattern: rings and spokes that follow the ball.
  const facets = ({ x: sx, y1, R }) => {
    const p = (lat, lon) => { const a = (lon * Math.PI) / 180, b = (lat * Math.PI) / 180, r = 12; return ctx.P(x + r * Math.cos(b) * Math.cos(a), y - 2 + r * Math.cos(b) * Math.sin(a), top + 4.4 + r * Math.sin(b)); };
    const path = (pts) => `M${pts.map((q) => q.map(f2).join(" ")).join("L")}`;
    let d = "";
    for (const lat of [22, 45, 68]) d += path(Array.from({ length: 25 }, (_, k) => p(lat, -62 + k * 8.9)));
    for (let lon = -30; lon <= 120; lon += 30) d += path(Array.from({ length: 8 }, (_, k) => p((k * 68) / 7, lon)));
    return `<path d="${d}" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.45 })}/><path d="M${f2(sx - R * 0.7)} ${f2(y1)}A${f2(R * 0.72)} ${f2(R * 0.72)} 0 0 1 ${f2(sx - R * 0.2)} ${f2(y1 - R * 0.68)}" ${ctx.paint({ stroke: "#ffffff", sw: 2, opacity: 0.8 })}/>`;
  };
  out += dome(ctx, { cx: x, cy: y - 2, z: top + 2.4, r: 12, wall: 2, material: "paperwhite", inside: facets });
  // The two knobs that set distance and hold time.
  for (const u of [-19, 16]) out += roundedBox(ctx, { x: x + u, y: y + 11, z: top, w: 4.6, d: 4.6, h: 3, r: 0.5, material: "orange" });
  return out;
}

function lightProp(ctx, c) {
  // A round disc on two legs with a winding track on its face: the more light, the more current it lets through.
  const { x, y, z } = c, R = 15, oz = z + 12 + R, f = y + 3;
  let out = pinRow(ctx, c, LIGHT, { top: z + 14, w: 2.1, strip: false });
  out += slab(ctx, { y: y - 3, t: 6, material: "orange", pts: circle(x, oz, R, 40), smooth: true });
  let d = `M${f2(R - 7.6)} ${f2(R - 7)}`;
  for (let k = 0; k < 5; k++) d += `${k ? "h3.8" : ""}V${f2(k % 2 ? R - 7.6 : R + 7.6)}`;
  return out + onFace(ctx, "left", x - R, f, oz + R,
    dot(ctx, R, R, R - 2.6, "paperwhite-top", 0.9) + `<path d="${d}" ${ctx.paint({ stroke: "red-right", sw: 2.2, cap: "butt", scaling: true })}/>` + dot(ctx, R - 11, R, 1, "metal-top") + dot(ctx, R + 11, R, 1, "metal-top"));
}

function gasProp(ctx, c) {
  // A metal drum with a woven cap on a small board: air goes through the mesh, smoke or gas is noticed.
  const { x, y, z } = c, low = z + 11, top = low + 2.4;
  let out = pinRow(ctx, c, GAS, { top: low });
  out += pcb(ctx, { x: x - 24, y: y - 16.5, z: low, w: 48, d: 33, material: "blue" });
  out += onFace(ctx, "top", x, y, top, dot(ctx, 20, -13, 1.2, "paperwhite-top", 0.6) + dot(ctx, 19, 11.5, 1.1, "green-top") + dot(ctx, 19, 7.5, 1.1, "red-top"));
  out += cylinder(ctx, { cx: x - 6, cy: y - 3, z: top, r: 13, h: 3, material: "orange" });
  const weave = ({ x: sx, y0, y1, R }) => {
    let d = "";
    for (let k = -4; k <= 4; k++) { const u = (k * R) / 4.6, lift = Math.sqrt(R * R - u * u); d += `M${f2(sx + u)} ${f2(y0 + lift * 0.56)}V${f2(y1 - lift * 0.96)}`; }
    for (let k = -1; k <= 6; k++) { const v = y1 + 8 - k * 3.4, up = Math.max(0, y1 - v), half = Math.sqrt(Math.max(0, R * R - up * up)); d += `M${f2(sx - half)} ${f2(v)}Q${f2(sx)} ${f2(v + half * 0.5)} ${f2(sx + half)} ${f2(v)}`; }
    return `<path d="${d}" ${ctx.paint({ stroke: "ink", sw: 0.7, opacity: 0.45 })}/>`;
  };
  out += dome(ctx, { cx: x - 6, cy: y - 3, z: top + 3, r: 10.4, wall: 7, material: "metal", inside: weave });
  return out + roundedBox(ctx, { x: x + 12, y: y - 8, z: top, w: 6, d: 6, h: 4, r: 0.5, material: "blue" }) + onFace(ctx, "top", x + 12, y - 8, top + 4, dot(ctx, 3, 3, 1.8, "metal-top", 0.7) + line2(ctx, "M1.8 3h2.4", "ink", 0.8)) +
    ic(ctx, { x: x + 11, y: y + 2, z: top, w: 5, d: 7, n: 4 });
}

function soilProp(ctx, c) {
  // A long dark probe stuck into a block of earth beside a young plant: is the soil wet enough?
  const { x, y, z } = c, ground = z + 13, px = x - 13, f = y + 1;
  let out = roundedBox(ctx, { x: x - 26, y: y - 16, z, w: 52, d: 32, h: 11, r: 3, material: "hair" });
  out += roundedBox(ctx, { x: x - 26, y: y - 16, z: z + 11, w: 52, d: 32, h: 2, r: 3, material: "aws-developer-tools" });
  out += onFace(ctx, "top", x, y, ground, [[-20, -9], [2, -11], [20, -6], [-2, 11], [8, 5], [22, 9]].map(([u, v]) => dot(ctx, u, v, 1, "aws-developer-tools-right", 0.4)).join(""));
  // The probe: its blade ends in the soil, its small parts sit at the top behind the cable connector.
  out += onFace(ctx, "top", px, f, ground, `<ellipse cx="7" cy="-1" rx="10" ry="3" ${ctx.paint({ fill: "hair-top" })}/>`);
  out += slab(ctx, { y: f - 2, t: 2, material: "charcoal", pts: [[px, ground - 0.4], [px + 14, ground - 0.4], [px + 14, z + 46], [px, z + 46]] });
  out += onFace(ctx, "left", px, f, z + 46, box2(ctx, 2, 17, 10, 14, "teal-top", { rx: 1, sw: 0.7 }) + line2(ctx, "M0 14.4H14", "paperwhite-top", 0.9) + box2(ctx, 3, 10, 3, 2.2, "metal-top") + box2(ctx, 8, 10, 3, 2.2, "yellow-top"));
  out += roundedBox(ctx, { x: px - 0.4, y: f, z: z + 38, w: 14.8, d: 4.4, h: 6, r: 0.4, material: "paperwhite" }) + SOIL.draw(ctx, c);
  // The young plant.
  const sx = x + 14, sy = y + 2, leaf = (dx, up, tone) => { const [a, b] = [ctx.P(sx, sy, ground + up), ctx.P(sx + dx, sy, ground + up + 8)]; const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, nx = (b[1] - a[1]) * 0.45, ny = (a[0] - b[0]) * 0.45; return `<path d="M${f2(a[0])} ${f2(a[1])}Q${f2(mx + nx)} ${f2(my + ny)} ${f2(b[0])} ${f2(b[1])}Q${f2(mx - nx)} ${f2(my - ny)} ${f2(a[0])} ${f2(a[1])}Z" ${ctx.paint({ fill: tone, stroke: "ink", sw: 1.2 })}/>`; };
  out += line3(ctx, [sx, sy, ground], [sx, sy, ground + 13], { sw: 3.4 }) + line3(ctx, [sx, sy, ground], [sx, sy, ground + 13], { color: "green-right", sw: 1.6 });
  return out + leaf(-12, 9, "green-left") + leaf(13, 12, "green-top");
}

function imuProp(ctx, c) {
  // A small board with three arrows growing out of its chip: movement along, across and up.
  const { x, y, z } = c, low = z + 11, top = low + 2.4, cx = x - 1, cy = y - 3;
  let out = pinRow(ctx, c, IMU, { top: low });
  out += pcb(ctx, { x: x - 22, y: y - 16, z: low, w: 44, d: 32, material: "blue" });
  out += onFace(ctx, "top", x, y, top, dot(ctx, -17.5, -11.5, 2, "paperwhite-top", 0.8) + dot(ctx, 17.5, -11.5, 2, "paperwhite-top", 0.8) + box2(ctx, 12, 0, 3, 1.8, "yellow-top") + box2(ctx, 12, 4, 3, 1.8, "yellow-top") + dot(ctx, -15, 5, 1.1, "green-top"));
  out += roundedBox(ctx, { x: cx - 5, y: cy - 5, z: top, w: 10, d: 10, h: 2, r: 0.6, material: "panel" });
  const arrow = (to, tone) => {
    const a = ctx.P(cx, cy, top + 3), b = ctx.P(cx + to[0], cy + to[1], top + 3 + to[2]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], m = [b[0] - u[0] * 7, b[1] - u[1] * 7];
    const shaft = (stroke, sw) => `<path d="M${f2(a[0])} ${f2(a[1])}L${f2(m[0])} ${f2(m[1])}" ${ctx.paint({ stroke, sw, scaling: true })}/>`;
    return shaft("ink", 4.4) + shaft(tone, 2.6) + `<path d="M${f2(b[0])} ${f2(b[1])}L${f2(m[0] - u[1] * 4.4)} ${f2(m[1] + u[0] * 4.4)}L${f2(m[0] + u[1] * 4.4)} ${f2(m[1] - u[0] * 4.4)}Z" ${ctx.paint({ fill: tone, stroke: "ink", sw: 1.2 })}/>`;
  };
  return out + arrow([0, 0, 29], "aws-migration-top") + arrow([0, 21, 0], "aws-cloud-financial-top") + arrow([22, 0, 0], "red-top");
}

function cameraProp(ctx, c) {
  // A small square board with a lens in its middle, held up by the flat cable that leaves its lower edge: pictures go straight to the computer.
  const { x, y, z } = c, w = 36, h = 34, low = z + 15, f = y - 9, oz = low + 18;
  const strip = (pts, fill, stroke = "ink") => `<path d="M${pts.map((p) => ctx.P(...p).map(f2).join(" ")).join("L")}Z" ${ctx.paint({ fill, stroke, sw: stroke === "ink" ? 1.1 : 0.6 })}/>`;
  // The cable: straight down from the board, round a soft bend, then flat along the ground.
  const half = 11, bent = Array.from({ length: 9 }, (_, k) => { const a = (k * Math.PI) / 16; return [f - 1 + 7 * (1 - Math.cos(a)), z + 8 - 6.8 * Math.sin(a)]; });
  const run = [[f - 1, low + 1], ...bent, [y + 27, z + 1.2]], at = (s, [v, zz]) => [x + s * half, v, zz];
  const band = (pts, fill, stroke) => strip([...pts.map((p) => at(-1, p)), ...pts.slice().reverse().map((p) => at(1, p))], fill, stroke);
  let cable = band(run, "paperwhite-left") + band(run.slice(-2), "paperwhite-top", "paperwhite-top");
  for (let k = 1; k < 8; k++) cable += `<path d="M${run.map(([v, zz]) => ctx.P(x - half + (k * half) / 4, v, zz).map(f2).join(" ")).join("L")}" ${ctx.paint({ stroke: "ink", sw: 0.7, opacity: 0.22 })}/>`;
  cable += band([[y + 20.4, z + 1.2], [y + 27, z + 1.2]], "aws-migration-top") + band(run, "none");
  let out = `<g class="iso-cable">${cable}</g>` + CAMERA.draw(ctx, c);
  out += `<g class="iso-board">${panel(ctx, {
    x: x - w / 2, y: f - 2.4, z: low, w, h, t: 2.4, material: "green",
    draw: (W, H) => [[3.6, 3.6], [W - 3.6, 3.6], [3.6, H - 12], [W - 3.6, H - 12]].map(([u, v]) => dot(ctx, u, v, 2.4, "yellow-top", 0.7) + dot(ctx, u, v, 1.3, "paperwhite-top", 0.6)).join("") +
      box2(ctx, 11, 2, 3, 1.8, "metal-top") + box2(ctx, 16, 2, 2, 1.8, "yellow-top") + box2(ctx, 6, H - 5, 24, 3.4, "charcoal-top", { rx: 0.5, sw: 0.8 }),
  })}</g>`;
  // The square camera body and, on it, the short round lens.
  const R = 5.6;
  let lens = roundedBox(ctx, { x: x - 8.5, y: f, z: oz - 8.5, w: 17, d: 3.6, h: 17, r: 0.8, material: "charcoal" });
  lens += onFace(ctx, "left", x - 8.5, f + 3.6, oz + 8.5, `<rect x="1.6" y="1.6" width="13.8" height="13.8" rx="1.2" ${ctx.paint({ stroke: "metal-top", sw: 0.8, opacity: 0.45 })}/>`);
  lens += slab(ctx, { y: f + 3.6, t: 2.4, material: "charcoal", pts: circle(x, oz, R, 36), smooth: true });
  lens += onFace(ctx, "left", x - R, f + 6, oz + R, dot(ctx, R, R, 4, "panel-right", 0.9) + dot(ctx, R, R, 2.7, "blue-top", 0.9) + `<path d="M${R - 1.5} ${R - 0.3}A1.6 1.6 0 0 1 ${R - 0.1} ${R - 1.6}" ${ctx.paint({ stroke: "#ffffff", sw: 1.3, opacity: 0.9 })}/>`);
  return out + `<g class="iso-lens">${lens}</g>`;
}

function bme280Prop(ctx, c) {
  // A compact purple breakout board carrying the tiny silver Bosch sensor can with its pressure vent pinhole.
  const { x, y, z } = c, low = z + 11, top = low + 2.4;
  let out = pinRow(ctx, c, BME280, { top: low });
  out += pcb(ctx, { x: x - 17, y: y - 14, z: low, w: 34, d: 28, material: "purple" });
  out += onFace(ctx, "top", x, y, top,
    dot(ctx, -13, -10, 2, "paperwhite-top", 0.7) + dot(ctx, 13, -10, 2, "paperwhite-top", 0.7) +
    box2(ctx, -12, 2, 3, 1.8, "yellow-top") + box2(ctx, 9, 2, 3, 1.8, "yellow-top") +
    line2(ctx, "M-8 10V5M-2.7 10V5M2.7 10V5M8 10V5", "yellow-top", 0.9, 0.7));
  // Silver metal environmental sensor lid with its tiny barometric vent pinhole.
  out += roundedBox(ctx, { x: x - 6, y: y - 6, z: top, w: 12, d: 10, h: 3.2, r: 0.6, material: "metal" });
  return out + onFace(ctx, "top", x - 6, y - 6, top + 3.2, dot(ctx, 8.6, 5, 1.3, "charcoal-top", 0.8) + line2(ctx, "M2.4 3.4H5.4M2.4 6.6H5.4", "ink", 0.7, 0.35));
}

function currentProp(ctx, c) {
  // A blue board with a green screw terminal and a wide black shunt resistor: measures current and bus voltage over I2C.
  const { x, y, z } = c, low = z + 11, top = low + 2.4;
  const frontRow = contacts([row({ ids: ["VCC", "GND", "SCL", "SDA"], from: [-8.1, 14, 0], step: [5.4, 0, 0], kinds: RAILS, look: "round", size: 1.15 })]);
  let out = pinRow(ctx, c, frontRow, { top: low });
  // Replace frontRow draw with CURRENT row 0 so data-pin matches once cleanly.
  out = out.replace(/<g data-pin="[^"]+">.*?<\/g>/g, "") + CURRENT.draw(ctx, c, 0);
  out += pcb(ctx, { x: x - 21, y: y - 16, z: low, w: 42, d: 32, material: "blue" });
  out += onFace(ctx, "top", x, y, top, dot(ctx, -17, -12, 1.7, "paperwhite-top", 0.7) + dot(ctx, 17, -12, 1.7, "paperwhite-top", 0.7) + dot(ctx, 16, 10, 1.2, "green-top"));
  // Green screw terminal along the back edge for VIN+ and VIN-.
  out += terminal(ctx, { x: x - 5.8, y: y - 15, z: top, n: 2, pitch: 5.8, depth: 7.6, h: 7.6, material: "green" }) + CURRENT.draw(ctx, c, 1);
  // Wide current-sense shunt resistor block with silver end caps and the INA219 chip beside it.
  out += roundedBox(ctx, { x: x - 14, y: y - 2, z: top, w: 14, d: 7, h: 2.8, r: 0.4, material: "metal" });
  out += roundedBox(ctx, { x: x - 11.4, y: y - 2, z: top, w: 8.8, d: 7, h: 3, r: 0.3, material: "charcoal" });
  return out + ic(ctx, { x: x + 6, y: y - 1, z: top, w: 8, d: 7, h: 2, n: 4 });
}

function micProp(ctx, c) {
  // A round purple breakout disc with a gold-ringed acoustic port in its center: turns sound into digital I2S audio.
  const { x, y, z } = c, low = z + 11, top = low + 2.4;
  let out = pinRow(ctx, c, MIC, { top: low });
  out += cylinder(ctx, { cx: x, cy: y - 2, z: low, r: 16.5, h: 2.4, material: "purple" });
  out += onFace(ctx, "top", x, y - 2, top,
    dot(ctx, 0, 0, 6.2, "yellow-top", 1) +
    dot(ctx, 0, 0, 3.2, "charcoal-top", 0.9) +
    dot(ctx, -11, -3, 1.3, "paperwhite-top", 0.7) + dot(ctx, 11, -3, 1.3, "paperwhite-top", 0.7));
  return out + waves(ctx, [x, y - 2, top + 4], { n: 3, r0: 6, step: 4.5, color: "aws-storage-top", sw: 1.9 });
}

/* ---------- components ---------- */

export const embeddedTemperatureHumiditySensor = component({
  id: "temperature-humidity-sensor", name: "Temperature & Humidity Sensor", desc: "Measures air temperature and humidity", part: "AM2302 (DHT22)",
  keywords: ["dht22", "am2302", "dht11", "temperature", "humidity"],
  pins: HUMIDITY.pins, prop: humidityProp, propH: 42,
});
export const embeddedUltrasonicSensor = component({
  id: "ultrasonic-sensor", name: "Ultrasonic Sensor", desc: "Measures distance with sound", part: "HC-SR04",
  keywords: ["hc-sr04", "distance", "sonar", "range"],
  pins: ULTRASONIC.pins, prop: ultrasonicProp, propH: 42,
});
export const embeddedMotionSensor = component({
  id: "motion-sensor", name: "Motion Sensor (PIR)", desc: "Detects people by infrared heat", part: "HC-SR501",
  keywords: ["hc-sr501", "pir", "motion", "infrared", "presence"],
  pins: MOTION.pins, prop: motionProp, propH: 30,
});
export const embeddedLightSensor = component({
  id: "light-sensor", name: "Light Sensor", desc: "Changes resistance with light", part: "GL5528 photoresistor",
  keywords: ["gl5528", "ldr", "photoresistor", "photocell", "cds", "light"],
  pins: LIGHT.pins, prop: lightProp, propH: 42,
});
export const embeddedGasSensor = component({
  id: "gas-sensor", name: "Gas Sensor", desc: "Detects smoke and flammable gas", part: "MQ-2 module",
  keywords: ["mq-2", "mq-135", "gas", "smoke", "lpg"],
  pins: GAS.pins, prop: gasProp, propH: 36,
});
export const embeddedSoilMoistureSensor = component({
  id: "soil-moisture-sensor", name: "Soil Moisture Sensor", desc: "Measures water in soil", part: "Capacitive soil moisture sensor (DFRobot SEN0193)",
  keywords: ["soil", "moisture", "capacitive", "sen0193", "plant"],
  pins: SOIL.pins, prop: soilProp, propH: 46,
});
export const embeddedAccelerometerImu = component({
  id: "accelerometer-imu", name: "Accelerometer / IMU", desc: "Measures movement and rotation", part: "GY-521 (MPU-6050)",
  keywords: ["mpu-6050", "mpu6050", "gy-521", "imu", "accelerometer", "gyroscope"],
  pins: IMU.pins, prop: imuProp, propH: 46,
});
export const embeddedCameraModule = component({
  id: "camera-module", name: "Camera Module", desc: "Captures photos and video", part: "Raspberry Pi Camera Module 3",
  keywords: ["camera", "csi", "imx708", "raspberry pi", "video"],
  pins: CAMERA.pins, prop: cameraProp, propH: 50,
});
export const embeddedBme280Sensor = component({
  id: "bme280-sensor", name: "Barometric / Env Sensor", desc: "Measures temperature, humidity, and air pressure over I2C", part: "Bosch BME280 breakout",
  keywords: ["bme280", "bmp280", "pressure", "barometer", "temperature", "humidity", "i2c"],
  pins: BME280.pins, prop: bme280Prop, propH: 19,
});
export const embeddedCurrentSensor = component({
  id: "current-sensor", name: "Current / Power Sensor", desc: "Measures DC current, voltage, and power over I2C", part: "TI INA219 breakout",
  keywords: ["ina219", "current", "voltage", "power", "shunt", "i2c", "energy"],
  pins: CURRENT.pins, prop: currentProp, propH: 24,
});
export const embeddedMicrophoneModule = component({
  id: "microphone-module", name: "I2S Microphone", desc: "Captures digital audio over I2S", part: "InvenSense INMP441 breakout",
  keywords: ["inmp441", "microphone", "mic", "i2s", "audio", "voice", "sound"],
  pins: MIC.pins, prop: micProp, propH: 34,
});

/** The Sensors components, in catalog order. */
export const EMBEDDED_SENSORS_COMPONENTS = Object.freeze([
  embeddedTemperatureHumiditySensor, embeddedUltrasonicSensor, embeddedMotionSensor, embeddedLightSensor, embeddedGasSensor, embeddedSoilMoistureSensor, embeddedAccelerometerImu, embeddedCameraModule, embeddedBme280Sensor, embeddedCurrentSensor, embeddedMicrophoneModule,
]);
