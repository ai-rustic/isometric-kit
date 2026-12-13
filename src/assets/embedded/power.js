/**
 * Embedded group 6 · Power.
 *
 * Sources, chargers and converters. Props draw around c = the centre of the
 * footprint on the ground and stay inside ±28.
 */

import { cylinder, onFace, roundedBox } from "../../core/shapes.js";
import { contacts, row } from "../shared/pins.js";
import { box2, circle, dot, line2, rod } from "../shared/parts.js";
import { slab } from "../shared/props.js";
import { componentsOf } from "./kit.js";
import { bend, cord, ic, pcb, usb } from "./parts.js";

const component = componentsOf("power");
const f2 = (n) => n.toFixed(2);

/* ---------- pin layouts ---------- */

const RAILS = { "+": "power", "IN+": "power", "B+": "power", "OUT+": "power", "-": "ground", "IN-": "ground", "B-": "ground", "OUT-": "ground" };
const pair = (a, b, o = {}) => contacts([row({ ids: ["+"], from: a, step: [0, 0, 0], kinds: RAILS, look: "round", ...o }), row({ ids: ["-"], from: b, step: [0, 0, 0], kinds: RAILS, look: "round", ...o })]);

// The raised end is positive; a metal strip brings the far, negative end into view.
const CELL = pair([0, 27, 13], [0, -24.6, 29.6], { size: 1.6 });
const HOLDER = pair([14, 27, 1], [21, 27, 1], { size: 1.3 });
// TP4056 board from the top, USB socket toward the viewer.
const CHARGER = contacts([
  row({ ids: ["IN+", "IN-"], from: [-13.4, 20.4, 3], step: [26.8, 0, 0], kinds: RAILS, size: 1.6 }),
  row({ ids: ["OUT+", "B+", "B-", "OUT-"], from: [-14.1, -22, 3], step: [9.4, 0, 0], kinds: RAILS, size: 1.6 }),
]);
const BUCK = contacts([
  row({ ids: ["IN+", "IN-"], from: [-24.6, -11.6, 3], step: [0, 23.2, 0], kinds: RAILS, size: 1.5 }),
  row({ ids: ["OUT+", "OUT-"], from: [24.6, -11.6, 3], step: [0, 23.2, 0], kinds: RAILS, size: 1.5 }),
]);
// Barrel plug: the inside is positive, the outside negative.
const PLUG = contacts([
  row({ ids: ["+"], from: [-15, 27, 5.4], step: [0, 0, 0], kinds: RAILS, look: "left", size: 1.1 }),
  row({ ids: ["-"], from: [-15, 22.6, 9.6], step: [0, 0, 0], kinds: RAILS, look: "round", size: 1.2 }),
]);
const SOLAR = pair([-4, 27, 1], [4, 27, 1], { size: 1.3 });
// MT3608 step-up DC-DC boost converter board with four corner solder pads.
const BOOST = contacts([
  row({ ids: ["IN+", "IN-"], from: [-21, -10.5, 3], step: [0, 21, 0], kinds: RAILS, size: 1.5 }),
  row({ ids: ["OUT+", "OUT-"], from: [21, -10.5, 3], step: [0, 21, 0], kinds: RAILS, size: 1.5 }),
]);
// 3.7 V LiPo foil pouch cell with red/black JST-PH leads.
const LIPO = pair([-4, 26, 2], [4, 26, 2], { size: 1.25 });

/** The bare end of a lead: its last bit of wire, ending in contact `k` of the layout. */
const wireEnd = (ctx, c, layout, k, from, via, tone) => {
  const [u, v, h] = layout.points[k], b = [c.x + u, c.y + v - 3, c.z + h];
  return cord(ctx, bend(from, via, b), tone, 2) + cord(ctx, [b, [c.x + u, c.y + v, c.z + h]], "metal-top", 1.2);
};

/* ---------- props ---------- */

function cellProp(ctx, c) {
  // One big round cell lying on its side, its raised end toward the viewer: the rechargeable battery of most gadgets.
  const { x, y, z } = c, R = 13, oz = z + R;
  let out = roundedBox(ctx, { x: x - 2.4, y: y - 26, z: z + 8, w: 4.8, d: 1.2, h: 21.6, r: 0.2, material: "metal" }) + CELL.draw(ctx, c, 1);
  out += slab(ctx, { y: y - 24.6, t: 49, material: "aws-healthcare", pts: circle(x, oz, R, 40), smooth: true });
  // A pale band around the sleeve and the arrow that points to the positive end.
  const wrap = (y0, y1, fill) => { const arc = (yy, rev) => { const a = Array.from({ length: 17 }, (_, k) => { const t = ((-45 + (k * 180) / 16) * Math.PI) / 180; return ctx.P(x + R * Math.cos(t), yy, oz + R * Math.sin(t)); }); return rev ? a.reverse() : a; }; return `<path d="M${[...arc(y0), ...arc(y1, true)].map((p) => p.map(f2).join(" ")).join("L")}Z" ${ctx.paint({ fill, stroke: "ink", sw: 1 })}/>`; };
  out += wrap(y + 8, y + 18, "paperwhite-top");
  out += onFace(ctx, "top", x, y, oz + R, line2(ctx, "M0 -14V1M-3.4 -2.6L0 1L3.4 -2.6", "ink", 1.6, 0.5));
  out += onFace(ctx, "left", x - R, y + 24.4, oz + R, `<circle cx="${R}" cy="${R}" r="${R - 2.4}" ${ctx.paint({ fill: "paperwhite-left", stroke: "ink", sw: 1 })}/>` + dot(ctx, R, R, 7, "metal-top", 1));
  return out + slab(ctx, { y: y + 24.4, t: 2.4, material: "metal", pts: circle(x, oz, 4.4, 24), smooth: true }) + CELL.draw(ctx, c, 0);
}

function holderProp(ctx, c) {
  // Four small batteries side by side in a black tray, each turned the other way, a red and a black wire: simple power for a first project.
  const { x, y, z } = c, X = x - 27, Y = y - 24, w = 54, d = 42;
  let out = roundedBox(ctx, { x: X, y: Y, z, w, d, h: 5, r: 2, material: "charcoal" });
  out += roundedBox(ctx, { x: X, y: Y, z: z + 5, w, d: 2.6, h: 6, r: 0.6, material: "charcoal" }) + roundedBox(ctx, { x: X, y: Y, z: z + 5, w: 2, d, h: 5, r: 0.6, material: "charcoal" });
  for (let k = 0; k < 4; k++) {
    const R = 5.9, ox = X + 8.4 + k * 12.4, oz = z + 4 + R, near = k % 2 === 0, a = Y + 4.4, disc = circle(ox, oz, R, 28);
    if (!near) out += slab(ctx, { y: a - 1.6, t: 2, material: "metal", pts: circle(ox, oz, 2, 16), smooth: true });
    const body = (y0, t, material) => slab(ctx, { y: y0, t, material, pts: disc, smooth: true });
    out += near ? body(a, 21, "panel") + body(a + 21, 11, "orange") : body(a, 11, "orange") + body(a + 11, 21, "panel");
    out += onFace(ctx, "left", ox - R, a + 32, oz + R, dot(ctx, R, R, R - 1.6, "metal-top", 0.8));
    if (near) out += slab(ctx, { y: a + 32, t: 1.8, material: "metal", pts: circle(ox, oz, 2, 16), smooth: true });
  }
  out += roundedBox(ctx, { x: X + w - 2, y: Y, z: z + 5, w: 2, d, h: 5, r: 0.6, material: "charcoal" }) + roundedBox(ctx, { x: X, y: Y + d - 2.6, z: z + 5, w, d: 2.6, h: 4, r: 0.6, material: "charcoal" });
  out += wireEnd(ctx, c, HOLDER, 0, [x + 15, Y + d, z + 4], [x + 13, Y + d + 4, z + 2], "red-top") + wireEnd(ctx, c, HOLDER, 1, [x + 19, Y + d, z + 4], [x + 21, Y + d + 4, z + 2], "panel-top");
  return out + HOLDER.draw(ctx, c);
}

function chargerProp(ctx, c) {
  // A little blue board with a USB socket, two status lights and solder pads in its corners: it fills one lithium cell safely.
  const { x, y, z } = c, top = z + 3;
  let out = pcb(ctx, { x: x - 18, y: y - 26, z, w: 36, d: 50.6, h: 3, material: "aws-migration" }) + CHARGER.draw(ctx, c);
  out += onFace(ctx, "top", x, y, top, line2(ctx, "M-14 -18V-8M14 -18V-6M-4.7 -18V-12M4.7 -18V-12", "yellow-top", 1, 0.8) + [[-4, 12], [0, 12], [12, 0], [12, 4], [-9, -14], [8, -14]].map(([u, v]) => box2(ctx, u, v, 2, 3, "yellow-top")).join(""));
  out += ic(ctx, { x: x - 5, y: y - 14, z: top, w: 7, d: 5, h: 2, n: 3, axis: "x" });
  out += ic(ctx, { x: x - 3.4, y: y - 4, z: top, w: 10, d: 12, h: 2.6, n: 4 });
  // The lights: charging and full.
  for (const [v, tone] of [[-5, "red"], [3, "aws-storage"]]) out += onFace(ctx, "top", x - 13, y + v + 2, top, `<circle r="4.6" ${ctx.paint({ fill: `${tone}-top`, opacity: 0.35 })}/>`) + roundedBox(ctx, { x: x - 14.6, y: y + v, z: top, w: 3.4, d: 4.4, h: 1.6, r: 0.5, material: tone });
  return out + usb(ctx, { x: x - 7, y: y + 15.4, z: top, w: 14, d: 11.4, h: 5.2, side: "left" });
}

function buckProp(ctx, c) {
  // A dark coil block between two round cans and a blue trimmer with a brass screw: high voltage in, lower voltage out.
  const { x, y, z } = c, top = z + 3;
  let out = pcb(ctx, { x: x - 27.6, y: y - 15, z, w: 55.2, d: 30, h: 3, material: "blue" }) + BUCK.draw(ctx, c);
  const capacitor = (u, v) => cylinder(ctx, { cx: x + u, cy: y + v, z: top, r: 5.6, h: 1.6, material: "panel" }) + cylinder(ctx, { cx: x + u, cy: y + v, z: top + 1.6, r: 5, h: 11, material: "metal" }) + onFace(ctx, "top", x + u, y + v, top + 12.6, `<path d="M-4.7 1.6A5 5 0 0 0 1.6 4.7Z" ${ctx.paint({ fill: "charcoal-top" })}/>`);
  out += capacitor(-13, -8.6);
  out += roundedBox(ctx, { x: x - 5, y: y - 13, z: top, w: 14, d: 14, h: 9, r: 2, material: "charcoal" }) + onFace(ctx, "top", x - 5, y - 13, top + 9, dot(ctx, 7, 7, 5.2, "panel-right", 0.9) + dot(ctx, 7, 7, 2.4, "charcoal-top", 0.6));
  out += roundedBox(ctx, { x: x + 11, y: y - 13, z: top, w: 5.4, d: 11, h: 11, r: 0.5, material: "aws-migration" }) + onFace(ctx, "top", x + 11, y - 13, top + 11, dot(ctx, 2.7, 8, 1.7, "yellow-top", 0.8) + line2(ctx, "M1.6 8H3.8", "ink", 0.8));
  // The converter chip, flat on its metal tab, five legs toward the viewer.
  out += roundedBox(ctx, { x: x - 18, y: y + 1, z: top, w: 12, d: 3, h: 1.4, r: 0.3, material: "metal" }) + onFace(ctx, "top", x - 18, y + 12, top, line2(ctx, "M2 0V2.4M4 0V2.4M6 0V2.4M8 0V2.4M10 0V2.4", "metal-top", 1.1)) + roundedBox(ctx, { x: x - 18, y: y + 3.6, z: top, w: 12, d: 8.4, h: 4, r: 0.5, material: "panel" });
  out += onFace(ctx, "top", x, y, top, box2(ctx, -2, 7, 5, 3.4, "panel-top") + line2(ctx, "M-0.6 7V10.4", "metal-top", 0.9) + box2(ctx, 5.6, 9, 2.6, 1.8, "yellow-top"));
  return out + capacitor(15.6, 7);
}

function adapterProp(ctx, c) {
  // A black wall plug with two metal blades, its cable ending in a round barrel plug: mains power made safe for a board.
  const { x, y, z } = c, X = x - 4, Y = y - 26, w = 23, d = 26, h = 30;
  let out = "";
  // The cable first: it leaves the far side of the block and sweeps round to the front.
  out += cord(ctx, [...bend([X, Y + 13, z + 5], [x - 25, Y + 8, z + 1.4], [x - 25, y + 1, z + 1.4]), ...bend([x - 25, y + 1, z + 1.4], [x - 25, y + 11, z + 1.4], [x - 15, y + 10.6, z + 4.4])], "charcoal-top", 2.6);
  out += roundedBox(ctx, { x: X, y: Y, z, w, d, h, r: 3, material: "charcoal" });
  out += onFace(ctx, "left", X, Y + d, z + h, box2(ctx, 4, 6, 15, 15, "paperwhite-top", { rx: 1, sw: 0.8 }) + line2(ctx, "M6.6 10H16.4M6.6 13.4H16.4M6.6 16.8H12", "ink", 1, 0.4) + dot(ctx, 11.5, 25.4, 1.3, "green-top"));
  out += onFace(ctx, "right", X + w, Y + d, z + h, `<rect x="5" y="7" width="16" height="16" rx="3" ${ctx.paint({ fill: "panel-right", stroke: "ink", sw: 0.8 })}/>`);
  for (const v of [8.6, 17.4]) out += roundedBox(ctx, { x: X + w, y: Y + v - 0.8, z: z + 11.4, w: 8.4, d: 1.6, h: 7, r: 0.3, material: "metal" });
  // The barrel plug: grip, sleeve and the hole in its middle.
  const ox = x - 15, oz = z + 5.4;
  out += slab(ctx, { y: y + 9, t: 9, material: "charcoal", pts: circle(ox, oz, 5.2, 26), smooth: true });
  out += slab(ctx, { y: y + 18, t: 9, material: "metal", pts: circle(ox, oz, 4, 26), smooth: true });
  return out + PLUG.draw(ctx, c, 1) + onFace(ctx, "left", ox - 4, y + 27, oz + 4, dot(ctx, 4, 4, 2.5, "charcoal-top", 0.9)) + PLUG.draw(ctx, c, 0);
}

function solarProp(ctx, c) {
  // A tilted panel of dark blue cells that catches the light: free power, as long as the sun shines.
  const { x, y, z } = c, low = [12, 7], high = [-14, 41];
  /** Panel coordinates: u along its width, v from the top edge down, h above its surface. */
  const len = Math.hypot(low[0] - high[0], low[1] - high[1]), nrm = [(high[1] - low[1]) / len, (low[0] - high[0]) / len];
  const at = (u, v, h = 0) => [x - 26 + u * 52, y + high[0] + (low[0] - high[0]) * v + nrm[0] * h, z + high[1] + (low[1] - high[1]) * v + nrm[1] * h];
  const quad = (pts, fill, stroke = "ink", sw) => `<path d="M${pts.map((p) => ctx.P(...p).map(f2).join(" ")).join("L")}Z" ${ctx.paint({ fill, stroke, sw })}/>`;
  // The stand behind it.
  let out = rod(ctx, at(0.12, 0.2, -3), [x - 19, y - 24, z], "metal-top", 2.2) + rod(ctx, at(0.88, 0.2, -3), [x + 19, y - 24, z], "metal-top", 2.2) + rod(ctx, at(0.12, 0.98, -3), [x - 19, y + 12, z], "metal-top", 2.2);
  out += quad([at(1, 0, 0), at(1, 1, 0), at(1, 1, -3), at(1, 0, -3)], "metal-right") + quad([at(0, 0, 0), at(1, 0, 0), at(1, 0, -3), at(0, 0, -3)], "metal-top") + quad([at(0, 1, 0), at(1, 1, 0), at(1, 1, -3), at(0, 1, -3)], "metal-left");
  out += quad([at(0, 0), at(1, 0), at(1, 1), at(0, 1)], "metal-top");
  for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) {
    const [a, b, p, q] = [0.04 + k * 0.186, 0.04 + (k + 1) * 0.186 - 0.014, 0.05 + r * 0.302, 0.05 + (r + 1) * 0.302 - 0.02];
    out += quad([at(a, p), at(b, p), at(b, q), at(a, q)], (r + k) % 2 ? "aws-analytics-left" : "aws-analytics-top", "ink", 0.8);
    for (const m of [0.34, 0.67]) { const [s, e] = [ctx.P(...at(a, p + (q - p) * m)), ctx.P(...at(b, p + (q - p) * m))]; out += `<path d="M${s.map(f2).join(" ")}L${e.map(f2).join(" ")}" ${ctx.paint({ stroke: "paperwhite-top", sw: 0.8, opacity: 0.5 })}/>`; }
  }
  // Sunlight sliding over the glass.
  out += `<g opacity="0.28">${quad([at(0.5, 0.05), at(0.66, 0.05), at(0.36, 0.94), at(0.2, 0.94)], "#ffffff", "none") + quad([at(0.71, 0.05), at(0.76, 0.05), at(0.46, 0.94), at(0.41, 0.94)], "#ffffff", "none")}</g>`;
  out += rod(ctx, at(0.88, 0.98, -3), [x + 19, y + 12, z], "metal-top", 2.2);
  out += wireEnd(ctx, c, SOLAR, 0, [x - 2, y + 11, z + 5], [x - 3, y + 17, z + 1.4], "red-top") + wireEnd(ctx, c, SOLAR, 1, [x + 2, y + 11, z + 5], [x + 3, y + 17, z + 1.4], "panel-top");
  return out + SOLAR.draw(ctx, c);
}

function boostProp(ctx, c) {
  // A compact blue step-up board with a dark inductor block, a blue brass-screw trimmer, and upward voltage chevron marks.
  const { x, y, z } = c, top = z + 3;
  let out = pcb(ctx, { x: x - 24, y: y - 14, z, w: 48, d: 28, h: 3, material: "aws-migration" }) + BOOST.draw(ctx, c);
  // Upward step-up chevron marks printed on the board.
  out += onFace(ctx, "top", x, y, top, line2(ctx, "M-16 0L-12 -3.4L-8 0M-16 4L-12 0.6L-8 4", "paperwhite-top", 1.3, 0.7) + box2(ctx, 10, 6, 4.5, 3, "charcoal-top"));
  // Shielded power inductor cube.
  out += roundedBox(ctx, { x: x - 6, y: y - 10, z: top, w: 12, d: 12, h: 8, r: 1.6, material: "charcoal" });
  out += onFace(ctx, "top", x - 6, y - 10, top + 8, dot(ctx, 6, 6, 4.2, "panel-right", 0.8));
  // Blue multi-turn trimmer potentiometer with brass adjustment screw.
  out += roundedBox(ctx, { x: x + 9, y: y - 11, z: top, w: 5.5, d: 12, h: 10.5, r: 0.5, material: "blue" });
  out += onFace(ctx, "top", x + 9, y - 11, top + 10.5, dot(ctx, 2.75, 9, 1.7, "yellow-top", 0.8) + line2(ctx, "M1.6 9H3.9", "ink", 0.8));
  // Schottky diode and tiny SOT-23 boost IC.
  return out + ic(ctx, { x: x - 4, y: y + 4.5, z: top, w: 6, d: 5, h: 1.8, n: 3, axis: "x" });
}

function lipoProp(ctx, c) {
  // A flat silver lithium-polymer foil pouch with yellow Kapton protection tape and a white 2-pin JST plug.
  const { x, y, z } = c, w = 38, d = 38, h = 6.4;
  let out = roundedBox(ctx, { x: x - w / 2, y: y - 25, z, w, d, h, r: 3, material: "metal" });
  // Foil edge crimp seams and subtle diagonal sheen on top.
  out += onFace(ctx, "top", x - w / 2, y - 25, z + h,
    `<rect x="2.2" y="2.2" width="${w - 4.4}" height="${d - 7}" rx="2" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.35 })}/>` +
    line2(ctx, "M8 10L26 22M14 7L30 18", "#ffffff", 1.8, 0.55));
  // Iconic translucent amber/yellow Kapton tape strip over the protection PCB at the front edge.
  out += roundedBox(ctx, { x: x - w / 2 + 2, y: y + 9, z: z + 0.4, w: w - 4, d: 5.4, h: h - 0.4, r: 0.8, material: "yellow" });
  // Red and black leads curving into the white JST-PH connector block.
  out += cord(ctx, bend([x - 4, y + 14.4, z + 3], [x - 5, y + 19, z + 2.2], [x - 4, y + 22, z + 2]), "red-top", 1.9);
  out += cord(ctx, bend([x + 4, y + 14.4, z + 3], [x + 5, y + 19, z + 2.2], [x + 4, y + 22, z + 2]), "panel-top", 1.9);
  out += roundedBox(ctx, { x: x - 7, y: y + 20.5, z, w: 14, d: 5.8, h: 4.2, r: 0.6, material: "paperwhite" });
  return out + LIPO.draw(ctx, c);
}

/* ---------- components ---------- */

export const embeddedLiIonBattery = component({
  id: "li-ion-battery", name: "Li-ion Battery", desc: "Rechargeable lithium cell", part: "18650 cell (Panasonic NCR18650B)",
  keywords: ["18650", "li-ion", "lithium", "battery", "cell"],
  pins: CELL.pins, prop: cellProp, propH: 31,
});
export const embeddedAaBatteryHolder = component({
  id: "aa-battery-holder", name: "AA Battery Holder", desc: "Holds four AA batteries", part: "4 × AA holder, 6 V",
  keywords: ["aa", "battery holder", "6v"],
  pins: HOLDER.pins, prop: holderProp, propH: 17,
});
export const embeddedChargerModule = component({
  id: "charger-module", name: "Charger Module", desc: "Charges one lithium cell from USB", part: "TP4056 with protection",
  keywords: ["tp4056", "charger", "lithium", "usb-c"],
  pins: CHARGER.pins, prop: chargerProp, propH: 9,
});
export const embeddedBuckConverter = component({
  id: "buck-converter", name: "Buck Converter", desc: "Steps voltage down efficiently", part: "LM2596S module",
  keywords: ["lm2596", "buck", "step-down", "regulator", "dc-dc"],
  pins: BUCK.pins, prop: buckProp, propH: 16,
});
export const embeddedPowerAdapter = component({
  id: "power-adapter", name: "Power Adapter", desc: "Turns mains power into low voltage", part: "DC adapter with a 5.5 × 2.1 mm plug, positive inside (as Mean Well GST25A)",
  keywords: ["adapter", "power supply", "barrel", "5.5x2.1", "mains"],
  pins: PLUG.pins, prop: adapterProp, propH: 31,
});
export const embeddedSolarPanel = component({
  id: "solar-panel", name: "Solar Panel", desc: "Makes power from sunlight", part: "6 V, 1 W panel",
  keywords: ["solar", "panel", "photovoltaic", "pv"],
  pins: SOLAR.pins, prop: solarProp, propH: 42,
});
export const embeddedBoostConverter = component({
  id: "boost-converter", name: "Boost Converter", desc: "Steps voltage up from battery to 5 V or 12 V", part: "MT3608 step-up DC-DC module",
  keywords: ["mt3608", "boost", "step-up", "regulator", "dc-dc", "5v"],
  pins: BOOST.pins, prop: boostProp, propH: 15,
});
export const embeddedLipoBattery = component({
  id: "lipo-battery", name: "LiPo Battery", desc: "Flat lithium-polymer pouch cell with JST connector", part: "3.7 V 1000 mAh LiPo pouch (JST-PH)",
  keywords: ["lipo", "lithium", "pouch", "3.7v", "jst", "battery", "wearable"],
  pins: LIPO.pins, prop: lipoProp, propH: 10,
});

/** The Power components, in catalog order. */
export const EMBEDDED_POWER_COMPONENTS = Object.freeze([
  embeddedLiIonBattery, embeddedAaBatteryHolder, embeddedChargerModule, embeddedBuckConverter, embeddedPowerAdapter, embeddedSolarPanel, embeddedBoostConverter, embeddedLipoBattery,
]);
