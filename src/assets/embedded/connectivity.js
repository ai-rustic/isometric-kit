/**
 * Embedded group 5 · Connectivity.
 *
 * Radios and bus parts. Arcs above a part mean it sends by air. Props draw
 * around c = the centre of the footprint on the ground and stay inside ±28.
 */

import { cylinder, onFace, roundedBox, sphere } from "../../core/shapes.js";
import { contacts, row } from "../shared/pins.js";
import { box2, dot, line2, rod, waves } from "../shared/parts.js";
import { componentsOf } from "./kit.js";
import { can, cord, ic, legs, pcb, pinRow, RAISED, standing, terminal } from "./parts.js";

const component = componentsOf("connectivity");
const f2 = (n) => n.toFixed(2);
/** Radio arcs in the colour of this group. */
const radio = (ctx, at, o = {}) => waves(ctx, at, { color: "aws-iot-top", sw: 2, ...o });

/* ---------- pin layouts ---------- */

const RAILS = { "3V3": "power", "5V": "power", VCC: "power", GND: "ground", GND2: "ground", GND3: "ground" };

// ESP32-WROOM-32E from the top, antenna at the back: pads 1-14 on the left, 38-25 on the right.
const WIFI_PADS = { step: [0, 2.9, 0], kinds: RAILS, size: 1.05 };
const WIFI = contacts([
  row({ ...WIFI_PADS, from: [-16.6, -12.2, 3], ids: ["GND", "3V3", "EN", null, null, null, null, null, null, null, null, null, null, null] }),
  row({ ...WIFI_PADS, from: [16.6, -12.2, 3], ids: ["GND2", null, "IO22", "TXD0", "RXD0", "IO21", null, null, null, null, null, null, null, "IO0"] }),
]);
// RFM95W from the top: pads 1-8 on the left, 16-9 on the right.
const LORA_PADS = { step: [0, 4.2, 0], kinds: RAILS, size: 1.3 };
const LORA = contacts([
  row({ ...LORA_PADS, from: [-18.4, -14.7, 3], ids: ["GND", "MISO", "MOSI", "SCK", "NSS", "RESET", "DIO5", "GND2"] }),
  row({ ...LORA_PADS, from: [18.4, -14.7, 3], ids: ["DIO2", "DIO1", "DIO0", "3V3", "DIO4", "DIO3", "GND3", "ANT"] }),
]);
// The 4G board fits a Raspberry Pi: its signals sit at the positions of that 40-pin header.
const CELL_HEADER = { step: [1.9, 0, 0], kinds: RAILS, look: "round", size: 0.7 };
const CELL = contacts([
  row({ ...CELL_HEADER, from: [-25, -17.2, 8.6], ids: [null, null, null, "FLIGHTMODE", null, null, null, null, null, null, null, null, null, null, null, "PWR", null, null, null, null] }),
  row({ ...CELL_HEADER, from: [-25, -19.8, 8.6], ids: ["5V", null, "GND", "RXD", "TXD", null, null, null, null, null, null, null, null, null, null, null, null, null, null, null] }),
]);
const legRow = (ids, x, y, step, o = {}) => contacts([row({ ids, from: [x, y, 0], step: [step, 0, 0], kinds: RAILS, look: "round", size: 1.15, ...o })]);
const GPS = legRow(["VCC", "RX", "TX", "GND"], -8.1, 13.4, 5.4);
const RFID = legRow(["SDA", "SCK", "MOSI", "MISO", "IRQ", "GND", "RST", "3V3"], -16.1, 14.4, 4.6);
// RS-485 transceiver: logic side on the left, bus side on the right.
const BUS = standing({
  x: [-19, 19], y: -9.6, step: 5.4, w: 45, d: 33, kinds: RAILS,
  ids: [["R", "RE", "DE", "D"], ["VCC", "B", "A", "GND"]],
});
// W5500 SPI Ethernet module with RJ45 jack.
const ETHERNET = legRow(["3V3", "GND", "MOSI", "MISO", "SCK", "SCS", "RST", "INT"], -14.7, 17, 4.2);
// MCP2515 SPI CAN bus controller + TJA1050 transceiver with screw terminal for CANH/CANL.
const CAN_BUS = contacts([
  row({ ids: ["INT", "SCK", "SI", "SO", "CS", "GND", "VCC"], from: [-15, 13, 0], step: [5, 0, 0], kinds: RAILS, look: "round", size: 1.05 }),
  row({ ids: ["CANH", "CANL"], from: [18.8, -2.9, 21], step: [0, 5.8, 0], kind: "signal", look: "round", size: 1.3 }),
]);

/* ---------- props ---------- */

function wifiProp(ctx, c) {
  // A bare radio module: a metal lid, a winding antenna track at its end and arcs above it. It speaks Wi-Fi and Bluetooth.
  const { x, y, z } = c, top = z + 3;
  let out = roundedBox(ctx, { x: x - 18.4, y: y - 27, z, w: 36.8, d: 54, h: 3, r: 0.8, material: "charcoal" });
  out += onFace(ctx, "top", x - 18.4, y - 27, top, line2(ctx, "M4 10.4V3.4H9.6V9H15.2V3.4H20.8V9H26.4V3.4H32.6V6.4", "yellow-top", 2));
  out += WIFI.draw(ctx, c) + contacts([row({ ids: Array(10).fill(null), from: [-13, 25.4, 3], step: [2.9, 0, 0], size: 1.05 })]).draw(ctx, c);
  out += can(ctx, { x: x - 12.8, y: y - 13, z: top, w: 25.6, d: 35, h: 3.6 });
  out += onFace(ctx, "top", x, y, top + 3.6, line2(ctx, "M-7 1H7M-7 5H3", "ink", 1, 0.3) + dot(ctx, -9.4, -9.6, 1, "charcoal-top", 0.4));
  return out + radio(ctx, [x, y - 20, top + 4], { n: 3, r0: 7, step: 5.4 });
}

function loraProp(ctx, c) {
  // A small square module with a tall whip antenna and wide arcs: little data, but many kilometres far.
  const { x, y, z } = c, top = z + 3, ax = x + 9, ay = y + 11;
  let out = roundedBox(ctx, { x: x - 20.4, y: y - 19, z, w: 40.8, d: 38, h: 3, r: 0.8, material: "teal" }) + LORA.draw(ctx, c);
  out += onFace(ctx, "top", x, y, top, line2(ctx, "M9 11H13.6L16 14.7", "yellow-top", 1.4) + box2(ctx, -13, 8, 3, 2, "yellow-top") + box2(ctx, -13, 12, 3, 2, "metal-top") + box2(ctx, -6, 11, 2, 3.2, "yellow-top"));
  out += can(ctx, { x: x - 12.6, y: y - 15, z: top, w: 13, d: 10, h: 2 });
  out += roundedBox(ctx, { x: x + 3, y: y - 12, z: top, w: 9, d: 9, h: 1.6, r: 0.6, material: "panel" }) + onFace(ctx, "top", x + 3, y - 12, top + 1.6, dot(ctx, 2, 7, 0.8, "metal-top", 0.3));
  out += cylinder(ctx, { cx: ax, cy: ay, z: top, r: 3.6, h: 3.4, material: "yellow" });
  // The antenna: a coil at its foot, then a straight whip.
  out += cylinder(ctx, { cx: ax, cy: ay, z: top + 3.4, r: 2.6, h: 9, material: "charcoal" });
  for (let k = 0; k < 3; k++) { const [sx, sy] = ctx.P(ax, ay, top + 5.4 + k * 2.6), R = 2.6 * 1.2247; out += `<path d="M${f2(sx - R)} ${f2(sy)}A${f2(R)} ${f2(R * 0.577)} 0 0 0 ${f2(sx + R)} ${f2(sy)}" ${ctx.paint({ stroke: "metal-top", sw: 0.9, opacity: 0.6 })}/>`; }
  out += rod(ctx, [ax, ay, top + 12.4], [ax, ay, z + 37], "charcoal-top", 2.2) + sphere(ctx, { cx: ax, cy: ay, cz: z + 38, r: 2.4, fill: "aws-iot-top" });
  return out + radio(ctx, [ax, ay, z + 40], { n: 3, r0: 6, step: 5.6 });
}

function cellularProp(ctx, c) {
  // Four rising bars, a big radio module and a SIM card in its slot: this board reaches the internet like a phone.
  const { x, y, z } = c, top = z + 2.4;
  let out = pcb(ctx, { x: x - 28, y: y - 22.5, z, w: 56, d: 45, r: 3, material: "blue" });
  const tips = (v) => Array.from({ length: 20 }, (_, n) => [x - 25 + n * 1.9, y + v]);
  out += roundedBox(ctx, { x: x - 26.4, y: y - 21.1, z: top, w: 39, d: 5.2, h: 2, r: 0.3, material: "panel" });
  for (const [k, v] of [[1, -19.8], [0, -17.2]]) out += legs(ctx, { points: tips(v), top: z + 8.6, bottom: top + 2, w: 1 }) + CELL.draw(ctx, c, k);
  out += can(ctx, { x: x - 25, y: y - 10, z: top, w: 23, d: 21, h: 3 }) + onFace(ctx, "top", x - 25, y - 10, top + 3, line2(ctx, "M5 8H18M5 12H14", "ink", 1, 0.3));
  // Two gold antenna sockets.
  for (const v of [-13, -6.4]) out += cylinder(ctx, { cx: x + 22.4, cy: y + v, z: top, r: 2.4, h: 2.6, material: "yellow" });
  // The SIM card, half way in its slot.
  out += onFace(ctx, "top", x - 22, y + 13, top, `<path d="M0 0H12.6L15 2.4V9H0Z" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 1 })}/>` + box2(ctx, 3, 2, 7.4, 5.4, "yellow-top", { rx: 1, sw: 0.7 }) + line2(ctx, "M3 4.7H10.4M6.7 2V7.4", "ink", 0.6, 0.7));
  out += roundedBox(ctx, { x: x - 23.4, y: y + 11.4, z: top, w: 17.8, d: 5, h: 2.2, r: 0.4, material: "metal" });
  // The bars, smallest first from the front.
  return out + [0, 1, 2, 3].map((k) => roundedBox(ctx, { x: x + 1.4 + k * 6, y: y + 5, z: top, w: 4.6, d: 5.4, h: 7 + k * 8, r: 0.8, material: "aws-iot" })).join("");
}

function gpsProp(ctx, c) {
  // A thick pale antenna tile on a small board, a red map pin above it: it listens to satellites to know where it is.
  const { x, y, z } = c, low = z + 11, top = low + 2.4;
  let out = pinRow(ctx, c, GPS, { top: low });
  out += pcb(ctx, { x: x - 22, y: y - 19, z: low, w: 44, d: 36, material: "blue" });
  out += onFace(ctx, "top", x, y, top, [[-18.6, -15.6], [18.6, -15.6], [-18.6, 13.4], [18.6, 13.4]].map(([u, v]) => dot(ctx, u, v, 1.5, "paperwhite-top", 0.7)).join("") + dot(ctx, 15.4, 4, 1.2, "green-top"));
  out += roundedBox(ctx, { x: x - 14, y: y - 15.6, z: top, w: 26, d: 26, h: 5, r: 0.8, material: "aws-developer-tools" });
  out += onFace(ctx, "top", x - 14, y - 15.6, top + 5, `<path d="M3 3H20.6L23 5.4V23H3Z" ${ctx.paint({ fill: "metal-top", stroke: "ink", sw: 0.8 })}/><ellipse cx="13" cy="13" rx="5.4" ry="5.4" ${ctx.paint({ fill: "shadow", opacity: 0.22 })}/>`);
  // The map pin: its tip on the tile.
  const [sx, sy] = ctx.P(x - 1, y - 2.6, top + 5), R = 9.4, hy = sy - 21;
  return out + `<path d="M${f2(sx)} ${f2(sy)}C${f2(sx - 2.4)} ${f2(sy - 8)} ${f2(sx - R)} ${f2(hy + 8)} ${f2(sx - R)} ${f2(hy)}A${R} ${R} 0 0 1 ${f2(sx + R)} ${f2(hy)}C${f2(sx + R)} ${f2(hy + 8)} ${f2(sx + 2.4)} ${f2(sy - 8)} ${f2(sx)} ${f2(sy)}Z" ${ctx.paint({ fill: "red-top", stroke: "ink" })}/>` +
    `<circle cx="${f2(sx)}" cy="${f2(hy)}" r="3.8" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 1.1 })}/><path d="M${f2(sx - 6.4)} ${f2(hy + 0.6)}A6.4 6.4 0 0 1 ${f2(sx - 1.6)} ${f2(hy - 6.2)}" ${ctx.paint({ stroke: "#ffffff", sw: 1.5, opacity: 0.7 })}/>`;
}

function rfidProp(ctx, c) {
  // A board with an antenna loop and a card held above it: no touch, the card answers through the air.
  const { x, y, z } = c, low = z + 11, top = low + 2.4;
  let out = pinRow(ctx, c, RFID, { top: low });
  out += pcb(ctx, { x: x - 27, y: y - 20, z: low, w: 54, d: 38, material: "aws-migration" });
  out += onFace(ctx, "top", x, y, top, [0, 2.2, 4.4].map((k) => `<rect x="${-24 + k}" y="${-17 + k}" width="${34 - 2 * k}" height="${32 - 2 * k}" rx="3" ${ctx.paint({ stroke: "yellow-top", sw: 1.1 })}/>`).join("") + dot(ctx, 22.6, 14, 1.2, "red-top") + box2(ctx, 13, 9, 2.4, 3.6, "metal-top"));
  out += ic(ctx, { x: x + 14.4, y: y - 5, z: top, w: 8, d: 9, n: 4 }) + roundedBox(ctx, { x: x + 14, y: y - 16, z: top, w: 9, d: 4, h: 2.4, r: 2, material: "metal" });
  // The card, floating over the loop, with the arcs above it.
  const cx = x - 7, cy = y - 1;
  out += roundedBox(ctx, { x: cx - 17, y: cy - 11, z: z + 31, w: 34, d: 22, h: 1.6, r: 2.6, material: "paperwhite" });
  return out + onFace(ctx, "top", cx - 17, cy - 11, z + 32.6, `<path d="M0 4.4H34V8.8H0Z" ${ctx.paint({ fill: "aws-iot-top" })}/>` + box2(ctx, 4, 11.6, 6.4, 5, "yellow-top", { rx: 1, sw: 0.8 }) + line2(ctx, "M15 13H29M15 16.4H25", "ink", 1, 0.45) + `<rect width="34" height="22" rx="2.6" ${ctx.paint({ stroke: "ink" })}/>`) + radio(ctx, [cx, cy - 4, z + 34], { n: 2, r0: 9, step: 5.6 });
}

function busProp(ctx, c) {
  // A small board between two pin rows, a twisted pair of wires leaving its terminal: two wires carry data a long way.
  const { x, y, z } = c, top = z + RAISED;
  let out = BUS.draw(ctx, c, "aws-migration");
  out += ic(ctx, { x: x - 6, y: y - 12, z: top, w: 11, d: 13, h: 3, n: 4 }) + onFace(ctx, "top", x - 6, y - 12, top + 3, `<path d="M3.6 13A2 2 0 0 1 7.4 13Z" ${ctx.paint({ fill: "panel-right", stroke: "ink", sw: 0.7 })}/>` + dot(ctx, 2, 10.6, 0.8, "metal-top", 0.3));
  out += onFace(ctx, "top", x, y, top, [[-13, -10], [-13, -5], [-13, 0], [11.4, -10], [11.4, -5]].map(([u, v]) => box2(ctx, u, v, 2.2, 3.4, "yellow-top")).join("") + dot(ctx, -12, 9, 1.2, "red-top"));
  out += terminal(ctx, { x: x - 5.8, y: y + 6, z: top, n: 2, pitch: 5.8, depth: 9, h: 9 });
  // The pair: two wires that cross again and again on their way down.
  const a = [x - 2.9, y + 15, top + 3.4], strand = (s) => Array.from({ length: 41 }, (_, k) => { const t = k / 40, w = 2.9 * Math.cos(t * Math.PI * 4) * (1 - t * 0.35) * s; return [a[0] + 2.9 + w, a[1] + t * 12.4, a[2] - t * t * 16.4]; });
  // Cut the strands where they cross, and lay them over each other in turn.
  const [p, q] = [strand(-1), strand(1)], parts = [[0, 10], [10, 20], [20, 30], [30, 40]];
  return out + parts.map(([i, j], k) => { const u = cord(ctx, p.slice(i, j + 1), "yellow-top", 2), v = cord(ctx, q.slice(i, j + 1), "green-right", 2); return k % 2 ? u + v : v + u; }).join("");
}

function ethernetProp(ctx, c) {
  // A blue board carrying a tall metallic RJ45 network socket with link LEDs and the W5500 controller chip.
  const { x, y, z } = c, low = z + 11, top = low + 2.4;
  let out = pinRow(ctx, c, ETHERNET, { top: low });
  out += pcb(ctx, { x: x - 22, y: y - 22, z: low, w: 44, d: 42, material: "blue" });
  // Tall metallic RJ45 magjack housing along the back half of the board.
  out += roundedBox(ctx, { x: x - 12, y: y - 20, z: top, w: 24, d: 22, h: 17, r: 1, material: "metal" });
  // Recessed Ethernet port opening with gold pins and green/yellow link LEDs on its front face.
  const port =
    box2(ctx, 5, 4, 14, 10, "charcoal-top", { rx: 0.8, sw: 0.9 }) +
    box2(ctx, 8.5, 2.2, 7, 2.6, "charcoal-top", { rx: 0.4, sw: 0.7 }) +
    line2(ctx, "M7 11.5V13.8M9 11.5V13.8M11 11.5V13.8M13 11.5V13.8M15 11.5V13.8M17 11.5V13.8", "yellow-top", 0.8) +
    box2(ctx, 2, 1.8, 3, 2.2, "green-top", { rx: 0.4, sw: 0.6 }) +
    box2(ctx, 19, 1.8, 3, 2.2, "yellow-top", { rx: 0.4, sw: 0.6 });
  out += onFace(ctx, "left", x - 12, y + 2, top + 17, port);
  // W5500 controller chip and crystal in front of the jack.
  out += ic(ctx, { x: x - 11, y: y + 6, z: top, w: 10, d: 8, h: 1.8, n: 4 });
  return out + roundedBox(ctx, { x: x + 4, y: y + 7, z: top, w: 9, d: 4.5, h: 2.2, r: 2, material: "metal" });
}

function canBusProp(ctx, c) {
  // A blue board with controller and transceiver chips beside a two-way screw terminal for automotive and industrial CAN bus.
  const { x, y, z } = c, low = z + 11, top = low + 2.4;
  const frontRow = contacts([row({ ids: ["INT", "SCK", "SI", "SO", "CS", "GND", "VCC"], from: [-15, 13, 0], step: [5, 0, 0], kinds: RAILS, look: "round", size: 1.05 })]);
  let out = pinRow(ctx, c, frontRow, { top: low }).replace(/<g data-pin="[^"]+">.*?<\/g>/g, "") + CAN_BUS.draw(ctx, c, 0);
  out += pcb(ctx, { x: x - 24, y: y - 15, z: low, w: 48, d: 30, material: "blue" });
  out += onFace(ctx, "top", x, y, top, dot(ctx, -20.5, -11.5, 1.5, "paperwhite-top", 0.7) + dot(ctx, -20.5, 11.5, 1.5, "paperwhite-top", 0.7) + dot(ctx, -18, 2, 1.1, "red-top"));
  // MCP2515 SPI controller IC, 8 MHz crystal, and TJA1050 transceiver IC.
  out += ic(ctx, { x: x - 15, y: y - 10, z: top, w: 15, d: 8, h: 2.2, n: 6, axis: "x" });
  out += roundedBox(ctx, { x: x - 12, y: y + 1, z: top, w: 9, d: 4.2, h: 2.2, r: 2, material: "metal" });
  out += ic(ctx, { x: x + 3, y: y - 6, z: top, w: 8, d: 8, h: 2, n: 4 });
  // Two-way blue screw terminal on the right edge for CANH and CANL.
  return out + terminal(ctx, { x: x + 15, y: y - 5.8, z: top, n: 2, pitch: 5.8, depth: 7.6, h: 7.6, face: "right", material: "aws-iot" }) + CAN_BUS.draw(ctx, c, 1);
}

/* ---------- components ---------- */

export const embeddedWifiBluetoothModule = component({
  id: "wifi-bluetooth-module", name: "Wi-Fi & Bluetooth Module", desc: "Radio module for Wi-Fi and Bluetooth", part: "Espressif ESP32-WROOM-32E",
  keywords: ["wifi", "bluetooth", "ble", "wroom-32e", "esp32", "radio"],
  pins: WIFI.pins, prop: wifiProp, propH: 26,
});
export const embeddedLoraModule = component({
  id: "lora-module", name: "LoRa Module", desc: "Long-range, low-power radio", part: "HopeRF RFM95W",
  keywords: ["lora", "lorawan", "rfm95w", "sx1276", "ra-02", "radio"],
  pins: LORA.pins, prop: loraProp, propH: 50,
});
export const embeddedCellular4gModule = component({
  id: "cellular-4g-module", name: "4G Cellular Module", desc: "Mobile network connection", part: "Waveshare SIM7600E-H 4G HAT",
  keywords: ["4g", "lte", "sim7600", "cellular", "modem", "sim"],
  pins: CELL.pins, prop: cellularProp, propH: 34,
});
export const embeddedGpsModule = component({
  id: "gps-module", name: "GPS Module", desc: "Finds position by satellite", part: "GY-NEO6MV2 (u-blox NEO-6M)",
  keywords: ["gps", "gnss", "neo-6m", "u-blox", "location"],
  pins: GPS.pins, prop: gpsProp, propH: 48,
});
export const embeddedRfidReader = component({
  id: "rfid-reader", name: "RFID Reader", desc: "Reads contactless cards and tags", part: "RFID-RC522 (NXP MFRC522)",
  keywords: ["rfid", "rc522", "mfrc522", "nfc", "card"],
  pins: RFID.pins, prop: rfidProp, propH: 44,
});
export const embeddedRs485CanTransceiver = component({
  id: "rs485-can-transceiver", name: "RS-485 / CAN Transceiver", desc: "Links devices over a long two-wire bus", part: "SN75176B (RS-485)",
  keywords: ["rs-485", "rs485", "max485", "can bus", "sn65hvd230", "tja1050", "modbus"],
  pins: BUS.pins, prop: busProp, propH: 24,
});
export const embeddedEthernetModule = component({
  id: "ethernet-module", name: "Ethernet Module", desc: "Wired TCP/IP network interface over SPI", part: "WIZnet W5500 Ethernet module",
  keywords: ["w5500", "enc28j60", "ethernet", "rj45", "lan", "spi", "tcp", "industrial"],
  pins: ETHERNET.pins, prop: ethernetProp, propH: 34,
});
export const embeddedCanBusModule = component({
  id: "can-bus-module", name: "CAN Bus Module", desc: "SPI controller and transceiver for CAN networks", part: "Microchip MCP2515 + TJA1050 module",
  keywords: ["mcp2515", "tja1050", "can", "canbus", "automotive", "obd2", "spi", "industrial"],
  pins: CAN_BUS.pins, prop: canBusProp, propH: 23,
});

/** The Connectivity components, in catalog order. */
export const EMBEDDED_CONNECTIVITY_COMPONENTS = Object.freeze([
  embeddedWifiBluetoothModule, embeddedLoraModule, embeddedCellular4gModule, embeddedGpsModule, embeddedRfidReader, embeddedRs485CanTransceiver, embeddedEthernetModule, embeddedCanBusModule,
]);
