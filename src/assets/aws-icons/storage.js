/**
 * Icon set · Group 3 · Storage – Lưu trữ (13 items with their own icon,
 * COMP-939).
 *
 * Each prop redraws the main shape of the official service icon as solids
 * (COMP-939 option A). The four FSx icons share the "FSx" letters, built as
 * standing blocks; each adds its own small symbol on the right.
 * Props draw around c = the centre of the footprint on the ground; keep
 * them inside ±28.
 */

import { roundedBox, cylinder, onFace, slab, plate, arrowPts, rod, ball, gear, cloudPts, arcPts } from "./parts.js";
import { iconService } from "./define.js";

const group = "storage";
const M = "aws-storage";

/* ---------- shared pieces ---------- */

// Screen half-axes of a ground circle of radius 1.
const KX = Math.sqrt(1.5), KY = Math.SQRT1_2;
const f2 = (n) => n.toFixed(2);

/**
 * An open bucket: a cone frustum, wider at the top, dark inside. With
 * `handle`, a bail hangs from the left rim across the front to a rivet.
 */
function bucket(ctx, { cx, cy, r0, r1, h, material = M, handle = true }) {
  const [bx, by] = ctx.P(cx, cy, 0), [tx, ty] = ctx.P(cx, cy, h);
  const ax = r0 * KX, ay = r0 * KY, Ax = r1 * KX, Ay = r1 * KY;
  const body = `M${f2(tx - Ax)} ${f2(ty)}L${f2(bx - ax)} ${f2(by)}A${f2(ax)} ${f2(ay)} 0 0 0 ${f2(bx + ax)} ${f2(by)}` +
    `L${f2(tx + Ax)} ${f2(ty)}A${f2(Ax)} ${f2(Ay)} 0 0 1 ${f2(tx - Ax)} ${f2(ty)}Z`;
  const right = `M${f2(tx)} ${f2(ty + Ay)}L${f2(bx)} ${f2(by + ay)}A${f2(ax)} ${f2(ay)} 0 0 0 ${f2(bx + ax)} ${f2(by)}` +
    `L${f2(tx + Ax)} ${f2(ty)}A${f2(Ax)} ${f2(Ay)} 0 0 1 ${f2(tx)} ${f2(ty + Ay)}Z`;
  let out = `<ellipse cx="${f2(tx)}" cy="${f2(ty)}" rx="${f2(Ax)}" ry="${f2(Ay)}" ${ctx.paint({ fill: `${material}-right`, stroke: "ink" })}/>`;
  // The lit back wall inside the rim.
  out += `<path d="M${f2(tx - Ax * 0.92)} ${f2(ty + Ay * 0.1)}A${f2(Ax)} ${f2(Ay)} 0 0 1 ${f2(tx + Ax * 0.92)} ${f2(ty + Ay * 0.1)}` +
    `A${f2(Ax * 0.95)} ${f2(Ay * 0.6)} 0 0 0 ${f2(tx - Ax * 0.92)} ${f2(ty + Ay * 0.1)}Z" ${ctx.paint({ fill: `${material}-left`, opacity: 0.7 })}/>`;
  out += `<path d="${body}" ${ctx.paint({ fill: `${material}-left` })}/>`;
  out += `<path d="${right}" ${ctx.paint({ fill: `${material}-right`, stroke: `${material}-right`, sw: 0.6 })}/>`;
  out += `<path d="${body}" ${ctx.paint({ stroke: "ink" })}/>`;
  if (!handle) return out;
  const at = (a, z, grow = 0) => {
    const r = r0 + ((r1 - r0) * z) / h + grow, t = (a * Math.PI) / 180;
    return [cx + r * Math.cos(t), cy + r * Math.sin(t), z];
  };
  const pts = [];
  for (let k = 0; k <= 24; k++) {
    const t = k / 24;
    pts.push(ctx.P(...at(132 - 112 * t, h * (0.97 - 0.42 * Math.sin(Math.PI * t * 0.75)), 0.4)));
  }
  const d = "M" + pts.map((p) => `${f2(p[0])} ${f2(p[1])}`).join("L");
  out += `<path d="${d}" ${ctx.paint({ stroke: "ink", sw: 4.2 })}/>` + `<path d="${d}" ${ctx.paint({ stroke: "paperwhite-top", sw: 2.2 })}/>`;
  out += ball(ctx, at(20, h * 0.66, 1), 2.6, "paperwhite");
  return out;
}

/** Polygon around a polyline, `w` wide: turns a centre line into a stroke shape. */
function strokePts(line, w) {
  const L = [], R = [];
  for (let i = 0; i < line.length; i++) {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1;
    const nx = (-dy / n) * (w / 2), ny = (dx / n) * (w / 2);
    L.push([line[i][0] + nx, line[i][1] + ny]);
    R.push([line[i][0] - nx, line[i][1] - ny]);
  }
  return [...L, ...R.reverse()];
}

/** A star of `n` thin arms in a 2D plane (snowflake, asterisk). */
function armsPts(cu, cv, R, w, n = 6, rot = 90) {
  const pts = [], hw = w / 2, inner = hw / Math.sin(Math.PI / n);
  for (let k = 0; k < n; k++) {
    const a = ((rot + (k * 360) / n) * Math.PI) / 180, b = a + Math.PI / n;
    const ux = Math.cos(a), uy = Math.sin(a);
    pts.push([cu + ux * R + uy * hw, cv + uy * R - ux * hw], [cu + ux * R - uy * hw, cv + uy * R + ux * hw]);
    pts.push([cu + Math.cos(b) * inner, cv + Math.sin(b) * inner]);
  }
  return pts;
}

/** The letters F, S and x as three standing blocks, 18 high, starting at u0. */
function fsxLetters(ctx, { u0, y, t = 3.5, material = M }) {
  const F = [[0, 0], [3.6, 0], [3.6, 7.4], [9, 7.4], [9, 10.6], [3.6, 10.6], [3.6, 14.6], [10, 14.6], [10, 18], [0, 18]];
  // S: a centre line round two bowls, stacked.
  const w = 3.4, R = 3.65, top = [5.5, 18 - w / 2 - R], bot = [5.5, w / 2 + R], line = [];
  for (let k = 0; k <= 14; k++) { const a = ((25 + (245 * k) / 14) * Math.PI) / 180; line.push([top[0] + R * Math.cos(a), top[1] + R * Math.sin(a)]); }
  for (let k = 1; k <= 14; k++) { const a = ((90 - (245 * k) / 14) * Math.PI) / 180; line.push([bot[0] + R * Math.cos(a), bot[1] + R * Math.sin(a)]); }
  const S = strokePts(line, w).map(([u, v]) => [u + 13.5, v]);
  const X = [[0, 0], [3.6, 0], [5, 3.3], [6.4, 0], [10, 0], [6.9, 5.5], [10, 11], [6.4, 11], [5, 7.7], [3.6, 11], [0, 11], [3.1, 5.5]].map(([u, v]) => [u + 28, v]);
  return [F, S, X].map((p) => slab(ctx, { y, t, material, pts: p.map(([u, v]) => [u0 + u, v]) })).join("");
}

/** The FSx block row used by the four FSx icons: letters at the back left. */
const fsxBase = (ctx, c) => fsxLetters(ctx, { u0: c.x - 28, y: c.y - 10 });

/* ---------- props ---------- */

/** S3: a bucket with its bail and rivet. */
const s3Prop = (ctx, c) => bucket(ctx, { cx: c.x, cy: c.y, r0: 15, r1: 21, h: 32 });

/** S3 Glacier: the bucket with a snowflake standing at its front right. */
function glacierProp(ctx, c) {
  let out = bucket(ctx, { cx: c.x - 5, cy: c.y - 5, r0: 14, r1: 19.5, h: 30 });
  out += slab(ctx, { y: c.y + 14, t: 3, material: "blue", pts: armsPts(c.x + 14, 13, 13, 3.6) });
  return out;
}

/** Outward arrows lying on the ground along the four axes; returns [back, front]. */
function outArrows(ctx, { cx, cy, near, far, material = M }) {
  const A = (a, b) => plate(ctx, { z: 0, h: 2.5, material, pts: arrowPts(a, b, 4.5, 11, 7) });
  return [
    A([cx - near, cy], [cx - far, cy]) + A([cx, cy - near], [cx, cy - far]),
    A([cx + near, cy], [cx + far, cy]) + A([cx, cy + near], [cx, cy + far]),
  ];
}

/** EBS: a single volume (cylinder) with four arrows pointing out to the corners. */
function ebsProp(ctx, c) {
  const [back, front] = outArrows(ctx, { cx: c.x, cy: c.y, near: 15, far: 28 });
  return back + cylinder(ctx, { cx: c.x, cy: c.y, z: 0, r: 10, h: 26, material: M }) + front;
}

/** EFS: a cloud holding a folder, four arrows pointing out to its corners. */
function efsProp(ctx, c) {
  const y = c.y - 3, cz = 22;
  let out = slab(ctx, { y, t: 6, material: M, smooth: true, pts: cloudPts(c.x, 9, 0.8) });
  for (const [du, dv] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    const a = [c.x + du * 13, cz + dv * 13], b = [c.x + du * 24, cz + dv * 24];
    out += slab(ctx, { y: y + 1.5, t: 3, material: M, pts: arrowPts(a, b, 4.2, 11, 7.5) });
  }
  const folder = [[-9, 13], [9, 13], [9, 24], [0, 24], [-2, 26.5], [-9, 26.5]];
  out += slab(ctx, { y: y + 6, t: 2.5, material: "paperwhite", pts: folder.map(([u, v]) => [c.x + u, v]) });
  return out;
}

/** FSx for Windows File Server: the FSx letters and a laptop. */
function fsxWindowsProp(ctx, c) {
  let out = fsxBase(ctx, c);
  const x = c.x + 11, y = c.y - 2;
  out += roundedBox(ctx, { x, y, z: 0, w: 16, d: 2.5, h: 12, r: 0.8, material: "paperwhite" });
  out += onFace(ctx, "left", x, y + 2.5, 12, `<rect x="2" y="2" width="12" height="8" rx="0.8" ${ctx.paint({ fill: M + "-right", stroke: "ink", sw: 0.8 })}/>`);
  out += roundedBox(ctx, { x: x - 1, y: y + 3, z: 0, w: 18, d: 10, h: 2, r: 1, material: "paperwhite" });
  return out;
}

/** FSx for Lustre: the FSx letters and a dashed gauge dial with its needle. */
function fsxLustreProp(ctx, c) {
  let out = fsxBase(ctx, c);
  const u = c.x + 19, y = c.y - 2, t = 3, R = 9.5;
  // A half-round dial standing on its flat edge.
  out += slab(ctx, { y, t, material: "paperwhite", smooth: true, pts: arcPts(u, 0, R, 0, 180, 20) });
  const seg = (a0, a1, r) => {
    const p = (a) => [r * Math.cos((a * Math.PI) / 180), -r * Math.sin((a * Math.PI) / 180)].map(f2).join(" ");
    return `M${p(a0)}A${r} ${r} 0 0 0 ${p(a1)}`;
  };
  const dial = [[8, 52], [64, 116], [128, 172]].map(([a0, a1]) => seg(a0, a1, R - 2.6)).join("");
  out += onFace(ctx, "left", u, y + t, 0,
    `<path d="${dial}" ${ctx.paint({ stroke: M + "-right", sw: 2.6, cap: "butt" })}/>` +
    `<path d="M0 0L5 -5.5" ${ctx.paint({ stroke: "ink", sw: 1.8 })}/>` +
    `<circle r="1.6" ${ctx.paint({ fill: "yellow-top", stroke: "ink", sw: 0.8 })}/>`);
  return out;
}

/** FSx for NetApp ONTAP: the FSx letters and a small cloud with an N. */
function fsxOntapProp(ctx, c) {
  let out = fsxBase(ctx, c);
  const u = c.x + 19, y = c.y - 2;
  out += slab(ctx, { y, t: 4, material: M, smooth: true, pts: cloudPts(u, 0, 0.42) });
  const N = [[0, 0], [2.6, 0], [2.6, 6], [6.4, 0], [9, 0], [9, 10], [6.4, 10], [6.4, 4], [2.6, 10], [0, 10]];
  out += slab(ctx, { y: y + 4, t: 1.8, material: "paperwhite", pts: N.map(([a, b]) => [u - 4.5 + a * 0.9, 1.5 + b * 0.9]) });
  return out;
}

/** FSx for OpenZFS: the FSx letters, a small z and two bars. */
function fsxOpenZfsProp(ctx, c) {
  let out = fsxBase(ctx, c);
  const u = c.x + 11, y = c.y - 2;
  const Z = [[0, 0], [10, 0], [10, 3], [4.4, 3], [10, 9], [10, 12], [0, 12], [0, 9], [5.6, 9], [0, 3]];
  out += slab(ctx, { y, t: 4, material: M, pts: Z.map(([a, b]) => [u + a, b]) });
  out += roundedBox(ctx, { x: u + 12, y, z: 6.5, w: 7, d: 4, h: 2.6, r: 0.6, material: "paperwhite" });
  out += roundedBox(ctx, { x: u + 12, y, z: 1.5, w: 9, d: 4, h: 2.6, r: 0.6, material: "paperwhite" });
  return out;
}

/** File Cache: an open folder with a rocket on its front, flames below. */
function fileCacheProp(ctx, c) {
  const P = (pts, du = 0) => pts.map(([u, v]) => [c.x + u + du, v]);
  let out = slab(ctx, { y: c.y - 8, t: 3, material: M, pts: P([[-22, 0], [20, 0], [20, 36], [-4, 36], [-7, 41], [-22, 41]]) });
  out += slab(ctx, { y: c.y - 5, t: 3, material: "paperwhite", pts: P([[-22, 0], [20, 0], [23, 31], [-19, 31]]) });
  const rocket = [[0, 34], [3.5, 28], [3.5, 18], [7.5, 13], [7.5, 10], [3.5, 12], [-3.5, 12], [-7.5, 10], [-7.5, 13], [-3.5, 18], [-3.5, 28]];
  out += slab(ctx, { y: c.y - 2, t: 3, material: M, pts: P(rocket) });
  for (const [du, top] of [[-3.5, 8.5], [0, 9.5], [3.5, 8.5]]) {
    out += slab(ctx, { y: c.y - 2, t: 2, material: "yellow", pts: P([[-0.8, top - 6], [0.8, top - 6], [0.8, top], [-0.8, top]], du) });
  }
  return out;
}

/** Storage Gateway: a cloud with an arched tunnel running down from it. */
function gatewayProp(ctx, c) {
  let out = slab(ctx, { y: c.y - 12, t: 6, material: M, smooth: true, pts: cloudPts(c.x, 16, 1.0) });
  const Ro = 12, Ri = 7, v = 24;
  const arch = [[-Ro, 0], [-Ri, 0], [-Ri, v], ...arcPts(0, v, Ri, 180, 0, 14).slice(1, -1), [Ri, v], [Ri, 0], [Ro, 0], [Ro, v], ...arcPts(0, v, Ro, 0, 180, 18).slice(1, -1), [-Ro, v]];
  out += slab(ctx, { y: c.y - 4, t: 16, material: "paperwhite", pts: arch.map(([a, b]) => [c.x + a, b]) });
  return out;
}

/** Backup: five nodes on a pentagon, a round arrow in the middle. */
function backupProp(ctx, c) {
  const y = c.y, cz = 25, R = 21;
  const nodes = [0, 1, 2, 3, 4].map((k) => {
    const a = ((90 + k * 72) * Math.PI) / 180;
    return [c.x + R * Math.cos(a), y, cz + R * Math.sin(a)];
  });
  let out = "";
  for (let k = 0; k < 5; k++) out += rod(ctx, nodes[k], nodes[(k + 1) % 5], { material: "stone" });
  // The round arrow: an open ring and a head at its end.
  const r1 = 12, r0 = 8;
  out += slab(ctx, { y: y + 1, t: 4, material: "paperwhite", pts: [...arcPts(c.x, cz, r1, 60, 330, 22), ...arcPts(c.x, cz, r0, 330, 60, 22)] });
  const t = (60 * Math.PI) / 180, m = (r0 + r1) / 2;
  const hx = c.x + m * Math.cos(t), hz = cz + m * Math.sin(t);
  out += slab(ctx, { y: y + 1, t: 4, material: "paperwhite", pts: [[hx - 6 * Math.cos(t), hz - 6 * Math.sin(t)], [hx + 6 * Math.cos(t), hz + 6 * Math.sin(t)], [hx - 5 * Math.sin(t) - 1, hz + 5 * Math.cos(t) - 1]] });
  for (const p of nodes) out += ball(ctx, p, 5.5, M);
  return out;
}

/** Snowball Edge: a rugged case with a carry handle, a screen and a gear. */
function snowballProp(ctx, c) {
  const x = c.x - 22, y = c.y - 16, w = 40, d = 26, h = 24;
  let out = roundedBox(ctx, { x, y, z: 0, w, d, h, r: 3, material: M });
  out += onFace(ctx, "left", x, y + d, h, `<rect x="5" y="5" width="${w - 10}" height="${h - 10}" rx="2" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 1 })}/>`);
  // Handle: two posts and a bar along the top.
  out += roundedBox(ctx, { x: x + 6, y: y + 10, z: h, w: 3, d: 6, h: 5, r: 0.8, material: "metal" });
  out += roundedBox(ctx, { x: x + w - 9, y: y + 10, z: h, w: 3, d: 6, h: 5, r: 0.8, material: "metal" });
  out += roundedBox(ctx, { x: x + 6, y: y + 10, z: h + 5, w: w - 12, d: 6, h: 2.5, r: 1.2, material: "metal" });
  out += gear(ctx, { cx: c.x + 16, y: y + d, cz: 11, r: 10.5, t: 4, teeth: 8, material: "paperwhite" });
  return out;
}

/** Data Transfer Terminal: a cloud with two arrows going up, a map pin below. */
function dataTransferTerminalProp(ctx, c) {
  const y = c.y - 8;
  let out = slab(ctx, { y, t: 6, material: M, smooth: true, pts: cloudPts(c.x, 16, 0.95) });
  for (const du of [-3, 5]) out += slab(ctx, { y: y + 6, t: 2.5, material: "paperwhite", pts: arrowPts([c.x + du, 27], [c.x + du, 43], 3.4, 8.5, 6) });
  // The pin: a circle drawn to a point at the ground.
  const v = 13, r = 8.5, py = c.y + 2;
  out += slab(ctx, { y: py, t: 5, material: "yellow", smooth: true, pts: [[c.x, 0], ...arcPts(c.x, v, r, -38, 218, 24)] });
  out += onFace(ctx, "left", c.x, py + 5, v, `<circle r="3.4" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 1 })}/>`);
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconS3 = svc("s3", "Amazon S3", "Object storage", "Amazon-Simple-Storage-Service", s3Prop, 32);
export const awsIconS3Glacier = svc("s3-glacier", "Amazon S3 Glacier", "Lưu trữ dữ liệu dài hạn", "Amazon-Simple-Storage-Service-Glacier", glacierProp, 30);
export const awsIconEbs = svc("ebs", "Amazon EBS", "Block storage", "Amazon-Elastic-Block-Store", ebsProp, 26);
export const awsIconEfs = svc("efs", "Amazon EFS", "File storage co giãn", "Amazon-EFS", efsProp, 46);
export const awsIconFsxWindows = svc("fsx-windows", "Amazon FSx for Windows File Server", "File storage cho Windows", "Amazon-FSx-for-WFS", fsxWindowsProp, 18);
export const awsIconFsxLustre = svc("fsx-lustre", "Amazon FSx for Lustre", "File system hiệu năng cao", "Amazon-FSx-for-Lustre", fsxLustreProp, 18);
export const awsIconFsxOntap = svc("fsx-ontap", "Amazon FSx for NetApp ONTAP", "File storage NetApp", "Amazon-FSx-for-NetApp-ONTAP", fsxOntapProp, 18);
export const awsIconFsxOpenZfs = svc("fsx-openzfs", "Amazon FSx for OpenZFS", "File storage OpenZFS", "Amazon-FSx-for-OpenZFS", fsxOpenZfsProp, 18);
export const awsIconFileCache = svc("file-cache", "Amazon File Cache", "Bộ nhớ đệm file hiệu năng cao", "Amazon-File-Cache", fileCacheProp, 41);
export const awsIconStorageGateway = svc("storage-gateway", "AWS Storage Gateway", "Kết nối lưu trữ on-premises và cloud", "AWS-Storage-Gateway", gatewayProp, 50);
export const awsIconBackup = svc("backup", "AWS Backup", "Sao lưu tập trung", "AWS-Backup", backupProp, 51);
export const awsIconSnowballEdge = svc("snowball-edge", "AWS Snowball Edge", "Thiết bị truyền tải và xử lý dữ liệu", "AWS-Snowball-Edge", snowballProp, 32);
export const awsIconDataTransferTerminal = svc("data-transfer-terminal", "AWS Data Transfer Terminal", "Truyền dữ liệu vật lý tốc độ cao", "AWS-Data-Transfer-Terminal", dataTransferTerminalProp, 48);

/** Group 3 in the icon set, catalog order. */
export const ICON_STORAGE_SERVICES = Object.freeze([
  awsIconS3, awsIconS3Glacier, awsIconEbs, awsIconEfs, awsIconFsxWindows, awsIconFsxLustre, awsIconFsxOntap,
  awsIconFsxOpenZfs, awsIconFileCache, awsIconStorageGateway, awsIconBackup, awsIconSnowballEdge, awsIconDataTransferTerminal,
]);
