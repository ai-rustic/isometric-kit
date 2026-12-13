/**
 * Embedded group 1 · Boards & Microcontrollers.
 *
 * Boards follow real models, seen from the top as in their data sheets and
 * turned so that the USB socket faces the viewer. A board with a pin row on
 * each long side stands on those pins; a wire connects at the lower end of a
 * pin. Props draw around c = the centre of the footprint on the ground and
 * stay inside ±28.
 */

import { cylinder, onFace, roundedBox } from "../../core/shapes.js";
import { contacts, row } from "../shared/pins.js";
import { box2, dot, line2 } from "../shared/parts.js";
import { componentsOf } from "./kit.js";
import { button, can, ic, legs, pcb, plate, RAISED, standing, THICK, turnedChip, usb } from "./parts.js";

const component = componentsOf("boards");

/** Flat marks on the top of a board, in local points around the centre c. */
const onTop = (ctx, c, z, draw) => onFace(ctx, "top", c.x, c.y, z, draw);

/* ---------- pin layouts ---------- */

const RAILS = { "3V3": "power", "5V": "power", VIN: "power", GND: "ground", GND2: "ground" };

// Arduino UNO R3: the power and analog side, then the digital side. Both run from the USB end to the far end.
const UNO_HEADER = { kinds: RAILS, size: 0.62 };
const UNO_Z = 7.4;
const UNO = contacts([
  row({ ...UNO_HEADER, from: [19, 4.1, UNO_Z], step: [0, -2, 0], ids: [null, null, "RESET", "3V3", "5V", "GND", null, "VIN"] }),
  row({ ...UNO_HEADER, from: [19, -14, UNO_Z], step: [0, -2, 0], ids: ["A0", null, null, null, null, null] }),
  row({ ...UNO_HEADER, from: [-19, 11.3, UNO_Z], step: [0, -2, 0], ids: ["SCL", "SDA", null, "GND2", "D13", "D12", "D11", "D10", "D9", null] }),
  row({ ...UNO_HEADER, from: [-19, -10, UNO_Z], step: [0, -2, 0], ids: [null, null, null, null, null, "D2", "D1", "D0"] }),
]);

const NANO = standing({
  x: [8.6, -8.6], y: 22.4, step: -3.2, w: 21, d: 52, kinds: RAILS,
  ids: [
    ["D13", "3V3", null, "A0", null, null, null, "A4", "A5", null, null, "5V", "RESET", "GND", "VIN"],
    ["D12", "D11", "D10", "D9", null, null, null, null, null, null, "D2", "GND2", null, "D0", "D1"],
  ],
});

// Espressif ESP32-DevKitC V4, headers J2 (left) and J3 (right), antenna at the back.
const ESP32 = standing({
  x: [-13, 13], y: -18.5, step: 2.5, w: 31, d: 55, kinds: RAILS,
  ids: [
    ["3V3", "EN", null, null, "IO34", null, "IO32", null, "IO25", null, null, null, null, "GND", null, null, null, null, "5V"],
    ["GND2", "IO23", "IO22", "TX", "RX", "IO21", null, "IO19", "IO18", "IO5", null, null, "IO4", null, "IO2", null, null, null, null],
  ],
});

// NodeMCU DevKit V1.0, antenna at the back.
const ESP8266 = standing({
  x: [-12.2, 12.2], y: -18, step: 2.75, w: 29, d: 52, kinds: RAILS,
  ids: [
    ["A0", null, null, null, null, null, null, null, null, "GND", "3V3", "EN", "RESET", null, "VIN"],
    ["D0", "D1", "D2", null, "D4", null, "GND2", "D5", "D6", "D7", "D8", "D9", "D10", null, null],
  ],
});

const PICO = standing({
  x: [9.6, -9.6], y: 25, step: -2.63, w: 23.5, d: 54, kinds: { ...RAILS, VBUS: "power", VSYS: "power" },
  ids: [
    ["GP0", "GP1", "GND", null, null, "GP4", "GP5", null, null, null, null, null, null, null, null, null, null, null, null, "GP15"],
    ["VBUS", "VSYS", "GND2", "3V3_EN", "3V3", null, null, null, null, "GP26", "RUN", null, null, null, null, "GP19", "GP18", null, "GP17", "GP16"],
  ],
});

// Raspberry Pi 5: the odd row (pin 1, 3, 5, ...), then the even row (2, 4, 6, ...).
const PI5_HEADER = { step: [1.9, 0, 0], kinds: RAILS, look: "round", size: 0.7 };
const PI5 = contacts([
  row({ ...PI5_HEADER, from: [-26.4, -13.2, 8.6], ids: ["3V3", "GP2", "GP3", null, null, "GP17", null, null, null, "GP10", "GP9", "GP11", null, null, null, null, null, null, null, "GND"] }),
  row({ ...PI5_HEADER, from: [-26.4, -15.8, 8.6], ids: ["5V", null, "GND2", "GP14", "GP15", "GP18", null, null, null, null, null, "GP8", null, null, null, null, null, null, null, "GP21"] }),
]);

// "Blue Pill": the side of VB, then the side of 3.3; both from the debug header to the USB socket.
const BLUE_PILL = standing({
  x: [-9.6, 9.6], y: -24.7, step: 2.6, w: 23.5, d: 54, kinds: RAILS,
  ids: [
    [null, "C13", null, null, "A0", null, null, null, "A4", "A5", "A6", "A7", null, null, null, null, "RESET", "3V3", "GND", null],
    [null, "GND2", "5V", null, null, "B7", "B6", null, null, null, null, null, null, "A10", "A9", null, null, null, null, null],
  ],
});

// ATmega328P in a 28-pin DIP, pin 1 beside the notch, which faces the viewer.
const DIP = { look: "round", size: 1.1, kinds: { VCC: "power", AVCC: "power", GND: "ground", GND2: "ground" } };
const CHIP = contacts([
  row({ ...DIP, from: [13, 22.1, 0], step: [0, -3.4, 0], ids: ["RESET", "PD0", "PD1", "PD2", null, null, "VCC", "GND", "PB6", "PB7", null, null, null, null] }),
  row({ ...DIP, from: [-13, 22.1, 0], step: [0, -3.4, 0], ids: ["PC5", "PC4", null, null, null, "PC0", "GND2", "AREF", "AVCC", "PB5", "PB4", "PB3", "PB2", null], under: ["PC0", "GND2", "AREF", "AVCC", "PB5", "PB4", "PB3", "PB2"] }),
]);

// AI-Thinker ESP32-CAM: 2 x 8 pin rows, antenna at the back, camera lens on top.
const ESP32_CAM = standing({
  x: [-14, 14], y: -15.4, step: 4.4, w: 34, d: 46, kinds: { ...RAILS, VCC: "power", GND3: "ground" },
  ids: [
    ["5V", "GND", "IO12", "IO13", "IO15", "IO14", "IO2", "IO4"],
    ["3V3", "IO16", "IO0", "GND2", "VCC", "U0R", "U0T", "GND3"],
  ],
});

/* ---------- props ---------- */

function unoProp(ctx, c) {
  // The teal board every beginner knows: a tall USB box and a black power jack in front, a long chip, sockets along both sides.
  const { x, y, z } = c, top = z + THICK;
  const edge = [[-21, 26], [21, 26], [21, -21.5], [17, -26], [-10.5, -26], [-13, -24], [-21, -24]].map(([u, v]) => [x + u, y + v]);
  let out = plate(ctx, { pts: edge, z, h: THICK, material: "teal" });
  out += onTop(ctx, c, top, [[-19, 14.6], [19, 14.8], [15, -23.8], [-7, -23.8]].map(([u, v]) => dot(ctx, u, v, 1.3, "paperwhite-top", 0.6)).join("") +
    line2(ctx, "M-12 4V-12M-9.5 2V-14M-14.5 1V-8", "ink", 0.6, 0.3));
  const strip = (sx, y0, y1) => roundedBox(ctx, { x: x + sx - 1.5, y: y + y0, z: top, w: 3, d: y1 - y0, h: 5, r: 0.3, material: "panel" });
  out += strip(-19, -25.2, -8.8) + UNO.draw(ctx, c, 3) + strip(-19, -8, 12.5) + UNO.draw(ctx, c, 2);
  // Six programming pins at the far end.
  out += roundedBox(ctx, { x: x - 5, y: y - 24.6, z: top, w: 6, d: 4, h: 2.6, r: 0.3, material: "panel" });
  out += turnedChip(ctx, { cx: x - 6.5, cy: y + 9.5, z: top, r: 3.2 });
  out += ic(ctx, { x: x + 5, y: y - 23.5, z: top, w: 6.2, d: 27, h: 4, n: 14 });
  out += onTop(ctx, c, top + 4, `<path d="M6.9 3.5a1.2 1.2 0 0 1 2.4 0" ${ctx.paint({ stroke: "metal-top", sw: 0.8, opacity: 0.8 })}/>`);
  out += roundedBox(ctx, { x: x - 1.6, y: y + 5, z: top, w: 4, d: 9, h: 2, r: 2, material: "metal" });
  for (const cy of [5.4, 11]) out += cylinder(ctx, { cx: x + 13, cy: y + cy, z: top, r: 2.3, h: 4, material: "metal" });
  out += strip(19, -25, -12.8) + UNO.draw(ctx, c, 1) + strip(19, -11.2, 5.4) + UNO.draw(ctx, c, 0);
  out += button(ctx, { x: x - 20.4, y: y + 18.5, z: top, w: 4.4, d: 4.6, cap: "red" });
  out += usb(ctx, { x: x - 13.6, y: y + 16.5, z: top, w: 9.6, d: 11.3, h: 8.4, side: "left" });
  out += roundedBox(ctx, { x: x + 10.6, y: y + 16, z: top, w: 7.6, d: 11.4, h: 8, r: 0.8, material: "panel" });
  return out + onFace(ctx, "left", x + 10.6, y + 27.4, top + 8, dot(ctx, 3.8, 3.7, 2.7, "charcoal-top", 0.8) + dot(ctx, 3.8, 3.7, 0.8, "metal-top", 0.5));
}

function nanoProp(ctx, c) {
  // A narrow teal board on two pin rows, a small square chip turned on its corner: an Arduino for the breadboard.
  const { x, y } = c, top = c.z + RAISED;
  let out = NANO.draw(ctx, c, "teal");
  // The programming header, end on.
  out += roundedBox(ctx, { x: x - 4.2, y: y - 25, z: top, w: 8.4, d: 5.4, h: 2, r: 0.3, material: "panel" });
  out += onTop(ctx, c, top + 2, [-2.6, 0, 2.6].flatMap((u) => [-23.6, -21].map((v) => dot(ctx, u, v, 0.7, "yellow-top", 0.4))).join(""));
  out += onTop(ctx, c, top, [-4.5, -1.5, 1.5, 4.5].map((u, i) => box2(ctx, u - 0.7, -17.6, 1.4, 2.4, ["yellow-top", "green-top", "red-top", "yellow-top"][i])).join(""));
  out += button(ctx, { x: x - 3, y: y - 12.4, z: top, w: 6, d: 4.2, cap: "paperwhite" });
  out += turnedChip(ctx, { cx: x, cy: y + 2.4, z: top, r: 6 });
  out += onTop(ctx, c, top, box2(ctx, -5, 11, 2, 3.4, "metal-top") + box2(ctx, 3, 11, 2, 3.4, "yellow-top"));
  return out + usb(ctx, { x: x - 4.6, y: y + 17.6, z: top, w: 9.2, d: 9.6, h: 4.4, side: "left" });
}

/** A radio module with its antenna toward the back: board, trace and shield. Its antenna end is at (cx, y). */
function radioModule(ctx, { cx, y, z, w, d, shield, material }) {
  const x = cx - w / 2, s = w / 17;
  let out = roundedBox(ctx, { x, y, z, w, d, h: 0.9, r: 0.5, material });
  out += onFace(ctx, "top", x, y, z + 0.9, `<g transform="scale(${s.toFixed(3)} 1)">${line2(ctx, "M2 5.4V1.8H5V4.6H8V1.8H11V4.6H14V1.8H15.4", "yellow-top", 1.1)}</g>`);
  return out + can(ctx, { x: x + 1, y: y + 7, z: z + 0.9, w: w - 2, d: shield, h: 2.6 });
}

function esp32Prop(ctx, c) {
  // A dark, narrow board that stands on two rows of pins: a radio module with its antenna at the back, two buttons beside the USB socket.
  const { x, y, z } = c, top = z + RAISED;
  let out = ESP32.draw(ctx, c, "charcoal", (zz) => pcb(ctx, { x: x - 15.5, y: y - 20.5, z: zz, w: 31, d: 48, material: "charcoal" }));
  out += radioModule(ctx, { cx: x, y: y - 27.5, z: top, w: 17, d: 25.5, shield: 17.5, material: "panel" });
  // The small parts between the module and the USB socket.
  out += onTop(ctx, c, top, box2(ctx, -8, 1.5, 2.6, 4, "metal-top") + box2(ctx, -8, 8, 2.6, 1.6, "yellow-top") + dot(ctx, 8, 3, 1.1, "red-top") + box2(ctx, 6.6, 8, 2.8, 1.6, "yellow-top"));
  out += roundedBox(ctx, { x: x - 3.5, y: y + 2, z: top, w: 8, d: 4.5, h: 1.8, r: 0.5, material: "panel" });
  out += roundedBox(ctx, { x: x - 3, y: y + 9.5, z: top, w: 6, d: 6, h: 1.2, r: 0.5, material: "panel" });
  for (const bx of [-9.2, 5.2]) out += button(ctx, { x: x + bx, y: y + 18.5, z: top, w: 4, d: 5.5 });
  return out + usb(ctx, { x: x - 4.2, y: y + 21, z: top, w: 8.4, d: 7, h: 3.4, side: "left" });
}

function esp8266Prop(ctx, c) {
  // A blue board with two cut corners and a second, smaller board on its back: the Wi-Fi module.
  const { x, y, z } = c, top = z + RAISED;
  const outline = [[-9, -26], [9, -26], [14.5, -21], [14.5, 26], [-14.5, 26], [-14.5, -21]].map(([u, v]) => [x + u, y + v]);
  let out = ESP8266.draw(ctx, c, "blue", (zz) => plate(ctx, { pts: outline, z: zz, h: THICK, material: "blue" }));
  out += radioModule(ctx, { cx: x, y: y - 25.5, z: top, w: 18, d: 25, shield: 14, material: "teal" });
  out += onTop(ctx, c, top, box2(ctx, -8.6, 2.4, 2, 3.2, "paperwhite-top") + box2(ctx, -8.6, 7.4, 2, 3.2, "yellow-top") + box2(ctx, 6.8, 2.4, 2, 3.2, "paperwhite-top") + dot(ctx, 7.8, 9, 1, "green-top"));
  out += roundedBox(ctx, { x: x - 3.6, y: y + 2, z: top, w: 7.6, d: 4.4, h: 1.8, r: 0.5, material: "panel" });
  out += roundedBox(ctx, { x: x - 2.8, y: y + 9, z: top, w: 5.6, d: 5.6, h: 1.2, r: 0.5, material: "panel" });
  for (const bx of [-9.6, 5.8]) out += button(ctx, { x: x + bx, y: y + 18, z: top, w: 3.8, d: 4.6 });
  return out + usb(ctx, { x: x - 4.2, y: y + 19.6, z: top, w: 8.4, d: 7.2, h: 3.4, side: "left" });
}

function picoProp(ctx, c) {
  // A small green board with half holes along its edges, one black chip in the middle and a white button beside the USB socket.
  const { x, y } = c, top = c.z + RAISED;
  let out = PICO.draw(ctx, c, "green");
  out += onTop(ctx, c, top, [-3, 0, 3].map((u) => dot(ctx, u, -24.6, 1, "yellow-top", 0.6)).join("") +
    [[-5.6, -23], [5.6, -23], [-5.6, 23.4], [5.6, 23.4]].map(([u, v]) => dot(ctx, u, v, 1.3, "paperwhite-top", 0.6)).join("") +
    box2(ctx, 3.4, 7.5, 2.6, 1.8, "yellow-top") + box2(ctx, -5.6, -13, 2, 3, "metal-top") + dot(ctx, -5, 18, 0.9, "green-right"));
  out += roundedBox(ctx, { x: x - 4.5, y: y - 6, z: top, w: 9, d: 9, h: 1.4, r: 0.5, material: "panel" });
  out += onTop(ctx, c, top + 1.4, dot(ctx, -2.8, 1.4, 0.7, "metal-top", 0.3));
  out += roundedBox(ctx, { x: x - 2, y: y - 14.5, z: top, w: 5.4, d: 4, h: 1.2, r: 0.4, material: "panel" });
  out += roundedBox(ctx, { x: x - 5, y: y + 7, z: top, w: 4.4, d: 4.4, h: 1.2, r: 0.4, material: "panel" });
  out += roundedBox(ctx, { x: x + 1.6, y: y + 12.4, z: top, w: 4, d: 4.8, h: 1.8, r: 0.8, material: "paperwhite" });
  return out + usb(ctx, { x: x - 4.2, y: y + 20.4, z: top, w: 8.4, d: 7.4, h: 3.4, side: "left" });
}

function pi5Prop(ctx, c) {
  // A whole computer on one green board: stacked USB and network sockets on the right, forty pins along the back, a big metal processor.
  const { x, y, z } = c, top = z + THICK;
  let out = pcb(ctx, { x: x - 28, y: y - 18.5, z, w: 56, d: 37, r: 3, material: "green" });
  out += onTop(ctx, c, top, [[-25.6, 16], [12, 16]].map(([u, v]) => dot(ctx, u, v, 1.3, "yellow-top", 0.6)).join("") + line2(ctx, "M-4 -6H4M-4 -4H4M-4 2H2", "ink", 0.6, 0.3));
  // The 40-pin header: two rows of pins standing up.
  const tips = (v) => Array.from({ length: 20 }, (_, n) => [x - 26.4 + n * 1.9, y + v]);
  out += roundedBox(ctx, { x: x - 27.8, y: y - 17.1, z: top, w: 38.9, d: 5.2, h: 2, r: 0.3, material: "panel" });
  for (const [k, v] of [[1, -15.8], [0, -13.2]]) out += legs(ctx, { points: tips(v), top: z + 8.6, bottom: top + 2, w: 1 }) + PI5.draw(ctx, c, k);
  out += can(ctx, { x: x - 26, y: y - 7.5, z: top, w: 7, d: 8, h: 1.6 });
  out += can(ctx, { x: x - 15.5, y: y - 5.5, z: top, w: 12, d: 12, h: 2.4 });
  out += roundedBox(ctx, { x: x - 0.5, y: y - 6, z: top, w: 8.5, d: 6.5, h: 1.6, r: 0.5, material: "panel" });
  out += roundedBox(ctx, { x: x + 2, y: y + 4, z: top, w: 7, d: 7, h: 1.4, r: 0.5, material: "panel" });
  // Network and USB sockets on the right edge.
  const socket = (v, h, slots) => roundedBox(ctx, { x: x + 15, y: y + v, z: top, w: 13, d: 9.6, h, r: 0.6, material: "metal" }) + onFace(ctx, "right", x + 28, y + v + 9.6, top + h, slots);
  const pair = (tone) => box2(ctx, 1.2, 1.2, 7.2, 3.6, "charcoal-top") + box2(ctx, 1.9, 2.8, 5.8, 1.3, tone) + box2(ctx, 1.2, 6, 7.2, 3.6, "charcoal-top") + box2(ctx, 1.9, 7.6, 5.8, 1.3, tone);
  out += socket(-17, 10.8, pair("blue-top")) + socket(-5.6, 10.8, pair("metal-top"));
  out += socket(6.2, 9.4, `<path d="M1.6 7.8V3H3.2V1.6H6.4V3H8V7.8Z" ${ctx.paint({ fill: "charcoal-top", stroke: "ink", sw: 0.7 })}/>` + box2(ctx, 1.4, 0.7, 1.2, 0.9, "green-top", { sw: 0.3 }) + box2(ctx, 7, 0.7, 1.2, 0.9, "yellow-top", { sw: 0.3 }));
  // USB-C power and two small video sockets on the front edge.
  for (const [u, w] of [[-22, 6], [-12.6, 4.6], [-4.6, 4.6]]) out += usb(ctx, { x: x + u, y: y + 14, z: top, w, d: 5, h: 2.6, side: "left" });
  return out;
}

function bluePillProp(ctx, c) {
  // A narrow blue board on two pin rows: two yellow jumpers, a chip turned on its corner and four debug pins sticking out at the back.
  const { x, y } = c, top = c.z + RAISED;
  let out = BLUE_PILL.draw(ctx, c, "blue");
  out += roundedBox(ctx, { x: x - 5.4, y: y - 25.6, z: top, w: 10.8, d: 3, h: 2.6, r: 0.3, material: "panel" });
  out += onFace(ctx, "top", x, y, top + 2.6, [-3.9, -1.3, 1.3, 3.9].map((u) => box2(ctx, u - 0.5, -27.8, 1, 3.6, "metal-top", { rx: 0.2, sw: 0.4 })).join(""));
  out += roundedBox(ctx, { x: x - 4.6, y: y - 19.4, z: top, w: 9.2, d: 3, h: 2, r: 0.4, material: "panel" });
  out += roundedBox(ctx, { x: x - 5, y: y - 14.4, z: top, w: 10, d: 4.4, h: 2.4, r: 2.2, material: "metal" });
  out += turnedChip(ctx, { cx: x, cy: y - 1, z: top, r: 6.4 });
  for (const u of [-4.8, -1.4]) out += roundedBox(ctx, { x: x + u, y: y + 8.6, z: top, w: 2.8, d: 6, h: 4.4, r: 0.5, material: "yellow" });
  out += button(ctx, { x: x + 2.4, y: y + 9.4, z: top, w: 4.6, d: 4.6, cap: "yellow" });
  return out + usb(ctx, { x: x - 4.2, y: y + 20, z: top, w: 8.4, d: 7.6, h: 3.4, side: "left" });
}

function chipProp(ctx, c) {
  // One big black chip on fourteen bent legs a side, a notch at the end of pin 1: the part that runs the program.
  const { x, y, z } = c, zb = z + 9, w = 20, d = 50;
  const ys = Array.from({ length: 14 }, (_, n) => y + 22.1 - n * 3.4).reverse();
  // A leg: a wide shoulder out of the case, then a narrow pin down to the ground.
  const side = (s) => ys.map((v) => {
    const u = x + s * (w / 2), o = x + s * 13;
    const flat = [[u, v - 1.1, zb + 4], [o, v - 1.1, zb + 4], [o, v + 1.1, zb + 4], [u, v + 1.1, zb + 4]];
    const down = [[o, v - 1.1, zb + 4], [o, v + 1.1, zb + 4], [o, v + 1.1, zb - 1.5], [o, v + 0.55, zb - 2.6], [o, v + 0.55, z], [o, v - 0.55, z], [o, v - 0.55, zb - 2.6], [o, v - 1.1, zb - 1.5]];
    const face = (pts, tone) => `<path d="M${pts.map((p) => ctx.P(...p).map((q) => q.toFixed(2)).join(" ")).join("L")}Z" ${ctx.paint({ fill: tone, stroke: "ink", sw: 0.7 })}/>`;
    return face(down, "metal-right") + face(flat, "metal-top");
  }).join("");
  let out = side(-1) + CHIP.draw(ctx, c, 1);
  out += roundedBox(ctx, { x: x - w / 2, y: y - d / 2, z: zb, w, d, h: 9, r: 1, material: "charcoal" });
  out += onTop(ctx, c, zb + 9, `<path d="M-3.4 25A3.4 3.4 0 0 1 3.4 25Z" ${ctx.paint({ fill: "charcoal-right", stroke: "ink", sw: 1 })}/>` + dot(ctx, 6.6, 20, 1.3, "metal-top", 0.5) + line2(ctx, "M-5 -14V10M0 -14V4", "metal-top", 1.2, 0.35));
  return out + side(1) + CHIP.draw(ctx, c, 0);
}

function esp32CamProp(ctx, c) {
  // A compact dark ESP32 board carrying an OV2640 camera module, flash LED, and a MicroSD slot.
  const { x, y } = c, top = c.z + RAISED;
  let out = ESP32_CAM.draw(ctx, c, "charcoal");
  // MicroSD card metal cage near the back edge.
  out += can(ctx, { x: x - 9, y: y - 20.5, z: top, w: 18, d: 13, h: 2.6 });
  out += onFace(ctx, "top", x, y, top, line2(ctx, "M-12 -21.5H12", "yellow-top", 1.2, 0.7));
  // Flash LED (warm white/yellow SMD emitter) beside the camera.
  out += roundedBox(ctx, { x: x - 11.5, y: y + 8, z: top, w: 5.4, d: 5.4, h: 2, r: 0.8, material: "paperwhite" });
  out += onFace(ctx, "top", x - 8.8, y + 10.7, top + 2, dot(ctx, 0, 0, 1.8, "yellow-top", 0.6));
  // Square OV2640 camera housing and cylindrical lens barrel.
  out += roundedBox(ctx, { x: x - 4, y: y - 4, z: top, w: 15, d: 15, h: 5.5, r: 1, material: "panel" });
  out += cylinder(ctx, { cx: x + 3.5, cy: y + 3.5, z: top + 5.5, r: 5.6, h: 5, material: "charcoal" });
  out += onFace(ctx, "top", x + 3.5, y + 3.5, top + 10.5, dot(ctx, 0, 0, 3.8, "panel-right", 0.9) + dot(ctx, 0, 0, 2.3, "blue-top", 0.8) + dot(ctx, -1, -1, 0.8, "#ffffff", 0));
  return out;
}

/* ---------- components ---------- */

export const embeddedArduinoUno = component({
  id: "arduino-uno", name: "Arduino Uno", desc: "Classic microcontroller board for beginners", part: "Arduino UNO R3 (A000066)",
  keywords: ["arduino", "uno", "r3", "atmega328p", "avr"],
  pins: UNO.pins, prop: unoProp, propH: 12,
});
export const embeddedArduinoNano = component({
  id: "arduino-nano", name: "Arduino Nano", desc: "Small breadboard-friendly Arduino board", part: "Arduino Nano (A000005)",
  keywords: ["arduino", "nano", "atmega328p", "avr"],
  pins: NANO.pins, prop: nanoProp, propH: 19,
});
export const embeddedEsp32 = component({
  id: "esp32", name: "ESP32", desc: "Wi-Fi and Bluetooth development board", part: "Espressif ESP32-DevKitC V4",
  keywords: ["esp32", "devkitc", "wroom-32e", "wifi", "bluetooth", "espressif"],
  pins: ESP32.pins, prop: esp32Prop, propH: 19,
});
export const embeddedEsp8266 = component({
  id: "esp8266", name: "ESP8266", desc: "Low-cost Wi-Fi development board", part: "NodeMCU DevKit V1.0 (ESP-12E)",
  keywords: ["esp8266", "nodemcu", "esp-12e", "wifi", "espressif"],
  pins: ESP8266.pins, prop: esp8266Prop, propH: 19,
});
export const embeddedRaspberryPiPico = component({
  id: "raspberry-pi-pico", name: "Raspberry Pi Pico", desc: "Compact RP2040 microcontroller board", part: "Raspberry Pi Pico (RP2040)",
  keywords: ["raspberry pi", "pico", "rp2040"],
  pins: PICO.pins, prop: picoProp, propH: 18,
});
export const embeddedRaspberryPi5 = component({
  id: "raspberry-pi-5", name: "Raspberry Pi 5", desc: "Single-board computer that runs Linux", part: "Raspberry Pi 5",
  keywords: ["raspberry pi", "pi 5", "sbc", "linux", "gpio"],
  pins: PI5.pins, prop: pi5Prop, propH: 14,
});
export const embeddedStm32BluePill = component({
  id: "stm32-blue-pill", name: "STM32 Blue Pill", desc: "Compact ARM Cortex-M3 board", part: "STM32F103C8T6 Blue Pill",
  keywords: ["stm32", "blue pill", "stm32f103c8t6", "arm", "cortex-m3"],
  pins: BLUE_PILL.pins, prop: bluePillProp, propH: 19,
});
export const embeddedMicrocontrollerChip = component({
  id: "microcontroller-chip", name: "Microcontroller Chip", desc: "Microcontroller in a through-hole package", part: "Microchip ATmega328P (28-pin SPDIP)",
  keywords: ["mcu", "microcontroller", "atmega328p", "avr", "dip", "ic"],
  pins: CHIP.pins, prop: chipProp, propH: 18,
});
export const embeddedEsp32Cam = component({
  id: "esp32-cam", name: "ESP32-CAM", desc: "Wi-Fi microcontroller board with camera and MicroSD slot", part: "AI-Thinker ESP32-CAM (OV2640)",
  keywords: ["esp32-cam", "esp32", "camera", "ov2640", "vision", "edge ai", "wifi"],
  pins: ESP32_CAM.pins, prop: esp32CamProp, propH: 26,
});

/** The Boards & Microcontrollers components, in catalog order. */
export const EMBEDDED_BOARDS_COMPONENTS = Object.freeze([
  embeddedArduinoUno, embeddedArduinoNano, embeddedEsp32, embeddedEsp8266, embeddedRaspberryPiPico, embeddedRaspberryPi5, embeddedStm32BluePill, embeddedMicrocontrollerChip, embeddedEsp32Cam,
]);
