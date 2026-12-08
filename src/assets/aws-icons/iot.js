/**
 * Icon set · Group 18 · Internet of Things – IoT (9 items with their own
 * icon, COMP-939).
 *
 * Most IoT icons share a small circuit mark: a node on top and two side
 * nodes, wires running down. Here it is a ball-and-rod tree standing on the
 * front of each symbol (`circuit`). Several icons also put their symbol in
 * front of a cloud; the cloud stands at the back.
 * Props draw around c = the centre of the footprint; keep them inside ±28.
 */

import { roundedBox, cylinder, onFace, slab, plate, rod, ball, cloudPts, arcPts, flatChip } from "./parts.js";
import { iconService } from "./define.js";

const group = "iot";
const M = "aws-iot";

/* ---------- shared pieces ---------- */

/** The cloud standing at the back of the footprint. */
const backCloud = (ctx, c, { y = c.y - 12, v0 = 16, s = 1.05 } = {}) =>
  slab(ctx, { y, t: 6, material: M, smooth: true, pts: cloudPts(c.x, v0, s) });

/**
 * The circuit mark standing in the x–z plane at depth y: a top node, two
 * side nodes and wires running down to height z0. `k` scales it (1 = 26
 * wide, 24 high).
 */
function circuit(ctx, { cx, y, z0, k = 1, material = "paperwhite", wire = "paperwhite" }) {
  const P = (u, v) => [cx + u * k, y, z0 + v * k];
  const w = 2.4 * Math.min(1, k + 0.15);
  let out = "";
  out += rod(ctx, P(0, 24), P(0, 0), { material: wire, w });
  out += rod(ctx, P(-9, 14), P(-3, 14), { material: wire, w }) + rod(ctx, P(-3, 14), P(-3, 0), { material: wire, w });
  out += rod(ctx, P(9, 14), P(4, 14), { material: wire, w }) + rod(ctx, P(4, 14), P(4, 0), { material: wire, w });
  out += rod(ctx, P(9, 14), P(9, 4), { material: wire, w });
  out += ball(ctx, P(0, 24), 4 * k, material) + ball(ctx, P(-11, 14), 4 * k, material) + ball(ctx, P(11, 14), 4 * k, material);
  return out;
}

/** Hexagon outline (pointy top) in a 2D plane. */
const hexPts = (cu, cv, r) => arcPts(cu, cv, r, 90, 450, 6).slice(0, 6);

/** Outline of a band along a circle arc, from angle a0 to a1. */
const bandPts = (cu, cv, ro, ri, a0, a1, n = 24) => [...arcPts(cu, cv, ro, a0, a1, n), ...arcPts(cu, cv, ri, a1, a0, n)];

/* ---------- props ---------- */

/** IoT Core: a cloud with the circuit mark in front of it. */
function coreProp(ctx, c) {
  return backCloud(ctx, c, { v0: 18 }) + circuit(ctx, { cx: c.x + 1, y: c.y + 4, z0: 0, k: 1.2 });
}

/** Device Management: three overlapping rings with small nodes, inside a hexagon slab. */
function deviceManagementProp(ctx, c) {
  const y = c.y - 4, t = 6, cu = c.x, cz = 27;
  let out = slab(ctx, { y, t, material: M, pts: hexPts(cu, cz, 26) });
  const ring = (u, v, r) => `<circle cx="${u}" cy="${v}" r="${r}" ${ctx.paint({ stroke: "paperwhite-top", sw: 2.4 })}/>`;
  const dot = (u, v) => `<circle cx="${u}" cy="${v}" r="3" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.8 })}/>`;
  // Face coordinates: origin at (cu, cz) on the front face, +v downward.
  const g = ring(0, -6, 11) + ring(-7, 5, 11) + ring(7, 5, 11) + dot(0, -3.5) + dot(-4.5, 3) + dot(4.5, 3);
  out += onFace(ctx, "left", cu, y + t, cz, g);
  return out;
}

/** Device Defender: a shield with the circuit mark on its face. */
function defenderProp(ctx, c) {
  const y = c.y - 5, t = 7, u0 = c.x;
  const shield = [
    [u0 - 20, 46], ...arcPts(u0, 66, 22, 245, 295, 8), [u0 + 20, 46], [u0 + 20, 20],
    ...arcPts(u0 + 2, 20, 18, 0, -88, 8), [u0, 0], ...arcPts(u0 - 2, 20, 18, 268, 180, 8),
  ];
  let out = slab(ctx, { y, t, material: M, smooth: true, pts: shield });
  out += circuit(ctx, { cx: u0, y: y + t, z0: 5, k: 1.15 });
  return out;
}

/**
 * Greengrass: three nodes around a corner point. A three-quarter ring runs
 * from the left node round the bottom up to the top node; the third node
 * is wired to the corner, the other two reach it by dashed paths.
 */
function greengrassProp(ctx, c) {
  const y = c.y - 2, cu = c.x + 2, cz = 25, R = 21.5;
  let out = slab(ctx, { y: y - 2.5, t: 5, material: M, smooth: true, pts: bandPts(cu, cz, R + 2.2, R - 2.2, 180, 450, 36) });
  const W = (u, v) => [cu + u, y, cz + v];
  const corner = W(0, 0), left = W(-R, 0), top = W(0, R), tl = W(-17, 17);
  const dash = (a, b) => `<path d="M${ctx.P(...a).join(" ")}L${ctx.P(...b).join(" ")}" ${ctx.paint({ stroke: "ink", sw: 2.4, dash: "4 3" })}/>`;
  out += dash(left, corner) + dash(top, corner);
  out += rod(ctx, tl, corner, { material: M, w: 3.4 });
  for (const p of [tl, left, top]) out += ball(ctx, p, 5, "paperwhite");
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
    out += rod(ctx, [x, y, 9], hub, { material: "stone", w: 2.6 });
    out += ball(ctx, [x, y, 9], 5.5, M);
    if (k === 0) out += ball(ctx, hub, 8, M);
  }
  return out;
}

/** TwinMaker: a cloud, a solid box and its dashed twin. */
function twinMakerProp(ctx, c) {
  let out = backCloud(ctx, c, { y: c.y - 20, v0: 18, s: 1 });
  // The dashed twin at the back right.
  const s = 16, tx = c.x + 4, ty = c.y - 6, tz = 10;
  const V = (i, j, k) => ctx.P(tx + i * s, ty + j * s, tz + k * s).join(" ");
  const edges = [[[0, 0, 1], [1, 0, 1]], [[1, 0, 1], [1, 1, 1]], [[1, 1, 1], [0, 1, 1]], [[0, 1, 1], [0, 0, 1]],
    [[1, 0, 0], [1, 0, 1]], [[1, 1, 0], [1, 1, 1]], [[0, 1, 0], [0, 1, 1]], [[1, 0, 0], [1, 1, 0]], [[1, 1, 0], [0, 1, 0]]];
  const d = edges.map(([a, b]) => `M${V(...a)}L${V(...b)}`).join("");
  out += `<path d="${d}" ${ctx.paint({ stroke: "ink", sw: 4.4, dash: "5 3" })}/>` + `<path d="${d}" ${ctx.paint({ stroke: "paperwhite-top", sw: 2.4, dash: "5 3" })}/>`;
  // The solid box at the front left.
  out += roundedBox(ctx, { x: c.x - 18, y: c.y + 2, z: 0, w: 20, d: 20, h: 20, r: 1.5, material: "paperwhite" });
  return out;
}

/** FleetWise: a cloud with a steering wheel standing in front of it. */
function fleetWiseProp(ctx, c) {
  let out = backCloud(ctx, c, { y: c.y - 14, v0: 20 });
  const y = c.y + 2, cu = c.x - 3, cz = 21, R = 20;
  // Rim, hub and three spokes.
  out += slab(ctx, { y, t: 5, material: "paperwhite", smooth: true, pts: bandPts(cu, cz, R, R - 4.5, -60, 300, 40) });
  out += slab(ctx, { y: y + 1, t: 4, material: "paperwhite", pts: [[cu - R + 3, cz + 2], [cu + R - 3, cz + 2], [cu + R - 3, cz - 3], [cu + 6, cz - 6], [cu + 4, cz - R + 3], [cu - 4, cz - R + 3], [cu - 6, cz - 6], [cu - R + 3, cz - 3]] });
  out += onFace(ctx, "left", cu, y + 5, cz, `<circle cx="0" cy="2" r="5" ${ctx.paint({ fill: M + "-right", stroke: "ink", sw: 0.9 })}/>`);
  return out;
}

/** ExpressLink: a cloud with an upright chip in front, its pins on both sides and wires running down. */
function expressLinkProp(ctx, c) {
  let out = backCloud(ctx, c, { y: c.y - 14, v0: 20 });
  const y = c.y + 2, w = 22, h = 22, x = c.x - 12, z = 14, d = 5;
  // Wires down from the chip to the ground.
  for (const u of [5, 11, 17]) out += rod(ctx, [x + u, y + d / 2, u === 11 ? 0 : 3], [x + u, y + d / 2, z], { material: "paperwhite", w: 2.2 });
  // Pins on the two sides, then the body.
  for (let k = 0; k < 4; k++) {
    const pz = z + 3.5 + k * 4.5;
    out += roundedBox(ctx, { x: x - 3, y: y + 1, z: pz, w: 3, d: 3, h: 2, r: 0.4, material: "metal" });
  }
  out += roundedBox(ctx, { x, y, z, w, d, h, r: 1.5, material: "paperwhite" });
  for (let k = 0; k < 4; k++) {
    const pz = z + 3.5 + k * 4.5;
    out += roundedBox(ctx, { x: x + w, y: y + 1, z: pz, w: 3, d: 3, h: 2, r: 0.4, material: "metal" });
  }
  out += onFace(ctx, "left", x, y + d, z + h, `<rect x="4" y="4" width="${w - 8}" height="${h - 8}" rx="1" ${ctx.paint({ fill: M + "-left", stroke: "ink", sw: 0.8 })}/>`);
  return out;
}

/** FreeRTOS: a large chip with the circuit mark standing on its die. */
function freeRtosProp(ctx, c) {
  let out = flatChip(ctx, { cx: c.x, cy: c.y, s: 42, material: M, die: "paperwhite" });
  out += circuit(ctx, { cx: c.x, y: c.y, z0: 8.5, k: 1.05, material: M, wire: M });
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconIotCore = svc("iot-core", "AWS IoT Core", "Kết nối thiết bị IoT", "AWS-IoT-Core", coreProp, 54);
export const awsIconIotDeviceManagement = svc("iot-device-management", "AWS IoT Device Management", "Quản lý thiết bị IoT", "AWS-IoT-Device-Management", deviceManagementProp, 53);
export const awsIconIotDeviceDefender = svc("iot-device-defender", "AWS IoT Device Defender", "Bảo mật thiết bị IoT", "AWS-IoT-Device-Defender", defenderProp, 47);
export const awsIconIotGreengrass = svc("iot-greengrass", "AWS IoT Greengrass V2", "Edge computing cho IoT", "AWS-IoT-Greengrass", greengrassProp, 52);
export const awsIconIotSiteWise = svc("iot-sitewise", "AWS IoT SiteWise", "Dữ liệu IoT công nghiệp", "AWS-IoT-SiteWise", siteWiseProp, 46);
export const awsIconIotTwinMaker = svc("iot-twinmaker", "AWS IoT TwinMaker", "Digital Twin", "AWS-IoT-TwinMaker", twinMakerProp, 52);
export const awsIconIotFleetWise = svc("iot-fleetwise", "AWS IoT FleetWise", "Thu thập dữ liệu phương tiện", "AWS-IoT-FleetWise", fleetWiseProp, 56);
export const awsIconIotExpressLink = svc("iot-expresslink", "AWS IoT ExpressLink", "Kết nối thiết bị IoT bảo mật", "AWS-IoT-ExpressLink", expressLinkProp, 56);
export const awsIconFreeRtos = svc("freertos", "FreeRTOS", "Hệ điều hành thời gian thực", "FreeRTOS", freeRtosProp, 38);

/** Group 18 in the icon set, catalog order. */
export const ICON_IOT_SERVICES = Object.freeze([
  awsIconIotCore, awsIconIotDeviceManagement, awsIconIotDeviceDefender, awsIconIotGreengrass, awsIconIotSiteWise,
  awsIconIotTwinMaker, awsIconIotFleetWise, awsIconIotExpressLink, awsIconFreeRtos,
]);
