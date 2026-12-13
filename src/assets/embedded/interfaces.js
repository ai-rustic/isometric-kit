/**
 * Embedded group 8 · Interfaces & Modules.
 *
 * Storage, real-time clocks, logic level translation, and serial programmers
 * that bridge microcontrollers, sensors, and host computers. Props draw around
 * c = the centre of the footprint on the ground and stay inside ±28.
 */

import { cylinder, onFace, roundedBox } from "../../core/shapes.js";
import { contacts, row } from "../shared/pins.js";
import { box2, dot, line2 } from "../shared/parts.js";
import { componentsOf } from "./kit.js";
import { can, ic, legs, pcb, pinRow, RAISED, standing, turnedChip, usb } from "./parts.js";

const component = componentsOf("interfaces");

/* ---------- pin layouts ---------- */

const RAILS = { VCC: "power", HV: "power", LV: "power", GND: "ground", GND2: "ground" };
const legRow = (ids, x, y, step, o = {}) => contacts([row({ ids, from: [x, y, 0], step: [step, 0, 0], kinds: RAILS, look: "round", size: 1.15, ...o })]);

// SPI MicroSD card breakout module.
const MICROSD = legRow(["CS", "SCK", "MOSI", "MISO", "VCC", "GND"], -11.5, 16, 4.6);
// DS3231 I2C Real-Time Clock breakout with CR2032 coin-cell holder.
const RTC = legRow(["32K", "SQW", "SCL", "SDA", "VCC", "GND"], -11.5, 13, 4.6);
// 4-channel bi-directional BSS138 logic level shifter standing on two 6-pin rows.
const LEVEL_SHIFTER = standing({
  x: [-12, 12], y: -12.5, step: 5, w: 30, d: 34, kinds: RAILS,
  ids: [
    ["HV1", "HV2", "HV", "GND", "HV3", "HV4"],
    ["LV1", "LV2", "LV", "GND2", "LV3", "LV4"],
  ],
});
// FT232RL / CP2102 USB-to-TTL serial programmer with 6 upright pins along the front edge.
const USB_TTL = contacts([
  row({ ids: ["DTR", "RX", "TX", "VCC", "CTS", "GND"], from: [-10.5, 20.5, 9.2], step: [4.2, 0, 0], kinds: RAILS, look: "round", size: 1.05 }),
]);

/* ---------- props ---------- */

function microsdProp(ctx, c) {
  // A blue SPI breakout carrying a silver MicroSD cage with a dark card peeking out the back.
  const { x, y, z } = c, low = z + 11, top = low + 2.4;
  let out = pinRow(ctx, c, MICROSD, { top: low });
  out += pcb(ctx, { x: x - 19, y: y - 19, z: low, w: 38, d: 38, material: "blue" });
  out += onFace(ctx, "top", x, y, top,
    [[-15.5, -15.5], [15.5, -15.5], [-15.5, 15.5], [15.5, 15.5]].map(([u, v]) => dot(ctx, u, v, 1.5, "paperwhite-top", 0.7)).join(""));
  // MicroSD card protruding from the back slot.
  out += roundedBox(ctx, { x: x - 8.5, y: y - 24, z: top + 0.6, w: 17, d: 10, h: 2, r: 0.6, material: "charcoal" });
  out += onFace(ctx, "top", x - 8.5, y - 24, top + 2.6, box2(ctx, 1.4, 1.4, 14.2, 3.6, "red-top", { rx: 0.4, sw: 0.6 }));
  // Brushed silver MicroSD card cage on top.
  out += can(ctx, { x: x - 11.5, y: y - 17, z: top, w: 23, d: 21, h: 4 });
  // 3.3 V regulator and level buffer IC in front of the cage.
  return out + ic(ctx, { x: x - 10, y: y + 7, z: top, w: 9, d: 6, h: 1.8, n: 4, axis: "x" }) +
    roundedBox(ctx, { x: x + 4, y: y + 7, z: top, w: 7, d: 5, h: 2, r: 0.4, material: "panel" });
}

function rtcProp(ctx, c) {
  // A blue I2C clock board dominated by a round silver CR2032 coin-cell battery in its black clip holder.
  const { x, y, z } = c, low = z + 11, top = low + 2.4;
  let out = pinRow(ctx, c, RTC, { top: low });
  out += pcb(ctx, { x: x - 22, y: y - 16, z: low, w: 44, d: 32, material: "aws-migration" });
  out += onFace(ctx, "top", x, y, top,
    [[-18.5, -12.5], [18.5, -12.5], [-18.5, 12.5], [18.5, 12.5]].map(([u, v]) => dot(ctx, u, v, 1.5, "paperwhite-top", 0.7)).join("") +
    dot(ctx, -16, 4, 1.1, "red-top"));
  // Black battery holder cradle and shiny circular CR2032 lithium coin cell.
  out += cylinder(ctx, { cx: x - 4, cy: y - 1, z: top, r: 12, h: 2.2, material: "charcoal" });
  out += cylinder(ctx, { cx: x - 4, cy: y - 1, z: top + 2.2, r: 10.6, h: 3.4, material: "metal" });
  out += onFace(ctx, "top", x - 4, y - 1, top + 5.6,
    `<circle r="8.2" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.35 })}/>` +
    line2(ctx, "M-3.4 0H3.4M0 -3.4V3.4", "ink", 1.2, 0.55));
  // DS3231 temperature-compensated RTC chip beside the battery.
  return out + ic(ctx, { x: x + 10, y: y - 7, z: top, w: 8, d: 13, h: 2.2, n: 6 });
}

function levelShifterProp(ctx, c) {
  // A compact red bidirectional logic translator standing on HV and LV rows, four tiny MOSFETs down the center.
  const { x, y } = c, top = c.z + RAISED;
  let out = LEVEL_SHIFTER.draw(ctx, c, "red");
  // Four tiny BSS138 SOT-23 MOSFET channels with flanking pull-up resistor arrays.
  for (let k = 0; k < 4; k++) {
    const vy = y - 10.5 + k * 6.4;
    out += roundedBox(ctx, { x: x - 2.6, y: vy, z: top, w: 5.2, d: 3.4, h: 1.5, r: 0.3, material: "panel" });
    out += onFace(ctx, "top", x, y, top, box2(ctx, -7.2, vy - y + 0.5, 2.8, 2, "yellow-top") + box2(ctx, 4.4, vy - y + 0.5, 2.8, 2, "yellow-top"));
  }
  return out;
}

function usbTtlProp(ctx, c) {
  // A red USB-to-serial programmer stick with a metal USB-A plug at the back and six header pins in front.
  const { x, y, z } = c, top = z + 2.6;
  // Metal USB-A male plug protruding at the back edge.
  let out = usb(ctx, { x: x - 7.5, y: y - 27, z: z + 0.2, w: 15, d: 11, h: 5, side: "left" });
  out += pcb(ctx, { x: x - 15, y: y - 16, z, w: 30, d: 40, h: 2.6, material: "red" });
  out += onFace(ctx, "top", x, y, top,
    dot(ctx, -9, 10, 1.3, "green-top") + dot(ctx, -5, 10, 1.3, "yellow-top") + dot(ctx, 9, 10, 1.3, "red-top") +
    box2(ctx, -11, -10, 3, 2, "yellow-top") + box2(ctx, 8, -10, 3, 2, "yellow-top"));
  // Turned USB-UART bridge IC in the middle.
  out += turnedChip(ctx, { cx: x, cy: y - 2, z: top, r: 6.2, h: 1.8 });
  // Plastic header bar + six upright pins along the front edge.
  out += roundedBox(ctx, { x: x - 12.6, y: y + 18.8, z: top, w: 25.2, d: 3.4, h: 2.4, r: 0.3, material: "charcoal" });
  return out + legs(ctx, { points: USB_TTL.points.map(([u, v]) => [x + u, y + v]), top: z + 9.2, bottom: top + 2.4, w: 1.5 }) + USB_TTL.draw(ctx, c);
}

/* ---------- components ---------- */

export const embeddedMicrosdModule = component({
  id: "microsd-module", name: "MicroSD Card Module", desc: "SPI reader for local data logging on MicroSD cards", part: "SPI MicroSD card adapter module",
  keywords: ["microsd", "sd card", "storage", "spi", "data logger", "fat32"],
  pins: MICROSD.pins, prop: microsdProp, propH: 21,
});
export const embeddedRtcModule = component({
  id: "rtc-module", name: "Real-Time Clock (RTC)", desc: "Battery-backed I2C clock for accurate timestamps", part: "Maxim DS3231 RTC module (CR2032)",
  keywords: ["ds3231", "rtc", "clock", "time", "i2c", "cr2032", "data logger"],
  pins: RTC.pins, prop: rtcProp, propH: 22,
});
export const embeddedLevelShifter = component({
  id: "level-shifter", name: "Logic Level Shifter", desc: "Bi-directional 3.3 V to 5 V signal translator", part: "4-channel BSS138 logic level converter",
  keywords: ["level shifter", "logic converter", "3.3v", "5v", "bss138", "i2c", "uart"],
  pins: LEVEL_SHIFTER.pins, prop: levelShifterProp, propH: 18,
});
export const embeddedUsbTtlAdapter = component({
  id: "usb-ttl-adapter", name: "USB-to-TTL Adapter", desc: "USB serial bridge for flashing and UART debugging", part: "FT232RL / CP2102 USB-UART adapter",
  keywords: ["ftdi", "ft232rl", "cp2102", "ch340", "usb-ttl", "uart", "serial", "programmer"],
  pins: USB_TTL.pins, prop: usbTtlProp, propH: 12,
});

/** The Interfaces & Modules components, in catalog order. */
export const EMBEDDED_INTERFACES_COMPONENTS = Object.freeze([
  embeddedMicrosdModule, embeddedRtcModule, embeddedLevelShifter, embeddedUsbTtlAdapter,
]);
