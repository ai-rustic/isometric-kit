/**
 * Embedded group 3 · Actuators.
 *
 * Parts that move, switch or pump. Props draw around c = the centre of the
 * footprint on the ground and stay inside ±28.
 */

import { cylinder, onFace, roundedBox } from "../../core/shapes.js";
import { contacts, row } from "../shared/pins.js";
import { box2, circle, dot, line2, path3 } from "../shared/parts.js";
import { slab } from "../shared/props.js";
import { componentsOf } from "./kit.js";
import { bend, cord, ic, legs, pcb, RAISED, standing, terminal, usb } from "./parts.js";

const component = componentsOf("actuators");
const f2 = (n) => n.toFixed(2);

/* ---------- pin layouts ---------- */

const RAILS = { VCC: "power", GND: "ground", "5V": "power", "12V": "power", "+": "power", "-": "ground" };

// SG90: the three holes of its cable connector. Orange, red and brown wire.
const SERVO = contacts([row({ ids: ["PWM", "VCC", "GND"], from: [-5, 26, 3.4], step: [5, 0, 0], kinds: RAILS, look: "left", size: 1.1 })]);
// The two tabs on the end cap of the motor.
const DC_MOTOR = contacts([row({ ids: ["M+", "M-"], from: [-5, 25.4, 14], step: [10, 0, 0], kind: "passive", look: "left", size: 1.5 })]);
// Bipolar: black and green are one coil, red and blue the other.
const STEPPER = contacts([row({ ids: ["A+", "A-", "B+", "B-"], from: [-13, 26.5, 1], step: [6.6, 0, 0], kind: "passive", look: "round", size: 1.3 })]);
const DRIVER_Z = 10;
const DRIVER = contacts([
  row({ ids: ["OUT1", "OUT2"], from: [-22.2, -4.3, DRIVER_Z], step: [0, 5.4, 0], kind: "passive", look: "round" }),
  row({ ids: ["12V", "GND", "5V"], from: [-18.3, 22.2, DRIVER_Z], step: [5.4, 0, 0], kinds: RAILS, look: "round" }),
  row({ ids: ["ENA", "IN1", "IN2", "IN3", "IN4", "ENB"], from: [4, 22.6, 9.4], step: [3.2, 0, 0], look: "round", size: 0.95 }),
  row({ ids: ["OUT3", "OUT4"], from: [22.2, -4.3, DRIVER_Z], step: [0, 5.4, 0], kind: "passive", look: "round" }),
]);
// VCC and NO lie on the same long edge of the board, IN and NC on the other.
const RELAY = contacts([
  row({ ids: ["VCC", "GND", "IN"], from: [-24, -4.6, 9.4], step: [0, 4.6, 0], kinds: RAILS, look: "round", size: 1.1 }),
  row({ ids: ["NO", "COM", "NC"], from: [22.4, -5.4, 10], step: [0, 5.4, 0], kind: "passive", look: "round" }),
]);
// The supply enters through the USB plug: its two windows stand for 5 V and ground.
const PUMP = contacts([row({ ids: ["+", "-"], from: [-18, 23.4, 4.4], step: [4, 0, 0], kinds: RAILS, size: 1 })]);
// Pololu A4988 stepper driver carrier standing on two 8-pin rows.
const STEPPER_DRV = standing({
  x: [-11.5, 11.5], y: -16.8, step: 4.8, w: 28, d: 44,
  kinds: { VMOT: "power", VDD: "power", GND: "ground", GND2: "ground", "2B": "passive", "2A": "passive", "1A": "passive", "1B": "passive" },
  ids: [
    ["EN", "MS1", null, null, "RESET", "SLEEP", "STEP", "DIR"],
    ["VMOT", "GND", "2B", "2A", "1A", "1B", "VDD", "GND2"],
  ],
});
// 12 V DC electric solenoid cabinet latch with red/black leads.
const SOLENOID = contacts([row({ ids: ["+", "-"], from: [-5, 25, 1], step: [10, 0, 0], kinds: RAILS, look: "round", size: 1.3 })]);
// 5 V / 12 V brushless axial cooling fan with red/black leads.
const FAN = contacts([row({ ids: ["+", "-"], from: [-5, 26, 1], step: [10, 0, 0], kinds: RAILS, look: "round", size: 1.3 })]);

/* ---------- props ---------- */

function servoProp(ctx, c) {
  // A blue box with two mounting ears and a white arm on top: the arm turns to the angle the signal asks for.
  const { x, y, z } = c, X = x - 16, Y = y - 17, w = 32, d = 15;
  let out = roundedBox(ctx, { x: X, y: Y, z, w, d, h: 17, r: 1.4, material: "blue" });
  out += roundedBox(ctx, { x: X - 7, y: Y + 0.6, z: z + 17, w: w + 14, d: d - 1.2, h: 2.6, r: 1, material: "blue" });
  out += onFace(ctx, "top", X - 7, Y + 0.6, z + 19.6, dot(ctx, 3.2, 6.9, 1.4, "charcoal-top", 0.8) + dot(ctx, w + 10.8, 6.9, 1.4, "charcoal-top", 0.8));
  out += roundedBox(ctx, { x: X, y: Y, z: z + 19.6, w, d, h: 8, r: 1.4, material: "blue" });
  out += onFace(ctx, "left", X, Y + d, z + 16, box2(ctx, 5, 3, 22, 9, "paperwhite-top", { rx: 0.8, sw: 0.7 }) + line2(ctx, "M8 6h12M8 9h8", "ink", 1, 0.45));
  const gx = X + 9, gy = Y + d / 2;
  out += cylinder(ctx, { cx: X + 18.5, cy: gy, z: z + 27.6, r: 4, h: 3, material: "blue" }) + cylinder(ctx, { cx: gx, cy: gy, z: z + 27.6, r: 6.6, h: 3.6, material: "blue" });
  out += cylinder(ctx, { cx: gx, cy: gy, z: z + 31.2, r: 2.4, h: 2.4, material: "paperwhite" });
  // The arm: a hub with one long blade, turned across the case.
  const blade = (zz, tone) => `<path d="M${[[-4.6, -2.6], [3.6, -4.4], [21, 10.6], [19.4, 14], [15.8, 14.6], [-3, 4.4]].map(([u, v]) => ctx.P(gx + u, gy + v, zz).map(f2).join(" ")).join("L")}Z" ${ctx.paint({ fill: tone, stroke: "ink" })}/>`;
  out += blade(z + 33.6, "paperwhite-right") + blade(z + 36, "paperwhite-top");
  out += onFace(ctx, "top", gx, gy, z + 36, dot(ctx, 0, 0, 2, "metal-top", 0.8) + [[7, 4.6], [11, 7.4], [15, 10.2]].map(([u, v]) => dot(ctx, u, v, 0.9, "charcoal-top", 0.4)).join(""));
  // The cable and its connector.
  ["orange-top", "red-top", "hair-top"].forEach((tone, i) => { out += cord(ctx, bend([x - 2.4 + i * 2.4, Y + d, z + 4], [x - 3 + i * 3, Y + d + 10, z + 2.6], [x - 5 + i * 5, y + 18, z + 3.4]), tone, 1.7); });
  return out + roundedBox(ctx, { x: x - 8, y: y + 17.6, z: z + 0.8, w: 16, d: 8.4, h: 5.2, r: 0.6, material: "charcoal" }) + SERVO.draw(ctx, c);
}

function dcMotorProp(ctx, c) {
  // A yellow gearbox with a white axle on its side and a small metal motor plugged into its end: it drives a wheel.
  const { x, y, z } = c, X = x - 12, w = 24;
  let out = roundedBox(ctx, { x: X, y: y - 27, z, w, d: 33, h: 24, r: 3, material: "yellow" });
  out += onFace(ctx, "top", X, y - 27, z + 24, line2(ctx, "M4 5H20V28H4Z", "ink", 0.8, 0.35) + [[3.4, 3.4], [20.6, 3.4], [3.4, 29.6], [20.6, 29.6]].map(([u, v]) => dot(ctx, u, v, 1.2, "metal-top", 0.6)).join(""));
  out += onFace(ctx, "right", X + w, y + 6, z + 24, dot(ctx, 20, 12, 5.4, "yellow-left", 0.9));
  // The axle toward the viewer's right.
  const ax = [X + w, y - 14, z + 12];
  out += cord(ctx, [ax, [ax[0] + 9, ax[1], ax[2]]], "paperwhite-left", 6.2);
  out += onFace(ctx, "right", ax[0] + 9, ax[1] + 3, z + 15, dot(ctx, 3, 3, 3, "paperwhite-top", 1) + line2(ctx, "M1 1.6V4.4M5 1.6V4.4", "ink", 0.8, 0.5));
  // The motor can and its end cap with two tabs.
  const R = 10, oz = z + 12;
  out += slab(ctx, { y: y + 6, t: 14, material: "metal", pts: circle(x, oz, R, 36), smooth: true });
  out += slab(ctx, { y: y + 20, t: 3, material: "paperwhite", pts: circle(x, oz, R - 1.2, 36), smooth: true });
  out += onFace(ctx, "left", x - R, y + 23, oz + R, dot(ctx, R, R, 2.2, "metal-top", 0.8) + dot(ctx, R, R, 0.8, "charcoal-top", 0.4));
  for (const s of [-5, 5]) out += roundedBox(ctx, { x: x + s - 1.8, y: y + 23, z: z + 12.2, w: 3.6, d: 2.4, h: 3.6, r: 0.2, material: "orange" });
  return out + DC_MOTOR.draw(ctx, c);
}

function stepperProp(ctx, c) {
  // A heavy square block between two light plates, its shaft straight up, four coloured wires: it turns in small exact steps.
  const { x, y, z } = c, X = x - 21, Y = y - 25, s = 40;
  let out = roundedBox(ctx, { x: X, y: Y, z, w: s, d: s, h: 7, r: 4, material: "metal" });
  out += roundedBox(ctx, { x: X + 0.8, y: Y + 0.8, z: z + 7, w: s - 1.6, d: s - 1.6, h: 14, r: 4, material: "charcoal" });
  out += onFace(ctx, "left", X + 0.8, Y + s - 0.8, z + 21, line2(ctx, "M5 3.6H33M5 7H33M5 10.4H33", "metal-top", 0.8, 0.3));
  out += onFace(ctx, "right", X + s - 0.8, Y + s - 0.8, z + 21, line2(ctx, "M5 3.6H33M5 7H33M5 10.4H33", "metal-top", 0.8, 0.3));
  out += roundedBox(ctx, { x: X, y: Y, z: z + 21, w: s, d: s, h: 7, r: 4, material: "metal" });
  out += onFace(ctx, "top", X, Y, z + 28, [[5.4, 5.4], [s - 5.4, 5.4], [5.4, s - 5.4], [s - 5.4, s - 5.4]].map(([u, v]) => dot(ctx, u, v, 2, "charcoal-top", 0.8)).join(""));
  out += cylinder(ctx, { cx: X + s / 2, cy: Y + s / 2, z: z + 28, r: 10.5, h: 2, material: "metal" });
  out += cylinder(ctx, { cx: X + s / 2, cy: Y + s / 2, z: z + 30, r: 3, h: 14, material: "stone" });
  out += roundedBox(ctx, { x: x - 8.4, y: Y + s, z: z + 1, w: 13, d: 2.4, h: 4.6, r: 0.4, material: "paperwhite" });
  ["panel-top", "green-right", "red-top", "aws-migration-top"].forEach((tone, i) => {
    const e = STEPPER.points[i], a = [x - 6.4 + i * 3, Y + s + 2.4, z + 3.2], b = [x + e[0], y + e[1] - 3, z + e[2]];
    out += cord(ctx, bend(a, [a[0], a[1] + 4, z + 2.4], b), tone, 1.9) + cord(ctx, [b, [x + e[0], y + e[1], z + e[2]]], "metal-top", 1.2);
  });
  return out + STEPPER.draw(ctx, c);
}

function driverProp(ctx, c) {
  // A red board with a tall black heat sink and blue screw terminals on three sides: small signals in, strong motor current out.
  const { x, y, z } = c, top = z + 2.4;
  let out = pcb(ctx, { x: x - 26.5, y: y - 26.5, z, w: 53, d: 53, material: "red" });
  out += onFace(ctx, "top", x, y, top, [[-23, -23], [23, -23]].map(([u, v]) => dot(ctx, u, v, 1.6, "paperwhite-top", 0.7)).join(""));
  // The heat sink: a solid back with upright fins.
  out += roundedBox(ctx, { x: x - 15, y: y - 24, z: top, w: 30, d: 4, h: 27, r: 0.4, material: "panel" });
  for (let k = 0; k < 6; k++) out += roundedBox(ctx, { x: x - 15 + k * 5.6, y: y - 20, z: top, w: 2, d: 6.4, h: 27, r: 0.2, material: "panel", sw: 1.1 });
  // The power chip on its metal tab.
  out += roundedBox(ctx, { x: x - 9, y: y - 13.4, z: top + 4, w: 18, d: 1.6, h: 17, r: 0.3, material: "metal" });
  out += legs(ctx, { points: Array.from({ length: 8 }, (_, n) => [x - 7.7 + n * 2.2, y - 10.4]), top: top + 4, bottom: top, w: 1 });
  out += roundedBox(ctx, { x: x - 9, y: y - 11.8, z: top + 4, w: 18, d: 3, h: 10.6, r: 0.4, material: "charcoal" });
  out += terminal(ctx, { x: x - 26, y: y - 7, z: top, n: 2, face: "right", depth: 7.6 }) + DRIVER.draw(ctx, c, 0);
  for (const u of [-9, 9]) out += cylinder(ctx, { cx: x + u, cy: y + 3, z: top, r: 5, h: 9, material: "charcoal", top: "metal-top" });
  out += onFace(ctx, "top", x, y, top, dot(ctx, 0, 11, 1.2, "red-right") + box2(ctx, -3, 1, 6, 4, "panel-top") + dot(ctx, 17.5, 12, 1.1, "yellow-top"));
  out += terminal(ctx, { x: x + 18.4, y: y - 7, z: top, n: 2, face: "right", depth: 7.6 }) + DRIVER.draw(ctx, c, 3);
  out += terminal(ctx, { x: x - 21, y: y + 18.4, z: top, n: 3 }) + DRIVER.draw(ctx, c, 1);
  // The control header: six pins standing up.
  out += roundedBox(ctx, { x: x + 2.2, y: y + 21, z: top, w: 19.6, d: 3.2, h: 2.4, r: 0.3, material: "charcoal" });
  return out + legs(ctx, { points: Array.from({ length: 6 }, (_, n) => [x + 4 + n * 3.2, y + 22.6]), top: z + 9.4, bottom: top + 2.4, w: 1.4 }) + DRIVER.draw(ctx, c, 2);
}

function relayProp(ctx, c) {
  // A big blue cube on a board between a small pin header and a green terminal: a weak signal switches a strong load.
  const { x, y, z } = c, top = z + 2.4;
  let out = pcb(ctx, { x: x - 27.5, y: y - 15, z, w: 55, d: 30, material: "charcoal" });
  out += onFace(ctx, "top", x, y, top, dot(ctx, -24.4, -11.8, 1.4, "paperwhite-top", 0.6) + dot(ctx, -24.4, 11.8, 1.4, "paperwhite-top", 0.6) + dot(ctx, -17, 11, 1.3, "green-top") + dot(ctx, -13, 11, 1.3, "red-top") + box2(ctx, -18.6, 4, 2, 3.6, "yellow-top"));
  out += roundedBox(ctx, { x: x - 25.6, y: y - 6.8, z: top, w: 3.2, d: 13.6, h: 2.4, r: 0.3, material: "panel" });
  out += legs(ctx, { points: RELAY.points.slice(0, 3).map(([u, v]) => [x + u, y + v]), top: z + 9.4, bottom: top + 2.4, w: 1.6 }) + RELAY.draw(ctx, c, 0);
  out += ic(ctx, { x: x - 18.4, y: y - 7, z: top, w: 5, d: 6, n: 2 });
  out += roundedBox(ctx, { x: x - 8.6, y: y - 11.6, z: top, w: 25, d: 22, h: 20, r: 1, material: "blue" });
  // On its front, the switch it hides: one arm between two contacts.
  out += onFace(ctx, "left", x - 8.6, y + 10.4, top + 20, line2(ctx, "M4 13H9.4L16 8.2M16 13.4H21M16 6H21", "ink", 1.3) + dot(ctx, 9.4, 13, 1.2, "paperwhite-top", 0.9) + dot(ctx, 16, 13.4, 1.2, "paperwhite-top", 0.9) + dot(ctx, 16, 6, 1.2, "paperwhite-top", 0.9));
  return out + terminal(ctx, { x: x + 18.6, y: y - 8.1, z: top, n: 3, face: "right", depth: 7.6, material: "green" }) + RELAY.draw(ctx, c, 1);
}

function pumpProp(ctx, c) {
  // A black square pump on a mounting foot: water enters through the ribbed pipe in front and shoots out of the one on top. A USB cable feeds it.
  const { x, y, z } = c, X = x - 3, w = 24, h = 22, cx = X + w / 2;
  const group = (name, body) => `<g class="iso-${name}">${body}</g>`;
  // The cable: out of the back, round the far side, one loop, then the plug.
  const flat = (u, v) => [x + u, y + v, z + 1.6], [lx, ly, lr] = [-16, 4, 8.4];
  const loop = Array.from({ length: 41 }, (_, k) => { const a = -Math.PI / 2 - (k / 40) * 2 * Math.PI, r = lr - (k / 40) * 2.2; return flat(lx + r * Math.cos(a), ly + r * Math.sin(a)); });
  let out = cord(ctx, [...bend([X + 4, y - 24, z + 5], flat(-12, -25), flat(-19, -14)), ...bend(flat(-19, -14), flat(-22, -4.4), loop[0])], "charcoal-top", 2.2);
  out += cord(ctx, loop, "charcoal-top", 2.2) + cord(ctx, bend(loop.at(-1), flat(-27, -1), flat(-16, 16)), "charcoal-top", 2.2);
  const plug = roundedBox(ctx, { x: x - 20.4, y: y + 13, z: z + 0.4, w: 8.8, d: 7, h: 4.4, r: 1, material: "charcoal" }) + usb(ctx, { x: x - 19.6, y: y + 20, z: z + 0.8, w: 7.2, d: 7, h: 3.6, side: "left" });
  out += group("usb", plug) + PUMP.draw(ctx, c);
  // The two halves of the body, a seam between them, and the foot with its screw hole.
  out += roundedBox(ctx, { x: X - 0.8, y: y - 26, z, w: w + 1.6, d: 19, h: h + 0.8, r: 2, material: "panel" });
  out += roundedBox(ctx, { x: X + w, y: y - 18, z, w: 6.6, d: 11, h: 2, r: 1.6, material: "panel" }) + onFace(ctx, "top", X + w + 4, y - 12.5, z + 2, dot(ctx, 0, 0, 1.6, "paperwhite-top", 0.9));
  out += roundedBox(ctx, { x: X + 0.6, y: y - 7, z: z + 0.6, w: w - 1.2, d: 1.2, h: h - 1.2, r: 0.2, material: "metal", sw: 0.8 });
  out += roundedBox(ctx, { x: X, y: y - 5.8, z, w, d: 13.8, h, r: 1.6, material: "charcoal" });
  // The front: four screws in the corners and the round hole that holds the inlet.
  const screws = [[3, 3], [w - 3, 3], [3, h - 3], [w - 3, h - 3]].map(([u, v]) => group("screw", dot(ctx, u, v, 1.5, "metal-top", 0.8) + line2(ctx, `M${u - 0.9} ${v}H${u + 0.9}M${u} ${v - 0.9}V${v + 0.9}`, "ink", 0.7))).join("");
  const iz = z + 10.4;
  out += onFace(ctx, "left", X, y + 8, z + h, dot(ctx, w / 2, h - 10.4, 7.4, "panel-right", 1) + screws);
  // A ribbed pipe: every rib is a little cone, wide at its back edge.
  const along = (y0, t, r, material = "charcoal") => slab(ctx, { y: y0, t, material, pts: circle(cx, iz, r, 32), smooth: true });
  let inlet = along(y + 6, 8, 4.4);
  for (const v of [14, 19.6]) inlet += along(y + v, 2.4, 5.6) + along(y + v + 2.4, 3.2, 4.6);
  out += group("inlet", inlet + onFace(ctx, "left", cx - 4.4, y + 25.6, iz + 4.4, dot(ctx, 4.4, 4.4, 2.9, "panel-right", 1)));
  const oy = y + 1, top = z + h;
  let outlet = cylinder(ctx, { cx, cy: oy, z: top, r: 6.2, h: 1.8, material: "charcoal" }) + cylinder(ctx, { cx, cy: oy, z: top + 1.8, r: 4, h: 2, material: "charcoal" });
  for (let k = 0; k < 2; k++) outlet += cylinder(ctx, { cx, cy: oy, z: top + 3.4 + k * 3.6, r: 5, h: 1.6, material: "charcoal" }) + cylinder(ctx, { cx, cy: oy, z: top + 5 + k * 3.6, r: 4, h: 2, material: "charcoal" });
  out += group("outlet", outlet + onFace(ctx, "top", cx, oy, top + 10.6, dot(ctx, 0, 0, 2.9, "panel-right", 1)));
  // The water: a jet that spreads at its top and falls back in drops.
  const [sx, sy] = ctx.P(cx, oy, top + 10.6), p = (u, v) => `${f2(sx + u)} ${f2(sy + v)}`, q = (a, b, e, g) => `Q${p(a, b)} ${p(e, g)}`;
  const splash = `M${p(-2.8, 0.6)}L${p(-2.3, -11.4)}${q(-5, -14, -8, -9.4)}${q(-10.4, -13, -13.6, -6)}${q(-16.4, -10.4, -21.4, -4)}C${p(-20, -11.6)} ${p(-13, -18.6)} ${p(-4, -19)}${q(0, -21.4, 4, -19)}C${p(13, -18.6)} ${p(20, -11.6)} ${p(21.4, -4)}${q(16.4, -10.4, 13.6, -6)}${q(10.4, -13, 8, -9.4)}${q(5, -14, 2.3, -11.4)}L${p(2.8, 0.6)}${q(0, 2, -2.8, 0.6)}Z`;
  const drop = (u, v, r) => `<path d="M${p(u, v - r * 2)}C${p(u + r * 0.4, v - r)} ${p(u + r, v - r * 0.4)} ${p(u + r, v + r * 0.2)}A${r} ${r} 0 0 1 ${p(u - r, v + r * 0.2)}C${p(u - r, v - r * 0.4)} ${p(u - r * 0.4, v - r)} ${p(u, v - r * 2)}Z" ${ctx.paint({ fill: "aws-storage-top", stroke: "ink", sw: 1 })}/>`;
  return out + group("water", `<path d="${splash}" ${ctx.paint({ fill: "blue-top", stroke: "ink" })}/>` +
    `<path d="M${p(-0.6, -1)}V${f2(sy - 15.6)}M${p(-5, -14.6)}${q(-11, -16.4, -16.6, -9.6)}M${p(5, -14.6)}${q(11, -16.4, 16.6, -9.6)}" ${ctx.paint({ stroke: "#ffffff", sw: 1.5, opacity: 0.8 })}/>` + drop(-21, 3, 1.7) + drop(-13.4, 1, 1.4) + drop(21, 3, 1.7) + drop(13.4, 1, 1.4));
}

function stepperDriverProp(ctx, c) {
  // A narrow red driver board with a silver finned heatsink and a tiny current-limit trimmer pot.
  const { x, y } = c, top = c.z + RAISED;
  let out = STEPPER_DRV.draw(ctx, c, "red");
  // Silver finned aluminum heatsink in the center.
  out += roundedBox(ctx, { x: x - 7.5, y: y - 9.5, z: top, w: 15, d: 15, h: 3, r: 0.5, material: "metal" });
  for (let k = 0; k < 4; k++) {
    out += roundedBox(ctx, { x: x - 7.5 + k * 4.2, y: y - 9.5, z: top + 3, w: 2, d: 15, h: 8, r: 0.2, material: "metal", sw: 0.9 });
  }
  // Tiny silver current-limit trimmer potentiometer near the front edge.
  out += roundedBox(ctx, { x: x - 3.5, y: y + 9, z: top, w: 7, d: 7, h: 2.6, r: 0.6, material: "metal" });
  return out + onFace(ctx, "top", x, y + 12.5, top + 2.6, dot(ctx, 0, 0, 2.2, "paperwhite-top", 0.7) + line2(ctx, "M-1.4 0H1.4M0 -1.4V1.4", "ink", 0.8));
}

function solenoidLockProp(ctx, c) {
  // A steel lock housing with an angled brass latch bolt that pulls back when powered.
  const { x, y, z } = c, X = x - 20, Y = y - 16, w = 32, d = 26, h = 15;
  let out = roundedBox(ctx, { x: X, y: Y, z, w, d, h, r: 1.6, material: "metal" });
  // Corner screw holes and stamped plate seam on top.
  out += onFace(ctx, "top", X, Y, z + h,
    [[3.5, 3.5], [w - 3.5, 3.5], [3.5, d - 3.5], [w - 3.5, d - 3.5]].map(([u, v]) => dot(ctx, u, v, 1.5, "charcoal-top", 0.8)).join("") +
    `<rect x="6" y="6" width="${w - 12}" height="${d - 12}" rx="1.2" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.35 })}/>`);
  // Recessed coil window on the front face.
  out += onFace(ctx, "left", X, Y + d, z + h, box2(ctx, 7, 4, 18, 7, "orange-top", { rx: 0.8, sw: 0.8 }) + line2(ctx, "M10 4V11M13 4V11M16 4V11M19 4V11M22 4V11", "ink", 0.6, 0.35));
  // Protruding yellow brass latch bolt on the right (+x) side.
  out += roundedBox(ctx, { x: X + w, y: Y + 8, z: z + 3, w: 12, d: 10, h: 9, r: 1.2, material: "yellow" });
  out += onFace(ctx, "top", X + w, Y + 8, z + 12, line2(ctx, "M2 2L10 8", "ink", 0.9, 0.4));
  // Red and black supply wires curving forward to their contacts.
  const end = (k, tone) => {
    const [u, v, zz] = SOLENOID.points[k];
    const b = [x + u, y + v - 3, z + zz];
    return cord(ctx, bend([X + 12 + k * 8, Y + d, z + 4], [x + u, Y + d + 6, z + 2.4], b), tone, 1.9) + cord(ctx, [b, [x + u, y + v, z + zz]], "metal-top", 1.2);
  };
  return out + end(0, "red-top") + end(1, "panel-top") + SOLENOID.draw(ctx, c);
}

function coolingFanProp(ctx, c) {
  // A square dark brushless fan shroud with seven blades inside a circular bore and two power leads.
  const { x, y, z } = c, s = 40, X = x - s / 2, Y = y - 22, h = 12, cx = x, cy = Y + s / 2;
  let out = roundedBox(ctx, { x: X, y: Y, z, w: s, d: s, h, r: 3.2, material: "charcoal" });
  // Circular bore, seven curved blades, center hub, and four corner screw holes on top.
  let top = [[4.2, 4.2], [s - 4.2, 4.2], [4.2, s - 4.2], [s - 4.2, s - 4.2]].map(([u, v]) => dot(ctx, u, v, 2, "paperwhite-top", 0.9)).join("");
  top += dot(ctx, s / 2, s / 2, 17, "panel-right", 1.1);
  for (let k = 0; k < 7; k++) {
    const a0 = (k * Math.PI * 2) / 7, a1 = a0 + 0.55;
    const x0 = s / 2 + 5.5 * Math.cos(a0), y0 = s / 2 + 5.5 * Math.sin(a0);
    const x1 = s / 2 + 15.8 * Math.cos(a0 + 0.2), y1 = s / 2 + 15.8 * Math.sin(a0 + 0.2);
    const x2 = s / 2 + 15.6 * Math.cos(a1 + 0.25), y2 = s / 2 + 15.6 * Math.sin(a1 + 0.25);
    const x3 = s / 2 + 5.5 * Math.cos(a1), y3 = s / 2 + 5.5 * Math.sin(a1);
    top += `<path d="M${f2(x0)} ${f2(y0)}L${f2(x1)} ${f2(y1)}L${f2(x2)} ${f2(y2)}L${f2(x3)} ${f2(y3)}Z" ${ctx.paint({ fill: "teal-top", stroke: "ink", sw: 0.85 })}/>`;
  }
  top += dot(ctx, s / 2, s / 2, 6, "charcoal-top", 1) + dot(ctx, s / 2, s / 2, 2.2, "aws-compute-top", 0.6);
  out += onFace(ctx, "top", X, Y, z + h, top);
  // Red and black leads leaving the front edge of the fan shroud.
  const end = (k, tone) => {
    const [u, v, zz] = FAN.points[k];
    const b = [x + u, y + v - 3, z + zz];
    return cord(ctx, bend([cx - 3 + k * 6, Y + s, z + 3], [x + u, Y + s + 4, z + 2], b), tone, 1.9) + cord(ctx, [b, [x + u, y + v, z + zz]], "metal-top", 1.2);
  };
  return out + end(0, "red-top") + end(1, "panel-top") + FAN.draw(ctx, c);
}

/* ---------- components ---------- */

export const embeddedServoMotor = component({
  id: "servo-motor", name: "Servo Motor", desc: "Turns to a set angle", part: "SG90",
  keywords: ["sg90", "mg90s", "servo", "pwm"],
  pins: SERVO.pins, prop: servoProp, propH: 38,
});
export const embeddedDcMotor = component({
  id: "dc-motor", name: "DC Motor", desc: "Geared motor that drives wheels", part: "TT gear motor, 3–6 V",
  keywords: ["tt motor", "dc motor", "gearbox", "wheel"],
  pins: DC_MOTOR.pins, prop: dcMotorProp, propH: 25,
});
export const embeddedStepperMotor = component({
  id: "stepper-motor", name: "Stepper Motor", desc: "Turns in small exact steps", part: "NEMA 17 bipolar (Pololu 2267)",
  keywords: ["nema 17", "17hs4401", "stepper", "bipolar"],
  pins: STEPPER.pins, prop: stepperProp, propH: 45,
});
export const embeddedMotorDriver = component({
  id: "motor-driver", name: "Motor Driver", desc: "Controls the speed and direction of two motors", part: "L298N module",
  keywords: ["l298n", "h-bridge", "motor driver"],
  pins: DRIVER.pins, prop: driverProp, propH: 30,
});
export const embeddedRelayModule = component({
  id: "relay-module", name: "Relay Module", desc: "Switches a high-power load", part: "1-channel 5 V relay (SRD-05VDC-SL-C)",
  keywords: ["relay", "srd-05vdc", "switch", "5v"],
  pins: RELAY.pins, prop: relayProp, propH: 23,
});
export const embeddedWaterPump = component({
  id: "water-pump", name: "Water Pump", desc: "Moves water through a tube", part: "USB submersible pump, 5 V",
  keywords: ["pump", "water", "submersible", "irrigation", "usb", "fountain"],
  pins: PUMP.pins, prop: pumpProp, propH: 50,
});
export const embeddedStepperDriver = component({
  id: "stepper-driver", name: "Stepper Motor Driver", desc: "Microstepping carrier for bipolar stepper motors", part: "Pololu A4988 carrier",
  keywords: ["a4988", "drv8825", "tmc2209", "stepper driver", "microstepping", "cnc", "3d printer"],
  pins: STEPPER_DRV.pins, prop: stepperDriverProp, propH: 26,
});
export const embeddedSolenoidLock = component({
  id: "solenoid-lock", name: "Solenoid Lock", desc: "Electromagnetic latch for smart locks and valves", part: "12 V DC electric cabinet solenoid lock",
  keywords: ["solenoid", "lock", "latch", "smart lock", "door", "12v"],
  pins: SOLENOID.pins, prop: solenoidLockProp, propH: 18,
});
export const embeddedCoolingFan = component({
  id: "cooling-fan", name: "Cooling Fan", desc: "Brushless axial fan for enclosures and heatsinks", part: "40 mm 5 V / 12 V brushless DC fan",
  keywords: ["fan", "cooling", "brushless", "axial", "heatsink", "airflow"],
  pins: FAN.pins, prop: coolingFanProp, propH: 15,
});

/** The Actuators components, in catalog order. */
export const EMBEDDED_ACTUATORS_COMPONENTS = Object.freeze([
  embeddedServoMotor, embeddedDcMotor, embeddedStepperMotor, embeddedMotorDriver, embeddedRelayModule, embeddedWaterPump, embeddedStepperDriver, embeddedSolenoidLock, embeddedCoolingFan,
]);
