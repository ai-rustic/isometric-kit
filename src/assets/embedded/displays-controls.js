/**
 * Embedded group 4 · Displays & Controls.
 *
 * Small parts are drawn as one enlarged object that stands on its leads, so
 * the scale between components is not realistic. Screens and keys show marks,
 * never letters. Props draw around c = the centre of the footprint on the
 * ground and stay inside ±28.
 */

import { cylinder, onFace, roundedBox } from "../../core/shapes.js";
import { contacts, row } from "../shared/pins.js";
import { box2, dot, line2, panel, waves } from "../shared/parts.js";
import { componentsOf } from "./kit.js";
import { dome, lead, pcb, pinRow } from "./parts.js";

const component = componentsOf("displays-controls");
const f2 = (n) => n.toFixed(2);

/* ---------- pin layouts ---------- */

const RAILS = { "5V": "power", VCC: "power", VDD: "power", "LED+": "power", "+": "power", GND: "ground", VSS: "ground", "LED-": "ground", "-": "ground" };
/** One row of legs along x, ending on the ground. */
const legRow = (ids, x, y, step, o = {}) => contacts([row({ ids, from: [x, y, 0], step: [step, 0, 0], kinds: RAILS, look: "round", size: 1.15, ...o })]);

// 5 mm LED: the short leg is the cathode.
const LED = contacts([
  row({ ids: ["Anode", "Cathode"], from: [6, 0, 0], step: [-12, 0, 4], kind: "passive", look: "round", size: 1.45 }),
]);
// The three pads at the input end of the strip.
const STRIP = contacts([row({ ids: ["5V", "DIN", "GND"], from: [-25.2, 4.6, 1.6], step: [0, 4.4, 0], kinds: RAILS, size: 1.3 })]);
const OLED = legRow(["GND", "VCC", "SCL", "SDA"], -8.1, -1, 5.4);
const LCD = legRow(["VSS", "VDD", "V0", "RS", "R/W", "E", "DB0", "DB1", "DB2", "DB3", "DB4", "DB5", "DB6", "DB7", "LED+", "LED-"], -23, -1, 3.06, { size: 0.85 });
// Omron B3F from the top: 1 and 2 are joined inside, and so are 3 and 4.
const BUTTON = contacts([["1", 17, 9], ["2", -17, 9], ["3", 17, -9], ["4", -17, -9]].map(([id, x, y]) =>
  row({ ids: [id], from: [x, y, 0], step: [0, 0, 0], kind: "passive", look: "round", size: 1.3, under: ["4"] })));
// Contact 2 is the wiper.
const POT = legRow(["1", "2", "3"], -9, 19, 9, { kind: "passive", size: 1.3 });
// The ribbon connector; the source counts these contacts from 8 down to 1.
const KEYPAD = contacts([row({ ids: ["R1", "R2", "R3", "R4", "C1", "C2", "C3", "C4"], from: [-10.5, 24.6, 4.6], step: [3, 0, 0], size: 0.95 })]);
const BUZZER = legRow(["+", "-"], -6, 7, 12, { size: 1.3 });
// 2.4-inch ILI9341 SPI color TFT display module standing on 8 front pins.
const TFT = legRow(["VCC", "GND", "CS", "RESET", "DC", "MOSI", "SCK", "LED"], -15.4, -1, 4.4);
// KY-040 rotary encoder breakout with push switch.
const ENCODER = legRow(["CLK", "DT", "SW", "+", "GND"], -10, 14, 5);

/* ---------- props ---------- */

function ledProp(ctx, c) {
  // A big red LED on its two legs, the long one touching the ground: light from a small current.
  const z = c.z, rim = z + 23, r = 12, base = rim + 3;
  let out = "";
  for (const p of LED.pins) out += lead(ctx, [[c.x + p.at[0], c.y, z + p.at[2]], [c.x + p.at[0], c.y, rim]], 2.4);
  out += LED.draw(ctx, c);
  out += cylinder(ctx, { cx: c.x, cy: c.y, z: rim, r: r + 2, h: 3, material: "red" });
  // The lens shows the two posts inside and the cup that holds the light-giving chip.
  return out + dome(ctx, {
    cx: c.x, cy: c.y, z: base, r, wall: 8, material: "red",
    inside: ({ x, y0, y1, R }) =>
      `<path d="M${f2(x - 4)} ${f2(y0)}V${f2(y1 + 3)}M${f2(x + 4)} ${f2(y0)}V${f2(y1 + 1)}M${f2(x)} ${f2(y1 - 1)}H${f2(x + 8)}L${f2(x + 6)} ${f2(y1 + 3)}H${f2(x + 2)}Z" ${ctx.paint({ stroke: "ink", sw: 1, opacity: 0.35 })}/>` +
      `<path d="M${f2(x - R * 0.66)} ${f2(y1 + 2)}V${f2(y1 - 1)}A${f2(R * 0.7)} ${f2(R * 0.7)} 0 0 1 ${f2(x - R * 0.2)} ${f2(y1 - R * 0.66)}" ${ctx.paint({ stroke: "#ffffff", sw: 2, opacity: 0.7 })}/>`,
  });
}

function stripProp(ctx, c) {
  // A soft ribbon that winds across the floor, a row of small square lamps on it, each in its own colour.
  const { x, y, z } = c, half = 7.2, n = 60;
  const mid = (t) => { const u = -27.4 + 54.8 * t; return [u, 9 * Math.cos(t * Math.PI * 1.5)]; };
  const rim = (t, s) => { const [a, b] = [mid(Math.max(0, t - 0.01)), mid(Math.min(1, t + 0.01))], l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = mid(t); return [x + m[0] - (s * half * (b[1] - a[1])) / l, y + m[1] + (s * half * (b[0] - a[0])) / l]; };
  const ts = Array.from({ length: n + 1 }, (_, k) => k / n);
  const shape = (zz) => [...ts.map((t) => rim(t, -1)), ...ts.slice().reverse().map((t) => rim(t, 1))].map(([u, v]) => ctx.P(u, v, zz).map(f2).join(" ")).join("L");
  const line = (s, zz) => `<path d="M${ts.map((t) => ctx.P(...rim(t, s), zz).map(f2).join(" ")).join("L")}" ${ctx.paint({ stroke: "yellow-top", sw: 1 })}/>`;
  let out = `<path d="M${shape(z)}Z" ${ctx.paint({ fill: "paperwhite-right", stroke: "ink" })}/><path d="M${shape(z + 1.6)}Z" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink" })}/>`;
  out += STRIP.draw(ctx, c);
  const lamp = (t, tone) => {
    const [u, v] = mid(t), px = x + u, py = y + v;
    return onFace(ctx, "top", px, py, z + 1.6, `<circle r="7" ${ctx.paint({ fill: tone, opacity: 0.35 })}/>`) + roundedBox(ctx, { x: px - 3.7, y: py - 3.7, z: z + 1.6, w: 7.4, d: 7.4, h: 2.2, r: 0.8, material: "paperwhite" }) +
      onFace(ctx, "top", px, py, z + 3.8, dot(ctx, 0, 0, 2.6, tone, 0.8) + dot(ctx, -0.8, -0.8, 0.7, "#ffffff", 0));
  };
  const tones = ["red-top", "yellow-top", "aws-cloud-financial-top", "aws-migration-top", "aws-frontend-mobile-top"];
  return out + tones.map((tone, k) => ({ t: 0.2 + k * 0.172, tone })).sort((a, b) => { const [p, q] = [mid(a.t), mid(b.t)]; return p[0] + p[1] - q[0] - q[1]; }).map(({ t, tone }) => lamp(t, tone)).join("");
}

function oledProp(ctx, c) {
  // A small black screen with a bright curve, upright on its four legs: crisp pictures without a back light.
  const { x, y, z } = c, low = z + 12, f = y - 0.2;
  let out = pinRow(ctx, c, OLED, { top: low + 1 });
  out += panel(ctx, {
    x: x - 20, y: f - 2.4, z: low, w: 40, h: 36, t: 2.4, material: "blue",
    draw: (w, h) => [[3.2, 3.2], [w - 3.2, 3.2], [3.2, h - 3.2], [w - 3.2, h - 3.2]].map(([u, v]) => dot(ctx, u, v, 1.5, "paperwhite-top", 0.7)).join(""),
  });
  out += roundedBox(ctx, { x: x - 18, y: f, z: low + 7, w: 36, d: 2, h: 23, r: 0.6, material: "charcoal" });
  return out + onFace(ctx, "left", x - 18, f + 2, low + 30, box2(ctx, 2, 2, 32, 16.6, "panel-right", { rx: 0.6, sw: 0.7 }) + line2(ctx, "M4 4.6H15", "yellow-top", 1.6) +
    line2(ctx, "M4 14L8.4 10.4L12.6 12.8L17.4 7.6L22 11.4L26 7L31.6 9.4", "aws-business-apps-top", 1.6) + line2(ctx, "M4 16.4H31.6", "aws-business-apps-top", 0.8, 0.6) + dot(ctx, 29.6, 4.6, 1.2, "aws-business-apps-top", 0));
}

function lcdProp(ctx, c) {
  // A wide green screen with two rows of character cells in a black frame, sixteen legs below: short messages in plain view.
  const { x, y, z } = c, low = z + 11, f = y - 0.2;
  let out = pinRow(ctx, c, LCD, { top: low + 1, w: 1.3 });
  out += panel(ctx, {
    x: x - 27.4, y: f - 2.4, z: low, w: 54.8, h: 30, t: 2.4, material: "green",
    draw: (w, h) => [[2.6, 2.6], [w - 2.6, 2.6], [2.6, h - 2.6], [w - 2.6, h - 2.6]].map(([u, v]) => dot(ctx, u, v, 1.4, "paperwhite-top", 0.7)).join(""),
  });
  out += roundedBox(ctx, { x: x - 24.4, y: f, z: low + 5, w: 48.8, d: 4, h: 20, r: 0.8, material: "charcoal" });
  // Each cell holds a filled block or stays empty, so the rows look written without showing a letter.
  let cells = box2(ctx, 3, 3, 42.8, 14, "teal-top", { rx: 0.8, sw: 0.9 });
  ["4534053540054000", "0354304535045000"].forEach((heights, r) => [...heights].forEach((h, k) => {
    const u = 4.5 + k * 2.5, v = 4.4 + r * 5.9, n = Number(h);
    cells += `<rect x="${f2(u)}" y="${f2(v)}" width="2" height="5" ${ctx.paint({ fill: "ink", opacity: 0.1 })}/>`;
    if (n) cells += `<rect x="${f2(u)}" y="${f2(v + 5 - n)}" width="2" height="${n}" ${ctx.paint({ fill: "ink", opacity: 0.75 })}/>`;
  }));
  return out + onFace(ctx, "left", x - 24.4, f + 4, low + 25, cells);
}

function buttonProp(ctx, c) {
  // A square switch with a metal lid and a big round cap, on four bent legs: press it and the circuit closes.
  const { x, y, z } = c, low = z + 7, s = 26;
  // A leg: straight out of the case, then down to the ground.
  const leg = (k) => { const [u, v] = BUTTON.points[k], side = Math.sign(u); return lead(ctx, [[x + side * (s / 2), y + v, low + 4], [x + u, y + v, low + 3], [x + u, y + v, z]], 2.4) + BUTTON.draw(ctx, c, k); };
  let out = leg(3) + leg(1);
  out += roundedBox(ctx, { x: x - s / 2, y: y - s / 2, z: low, w: s, d: s, h: 10, r: 2, material: "charcoal" });
  out += roundedBox(ctx, { x: x - s / 2, y: y - s / 2, z: low + 10, w: s, d: s, h: 1.6, r: 2, material: "metal" });
  out += onFace(ctx, "top", x, y, low + 11.6, [[-9.4, -9.4], [9.4, -9.4], [-9.4, 9.4], [9.4, 9.4]].map(([u, v]) => dot(ctx, u, v, 1.6, "charcoal-top", 0.8)).join(""));
  out += cylinder(ctx, { cx: x, cy: y, z: low + 11.6, r: 8.6, h: 2, material: "charcoal" }) + cylinder(ctx, { cx: x, cy: y, z: low + 13.6, r: 7.4, h: 9, material: "red" });
  out += onFace(ctx, "top", x, y, low + 22.6, `<circle r="4.8" ${ctx.paint({ stroke: "ink", sw: 0.9, opacity: 0.35 })}/>`);
  return out + leg(2) + leg(0);
}

function potProp(ctx, c) {
  // A knob with a white pointer on a round metal body, three legs in front: turn it to set any value in between.
  const { x, y, z } = c, low = z + 9, py = y - 4, R = 17;
  let out = roundedBox(ctx, { x: x - 13.5, y: py + 6, z: low, w: 27, d: 14, h: 3, r: 1, material: "orange" });
  out += cylinder(ctx, { cx: x, cy: py, z: low, r: R, h: 10, material: "metal" });
  // The legs leave the body in front and bend straight down.
  for (const [u, v] of POT.points) out += lead(ctx, [[x + u, y + 14, low + 3.4], [x + u, y + v, low + 3.4], [x + u, y + v, z]], 2.4);
  out += POT.draw(ctx, c);
  out += cylinder(ctx, { cx: x, cy: py, z: low + 10, r: 6, h: 5, material: "yellow" });
  out += cylinder(ctx, { cx: x, cy: py, z: low + 14, r: 11.4, h: 3, material: "charcoal" }) + cylinder(ctx, { cx: x, cy: py, z: low + 17, r: 9.6, h: 11, material: "charcoal" });
  // The scale around the knob and the pointer on top of it.
  const a = 115 * (Math.PI / 180);
  return out + onFace(ctx, "top", x, py, low + 28, dot(ctx, 0, 0, 7, "charcoal-left", 0.8) + `<path d="M0 0L${f2(8.6 * Math.cos(a))} ${f2(8.6 * Math.sin(a))}" ${ctx.paint({ stroke: "paperwhite-top", sw: 2.2, scaling: true })}/>`);
}

function keypadProp(ctx, c) {
  // A thin pad with sixteen keys, red along the side and the bottom corners, its flat cable in front: type a code.
  const { x, y, z } = c, X = x - 21, Y = y - 27, s = 42;
  let out = roundedBox(ctx, { x: X, y: Y, z, w: s, d: 40, h: 3, r: 3, material: "charcoal" });
  out += onFace(ctx, "top", X, Y, z + 3, `<rect x="1.8" y="1.8" width="${s - 3.6}" height="36.4" rx="2" ${ctx.paint({ stroke: "metal-top", sw: 0.8, opacity: 0.5 })}/>`);
  for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) {
    const red = k === 3 || (r === 3 && k !== 1), u = X + 4 + k * 9, v = Y + 3.6 + r * 8.6;
    out += roundedBox(ctx, { x: u, y: v, z: z + 3, w: 7.2, d: 7, h: 1.8, r: 1.2, material: red ? "red" : "aws-migration" });
    out += onFace(ctx, "top", u, v, z + 4.8, dot(ctx, 3.6, 3.5, 1.2, "paperwhite-top", 0));
  }
  // The flat cable, eight tracks wide, and its connector.
  out += onFace(ctx, "top", x - 12, y + 13, z + 1, `<rect width="24" height="10" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 1.1 })}/>` + line2(ctx, Array.from({ length: 8 }, (_, k) => `M${1.5 + k * 3} 0.6V9.4`).join(""), "ink", 0.7, 0.35));
  return out + roundedBox(ctx, { x: x - 13, y: y + 21.4, z, w: 26, d: 6, h: 4.6, r: 0.5, material: "charcoal" }) + KEYPAD.draw(ctx, c);
}

function buzzerProp(ctx, c) {
  // A black drum with a hole in its lid and sound rising from it, on two legs: it beeps when something needs attention.
  const { x, y, z } = c, low = z + 12, R = 16;
  let out = pinRow(ctx, c, BUZZER, { top: low + 4, w: 2.2, strip: false });
  out += cylinder(ctx, { cx: x, cy: y, z: low, r: R, h: 14, material: "charcoal" });
  out += onFace(ctx, "top", x, y, low + 14, `<circle r="12.6" ${ctx.paint({ stroke: "metal-top", sw: 0.8, opacity: 0.5 })}/>` + dot(ctx, 0, 0, 4, "panel-right", 1) + line2(ctx, "M-11 3.4H-6.6M-8.8 1.2V5.6", "paperwhite-top", 1.5));
  return out + waves(ctx, [x, y, low + 15], { n: 3, r0: 8, step: 5, color: "aws-databases-top", sw: 2 });
}

function tftProp(ctx, c) {
  // An upright red board with a crisp full-color graphic TFT display showing charts and status bars.
  const { x, y, z } = c, low = z + 11, f = y - 0.2;
  let out = pinRow(ctx, c, TFT, { top: low + 1 });
  out += panel(ctx, {
    x: x - 26, y: f - 2.4, z: low, w: 52, h: 36, t: 2.4, material: "red",
    draw: (w, h) => [[2.8, 2.8], [w - 2.8, 2.8], [2.8, h - 2.8], [w - 2.8, h - 2.8]].map(([u, v]) => dot(ctx, u, v, 1.4, "paperwhite-top", 0.7)).join(""),
  });
  out += roundedBox(ctx, { x: x - 22.5, y: f, z: low + 4, w: 45, d: 2.6, h: 28, r: 0.8, material: "charcoal" });
  const ui =
    box2(ctx, 2.2, 2.2, 40.6, 23.6, "panel-right", { rx: 0.7, sw: 0.8 }) +
    box2(ctx, 4.2, 4.2, 36.6, 3.6, "teal-top", { rx: 0.6, sw: 0.6 }) +
    box2(ctx, 4.8, 17, 6, 7, "blue-top", { rx: 0.5, sw: 0.6 }) +
    box2(ctx, 12.6, 13.5, 6, 10.5, "green-top", { rx: 0.5, sw: 0.6 }) +
    box2(ctx, 20.4, 10.5, 6, 13.5, "yellow-top", { rx: 0.5, sw: 0.6 }) +
    box2(ctx, 28.2, 15, 6, 9, "orange-top", { rx: 0.5, sw: 0.6 }) +
    dot(ctx, 38.2, 11.4, 2, "red-top", 0.5) + dot(ctx, 38.2, 17, 2, "teal-top", 0.5);
  return out + onFace(ctx, "left", x - 22.5, f + 2.6, low + 32, ui);
}

function rotaryEncoderProp(ctx, c) {
  // A dark breakout board with a square metal encoder housing and a tall fluted silver shaft that turns endlessly and clicks.
  const { x, y, z } = c, low = z + 11, top = low + 2.4;
  let out = pinRow(ctx, c, ENCODER, { top: low });
  out += pcb(ctx, { x: x - 18, y: y - 16, z: low, w: 36, d: 32, material: "charcoal" });
  out += onFace(ctx, "top", x, y, top, dot(ctx, -14, -12, 1.6, "paperwhite-top", 0.7) + dot(ctx, 14, -12, 1.6, "paperwhite-top", 0.7) + box2(ctx, -14, 6, 3, 1.8, "yellow-top") + box2(ctx, 11, 6, 3, 1.8, "yellow-top"));
  // Square encoder body with blue base and silver cap.
  out += roundedBox(ctx, { x: x - 10, y: y - 11, z: top, w: 20, d: 18, h: 6, r: 1, material: "blue" });
  out += roundedBox(ctx, { x: x - 10, y: y - 11, z: top + 6, w: 20, d: 18, h: 2.2, r: 1, material: "metal" });
  // Threaded collar and fluted metal D-shaft.
  out += cylinder(ctx, { cx: x, cy: y - 2, z: top + 8.2, r: 5.8, h: 4.4, material: "metal" });
  out += cylinder(ctx, { cx: x, cy: y - 2, z: top + 12.6, r: 4.2, h: 15, material: "stone" });
  // Subtle notch on the top of the shaft indicating rotation.
  return out + onFace(ctx, "top", x, y - 2, top + 27.6, line2(ctx, "M-3.2 0H3.2", "ink", 1.1, 0.55));
}

/* ---------- components ---------- */

export const embeddedLed = component({
  id: "led", name: "LED", desc: "Light-emitting diode", part: "5 mm round LED (Kingbright WP7113)",
  keywords: ["led", "5mm", "diode", "light", "indicator"],
  pins: LED.pins, prop: ledProp, propH: 48,
});
export const embeddedLedStrip = component({
  id: "led-strip", name: "LED Strip", desc: "Strip of individually controlled color LEDs", part: "WS2812B strip",
  keywords: ["ws2812b", "neopixel", "rgb", "led strip", "addressable"],
  pins: STRIP.pins, prop: stripProp, propH: 5,
});
export const embeddedOledDisplay = component({
  id: "oled-display", name: "OLED Display", desc: "Small bright graphic screen", part: "0.96-inch SSD1306 (I²C)",
  keywords: ["ssd1306", "oled", "i2c", "128x64", "display"],
  pins: OLED.pins, prop: oledProp, propH: 49,
});
export const embeddedLcdDisplay = component({
  id: "lcd-display", name: "LCD Display", desc: "Two-line character screen", part: "TC1602A 16 × 2 LCD",
  keywords: ["lcd1602", "1602", "hd44780", "tc1602a", "character", "display"],
  pins: LCD.pins, prop: lcdProp, propH: 42,
});
export const embeddedPushButton = component({
  id: "push-button", name: "Push Button", desc: "Closes a circuit while pressed", part: "Omron B3F tactile switch",
  keywords: ["button", "tactile", "switch", "b3f"],
  pins: BUTTON.pins, prop: buttonProp, propH: 30,
});
export const embeddedPotentiometer = component({
  id: "potentiometer", name: "Potentiometer", desc: "Knob that sets an analog value", part: "Bourns PTV09",
  keywords: ["potentiometer", "pot", "knob", "10k", "b10k"],
  pins: POT.pins, prop: potProp, propH: 37,
});
export const embeddedKeypad = component({
  id: "keypad", name: "Keypad", desc: "Sixteen keys for codes and menus", part: "4 × 4 membrane keypad (Parallax 27899)",
  keywords: ["keypad", "4x4", "matrix", "membrane"],
  pins: KEYPAD.pins, prop: keypadProp, propH: 6,
});
export const embeddedBuzzer = component({
  id: "buzzer", name: "Buzzer", desc: "Makes a warning sound", part: "Active 5 V buzzer",
  keywords: ["buzzer", "ky-012", "beep", "alarm", "sound"],
  pins: BUZZER.pins, prop: buzzerProp, propH: 49,
});
export const embeddedTftDisplay = component({
  id: "tft-display", name: "TFT Color Display", desc: "Full-color SPI graphic screen", part: "2.4-inch ILI9341 SPI TFT module",
  keywords: ["tft", "ili9341", "st7789", "color display", "spi", "screen", "lcd"],
  pins: TFT.pins, prop: tftProp, propH: 48,
});
export const embeddedRotaryEncoder = component({
  id: "rotary-encoder", name: "Rotary Encoder", desc: "Endless step dial with push switch", part: "KY-040 rotary encoder module",
  keywords: ["ky-040", "rotary", "encoder", "dial", "knob", "menu"],
  pins: ENCODER.pins, prop: rotaryEncoderProp, propH: 42,
});

/** The Displays & Controls components, in catalog order. */
export const EMBEDDED_DISPLAYS_CONTROLS_COMPONENTS = Object.freeze([
  embeddedLed, embeddedLedStrip, embeddedOledDisplay, embeddedLcdDisplay, embeddedPushButton, embeddedPotentiometer, embeddedKeypad, embeddedBuzzer, embeddedTftDisplay, embeddedRotaryEncoder,
]);
