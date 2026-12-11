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
import { bend, cord, ic, legs, pcb, terminal } from "./parts.js";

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
const PUMP = contacts([row({ ids: ["+", "-"], from: [-24, 26.5, 1], step: [6.4, 0, 0], kinds: RAILS, look: "round", size: 1.3 })]);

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
  // A small pump lying on its side: a round motor behind a drop-shaped cap. Water goes in through the six holes and out through the hose on top.
  const { x, y, z } = c, px = x + 1, R = 12.4, oz = z + 13.6, front = y + 12, tip = [px + 4, oz + 22.5], r = 6.2;
  // The cable leaves the back of the motor, comes round the far side and ends in two bare wires.
  const a = [px - 4, y - 23, z + 7], m = [x - 24, y - 12, z + 1.8], s = [x - 21.5, y + 13, z + 1.8];
  let out = cord(ctx, [...bend(a, [x - 22, y - 25, z + 2], m), ...bend(m, [x - 25.4, y + 2, z + 1.8], s)], "charcoal-top", 3.4);
  ["red-top", "panel-top"].forEach((tone, i) => {
    const e = PUMP.points[i], b = [x + e[0], y + e[1] - 3, z + e[2]];
    out += cord(ctx, bend(s, [(s[0] + b[0]) / 2, s[1] + 4, z + 1.6], b), tone, 1.8) + cord(ctx, [b, [x + e[0], y + e[1], z + e[2]]], "metal-top", 1.2);
  });
  out += PUMP.draw(ctx, c);
  // The hose, pushed over the outlet: back along the motor, then down to the ground behind it.
  const hose = [...bend([tip[0], y - 3, tip[1]], [tip[0], y - 24, tip[1]], [x + 15, y - 24, tip[1] - 8]), ...bend([x + 15, y - 24, tip[1] - 8], [x + 24.6, y - 24, z + 22], [x + 24.6, y - 22, z + 4])];
  const body = slab(ctx, { y: y - 23, t: 30, material: "stone", pts: circle(px, oz, R, 44), smooth: true }) + slab(ctx, { y: y + 2, t: 5, material: "stone", pts: circle(px, oz, R + 0.7, 44), smooth: true });
  out += body + cord(ctx, hose, "aws-business-apps-top", 7);
  out += `<g class="iso-outlet">${slab(ctx, { y: y - 5, t: 12, material: "stone", pts: circle(tip[0], tip[1], 3.2, 24), smooth: true })}</g>`;
  // The cap: a big and a small circle joined by two straight edges.
  const [dx, dz] = [tip[0] - px, tip[1] - oz], len = Math.hypot(dx, dz), big = R + 1.2, turn = Math.atan2(dz, dx), open = Math.acos((big - r) / len);
  const arc = (cx, cz, rr, from, to, n) => Array.from({ length: n + 1 }, (_, k) => { const t = from + ((to - from) * k) / n; return [cx + rr * Math.cos(t), cz + rr * Math.sin(t)]; });
  out += slab(ctx, { y: y + 7, t: front - y - 7, material: "stone", pts: [...arc(px, oz, big, turn + open, turn - open + 2 * Math.PI, 40), ...arc(tip[0], tip[1], r, turn - open, turn + open, 18)], smooth: true });
  const at = (u, v) => [u - (px - big), oz + big - v];
  const holes = Array.from({ length: 6 }, (_, k) => { const t = (k * Math.PI) / 3 + 0.3, [u, v] = at(px + 5.4 * Math.cos(t), oz + 5.4 * Math.sin(t)); return `<circle class="iso-inlet" cx="${f2(u)}" cy="${f2(v)}" r="1.7" ${ctx.paint({ fill: "charcoal-top", stroke: "ink", sw: 0.7 })}/>`; }).join("");
  const pegs = [[tip[0], tip[1]], [px - 8, oz - 7], [px + 9, oz - 6]].map(([u, v]) => dot(ctx, ...at(u, v), 1.3, "paperwhite-top", 0.7)).join("");
  return out + onFace(ctx, "left", px - big, front, oz + big, dot(ctx, big, big, 8.4, "paperwhite-left", 0.9) + holes + dot(ctx, big, big, 2.1, "metal-top", 0.8) + dot(ctx, big, big, 0.9, "charcoal-top", 0.4) + pegs);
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
  id: "water-pump", name: "Water Pump", desc: "Moves water through a tube", part: "Submersible 3 V DC pump",
  keywords: ["pump", "water", "submersible", "irrigation"],
  pins: PUMP.pins, prop: pumpProp, propH: 43,
});

/** The Actuators components, in catalog order. */
export const EMBEDDED_ACTUATORS_COMPONENTS = Object.freeze([
  embeddedServoMotor, embeddedDcMotor, embeddedStepperMotor, embeddedMotorDriver, embeddedRelayModule, embeddedWaterPump,
]);
