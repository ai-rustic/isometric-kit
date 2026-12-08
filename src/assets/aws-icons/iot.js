/**
 * Icon set · Group 18 · Internet of Things – IoT (9 items with their own
 * icon, COMP-939).
 *
 * Most IoT icons share a small circuit mark: a node on top and two side
 * nodes, wires running down. Here it is painted as bold light lines on the
 * front face of each symbol (`circuit`). Several icons also put their
 * symbol in front of a cloud; the cloud stands at the back.
 * Props draw around c = the centre of the footprint; keep them inside ±28.
 */

import { roundedBox, cylinder, onFace, slab, plate, rod, ball, cloudPts, arcPts } from "./parts.js";
import { iconService } from "./define.js";

const group = "iot";
const M = "aws-iot";

/* ---------- shared pieces ---------- */

/** The cloud standing at the back of the footprint. */
const backCloud = (ctx, c, { y = c.y - 12, v0 = 16, s = 1.05, du = 0 } = {}) =>
  slab(ctx, { y, t: 6, material: M, smooth: true, pts: cloudPts(c.x + du, v0, s) });

/**
 * The circuit mark, painted on an upright front face (the x–z plane facing
 * +y) as bold light lines with a dark rim: a ring node on top and one at
 * each side, three wires running down. (u, v) is the top node's centre on
 * the face (world x, z); `k` scales it (1 = 36 wide, 31 high).
 */
function circuit(ctx, { u, y, v, k = 1, color = "paperwhite-top" }) {
  const r = 3.8 * k, w = 2.6 * k, g = 4.2 * k, sy = 13 * k, bot = 27 * k, side = 14 * k;
  const d = `M0 ${r}V${bot}M${-side + r} ${sy}H${-g}V${bot}M${side - r} ${sy}H${g}V${bot}`;
  const rings = [[0, 0], [-side, sy], [side, sy]].map(([a, b]) => `M${a + r} ${b}A${r} ${r} 0 1 0 ${a - r} ${b}A${r} ${r} 0 1 0 ${a + r} ${b}`).join("");
  const art = `<path d="${d}${rings}" ${ctx.paint({ stroke: "ink", sw: w + 1.8, cap: "butt" })}/>` +
    `<path d="${d}${rings}" ${ctx.paint({ stroke: color, sw: w, cap: "butt" })}/>`;
  return onFace(ctx, "left", u, y, v, art);
}

/** Hexagon outline (pointy top) in a 2D plane. */
const hexPts = (cu, cv, r) => arcPts(cu, cv, r, 90, 450, 6).slice(0, 6);

/** Outline of a band along a circle arc, from angle a0 to a1. */
const bandPts = (cu, cv, ro, ri, a0, a1, n = 24) => [...arcPts(cu, cv, ro, a0, a1, n), ...arcPts(cu, cv, ri, a1, a0, n)];

/**
 * A curved flat piece lying on the ground: like `plate`, but its many short
 * walls are drawn without seams, so a curved edge reads as one smooth wall.
 */
function smoothPlate(ctx, { pts, z = 0, h = 3, material = M }) {
  const lift = (zz) => "M" + pts.map((p) => ctx.P(p[0], p[1], zz).map((v) => v.toFixed(2)).join(" ")).join("L") + "Z";
  let out = `<path d="${lift(z)}" ${ctx.paint({ fill: `${material}-right`, stroke: "ink" })}/>`;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const q = [[a[0], a[1], z], [b[0], b[1], z], [b[0], b[1], z + h], [a[0], a[1], z + h]].map((p) => ctx.P(...p).map((v) => v.toFixed(2)).join(" "));
    out += `<path d="M${q.join("L")}Z" ${ctx.paint({ fill: `${material}-right`, stroke: `${material}-right`, sw: 0.6 })}/>`;
  }
  return out + `<path d="${lift(z + h)}" ${ctx.paint({ fill: `${material}-top`, stroke: "ink" })}/>`;
}

/** A flat bar between two 2D points, `w` wide. */
function barPts(a, b, w) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = (-dy / L) * w / 2, ny = (dx / L) * w / 2;
  return [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]];
}

/* ---------- props ---------- */

/** IoT Core: a cloud carrying the circuit mark on its face. */
function coreProp(ctx, c) {
  const y = c.y - 4;
  let out = slab(ctx, { y: y - 6, t: 6, material: M, smooth: true, pts: cloudPts(c.x, 6, 1.12) });
  out += circuit(ctx, { u: c.x + 1, y, v: 33, k: 1 });
  return out;
}

/** Device Management: three overlapping rings with three nodes, inside a hexagon slab. */
function deviceManagementProp(ctx, c) {
  const y = c.y - 4, t = 6, cu = c.x, cz = 27;
  let out = slab(ctx, { y, t, material: M, pts: hexPts(cu, cz, 26) });
  const rings = `<circle cx="0" cy="-6" r="11"/><circle cx="-7" cy="5" r="11"/><circle cx="7" cy="5" r="11"/>`;
  const g = `<g ${ctx.paint({ stroke: "ink", sw: 4.6 })}>${rings}</g><g ${ctx.paint({ stroke: "paperwhite-top", sw: 3 })}>${rings}</g>` +
    [[0, -3.5], [-4.5, 3], [4.5, 3]].map(([u, v]) => `<circle cx="${u}" cy="${v}" r="3.4" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.9 })}/>`).join("");
  // Face coordinates: origin at (cu, cz) on the front face, +v downward.
  out += onFace(ctx, "left", cu, y + t, cz, g);
  return out;
}

/** Device Defender: a shield with the circuit mark on its face. */
function defenderProp(ctx, c) {
  const y = c.y - 5, t = 7, u0 = c.x;
  const shield = [
    [u0 - 22, 48], ...arcPts(u0, 70, 24, 245, 295, 8), [u0 + 22, 48], [u0 + 22, 22],
    ...arcPts(u0 + 2, 22, 20, 0, -88, 8), [u0, 0], ...arcPts(u0 - 2, 22, 20, 268, 180, 8),
  ];
  let out = slab(ctx, { y, t, material: M, smooth: true, pts: shield });
  out += circuit(ctx, { u: u0, y: y + t, v: 39, k: 1.08 });
  return out;
}

/**
 * Greengrass, lying on the ground the way the icon reads from above: a
 * corner point with a solid line in from a node at the top left, dashed
 * lines in from nodes above it and to its left, and a wide arc joining those
 * two nodes round the outside of the corner. Nodes are short pucks.
 */
function greengrassProp(ctx, c) {
  // Icon (x right, y down, centre 39) → ground, keeping the icon's screen layout.
  const kk = 1.1, Q = (x, y) => {
    const a = (x - 39) * kk, b = (y - 39) * kk;
    return [c.x + (a + b) / Math.SQRT2, c.y + (b - a) / Math.SQRT2];
  };
  const tl = [25, 25], tr = [52, 23], bl = [25, 52], k = [52, 52], R = 20.5;
  const ang = (p) => (Math.atan2(p[1] - 39, p[0] - 39) * 180) / Math.PI;
  const flat = (pts, h = 3, m = M) => smoothPlate(ctx, { pts: pts.map((p) => Q(...p)), h, material: m });
  // The arc runs from the top-right node clockwise (on the icon) round to the bottom-left one.
  let out = flat(bandPts(39, 39, R + 2.4, R - 2.4, ang(tr), ang(bl), 40));
  out += flat(barPts(tl, k, 4));
  const at = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  for (const f of [0.22, 0.56]) {
    out += flat(barPts(at(k, tr, f), at(k, tr, f + 0.2), 3.6));
    out += flat(barPts(at(k, bl, f), at(k, bl, f + 0.2), 3.6));
  }
  // The three ring nodes, back to front.
  const nodes = [tl, tr, bl].map((p) => Q(...p)).sort((p, q) => p[0] + p[1] - q[0] - q[1]);
  for (const [x, y] of nodes) {
    out += cylinder(ctx, { cx: x, cy: y, z: 0, r: 5.5, h: 6, material: "paperwhite" });
    out += onFace(ctx, "top", x, y, 6, `<circle r="2.6" ${ctx.paint({ fill: M + "-top", stroke: "ink", sw: 0.8 })}/>`);
  }
  return out;
}

/** SiteWise: one node wired down to three nodes, each sitting on a small diamond pad. */
function siteWiseProp(ctx, c) {
  const hub = [c.x - 4, c.y - 4, 38];
  const feet = [[c.x - 18, c.y + 12], [c.x + 12, c.y - 18], [c.x + 10, c.y + 10]];
  let out = "";
  const pad = (x, y) => plate(ctx, { z: 0, h: 3, material: "paperwhite", pts: [[x - 8, y - 8], [x + 8, y - 8], [x + 8, y + 8], [x - 8, y + 8]] });
  const order = feet.slice().sort((a, b) => a[0] + a[1] - (b[0] + b[1]));
  // Pads and their nodes back to front; the hub after the back pads.
  for (const [k, [x, y]] of order.entries()) {
    out += pad(x, y);
    out += rod(ctx, [x, y, 9], hub, { material: "stone", w: 3.2 });
    out += ball(ctx, [x, y, 9], 6, M);
    if (k === 0) out += ball(ctx, hub, 8.5, M);
  }
  return out;
}

/** TwinMaker: a cloud, a solid box and its dashed twin. */
function twinMakerProp(ctx, c) {
  let out = backCloud(ctx, c, { y: c.y - 20, v0: 18, s: 1.05 });
  // The dashed twin at the back right.
  const s = 18, tx = c.x + 3, ty = c.y - 8, tz = 12;
  const V = (i, j, k) => ctx.P(tx + i * s, ty + j * s, tz + k * s).join(" ");
  const edges = [[[0, 0, 1], [1, 0, 1]], [[1, 0, 1], [1, 1, 1]], [[1, 1, 1], [0, 1, 1]], [[0, 1, 1], [0, 0, 1]],
    [[1, 0, 0], [1, 0, 1]], [[1, 1, 0], [1, 1, 1]], [[0, 1, 0], [0, 1, 1]], [[1, 0, 0], [1, 1, 0]], [[1, 1, 0], [0, 1, 0]]];
  const d = edges.map(([a, b]) => `M${V(...a)}L${V(...b)}`).join("");
  out += `<path d="${d}" ${ctx.paint({ stroke: "ink", sw: 5, dash: "5 3" })}/>` + `<path d="${d}" ${ctx.paint({ stroke: "paperwhite-top", sw: 3, dash: "5 3" })}/>`;
  // The solid box at the front left.
  out += roundedBox(ctx, { x: c.x - 20, y: c.y + 2, z: 0, w: 22, d: 22, h: 22, r: 1.5, material: "paperwhite" });
  return out;
}

/** FleetWise: a cloud with a steering wheel standing in front of it. */
function fleetWiseProp(ctx, c) {
  let out = backCloud(ctx, c, { y: c.y - 14, v0: 20, du: 3 });
  const y = c.y + 2, cu = c.x - 4, cz = 22, R = 21;
  // Rim, then a hub with a cross bar and a spoke down.
  out += slab(ctx, { y, t: 5, material: "paperwhite", smooth: true, pts: bandPts(cu, cz, R, R - 5, -60, 300, 40) });
  out += slab(ctx, { y: y + 0.5, t: 4, material: "paperwhite", pts: [[cu - R + 3, cz + 3], [cu + R - 3, cz + 3], [cu + R - 3, cz - 2], [cu + 4, cz - 4], [cu + 4, cz - R + 3], [cu - 4, cz - R + 3], [cu - 4, cz - 4], [cu - R + 3, cz - 2]] });
  out += onFace(ctx, "left", cu, y + 4.5, cz, `<circle cx="0" cy="0" r="5.5" ${ctx.paint({ fill: M + "-left", stroke: "ink", sw: 0.9 })}/>`);
  return out;
}

/** A chip standing upright: body, pins on the two sides (and the top), a die on its face. */
function uprightChip(ctx, { x, y, z, w, h, d = 5, top = false, material, die }) {
  const pin = (px, pz, pw, ph) => roundedBox(ctx, { x: px, y: y + 1, z: pz, w: pw, d: d - 2, h: ph, r: 0.5, material: "metal" });
  const n = Math.max(3, Math.round(h / 7)), step = (h - 8) / (n - 1);
  let out = "";
  for (let k = 0; k < n; k++) out += pin(x - 4, z + 4 + k * step - 1.2, 4, 2.4);
  if (top) for (let k = 0; k < n; k++) out += pin(x + 4 + k * ((w - 8) / (n - 1)) - 1.2, z + h, 2.4, 4);
  out += roundedBox(ctx, { x, y, z, w, d, h, r: 1.5, material });
  for (let k = 0; k < n; k++) out += pin(x + w, z + 4 + k * step - 1.2, 4, 2.4);
  if (die) out += onFace(ctx, "left", x, y + d, z + h, `<rect x="5" y="5" width="${w - 10}" height="${h - 10}" rx="1" ${ctx.paint({ fill: die, stroke: "ink", sw: 0.9 })}/>`);
  return out;
}

/** ExpressLink: a cloud with an upright chip in front, its pins on three sides and wires running down. */
function expressLinkProp(ctx, c) {
  let out = backCloud(ctx, c, { y: c.y - 14, v0: 22, du: 4 });
  const y = c.y + 1, w = 26, h = 26, x = c.x - 16, z = 12;
  for (const u of [7, 13, 19]) out += rod(ctx, [x + u, y + 2.5, u === 13 ? 0 : 3], [x + u, y + 2.5, z], { material: "paperwhite", w: 2.8 });
  out += uprightChip(ctx, { x, y, z, w, h, top: true, material: "paperwhite", die: M + "-left" });
  return out;
}

/** FreeRTOS: a big chip standing upright, pins on both sides, the circuit mark on its face. */
function freeRtosProp(ctx, c) {
  const w = 40, h = 42, x = c.x - w / 2, y = c.y - 3, d = 6;
  let out = uprightChip(ctx, { x, y, z: 0, w, h, d, material: M });
  out += circuit(ctx, { u: c.x, y: y + d, v: h - 7, k: 0.95 });
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconIotCore = svc("iot-core", "AWS IoT Core", "Kết nối thiết bị IoT", "AWS-IoT-Core", coreProp, 42);
export const awsIconIotDeviceManagement = svc("iot-device-management", "AWS IoT Device Management", "Quản lý thiết bị IoT", "AWS-IoT-Device-Management", deviceManagementProp, 53);
export const awsIconIotDeviceDefender = svc("iot-device-defender", "AWS IoT Device Defender", "Bảo mật thiết bị IoT", "AWS-IoT-Device-Defender", defenderProp, 48);
export const awsIconIotGreengrass = svc("iot-greengrass", "AWS IoT Greengrass V2", "Edge computing cho IoT", "AWS-IoT-Greengrass", greengrassProp, 6);
export const awsIconIotSiteWise = svc("iot-sitewise", "AWS IoT SiteWise", "Dữ liệu IoT công nghiệp", "AWS-IoT-SiteWise", siteWiseProp, 47);
export const awsIconIotTwinMaker = svc("iot-twinmaker", "AWS IoT TwinMaker", "Digital Twin", "AWS-IoT-TwinMaker", twinMakerProp, 52);
export const awsIconIotFleetWise = svc("iot-fleetwise", "AWS IoT FleetWise", "Thu thập dữ liệu phương tiện", "AWS-IoT-FleetWise", fleetWiseProp, 54);
export const awsIconIotExpressLink = svc("iot-expresslink", "AWS IoT ExpressLink", "Kết nối thiết bị IoT bảo mật", "AWS-IoT-ExpressLink", expressLinkProp, 56);
export const awsIconFreeRtos = svc("freertos", "FreeRTOS", "Hệ điều hành thời gian thực", "FreeRTOS", freeRtosProp, 42);

/** Group 18 in the icon set, catalog order. */
export const ICON_IOT_SERVICES = Object.freeze([
  awsIconIotCore, awsIconIotDeviceManagement, awsIconIotDeviceDefender, awsIconIotGreengrass, awsIconIotSiteWise,
  awsIconIotTwinMaker, awsIconIotFleetWise, awsIconIotExpressLink, awsIconFreeRtos,
]);
