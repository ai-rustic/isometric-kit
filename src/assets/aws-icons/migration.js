/**
 * Icon set · Group 16 · Migration & Modernization – Di chuyển và hiện đại
 * hóa (9 items with their own icon, COMP-939).
 *
 * Each prop redraws the main shape of the official service icon as solids
 * (COMP-939 option A). Many icons of this group put a symbol in front of a
 * cloud; here the cloud stands at the back and the symbol stands in front.
 * Props draw around c = the centre of the footprint; keep them inside ±28.
 */

import { roundedBox, cylinder, onFace, slab, plate, arrowPts, rod, cloudPts, arcPts } from "./parts.js";
import { iconService } from "./define.js";

const group = "migration";
const M = "aws-migration";

/* ---------- shared pieces ---------- */

/** The cloud standing at the back of the footprint. */
const backCloud = (ctx, c, { y = c.y - 12, v0 = 16, s = 1.05, t = 6, material = M } = {}) =>
  slab(ctx, { y, t, material, smooth: true, pts: cloudPts(c.x, v0, s) });

/** Hexagon outline (pointy top) in a 2D plane. */
const hexPts = (cu, cv, r, rot = 90) => arcPts(cu, cv, r, rot, rot + 360, 6).slice(0, 6);

/**
 * A band that follows a pointy-top hexagon between radii ri and ro, from
 * angle a0 to a1 (degrees), as an outline in a 2D plane.
 */
function hexBandPts(cu, cv, ro, ri, a0, a1) {
  const at = (R, a) => {
    const d = ((a % 60) + 60) % 60, off = d <= 30 ? d : d - 60;
    const r = (R * Math.cos(Math.PI / 6)) / Math.cos((off * Math.PI) / 180);
    return [cu + r * Math.cos((a * Math.PI) / 180), cv + r * Math.sin((a * Math.PI) / 180)];
  };
  const angles = [];
  for (let a = a0; a < a1; a += 3) angles.push(a);
  for (let k = Math.ceil((a0 - 30) / 60); 30 + 60 * k < a1; k++) angles.push(30 + 60 * k);
  angles.push(a1);
  angles.sort((p, q) => p - q);
  return [...angles.map((a) => at(ro, a)), ...angles.reverse().map((a) => at(ri, a))];
}

/* ---------- props ---------- */

/** Application Migration Service: a cloud with two arrows rising up and to the right. */
function mgnProp(ctx, c) {
  let out = backCloud(ctx, c, { v0: 18 });
  const y = c.y + 2;
  out += slab(ctx, { y, t: 4, material: "paperwhite", pts: arrowPts([c.x - 22, 2], [c.x - 2, 30], 5, 13, 9) });
  out += slab(ctx, { y: y + 5, t: 4, material: "paperwhite", pts: arrowPts([c.x - 8, 2], [c.x + 14, 34], 5, 13, 9) });
  return out;
}

/** Application Discovery Service: a magnifying glass over a page of lines, above an open tray. */
function discoveryProp(ctx, c) {
  const cu = c.x - 4, cz = 30, Ro = 17, Ri = 12.5, y = c.y - 2, t = 5;
  // The open tray under the lens.
  let out = roundedBox(ctx, { x: c.x - 18, y: c.y - 10, z: 0, w: 22, d: 18, h: 8, r: 1.5, material: "paperwhite" });
  out += onFace(ctx, "top", c.x - 15, c.y - 7, 8, `<rect width="16" height="12" rx="1" ${ctx.paint({ fill: M + "-right" })}/>`);
  // The lens: a white disc with text lines, behind the ring.
  out += slab(ctx, { y: y + 1, t: 2, material: "paperwhite", smooth: true, pts: arcPts(cu, cz, Ri + 0.5, 0, 360, 28).slice(0, -1) });
  const lines = [[-7, 5], [-7, 5], [-7, 3], [-7, 5]].map(([u, w], k) =>
    `<path d="M${Ro - 7} ${Ro - 6 + k * 4}h${w + 5}" ${ctx.paint({ stroke: M + "-right", sw: 1.8 })}/>`).join("");
  out += onFace(ctx, "left", cu - Ro, y + 3, cz + Ro, lines);
  // The ring, its seam hidden under the handle.
  out += slab(ctx, { y, t, material: M, smooth: true, pts: [...arcPts(cu, cz, Ro, -45, 315, 40), ...arcPts(cu, cz, Ri, 315, -45, 36)] });
  // The handle, running down and to the right.
  const a = [cu + (Ro - 1) * Math.SQRT1_2, cz - (Ro - 1) * Math.SQRT1_2];
  out += slab(ctx, { y: y - 0.5, t: t + 1, material: M, pts: arrowPts(a, [c.x + 24, 3], 6.5, 6.5, 0.01) });
  return out;
}

/** Database Migration Service: a database stack lifted off the ground, drips falling under it. */
function dmsProp(ctx, c) {
  const r = 15, cx = c.x, cy = c.y;
  let out = "";
  for (const a of [200, 250, 290, 340, 20, 70, 110, 160]) {
    const p = [cx + (r - 4) * Math.cos((a * Math.PI) / 180), cy + (r - 4) * Math.sin((a * Math.PI) / 180)];
    const tall = a % 40 === 30 || a === 70 || a === 250;
    out += rod(ctx, [p[0], p[1], tall ? 0 : 3], [p[0], p[1], 9], { material: M, w: 2.6 });
  }
  for (const z of [12, 24.5, 37]) {
    out += cylinder(ctx, { cx, cy, z, r, h: 10.5, material: M });
  }
  out += onFace(ctx, "top", cx, cy, 47.5, `<circle r="${r - 5}" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.8 })}/>`);
  return out;
}

/** DataSync: a cloud with two arrows in front, one solid going right and one dashed coming back. */
function dataSyncProp(ctx, c) {
  let out = backCloud(ctx, c, { v0: 14 });
  const y = c.y + 2, t = 4;
  // Solid arrow pointing right (+x), above.
  out += slab(ctx, { y, t, material: "paperwhite", pts: arrowPts([c.x - 20, 25], [c.x + 18, 25], 5, 13, 9) });
  // Dashed arrow pointing left (−x), below: head plus three dashes.
  out += slab(ctx, { y, t, material: "paperwhite", pts: arrowPts([c.x - 12, 10], [c.x - 24, 10], 5, 13, 9) });
  for (const u of [-10, -2, 6]) out += slab(ctx, { y, t, material: "paperwhite", pts: [[c.x + u, 7.5], [c.x + u + 5, 7.5], [c.x + u + 5, 12.5], [c.x + u, 12.5]] });
  return out;
}

/** Transfer Family: a folder with one arrow going in and one coming out of its top. */
function transferProp(ctx, c) {
  const y = c.y - 6, t = 6, x0 = c.x - 22, x1 = c.x + 18;
  const folder = [[x0, 0], [x1, 0], [x1, 32], [x0 + 17, 32], [x0 + 14, 36], [x0 + 2, 36], [x0, 34]];
  let out = slab(ctx, { y, t, material: M, pts: folder });
  out += onFace(ctx, "left", x0 + 3, y + t, 28, `<rect width="${x1 - x0 - 6}" height="25" rx="1" ${ctx.paint({ fill: M + "-right", stroke: "ink", sw: 0.8 })}/>`);
  // Down arrow into the folder, up arrow out of it.
  out += slab(ctx, { y: y + t + 1, t: 4, material: "paperwhite", pts: arrowPts([c.x + 2, 50], [c.x + 2, 10], 5, 13, 9) });
  out += slab(ctx, { y: y + t + 1, t: 4, material: "yellow", pts: arrowPts([c.x + 14, 16], [c.x + 14, 54], 5, 13, 9) });
  return out;
}

/** Mainframe Modernization: a cloud behind a stack of three hexagon layers. */
function mainframeProp(ctx, c) {
  let out = backCloud(ctx, c, { y: c.y - 20, v0: 20, s: 1 });
  const hx = c.x + 2, hy = c.y + 6, R = 17;
  const hex = hexPts(hx, hy, R, 0);
  out += plate(ctx, { z: 0, h: 4, material: M, pts: hex });
  out += plate(ctx, { z: 8, h: 4, material: M, pts: hex });
  out += plate(ctx, { z: 16, h: 4, material: "paperwhite", pts: hex });
  return out;
}

/** Transform: a hexagon frame of two turning arrows around a pair of braces. */
function transformProp(ctx, c) {
  const cu = c.x, cz = 27, Ro = 26, Ri = 21, y = c.y - 3, t = 5;
  const head = (a) => {
    const r = (A, R) => [cu + R * Math.cos((A * Math.PI) / 180), cz + R * Math.sin((A * Math.PI) / 180)];
    return [r(a, Ro * 0.87 + 4), r(a + 16, (Ro + Ri) * 0.42), r(a, Ri * 0.87 - 4)];
  };
  let out = slab(ctx, { y, t, material: M, smooth: true, pts: hexBandPts(cu, cz, Ro, Ri, 100, 255) });
  out += slab(ctx, { y, t, material: M, smooth: true, pts: hexBandPts(cu, cz, Ro, Ri, 280, 435) });
  out += slab(ctx, { y, t, material: M, pts: head(255) });
  out += slab(ctx, { y, t, material: M, pts: head(435) });
  // The braces: "}{" back to back, standing in the middle.
  const brace = [[2, 13], [8, 13], [8, 3], [11, 0], [8, -3], [8, -13], [2, -13], [2, -9], [4.5, -9], [4.5, -1.5], [7, 0], [4.5, 1.5], [4.5, 9], [2, 9]];
  for (const s of [-1, 1]) {
    const pts = brace.map(([u, v]) => [cu + s * (u - 13), cz + v]);
    out += slab(ctx, { y: y + 0.5, t: 4, material: "paperwhite", pts: s < 0 ? pts : pts.reverse() });
  }
  return out;
}

/** Elastic Disaster Recovery: a cloud struck by a lightning bolt that reaches the ground. */
function drsProp(ctx, c) {
  let out = backCloud(ctx, c, { v0: 18 });
  const b = (u, v) => [c.x + u, v];
  out += slab(ctx, { y: c.y + 2, t: 4, material: "yellow", pts: [b(4, 44), b(-9, 20), b(0, 20), b(-6, 0), b(11, 28), b(2, 28), b(10, 44)] });
  return out;
}

/** Elastic VMware Service: a cloud, two linked boxes in front and two arrows rising from them. */
function evsProp(ctx, c) {
  let out = backCloud(ctx, c, { y: c.y - 16, v0: 16 });
  const up = (x, y, z0, z1) => slab(ctx, { y, t: 3, material: "paperwhite", pts: arrowPts([x, z0], [x, z1], 3.5, 10, 7) });
  out += roundedBox(ctx, { x: c.x - 2, y: c.y - 6, z: 0, w: 16, d: 14, h: 18, r: 1.5, material: "paperwhite" });
  out += up(c.x + 6, c.y + 1, 18, 44);
  out += roundedBox(ctx, { x: c.x - 16, y: c.y + 4, z: 0, w: 16, d: 14, h: 13, r: 1.5, material: M });
  out += onFace(ctx, "left", c.x - 16, c.y + 18, 13, `<path d="M4 13V6M8 13V9M12 13V6" ${ctx.paint({ stroke: "paperwhite-top", sw: 1.6 })}/>`);
  out += up(c.x - 9, c.y + 10, 13, 36);
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconApplicationMigrationService = svc("application-migration-service", "AWS Application Migration Service (MGN)", "Di chuyển ứng dụng lên AWS", "AWS-Application-Migration-Service", mgnProp, 54);
export const awsIconApplicationDiscoveryService = svc("application-discovery-service", "AWS Application Discovery Service", "Khám phá hạ tầng hiện tại", "AWS-Application-Discovery-Service", discoveryProp, 47);
export const awsIconDatabaseMigrationService = svc("database-migration-service", "AWS Database Migration Service (DMS)", "Di chuyển database", "AWS-Database-Migration-Service", dmsProp, 48);
export const awsIconDataSync = svc("datasync", "AWS DataSync", "Truyền và đồng bộ dữ liệu", "AWS-DataSync", dataSyncProp, 50);
export const awsIconTransferFamily = svc("transfer-family", "AWS Transfer Family", "SFTP, FTPS, FTP được quản lý", "AWS-Transfer-Family", transferProp, 54);
export const awsIconMainframeModernization = svc("mainframe-modernization", "AWS Mainframe Modernization", "Hiện đại hóa mainframe, hạn chế một số hình thức triển khai", "AWS-Mainframe-Modernization", mainframeProp, 54);
export const awsIconTransform = svc("transform", "AWS Transform", "Hiện đại hóa bằng agentic AI", "AWS-Transform", transformProp, 53);
export const awsIconElasticDisasterRecovery = svc("elastic-disaster-recovery", "AWS Elastic Disaster Recovery", "Phục hồi hệ thống sau thảm họa", "AWS-Elastic-Disaster-Recovery", drsProp, 54);
export const awsIconElasticVmwareService = svc("elastic-vmware-service", "Amazon Elastic VMware Service (EVS)", "Chạy VMware Cloud Foundation trên AWS", "Amazon-Elastic-VMware-Service", evsProp, 52);

/** Group 16 in the icon set, catalog order. */
export const ICON_MIGRATION_SERVICES = Object.freeze([
  awsIconApplicationMigrationService, awsIconApplicationDiscoveryService, awsIconDatabaseMigrationService,
  awsIconDataSync, awsIconTransferFamily, awsIconMainframeModernization, awsIconTransform,
  awsIconElasticDisasterRecovery, awsIconElasticVmwareService,
]);
