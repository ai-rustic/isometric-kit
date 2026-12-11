/**
 * Embedded group 1 · Boards & Microcontrollers.
 *
 * Boards follow real models. A board lies flat, turned so that the top view of
 * its data sheet maps straight to the top face: source right is +x, source
 * down is +y. Props draw around c = the centre of the footprint on the ground
 * and stay inside ±28.
 */

import { roundedBox, onFace } from "../../core/shapes.js";
import { contacts, row } from "../shared/pins.js";
import { box2, dot, line2 } from "../shared/parts.js";
import { componentsOf } from "./kit.js";
import { can, legs, pcb, usb } from "./parts.js";

const component = componentsOf("boards");

/** Top of a board that stands on its header pins. A wire connects at the lower end of a pin, on the ground. */
const RAISED = 14;

/* ---------- pin layouts ---------- */

// Espressif ESP32-DevKitC V4, headers J2 (left) and J3 (right), antenna at the back.
const ESP32_HEADER = { step: [0, 2.5, 0], kinds: { "3V3": "power", "5V": "power", GND: "ground", GND2: "ground" }, look: "round", size: 0.75 };
const ESP32 = contacts([
  row({ ...ESP32_HEADER, from: [-13, -18.5, 0], under: ["3V3", "EN", "IO34", "IO32", "IO25", "GND"], ids: ["3V3", "EN", null, null, "IO34", null, "IO32", null, "IO25", null, null, null, null, "GND", null, null, null, null, "5V"] }),
  row({ ...ESP32_HEADER, from: [13, -18.5, 0], ids: ["GND2", "IO23", "IO22", "TX", "RX", "IO21", null, "IO19", "IO18", "IO5", null, null, "IO4", null, "IO2", null, null, null, null] }),
]);

/** The soldered pads on top of a board, one above each pin. */
const pads = (xs, y, n, step) => contacts(xs.map((x) => row({ ids: Array(n).fill(null), from: [x, y, RAISED], step: [0, step, 0], size: 0.95 })));
const ESP32_PADS = pads([-13, 13], -18.5, 19, 2.5);

/* ---------- props ---------- */

function esp32Prop(ctx, c) {
  // A dark, narrow board that stands on two rows of pins: a radio module with its antenna at the back, two buttons beside the USB socket.
  const z = c.z, top = z + RAISED, under = top - 2.4;
  const header = (k, x) => legs(ctx, { points: Array.from({ length: 19 }, (_, n) => [x, c.y - 18.5 + n * 2.5]), top: under - 2.4, bottom: z }) + ESP32.draw(ctx, c, k) +
    roundedBox(ctx, { x: x - 1.4, y: c.y - 20, z: under - 2.6, w: 2.8, d: 47, h: 2.6, r: 0.3, material: "panel" });
  let out = header(0, c.x - 13) + header(1, c.x + 13);
  out += pcb(ctx, { x: c.x - 15.5, y: c.y - 20.5, z: under, w: 31, d: 48, material: "charcoal" });
  out += ESP32_PADS.draw(ctx, c);
  // The radio module: its antenna end hangs over the back edge of the board.
  out += roundedBox(ctx, { x: c.x - 8.5, y: c.y - 27.5, z: top, w: 17, d: 25.5, h: 0.9, r: 0.5, material: "panel" });
  out += onFace(ctx, "top", c.x - 8.5, c.y - 27.5, top + 0.9, line2(ctx, "M2 5.4V1.8H5V4.6H8V1.8H11V4.6H14V1.8H15.4", "yellow-top", 1.1));
  out += can(ctx, { x: c.x - 7.5, y: c.y - 20.5, z: top + 0.9, w: 15, d: 17.5, h: 2.6 });
  // The small parts between the module and the USB socket.
  out += onFace(ctx, "top", c.x, c.y, top, box2(ctx, -8, 1.5, 2.6, 4, "metal-top") + box2(ctx, -8, 8, 2.6, 1.6, "yellow-top") + dot(ctx, 8, 3, 1.1, "red-top") + box2(ctx, 6.6, 8, 2.8, 1.6, "yellow-top"));
  out += roundedBox(ctx, { x: c.x - 3.5, y: c.y + 2, z: top, w: 8, d: 4.5, h: 1.8, r: 0.5, material: "panel" });
  out += roundedBox(ctx, { x: c.x - 3, y: c.y + 9.5, z: top, w: 6, d: 6, h: 1.2, r: 0.5, material: "panel" });
  for (const bx of [-9.2, 5.2]) {
    out += roundedBox(ctx, { x: c.x + bx, y: c.y + 18.5, z: top, w: 4, d: 5.5, h: 1.4, r: 0.5, material: "metal" });
    out += onFace(ctx, "top", c.x + bx, c.y + 18.5, top + 1.4, dot(ctx, 2, 2.75, 1.2, "charcoal-top"));
  }
  return out + usb(ctx, { x: c.x - 4.2, y: c.y + 21, z: top, w: 8.4, d: 7, h: 3.4, side: "left" });
}

/* ---------- components ---------- */

export const embeddedEsp32 = component({
  id: "esp32", name: "ESP32", desc: "Wi-Fi and Bluetooth development board", part: "Espressif ESP32-DevKitC V4",
  keywords: ["esp32", "devkitc", "wroom-32e", "wifi", "bluetooth", "espressif"],
  pins: ESP32.pins, prop: esp32Prop, propH: 19,
});

/** The Boards & Microcontrollers components, in catalog order. */
export const EMBEDDED_BOARDS_COMPONENTS = Object.freeze([embeddedEsp32]);
