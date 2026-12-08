/**
 * Icon set · Group 16 · Migration & Modernization – Di chuyển và hiện đại
 * hóa (9 items with their own icon, COMP-939).
 *
 * Each prop redraws the main shape of the official service icon as solids
 * (COMP-939 option A). Many icons of this group put a symbol in front of a
 * cloud; here the cloud stands at the back and the symbol stands in front.
 * Props draw around c = the centre of the footprint; keep them inside ±28.
 */

import { roundedBox, cylinder, onFace, slab, plate, arrowPts, rod, cloudPts, arcPts, cube } from "./parts.js";
import { iconService } from "./define.js";

const group = "migration";
const M = "aws-migration";

/* ---------- shared pieces ---------- */

/**
 * Maps a point of the 80 × 80 icon grid (x right, y down) to the upright
 * x–z plane of a prop: icon x = 40 lands on c.x, icon y = `base` on the
 * ground, `k` world units per icon unit.
 */
const grid = (c, k = 0.95, base = 64) => (x, y) => [c.x + (x - 40) * k, (base - y) * k];

/** The cloud standing at the back of the footprint. */
const backCloud = (ctx, c, { y = c.y - 8, v0 = 16, s = 1.05, t = 6, du = 0, material = M } = {}) =>
  slab(ctx, { y, t, material, smooth: true, pts: cloudPts(c.x + du, v0, s) });

/** Hexagon outline (pointy top) in a 2D plane. */
const hexPts = (cu, cv, r, rot = 90) => arcPts(cu, cv, r, rot, rot + 360, 6).slice(0, 6);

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

/* ---------- props ---------- */

/** Application Migration Service: a cloud with two arrows rising up and to the right out of its bottom. */
function mgnProp(ctx, c) {
  let out = backCloud(ctx, c, { v0: 12, s: 1.1, du: 1 });
  const y = c.y - 2, t = 4;
  // Rising at 45° on screen: in this plane that is 1.37 up for 1 across.
  out += slab(ctx, { y, t, material: "paperwhite", pts: arrowPts([c.x - 21, 0], [c.x - 5, 22], 6, 16, 11) });
  out += slab(ctx, { y, t, material: "paperwhite", pts: arrowPts([c.x - 9, 0], [c.x + 11, 27.5], 6, 16, 11) });
  return out;
}

/** Application Discovery Service: a magnifying glass over a page of lines, above an open tray. */
function discoveryProp(ctx, c) {
  const cu = c.x - 4, cz = 31, Ro = 19, Ri = 13.5, y = c.y - 2, t = 6;
  // The open tray under the lens.
  let out = roundedBox(ctx, { x: c.x - 20, y: c.y - 10, z: 0, w: 24, d: 18, h: 8, r: 1.5, material: "paperwhite" });
  out += onFace(ctx, "top", c.x - 17, c.y - 7, 8, `<rect width="18" height="12" rx="1" ${ctx.paint({ fill: M + "-right" })}/>`);
  // The lens: a white disc with three bold text lines and a corner mark.
  out += slab(ctx, { y: y + 1, t: 2, material: "paperwhite", smooth: true, pts: arcPts(cu, cz, Ri + 0.5, 0, 360, 28).slice(0, -1) });
  const ink = ctx.paint({ stroke: M + "-right", sw: 2.8, cap: "butt" });
  out += onFace(ctx, "left", cu, y + 3, cz, `<path d="M-7 -6H6V7M-7 -1.5H2M-7 3H2M-7 7.5H2" ${ink}/>`);
  // The ring, its seam hidden under the handle.
  out += slab(ctx, { y, t, material: M, smooth: true, pts: [...arcPts(cu, cz, Ro, -45, 315, 40), ...arcPts(cu, cz, Ri, 315, -45, 36)] });
  // The handle, running down and to the right.
  const a = [cu + (Ro - 1) * Math.SQRT1_2, cz - (Ro - 1) * Math.SQRT1_2];
  out += slab(ctx, { y: y - 0.5, t: t + 1, material: M, pts: arrowPts(a, [c.x + 25, 2], 8, 8, 0.01) });
  return out;
}

/** Database Migration Service: a database drum lifted off the ground, a row of drops falling under it. */
function dmsProp(ctx, c) {
  const r = 16, cx = c.x, cy = c.y, z0 = 15;
  // Four short drops hanging in the gap, in a row across the front.
  let out = "";
  for (const k of [-1.5, -0.5, 0.5, 1.5]) {
    const x = cx + 4 + k * 8, y = cy + 4 - k * 8;
    out += rod(ctx, [x, y, Math.abs(k) > 1 ? 4 : 2], [x, y, 9], { material: M, w: 3.4 });
  }
  for (const z of [z0, z0 + 12, z0 + 24]) out += cylinder(ctx, { cx, cy, z, r, h: 11, material: M });
  out += onFace(ctx, "top", cx, cy, z0 + 35, `<circle r="${r - 5}" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.8 })}/>`);
  return out;
}

/** DataSync: a cloud with a two-way arrow at its lower left: the upper one points right, the lower one left. */
function dataSyncProp(ctx, c) {
  let out = backCloud(ctx, c, { v0: 11, s: 1.05, du: 3 });
  const y = c.y - 2, t = 4, m = "paperwhite";
  out += slab(ctx, { y, t, material: m, pts: arrowPts([c.x - 18, 20], [c.x + 10, 20], 5.5, 15, 10) });
  out += slab(ctx, { y, t, material: m, pts: arrowPts([c.x + 2, 4], [c.x - 27, 4], 5.5, 15, 10) });
  return out;
}

/** Transfer Family: a folder, one arrow pointing down into it and one rising out of its top right. */
function transferProp(ctx, c) {
  const y = c.y - 6, t = 6, x0 = c.x - 26, x1 = c.x + 22;
  // Back sheet with the tab at the top left, front sheet lower and in front.
  const back = [[x0, 0], [x1, 0], [x1, 34], [x0 + 17, 34], [x0 + 14, 39], [x0 + 2, 39], [x0, 37]];
  let out = slab(ctx, { y, t, material: M, pts: back });
  out += slab(ctx, { y: y + t, t: 3, material: M, pts: [[x0 + 4, 0], [x1, 0], [x1, 28], [x0 + 4, 28]] });
  // Down arrow into the folder, up arrow out of its top right.
  const ay = y + t + 3.5;
  out += slab(ctx, { y: ay, t: 4, material: "paperwhite", pts: arrowPts([c.x + 1, 40], [c.x + 1, 8], 7, 17, 11) });
  out += slab(ctx, { y: ay, t: 4, material: "paperwhite", pts: arrowPts([c.x + 17, 20], [c.x + 17, 55], 7, 17, 11) });
  return out;
}

/** Mainframe Modernization: a cloud above a stack of three hexagon layers, the top one outlined. */
function mainframeProp(ctx, c) {
  let out = backCloud(ctx, c, { y: c.y - 22, v0: 24, s: 1.05 });
  const hx = c.x + 2, hy = c.y + 4, R = 20;
  const hex = hexPts(hx, hy, R, 0);
  out += plate(ctx, { z: 0, h: 4, material: M, pts: hex });
  out += plate(ctx, { z: 9, h: 4, material: M, pts: hex });
  out += plate(ctx, { z: 18, h: 5, material: "paperwhite", pts: hex });
  out += onFace(ctx, "top", hx, hy, 23, `<path d="${hexPts(0, 0, R - 6, 0).map(([u, v], i) => `${i ? "L" : "M"}${u.toFixed(2)} ${v.toFixed(2)}`).join("")}Z" ${ctx.paint({ stroke: M + "-right", sw: 2.4 })}/>`);
  return out;
}

/**
 * Transform: the icon's hexagon is a cube outline, so here it is a cube
 * carrying the "}{" chain on its front face, ringed by two turning arrows
 * lying on the ground.
 */
function transformProp(ctx, c) {
  const s = 30, z = 0, R = 26, w = 5;
  const ring = (a0, a1) => {
    const pts = [...arcPts(c.x, c.y, R, a0, a1, 20), ...arcPts(c.x, c.y, R - w, a1, a0, 20)];
    const r = (a, rr) => [c.x + rr * Math.cos((a * Math.PI) / 180), c.y + rr * Math.sin((a * Math.PI) / 180)];
    const head = [r(a1, R + 4), r(a1 + 16, R - w / 2), r(a1, R - w - 4)];
    return smoothPlate(ctx, { z, h: 3, pts: [...pts.slice(0, 21), ...head, ...pts.slice(21)] });
  };
  // Back arrow first, then the cube, then the front arrow.
  let out = ring(150, 290);
  out += cube(ctx, { cx: c.x, cy: c.y, z: 0, s, r: 2.5, material: M });
  const brace = "M3 -12H8V-3L11 0L8 3V12H3";
  const chain = `<g transform="translate(${s / 2} ${s / 2})"><path d="${brace}" ${ctx.paint({ stroke: "paperwhite-top", sw: 3.4, cap: "round" })}/>` +
    `<path d="${brace}" transform="scale(-1 1)" ${ctx.paint({ stroke: "paperwhite-top", sw: 3.4, cap: "round" })}/></g>`;
  out += onFace(ctx, "left", c.x - s / 2, c.y + s / 2, s, chain);
  out += onFace(ctx, "right", c.x + s / 2, c.y + s / 2, s, chain);
  out += ring(-30, 110);
  return out;
}

/** Elastic Disaster Recovery: a cloud struck by a lightning bolt that drops out of its bottom. */
function drsProp(ctx, c) {
  let out = backCloud(ctx, c, { v0: 16, s: 1.1 });
  const g = grid(c, 1.25, 64);
  const bolt = [g(42.5, 33), g(52, 33), g(47.5, 43), g(52, 43), g(38, 63), g(39.5, 49), g(34.5, 49)].map(([u, v]) => [u - 1, v]);
  out += slab(ctx, { y: c.y + 0.5, t: 5, material: "yellow", pts: bolt });
  return out;
}

/** Elastic VMware Service: a cloud, two overlapping frames in its lower half, two arrows rising above them. */
function evsProp(ctx, c) {
  let out = backCloud(ctx, c, { y: c.y - 8, v0: 13, s: 1.08 });
  const frame = (y, u0, v0, s) => {
    let f = slab(ctx, { y, t: 4, material: "paperwhite", pts: [[u0, v0], [u0 + s, v0], [u0 + s, v0 + s], [u0, v0 + s]] });
    f += onFace(ctx, "left", u0 + 4.5, y + 4, v0 + s - 4.5, `<rect width="${s - 9}" height="${s - 9}" rx="1" ${ctx.paint({ fill: M + "-left", stroke: "ink", sw: 0.8 })}/>`);
    return f;
  };
  const up = (u, v0, v1) => slab(ctx, { y: c.y - 2, t: 4, material: "paperwhite", pts: arrowPts([u, v0], [u, v1], 5, 14, 10) });
  out += frame(c.y - 2, c.x - 3, 9, 19);
  out += up(c.x - 9, 22, 48);
  out += up(c.x + 6, 30, 44);
  out += frame(c.y + 2.5, c.x - 16, 0, 19);
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconApplicationMigrationService = svc("application-migration-service", "AWS Application Migration Service (MGN)", "Di chuyển ứng dụng lên AWS", "AWS-Application-Migration-Service", mgnProp, 47);
export const awsIconApplicationDiscoveryService = svc("application-discovery-service", "AWS Application Discovery Service", "Khám phá hạ tầng hiện tại", "AWS-Application-Discovery-Service", discoveryProp, 50);
export const awsIconDatabaseMigrationService = svc("database-migration-service", "AWS Database Migration Service (DMS)", "Di chuyển database", "AWS-Database-Migration-Service", dmsProp, 50);
export const awsIconDataSync = svc("datasync", "AWS DataSync", "Truyền và đồng bộ dữ liệu", "AWS-DataSync", dataSyncProp, 45);
export const awsIconTransferFamily = svc("transfer-family", "AWS Transfer Family", "SFTP, FTPS, FTP được quản lý", "AWS-Transfer-Family", transferProp, 55);
export const awsIconMainframeModernization = svc("mainframe-modernization", "AWS Mainframe Modernization", "Hiện đại hóa mainframe, hạn chế một số hình thức triển khai", "AWS-Mainframe-Modernization", mainframeProp, 58);
export const awsIconTransform = svc("transform", "AWS Transform", "Hiện đại hóa bằng agentic AI", "AWS-Transform", transformProp, 30);
export const awsIconElasticDisasterRecovery = svc("elastic-disaster-recovery", "AWS Elastic Disaster Recovery", "Phục hồi hệ thống sau thảm họa", "AWS-Elastic-Disaster-Recovery", drsProp, 51);
export const awsIconElasticVmwareService = svc("elastic-vmware-service", "Amazon Elastic VMware Service (EVS)", "Chạy VMware Cloud Foundation trên AWS", "Amazon-Elastic-VMware-Service", evsProp, 48);

/** Group 16 in the icon set, catalog order. */
export const ICON_MIGRATION_SERVICES = Object.freeze([
  awsIconApplicationMigrationService, awsIconApplicationDiscoveryService, awsIconDatabaseMigrationService,
  awsIconDataSync, awsIconTransferFamily, awsIconMainframeModernization, awsIconTransform,
  awsIconElasticDisasterRecovery, awsIconElasticVmwareService,
]);
