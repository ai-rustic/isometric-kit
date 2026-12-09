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

/**
 * The F, S and x letter outlines in a u–v plane (v up), 18 high, starting at
 * u = 0: F 9 wide, S 10 wide, a lower-case x 9 wide and 12 high.
 */
function fsxLetterPts() {
  const w = 3.2;
  const F = [[0, 0], [w, 0], [w, 7.6], [7.6, 7.6], [7.6, 10.6], [w, 10.6], [w, 14.8], [9, 14.8], [9, 18], [0, 18]];
  // S: a centre line round two bowls, stacked, turned into a stroke.
  const R = 3.4, top = [5, 18 - w / 2 - R], bot = [5, w / 2 + R], line = [];
  for (let k = 0; k <= 14; k++) { const a = ((20 + (250 * k) / 14) * Math.PI) / 180; line.push([top[0] + R * Math.cos(a), top[1] + R * Math.sin(a)]); }
  for (let k = 1; k <= 14; k++) { const a = ((90 - (250 * k) / 14) * Math.PI) / 180; line.push([bot[0] + R * Math.cos(a), bot[1] + R * Math.sin(a)]); }
  const S = strokePts(line, w).map(([u, v]) => [u + 11.5, v]);
  const X = [[0, 0], [3.4, 0], [4.5, 3.6], [5.6, 0], [9, 0], [6.3, 6], [9, 12], [5.6, 12], [4.5, 8.4], [3.4, 12], [0, 12], [2.7, 6]].map(([u, v]) => [u + 24.5, v]);
  return [F, S, X];
}

/**
 * The shared FSx sign: a standing board in the group colour with raised
 * paperwhite F, S and x on its front, and free space at the lower right for
 * the service's own symbol. `glyph(u, y, v)` draws that symbol on the front
 * face: u = left edge of the free space, y = front face, v = bottom.
 */
function fsxSign(ctx, c, glyph) {
  const x = c.x - 27, y = c.y - 5, w = 54, d = 6, h = 30;
  let out = roundedBox(ctx, { x, y, z: 0, w, d, h, r: 2, material: M });
  const u0 = x + 3.5, v0 = 7;
  for (const pts of fsxLetterPts()) out += slab(ctx, { y: y + d, t: 2, material: "paperwhite", smooth: pts.length > 20, pts: pts.map(([u, v]) => [u0 + u, v0 + v]) });
  out += glyph(u0 + 36, y + d, 4);
  return out;
}

/* ---------- props ---------- */

/** S3: a bucket with its bail and rivet. */
const s3Prop = (ctx, c) => bucket(ctx, { cx: c.x, cy: c.y, r0: 15, r1: 21, h: 32 });

/** S3 Glacier: the bucket set back, a big snowflake standing at its front right. */
function glacierProp(ctx, c) {
  let out = bucket(ctx, { cx: c.x - 9, cy: c.y - 9, r0: 13, r1: 18.5, h: 30 });
  out += slab(ctx, { y: c.y + 12, t: 3.5, material: "paperwhite", pts: armsPts(c.x + 14, 12, 12, 4.4) });
  return out;
}

/** Outward arrows lying on the ground along the four axes; returns [back, front]. */
function outArrows(ctx, { cx, cy, near, far, material = M }) {
  const A = (a, b) => plate(ctx, { z: 0, h: 3, material, pts: arrowPts(a, b, 6, 15, 9) });
  return [
    A([cx - near, cy], [cx - far, cy]) + A([cx, cy - near], [cx, cy - far]),
    A([cx + near, cy], [cx + far, cy]) + A([cx, cy + near], [cx, cy + far]),
  ];
}

/** EBS: a single volume (cylinder) with four arrows pointing out to the corners. */
function ebsProp(ctx, c) {
  const [back, front] = outArrows(ctx, { cx: c.x, cy: c.y, near: 14, far: 28 });
  return back + cylinder(ctx, { cx: c.x, cy: c.y, z: 0, r: 11, h: 30, material: M }) + front;
}

/** EFS: a cloud holding a folder, four arrows pointing out to its corners. */
function efsProp(ctx, c) {
  const y = c.y - 3, cz = 25;
  const arrow = (du, dv) => slab(ctx, { y: y + 1, t: 4.5, material: M, pts: arrowPts([c.x + du * 15, cz + dv * 13], [c.x + du * 27, cz + dv * 24], 5.5, 13.5, 8.5) });
  // Back arrows (upper ones) first, the cloud, then the lower ones.
  let out = arrow(-1, 1) + arrow(1, 1);
  out += slab(ctx, { y, t: 7, material: M, smooth: true, pts: cloudPts(c.x - 2, 10, 0.88) });
  const folder = [[-10.5, 15], [10.5, 15], [10.5, 29], [0.5, 29], [-1.5, 32], [-10.5, 32]];
  out += slab(ctx, { y: y + 7, t: 2.5, material: "paperwhite", pts: folder.map(([u, v]) => [c.x - 1 + u, v]) });
  out += arrow(-1, -1) + arrow(1, -1);
  return out;
}

/** FSx for Windows File Server: the FSx sign with a laptop at the lower right. */
const fsxWindowsProp = (ctx, c) => fsxSign(ctx, c, (u, y, v) => {
  let out = slab(ctx, { y, t: 2.5, material: "paperwhite", pts: [[u + 1, v + 4], [u + 14, v + 4], [u + 14, v + 14], [u + 1, v + 14]] });
  out += onFace(ctx, "left", u + 3, y + 2.5, v + 12, `<rect width="9" height="6" rx="0.6" ${ctx.paint({ fill: M + "-right", stroke: "ink", sw: 0.8 })}/>`);
  out += slab(ctx, { y, t: 3.5, material: "paperwhite", pts: [[u - 1, v], [u + 16, v], [u + 16, v + 2.6], [u - 1, v + 2.6]] });
  return out;
});

/** FSx for Lustre: the FSx sign with a half-round gauge and needle. */
const fsxLustreProp = (ctx, c) => fsxSign(ctx, c, (u, y, v) => {
  const cu = u + 8, R = 9.5, r = 6;
  let out = slab(ctx, { y, t: 2.5, material: "paperwhite", smooth: true, pts: [...arcPts(cu, v, R, 180, 0, 18), ...arcPts(cu, v, r, 0, 180, 14)] });
  // The needle from the hub up to the right, and the hub.
  const a = (48 * Math.PI) / 180, nu = Math.sin(a) * 1.5, nv = -Math.cos(a) * 1.5;
  out += slab(ctx, { y: y + 1.5, t: 2, material: "yellow", pts: [[cu + nu, v + 1.5 + nv], [cu + 9 * Math.cos(a), v + 1.5 + 9 * Math.sin(a)], [cu - nu, v + 1.5 - nv]] });
  out += slab(ctx, { y: y + 1.5, t: 2, material: "yellow", smooth: true, pts: arcPts(cu, v + 1.5, 2.4, 0, 360, 12).slice(0, -1) });
  return out;
});

/** FSx for NetApp ONTAP: the FSx sign with a cloud carrying an N. */
const fsxOntapProp = (ctx, c) => fsxSign(ctx, c, (u, y, v) => {
  let out = slab(ctx, { y, t: 2.5, material: "paperwhite", smooth: true, pts: cloudPts(u + 7.5, v, 0.36) });
  const N = [[0, 0], [2.2, 0], [2.2, 4.6], [5.3, 0], [7.5, 0], [7.5, 9], [5.3, 9], [5.3, 4.4], [2.2, 9], [0, 9]];
  out += slab(ctx, { y: y + 2.5, t: 1.2, material: M, pts: N.map(([a, b]) => [u + 4.2 + a * 0.9, v + 1.2 + b * 0.9]) });
  return out;
});

/** FSx for OpenZFS: the FSx sign with a small z and two bars beside it. */
const fsxOpenZfsProp = (ctx, c) => fsxSign(ctx, c, (u, y, v) => {
  const Z = [[0, 0], [8.5, 0], [8.5, 2.6], [3.8, 2.6], [8.5, 8.4], [8.5, 11], [0, 11], [0, 8.4], [4.7, 8.4], [0, 2.6]];
  let out = slab(ctx, { y, t: 2.5, material: "paperwhite", pts: Z.map(([a, b]) => [u + a, v + b]) });
  out += slab(ctx, { y, t: 2.5, material: "paperwhite", pts: [[u + 10.5, v + 6], [u + 16.5, v + 6], [u + 16.5, v + 8.4], [u + 10.5, v + 8.4]] });
  out += slab(ctx, { y, t: 2.5, material: "paperwhite", pts: [[u + 10.5, v + 1.5], [u + 16.5, v + 1.5], [u + 16.5, v + 3.9], [u + 10.5, v + 3.9]] });
  return out;
});

/** File Cache: a wide folder with a rocket on its front, flames below it. */
function fileCacheProp(ctx, c) {
  const P = (pts, du = 0) => pts.map(([u, v]) => [c.x + u + du, v]);
  let out = slab(ctx, { y: c.y - 9, t: 4, material: M, pts: P([[-25, 0], [25, 0], [25, 36], [-4, 36], [-8, 41], [-25, 41]]) });
  out += slab(ctx, { y: c.y - 5, t: 3, material: "paperwhite", pts: P([[-25, 0], [25, 0], [27, 32], [-23, 32]]) });
  // The rocket, nose up, with fins; three flame bars under it.
  const rocket = [[0, 30], [3.2, 27], [4.6, 22], [4.6, 16], [9, 11], [9, 8], [4.6, 10], [-4.6, 10], [-9, 8], [-9, 11], [-4.6, 16], [-4.6, 22], [-3.2, 27]];
  out += slab(ctx, { y: c.y - 2, t: 3, material: M, pts: P(rocket, 1) });
  out += onFace(ctx, "left", c.x + 1, c.y + 1, 22, `<circle r="2.2" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.9 })}/>`);
  for (const [du, len] of [[-4, 5], [0, 7.5], [4, 5]]) {
    out += slab(ctx, { y: c.y - 2, t: 2.5, material: M, pts: P([[-1.3, 8.5 - len], [1.3, 8.5 - len], [1.3, 8.5], [-1.3, 8.5]], du + 1) });
  }
  return out;
}

/** Storage Gateway: a cloud with an arched doorway standing in front of it. */
function gatewayProp(ctx, c) {
  let out = slab(ctx, { y: c.y - 11, t: 6, material: M, smooth: true, pts: cloudPts(c.x, 18, 1.0) });
  const Ro = 13, Ri = 7.5, v = 23;
  const arch = [[-Ro, 0], [-Ri, 0], [-Ri, v], ...arcPts(0, v, Ri, 180, 0, 16).slice(1, -1), [Ri, v], [Ri, 0], [Ro, 0], [Ro, v], ...arcPts(0, v, Ro, 0, 180, 20).slice(1, -1), [-Ro, v]];
  out += slab(ctx, { y: c.y - 3, t: 6, material: "paperwhite", smooth: true, pts: arch.map(([a, b]) => [c.x + a, b]) });
  return out;
}

/** Backup: five nodes on a pentagon lying on the ground, a round arrow standing in the middle. */
function backupProp(ctx, c) {
  const R = 24, zn = 5;
  // Pentagon corners on the ground; one corner points to the front (+x +y).
  const nodes = [0, 1, 2, 3, 4].map((k) => {
    const a = ((45 + k * 72) * Math.PI) / 180;
    return [c.x + R * Math.cos(a), c.y + R * Math.sin(a), zn];
  });
  const depth = (p) => p[0] + p[1];
  const edges = nodes.map((p, k) => [p, nodes[(k + 1) % 5]]);
  const ring = () => {
    const cz = 16, r1 = 15, r0 = 9, a0 = 75, a1 = 345, y = c.y - 2;
    let o = slab(ctx, { y, t: 4, material: "paperwhite", smooth: true, pts: [...arcPts(c.x, cz, r1, a0, a1, 26), ...arcPts(c.x, cz, r0, a1, a0, 26)] });
    const t = (a0 * Math.PI) / 180, m = (r0 + r1) / 2, ux = Math.cos(t), uz = Math.sin(t);
    const hx = c.x + m * ux - 0.5 * uz, hz = cz + m * uz + 0.5 * ux;
    // The head points along the ring into its gap (clockwise).
    o += slab(ctx, { y, t: 4, material: "paperwhite", pts: [[hx + 7.5 * ux, hz + 7.5 * uz], [hx + 10 * uz, hz - 10 * ux], [hx - 7.5 * ux, hz - 7.5 * uz]] });
    return o;
  };
  const parts = [
    ...edges.map(([a, b]) => ({ d: (depth(a) + depth(b)) / 2 - 0.1, f: () => rod(ctx, a, b, { material: M, w: 3.4 }) })),
    ...nodes.map((p) => ({ d: depth(p), f: () => ball(ctx, p, 5.5, M) })),
    { d: depth([c.x, c.y]) + 1, f: ring },
  ].sort((p, q) => p.d - q.d);
  return parts.map((p) => p.f()).join("");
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

/** Data Transfer Terminal: a cloud with two arrows going up, a big map pin below it. */
function dataTransferTerminalProp(ctx, c) {
  const y = c.y - 6;
  let out = slab(ctx, { y, t: 6, material: M, smooth: true, pts: cloudPts(c.x, 18, 0.95) });
  for (const du of [-4, 6]) out += slab(ctx, { y: y + 6, t: 3, material: "paperwhite", pts: arrowPts([c.x + du, 26], [c.x + du, 46], 4, 10, 7) });
  // The pin: a circle drawn to a point at the ground, in front of the cloud.
  const v = 15, r = 10, px = c.x + 6, py = c.y + 3;
  out += slab(ctx, { y: py, t: 5, material: "yellow", smooth: true, pts: [[px, 0], ...arcPts(px, v, r, -40, 220, 26)] });
  out += onFace(ctx, "left", px, py + 5, v, `<circle r="4" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 1 })}/>`);
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconS3 = svc("s3", "Amazon S3", "Object storage", "Amazon-Simple-Storage-Service", s3Prop, 32);
export const awsIconS3Glacier = svc("s3-glacier", "Amazon S3 Glacier", "Lưu trữ dữ liệu dài hạn", "Amazon-Simple-Storage-Service-Glacier", glacierProp, 30);
export const awsIconEbs = svc("ebs", "Amazon EBS", "Block storage", "Amazon-Elastic-Block-Store", ebsProp, 30);
export const awsIconEfs = svc("efs", "Amazon EFS", "File storage co giãn", "Amazon-EFS", efsProp, 49);
export const awsIconFsxWindows = svc("fsx-windows", "Amazon FSx for Windows File Server", "File storage cho Windows", "Amazon-FSx-for-WFS", fsxWindowsProp, 30);
export const awsIconFsxLustre = svc("fsx-lustre", "Amazon FSx for Lustre", "File system hiệu năng cao", "Amazon-FSx-for-Lustre", fsxLustreProp, 30);
export const awsIconFsxOntap = svc("fsx-ontap", "Amazon FSx for NetApp ONTAP", "File storage NetApp", "Amazon-FSx-for-NetApp-ONTAP", fsxOntapProp, 30);
export const awsIconFsxOpenZfs = svc("fsx-openzfs", "Amazon FSx for OpenZFS", "File storage OpenZFS", "Amazon-FSx-for-OpenZFS", fsxOpenZfsProp, 30);
export const awsIconFileCache = svc("file-cache", "Amazon File Cache", "Bộ nhớ đệm file hiệu năng cao", "Amazon-File-Cache", fileCacheProp, 41);
export const awsIconStorageGateway = svc("storage-gateway", "AWS Storage Gateway", "Kết nối lưu trữ on-premises và cloud", "AWS-Storage-Gateway", gatewayProp, 52);
export const awsIconBackup = svc("backup", "AWS Backup", "Sao lưu tập trung", "AWS-Backup", backupProp, 32);
export const awsIconSnowballEdge = svc("snowball-edge", "AWS Snowball Edge", "Thiết bị truyền tải và xử lý dữ liệu", "AWS-Snowball-Edge", snowballProp, 32);
export const awsIconDataTransferTerminal = svc("data-transfer-terminal", "AWS Data Transfer Terminal", "Truyền dữ liệu vật lý tốc độ cao", "AWS-Data-Transfer-Terminal", dataTransferTerminalProp, 50);

/** Group 3 in the icon set, catalog order. */
export const ICON_STORAGE_SERVICES = Object.freeze([
  awsIconS3, awsIconS3Glacier, awsIconEbs, awsIconEfs, awsIconFsxWindows, awsIconFsxLustre, awsIconFsxOntap,
  awsIconFsxOpenZfs, awsIconFileCache, awsIconStorageGateway, awsIconBackup, awsIconSnowballEdge, awsIconDataTransferTerminal,
]);
