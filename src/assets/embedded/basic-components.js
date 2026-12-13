/**
 * Embedded group 7 · Basic Components.
 *
 * Small parts are drawn as one enlarged object that stands on its leads, so
 * the scale between components is not realistic. Props draw around c = the
 * centre of the footprint on the ground and stay inside ±28.
 */

import { cylinder, onFace, roundedBox } from "../../core/shapes.js";
import { contacts, row } from "../shared/pins.js";
import { dot, line2 } from "../shared/parts.js";
import { componentsOf } from "./kit.js";
import { lead, pinRow, tubeX, turnedX } from "./parts.js";

const component = componentsOf("basic-components");
const f2 = (n) => n.toFixed(2);

/* ---------- pin layouts ---------- */

/** One row of leads along x, ending on the ground. */
const legRow = (ids, x, y, step) => contacts([row({ ids, from: [x, y, 0], step: [step, 0, 0], kind: "passive", look: "round", size: 1.3 })]);

const RESISTOR = legRow(["1", "2"], -24.5, 0, 49);
// The striped side of the can is negative.
const CAPACITOR = legRow(["+", "-"], -6, 5, 12);
// The banded end is the cathode.
const DIODE = legRow(["Anode", "Cathode"], -24.5, 0, 49);
// onsemi P2N2222A in TO-92, flat side toward the viewer.
const TRANSISTOR = legRow(["C", "B", "E"], -8, 2, 8);
const CRYSTAL = legRow(["1", "2"], -9, 2, 18);
// Infineon IRLZ44N N-channel logic-level power MOSFET in TO-220, front face toward viewer: Gate, Drain, Source.
const MOSFET = legRow(["G", "D", "S"], -8, 2, 8);

/* ---------- props ---------- */

function breadboardProp(ctx, c) {
  // A white block full of small holes, a groove down its middle, red and blue lines along its sides: circuits without solder.
  const { x, y, z } = c, w = 55, d = 45, h = 9, top = z + h;
  let out = roundedBox(ctx, { x: x - w / 2, y: y - d / 2, z, w, d, h, r: 1.6, material: "paperwhite" });
  const holes = (v) => `<path d="M3 ${f2(v)}H52.4" ${ctx.paint({ stroke: "charcoal-top", sw: 1.3, dash: "1.3 1.4", cap: "butt", scaling: true })}/>`;
  const stripe = (v, tone) => line2(ctx, `M2.4 ${f2(v)}H52.6`, tone, 1.5);
  let face = stripe(1.8, "red-top") + holes(3.9) + holes(6.5) + stripe(8.6, "aws-migration-top") + stripe(36.4, "red-top") + holes(38.5) + holes(41.1) + stripe(43.2, "aws-migration-top");
  for (let k = 0; k < 5; k++) face += holes(11.4 + k * 2.2) + holes(24.8 + k * 2.2);
  face += `<rect x="0.8" y="21.2" width="53.4" height="2.6" ${ctx.paint({ fill: "paperwhite-right", stroke: "ink", sw: 0.8 })}/>`;
  return out + onFace(ctx, "top", x - w / 2, y - d / 2, top, face);
}

/** The two bent leads of a part that lies along x at height cz: out of its end, then down to the ground. */
const bentLead = (ctx, c, layout, k, end, cz) => { const [u, v] = layout.points[k]; return lead(ctx, [[c.x + end, c.y + v, cz], [c.x + u, c.y + v, cz], [c.x + u, c.y + v, c.z]], 2.2); };

function resistorProp(ctx, c) {
  // A smooth body, a little thicker at both ends, with four painted rings between two bent leads: the rings tell how much it holds the current back.
  const cz = c.z + 20, end = 18.4;
  // Slim in the middle, full at 12 from the centre, then rounded off toward the lead.
  const radius = (u) => { const a = Math.abs(u); return a > 12 ? 8.6 * Math.sqrt(Math.max(0.03, 1 - ((a - 12) / (end - 12)) ** 2)) : a < 6 ? 6.8 : 6.8 + 0.9 * (1 - Math.cos(((a - 6) * Math.PI) / 6)); };
  return bentLead(ctx, c, RESISTOR, 0, -end + 0.6, cz) +
    turnedX(ctx, { cx: c.x, cy: c.y, cz, x0: -end, x1: end, cap: 13.6, radius, material: "skin", rings: [[-13.4, -10.4, "hair"], [-5, -2.4, "panel"], [0.8, 3.4, "red"], [10.6, 13.6, "aws-quantum"]] }) +
    bentLead(ctx, c, RESISTOR, 1, end - 0.4, cz) + RESISTOR.draw(ctx, c);
}

function capacitorProp(ctx, c) {
  // An upright can with a pale stripe down one side, scored on top, on two leads: it stores a little charge and smooths the supply.
  const { x, y, z } = c, low = z + 12, R = 14, h = 31;
  let out = pinRow(ctx, c, CAPACITOR, { top: low + 4, w: 2.2, strip: false });
  out += cylinder(ctx, { cx: x, cy: y, z: low, r: R, h, material: "aws-analytics" });
  // The stripe follows the round wall on the side of the negative lead.
  const wall = (a0, a1, z0, z1) => { const arc = (zz) => Array.from({ length: 9 }, (_, k) => { const a = ((a0 + ((a1 - a0) * k) / 8) * Math.PI) / 180; return ctx.P(x + R * Math.cos(a), y + R * Math.sin(a), zz); }); return `M${[...arc(z1), ...arc(z0).reverse()].map((p) => p.map(f2).join(" ")).join("L")}Z`; };
  out += `<path d="${wall(6, 42, low, low + h)}" ${ctx.paint({ fill: "paperwhite-left", stroke: "ink", sw: 1 })}/>`;
  for (const v of [6, 14, 22]) out += `<path d="${wall(17, 31, low + v, low + v + 2)}" ${ctx.paint({ fill: "ink" })}/>`;
  return out + onFace(ctx, "top", x, y, low + h, dot(ctx, 0, 0, R - 2, "metal-top", 1) + line2(ctx, "M0 0L0 -9M0 0L7.8 4.5M0 0L-7.8 4.5", "ink", 1, 0.45));
}

function diodeProp(ctx, c) {
  // A black cylinder with one silver band between two bent leads: current passes toward the band, never back.
  const { x, y, z } = c, cz = z + 19;
  const part = (x0, x1, r, material) => tubeX(ctx, { x0: x + x0, x1: x + x1, cy: y, cz, r, material });
  return bentLead(ctx, c, DIODE, 0, -16, cz) + part(-16, 16, 9, "charcoal") + part(7, 12, 9.2, "metal") + part(12, 16, 9, "charcoal") + bentLead(ctx, c, DIODE, 1, 16, cz) + DIODE.draw(ctx, c);
}

function transistorProp(ctx, c) {
  // A black half-round body with a flat face on three legs: a small current on the middle leg switches a bigger one.
  const { x, y, z } = c, low = z + 16, R = 15, f = y + 6;
  let out = pinRow(ctx, c, TRANSISTOR, { top: low + 1, w: 2.4, strip: false });
  const back = Array.from({ length: 17 }, (_, k) => { const a = ((200 + (k * 140) / 16) * Math.PI) / 180; return [x + R * Math.cos(a), f + 5 + R * 1.15 * Math.sin(a)]; });
  const right = back.at(-1), left = back[0];
  const face = (pts, tone) => `<path d="M${pts.map((q) => ctx.P(...q).map(f2).join(" ")).join("L")}Z" ${ctx.paint({ fill: tone, stroke: tone, sw: 0.6 })}/>`;
  const wall = [...back.slice(8), [right[0], f]];
  for (let k = 1; k < wall.length; k++) { const [[u, v], [U, V]] = [wall[k - 1], wall[k]]; out += face([[u, v, low], [U, V, low], [U, V, low + 26], [u, v, low + 26]], "charcoal-right"); }
  out += face([[left[0], f, low], [right[0], f, low], [right[0], f, low + 26], [left[0], f, low + 26]], "charcoal-left") + face([...back, [right[0], f], [left[0], f]].map(([u, v]) => [u, v, low + 26]), "charcoal-top");
  // One clean outline over the faces.
  const ring = (zz) => [...back, [right[0], f], [left[0], f]].map(([u, v]) => ctx.P(u, v, zz).map(f2).join(" ")).join("L");
  const [a, b, e] = [[left[0], f], [right[0], f], right].map(([u, v]) => [ctx.P(u, v, low + 26), ctx.P(u, v, low)]);
  out += `<path d="M${ring(low + 26)}ZM${a[0].map(f2).join(" ")}L${a[1].map(f2).join(" ")}L${b[1].map(f2).join(" ")}L${b[0].map(f2).join(" ")}M${b[1].map(f2).join(" ")}L${e[1].map(f2).join(" ")}L${e[0].map(f2).join(" ")}" ${ctx.paint({ stroke: "ink" })}/>`;
  return out + onFace(ctx, "left", left[0], f, low + 26, line2(ctx, "M5 7H23M5 11.4H19M5 15.8H15", "metal-top", 1.4, 0.55));
}

function crystalProp(ctx, c) {
  // A low oval metal can on two leads: the quartz inside swings at one exact rate and keeps the time.
  const { x, y, z } = c, low = z + 13;
  let out = pinRow(ctx, c, CRYSTAL, { top: low + 1, w: 2.4, strip: false });
  out += roundedBox(ctx, { x: x - 24, y: y - 10, z: low, w: 48, d: 20, h: 2.6, r: 10, material: "metal", edge: false });
  out += roundedBox(ctx, { x: x - 22, y: y - 8, z: low + 2.6, w: 44, d: 16, h: 16, r: 8, material: "metal", edge: false });
  // A wave on the lid: its steady beat.
  const wave = Array.from({ length: 49 }, (_, k) => `${f2(-12 + k * 0.5)} ${f2(-3.2 * Math.sin((k / 48) * Math.PI * 6))}`).join("L");
  return out + onFace(ctx, "top", x, y, low + 18.6, `<rect x="-19.6" y="-5.6" width="39.2" height="11.2" rx="5.6" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.35 })}/>` + line2(ctx, `M${wave}`, "aws-management-right", 1.8));
}

function mosfetProp(ctx, c) {
  // A black TO-220 power package with a tall metal heatsink tab and mounting hole on three straight legs.
  const { x, y, z } = c, low = z + 15, w = 24, d = 9;
  let out = pinRow(ctx, c, MOSFET, { top: low + 2, w: 2.2, strip: false });
  // Tall brushed-metal heatsink backing tab rising above the black plastic body.
  out += roundedBox(ctx, { x: x - w / 2, y: y - d / 2, z: low + 14, w, d: 2.6, h: 16, r: 0.6, material: "metal" });
  out += onFace(ctx, "left", x - w / 2, y - d / 2 + 2.6, low + 30, dot(ctx, w / 2, 7.5, 4, "paperwhite-top", 1));
  // Molded black epoxy transistor body in front of the lower half of the tab.
  out += roundedBox(ctx, { x: x - w / 2, y: y - d / 2, z: low, w, d, h: 16, r: 1, material: "charcoal" });
  return out + onFace(ctx, "left", x - w / 2, y + d / 2, low + 16, line2(ctx, "M4 5.5H20M4 9.5H15", "metal-top", 1.3, 0.55));
}

/**
 * World point `[x, y, z]` of a tie-point hole on a placed `embeddedBreadboard`.
 * Lets a `wire()` (typically `male-male` or `male-female`) plug directly into
 * a breadboard hole or power rail without adding pins to `embeddedBreadboard.meta.pins`.
 *
 * Accepted hole identifiers:
 *  - Main matrix: `"A1"`..`"J19"` (rows A–E upper, F–J lower; columns 1–19)
 *  - Power rails: `"top+1"`..`"top+19"`, `"top-1"`..`"top-19"`, `"bot+1"`..`"bot+19"`, `"bot-1"`..`"bot-19"`
 *                 (shorthand `"+1"` / `"-1"` addresses the top power rails)
 *
 * @param {{ box: { x: number, y: number, z: number, w: number, d: number }, [key: string]: any }} item
 * @param {string} hole
 * @returns {[number, number, number]}
 */
export function breadboardHole(item, hole) {
  if (!item?.box) throw new Error(`breadboardHole("${hole}"): item has no bounding box`);
  const s = String(hole ?? "").trim();
  let v = null;
  let col = 0;

  const grid = /^([a-jA-J])(\d{1,2})$/.exec(s);
  const rail = /^(top|bot)?([+-])(\d{1,2})$/i.exec(s);
  if (grid) {
    const idx = grid[1].toUpperCase().charCodeAt(0) - 65; // 0..9
    col = Number(grid[2]);
    v = idx < 5 ? 11.4 + idx * 2.2 : 24.8 + (idx - 5) * 2.2;
  } else if (rail) {
    const side = (rail[1] ?? "top").toLowerCase();
    const pol = rail[2];
    col = Number(rail[3]);
    v = side === "top" ? (pol === "+" ? 3.9 : 6.5) : (pol === "+" ? 38.5 : 41.1);
  }

  if (v == null || col < 1 || col > 19) {
    throw new Error(`Unknown breadboard hole "${hole}". Use "A1".."J19", "top+1".."top+19", "top-1".."top-19", "bot+1".."bot+19", or "bot-1".."bot-19".`);
  }
  const u = 3.65 + (col - 1) * 2.7;
  const cx = item.box.x + item.box.w / 2;
  const cy = item.box.y + item.box.d / 2;
  return [
    Math.round((cx - 27.5 + u) * 100) / 100,
    Math.round((cy - 22.5 + v) * 100) / 100,
    item.box.z + 9,
  ];
}

/* ---------- components ---------- */

export const embeddedBreadboard = component({
  id: "breadboard", name: "Breadboard", desc: "Connects parts without solder", part: "400-point solderless breadboard",
  keywords: ["breadboard", "solderless", "prototype", "400"],
  // It joins the pins of other parts and has no terminal of its own.
  pins: [], prop: breadboardProp, propH: 9,
});
export const embeddedResistor = component({
  id: "resistor", name: "Resistor", desc: "Limits current", part: "Axial through-hole resistor",
  keywords: ["resistor", "ohm", "220", "10k"],
  pins: RESISTOR.pins, prop: resistorProp, propH: 30,
});
export const embeddedCapacitor = component({
  id: "capacitor", name: "Capacitor", desc: "Stores and smooths charge", part: "Radial aluminium electrolytic capacitor",
  keywords: ["capacitor", "electrolytic", "farad", "filter"],
  pins: CAPACITOR.pins, prop: capacitorProp, propH: 44,
});
export const embeddedDiode = component({
  id: "diode", name: "Diode", desc: "Lets current flow one way", part: "1N4007",
  keywords: ["1n4007", "diode", "rectifier"],
  pins: DIODE.pins, prop: diodeProp, propH: 29,
});
export const embeddedTransistor = component({
  id: "transistor", name: "Transistor", desc: "Switches or amplifies current", part: "onsemi P2N2222A (TO-92)",
  keywords: ["2n2222", "p2n2222a", "bc547", "npn", "to-92"],
  pins: TRANSISTOR.pins, prop: transistorProp, propH: 43,
});
export const embeddedCrystalOscillator = component({
  id: "crystal-oscillator", name: "Crystal Oscillator", desc: "Gives a steady clock signal", part: "HC-49/US crystal",
  keywords: ["crystal", "16mhz", "hc-49", "clock", "quartz"],
  pins: CRYSTAL.pins, prop: crystalProp, propH: 33,
});
export const embeddedMosfet = component({
  id: "mosfet", name: "Power MOSFET", desc: "Switches heavy DC loads from a logic pin", part: "Infineon IRLZ44N (TO-220)",
  keywords: ["mosfet", "irlz44n", "irf520", "to-220", "n-channel", "switch", "pwm"],
  pins: MOSFET.pins, prop: mosfetProp, propH: 46,
});

/** The Basic Components, in catalog order. */
export const EMBEDDED_BASIC_COMPONENTS_COMPONENTS = Object.freeze([
  embeddedBreadboard, embeddedResistor, embeddedCapacitor, embeddedDiode, embeddedTransistor, embeddedCrystalOscillator, embeddedMosfet,
]);
