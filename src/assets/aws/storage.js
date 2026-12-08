/**
 * Group 3 · Storage – Lưu trữ dữ liệu (18 items).
 *
 * Built after the Compute template (`compute.js`):
 *   1. one `service()` per catalog item, each with its own prop drawing
 *   2. `reference()` for a service drawn in an earlier group (none here: no
 *      Storage item is listed in Compute or Containers)
 *   3. the group list `STORAGE_SERVICES`, in catalog order
 * Motifs: a pail is S3 (objects in a bucket), a file folder is a file system
 * (EFS, FSx, File Cache), a hard drive is an EBS volume, a small building is
 * "your own site" (shared with Containers).
 * Props draw around c = the centre of the footprint; keep them inside ±28.
 */

import { polyPath, openPath } from "../../core/context.js";
import { roundedBox, cylinder, sphere, onFace, polyhedron } from "../../core/shapes.js";
import { service } from "./service.js";
import { server, slab, building } from "./props.js";

const group = "storage";
const DEG = Math.PI / 180;

/* ---------- shared pieces ---------- */

/** Points of an arc in the ground plane, angles in degrees. */
function ring(cx, cy, r, a0, a1, n = 16) {
  const out = [];
  for (let k = 0; k <= n; k++) {
    const a = (a0 + ((a1 - a0) * k) / n) * DEG;
    out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return out;
}

/**
 * A pail: a cylinder wider at the top (r1) than at the bottom (r0), open,
 * with a band under the rim. Draw what it holds after it, then its handle.
 */
function pail(ctx, { cx, cy, z, r0, r1, h, material = "red", inside = "charcoal" }) {
  const z1 = z + h;
  const at = (pts, zz) => pts.map((p) => ctx.P(p[0], p[1], zz));
  const wall = (a0, a1) => polyPath(at(ring(cx, cy, r1, a0, a1), z1).concat(at(ring(cx, cy, r0, a1, a0), z)));
  const rb = r1 - ((r1 - r0) * 3.5) / h;
  let out = `<path d="${wall(-45, 45)}" ${ctx.paint({ fill: `${material}-right`, stroke: `${material}-right`, sw: 0.6 })}/>`;
  out += `<path d="${wall(45, 135)}" ${ctx.paint({ fill: `${material}-left`, stroke: `${material}-left`, sw: 0.6 })}/>`;
  out += `<path d="${openPath(at(ring(cx, cy, rb, 135, -45, 36), z1 - 3.5))}" ${ctx.paint({ stroke: "ink", sw: 0.9, opacity: 0.55 })}/>`;
  out += `<path d="${openPath([ctx.P(...ring(cx, cy, r1, 135, 135, 1)[0], z1), ...at(ring(cx, cy, r0, 135, -45, 36), z), ctx.P(...ring(cx, cy, r1, -45, -45, 1)[0], z1)])}" ${ctx.paint({ stroke: "ink" })}/>`;
  out += onFace(ctx, "top", cx, cy, z1,
    `<circle r="${r1}" ${ctx.paint({ fill: `${material}-top`, stroke: "ink" })}/>` +
    `<circle r="${r1 - 2}" ${ctx.paint({ fill: `${inside}-left`, stroke: "ink", sw: 0.8 })}/>`);
  return out;
}

/** The handle of a pail: an arc over the opening, across the screen. */
function pailHandle(ctx, { cx, cy, z, r, hh, material = "charcoal" }) {
  const pts = [];
  for (let k = 0; k <= 20; k++) {
    const t = (k / 20) * Math.PI, u = r * Math.cos(t) * Math.SQRT1_2;
    pts.push(ctx.P(cx + u, cy - u, z + hh * Math.sin(t)));
  }
  const d = openPath(pts);
  return `<path d="${d}" ${ctx.paint({ stroke: "ink", sw: 3.2 })}/><path d="${d}" ${ctx.paint({ stroke: `${material}-top`, sw: 1.6 })}/>`;
}

/**
 * An upright file folder seen from the front: the back with its tab, a sheet
 * of paper, the front cover. It stands in the x–z plane from y to y + 5.
 */
function folder(ctx, { x, y, z, w, h, material = "yellow", paper = true }) {
  const tw = Math.min(14, w * 0.42);
  let out = slab(ctx, { y, t: 2, material, pts: [[x, z], [x + w, z], [x + w, z + h], [x + tw, z + h], [x + tw - 2.5, z + h + 3.5], [x, z + h + 3.5]] });
  if (paper) out += slab(ctx, { y: y + 2, t: 1, material: "paperwhite", pts: [[x + 2.5, z + 2], [x + w - 2.5, z + 2], [x + w - 2.5, z + h + 1], [x + 2.5, z + h + 1]] });
  out += slab(ctx, { y: y + (paper ? 3 : 2), t: 1.6, material, pts: [[x, z], [x + w, z], [x + w, z + h - 3.5], [x, z + h - 3.5]] });
  return out;
}

/** A hard drive lying flat: a platter and an arm seen on its top. */
function drive(ctx, { x, y, z, w, d, h, material = "charcoal" }) {
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 2, material });
  const pr = Math.min(w, d) * 0.36, px = w * 0.42, py = d / 2;
  out += onFace(ctx, "top", x, y, z + h,
    `<circle cx="${px}" cy="${py}" r="${pr}" ${ctx.paint({ fill: "metal-top", stroke: "ink", sw: 0.8 })}/>` +
    `<circle cx="${px}" cy="${py}" r="${pr * 0.62}" ${ctx.paint({ stroke: "ink", sw: 0.6, opacity: 0.35 })}/>` +
    `<circle cx="${px}" cy="${py}" r="${pr * 0.2}" ${ctx.paint({ fill: "panel-left", stroke: "ink", sw: 0.6 })}/>` +
    `<path d="M${w - 4} ${d - 4}L${px + pr * 0.35} ${py + pr * 0.2}" ${ctx.paint({ stroke: "yellow-top", sw: 1.8 })}/>` +
    `<circle cx="${w - 4}" cy="${d - 4}" r="1.8" ${ctx.paint({ fill: "yellow-top", stroke: "ink", sw: 0.6 })}/>`);
  out += onFace(ctx, "left", x, y + d, z + h, `<circle cx="${w - 4}" cy="${h / 2}" r="1.2" ${ctx.paint({ fill: "green-top", stroke: "ink", sw: 0.5 })}/>`);
  return out;
}

/** A loop of arrows lying on the ground: something that comes round again. */
function loopArrow(ctx, { cx, cy, z, r, from = 200, to = 520, color = "green-left", sw = 2.6 }) {
  const pts = ring(0, 0, r, from, to, 40);
  const a = to * DEG, e = [r * Math.cos(a), r * Math.sin(a)];
  const tan = [-Math.sin(a), Math.cos(a)], nrm = [Math.cos(a), Math.sin(a)];
  const tip = [e[0] + tan[0] * 4, e[1] + tan[1] * 4];
  const head = [[e[0] + nrm[0] * 3.5, e[1] + nrm[1] * 3.5], tip, [e[0] - nrm[0] * 3.5, e[1] - nrm[1] * 3.5]];
  return onFace(ctx, "top", cx, cy, z,
    `<path d="M${pts.map((p) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join("L")}" ${ctx.paint({ stroke: color, sw })}/>` +
    `<path d="M${head.map((p) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join("L")}Z" ${ctx.paint({ fill: color, stroke: color, sw: 1 })}/>`);
}

/* ---------- props ---------- */

function s3Prop(ctx, c) {
  const z = c.z, h = 30;
  // A pail of objects.
  let out = pail(ctx, { cx: c.x, cy: c.y, z, r0: 16, r1: 21, h, material: "red" });
  out += roundedBox(ctx, { x: c.x - 13, y: c.y - 11, z: z + h - 6, w: 11, d: 11, h: 11, r: 1.5, material: "blue" });
  out += sphere(ctx, { cx: c.x + 7, cy: c.y - 6, cz: z + h + 2, r: 6, fill: "yellow-top" });
  out += roundedBox(ctx, { x: c.x - 4, y: c.y + 2, z: z + h - 6, w: 10, d: 10, h: 9, r: 1.5, material: "green" });
  out += pailHandle(ctx, { cx: c.x, cy: c.y, z: z + h, r: 21, hh: 20 });
  return out;
}

/** An ice block: a pale box with a shine on its two visible sides. */
function ice(ctx, { x, y, z, w, d, h }) {
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 2.5, material: "blue" });
  const shine = (len) => `<path d="M3 ${h - 4}L${Math.min(len, h - 4)} 3" ${ctx.paint({ stroke: "paperwhite-top", sw: 1.6, opacity: 0.85 })}/>` +
    `<path d="M8 ${h - 3}L${Math.min(len, h - 3) + 3} 6" ${ctx.paint({ stroke: "paperwhite-top", sw: 1, opacity: 0.6 })}/>`;
  out += onFace(ctx, "left", x, y + d, z + h, shine(w * 0.5));
  out += onFace(ctx, "right", x + w, y + d, z + h, shine(d * 0.5));
  return out;
}

function glacierProp(ctx, c) {
  const z = c.z;
  // A pail kept frozen in a stack of ice, a snowflake on the front block.
  let out = ice(ctx, { x: c.x - 26, y: c.y - 24, z, w: 30, d: 26, h: 18 });
  out += pail(ctx, { cx: c.x - 11, cy: c.y - 11, z: z + 18, r0: 7, r1: 9, h: 11, material: "red" });
  out += pailHandle(ctx, { cx: c.x - 11, cy: c.y - 11, z: z + 29, r: 9, hh: 8 });
  out += ice(ctx, { x: c.x, y: c.y + 2, z, w: 26, d: 24, h: 22 });
  let flake = "";
  for (let k = 0; k < 3; k++) {
    const a = k * 60 * DEG, dx = 7 * Math.cos(a), dz = 7 * Math.sin(a);
    flake += `<path d="M${(-dx).toFixed(2)} ${(-dz).toFixed(2)}L${dx.toFixed(2)} ${dz.toFixed(2)}" ${ctx.paint({ stroke: "paperwhite-top", sw: 1.8 })}/>`;
  }
  out += onFace(ctx, "left", c.x, c.y + 26, z + 22, `<g transform="translate(13 11)">${flake}<circle r="1.6" ${ctx.paint({ fill: "paperwhite-top" })}/></g>`);
  return out;
}

function s3ExpressProp(ctx, c) {
  const z = c.z;
  // One pad (one zone) and a pail on it, speed lines trailing behind.
  let out = cylinder(ctx, { cx: c.x, cy: c.y, z, r: 26, h: 4, material: "yellow" });
  out += onFace(ctx, "top", c.x, c.y, z + 4,
    [[-20, 4, 10], [-22, 10, 13], [-17, 16, 9]].map(([u, v, l]) => `<path d="M${u} ${v}h${l}" ${ctx.paint({ stroke: "orange-left", sw: 2.2 })}/>`).join(""));
  out += pail(ctx, { cx: c.x + 4, cy: c.y - 4, z: z + 4, r0: 12, r1: 16, h: 22, material: "purple" });
  out += pailHandle(ctx, { cx: c.x + 4, cy: c.y - 4, z: z + 26, r: 16, hh: 14 });
  return out;
}

function s3TablesProp(ctx, c) {
  const z = c.z;
  // A small pail behind two stacked tables of rows and columns.
  let out = pail(ctx, { cx: c.x + 14, cy: c.y - 15, z, r0: 8, r1: 11, h: 16, material: "red" });
  out += pailHandle(ctx, { cx: c.x + 14, cy: c.y - 15, z: z + 16, r: 11, hh: 10 });
  const x = c.x - 27, y = c.y - 6, w = 40, d = 32;
  out += roundedBox(ctx, { x: x + 2, y: y + 2, z, w, d, h: 4, r: 1.5, material: "teal" });
  out += roundedBox(ctx, { x, y, z: z + 4, w, d, h: 4, r: 1.5, material: "paperwhite" });
  let grid = `<rect x="0" y="0" width="${w}" height="7" rx="1.5" ${ctx.paint({ fill: "purple-top", stroke: "ink", sw: 0.6 })}/>`;
  for (let i = 1; i < 4; i++) grid += `<path d="M${(i * w) / 4} 0V${d}" ${ctx.paint({ stroke: "ink", sw: 0.6, opacity: 0.5 })}/>`;
  for (let j = 0; j < 4; j++) grid += `<path d="M0 ${7 + j * 6.25}H${w}" ${ctx.paint({ stroke: "ink", sw: 0.6, opacity: 0.5 })}/>`;
  out += onFace(ctx, "top", x, y, z + 8, grid);
  return out;
}

function s3VectorsProp(ctx, c) {
  const z = c.z, h = 20, top = z + h - 2;
  // A pail with arrows pointing out of it, each ending in a point.
  let out = pail(ctx, { cx: c.x, cy: c.y, z, r0: 14, r1: 18, h, material: "teal" });
  const rods = [[[-12, -16, 48], "red"], [[16, -8, 42], "yellow"], [[-20, 8, 36], "green"]];
  for (const [[u, v, tz], m] of rods) {
    const a = ctx.P(c.x + u * 0.15, c.y + v * 0.15, top), b = ctx.P(c.x + u, c.y + v, z + tz);
    out += `<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" ${ctx.paint({ stroke: "ink", sw: 3 })}/><path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" ${ctx.paint({ stroke: `${m}-left`, sw: 1.6 })}/>`;
    out += sphere(ctx, { cx: c.x + u, cy: c.y + v, cz: z + tz, r: 3.6, fill: `${m}-top` });
  }
  return out;
}

function ebsProp(ctx, c) {
  const z = c.z;
  // A server, and a drive plugged into it by a cable.
  let out = server(ctx, { x: c.x - 27, y: c.y - 27, z, w: 20, d: 18, h: 30, bays: 3 });
  out += onFace(ctx, "top", c.x, c.y, z, `<path d="M-14 -9C-12 -2 -6 2 2 4" ${ctx.paint({ stroke: "ink", sw: 3 })}/><path d="M-14 -9C-12 -2 -6 2 2 4" ${ctx.paint({ stroke: "orange-top", sw: 1.6 })}/>`);
  out += drive(ctx, { x: c.x - 8, y: c.y, z, w: 34, d: 26, h: 9 });
  return out;
}

function efsProp(ctx, c) {
  const z = c.z;
  // Folders in a row, each bigger than the last, and an arrow that stretches both ways.
  let out = folder(ctx, { x: c.x - 27, y: c.y - 8, z, w: 12, h: 12, material: "yellow" });
  out += folder(ctx, { x: c.x - 13, y: c.y - 8, z, w: 16, h: 20, material: "yellow" });
  out += folder(ctx, { x: c.x + 5, y: c.y - 8, z, w: 22, h: 28, material: "yellow" });
  out += onFace(ctx, "top", c.x, c.y + 14, z,
    `<path d="M-22 0H22" ${ctx.paint({ stroke: "green-left", sw: 2.4 })}/>` +
    `<path d="M-18 -4L-24 0-18 4M18 -4L24 0 18 4" ${ctx.paint({ stroke: "green-left", sw: 2.4 })}/>`);
  return out;
}

function fsxWindowsProp(ctx, c) {
  const z = c.z;
  // A window with four panes on a stand, a folder in front of it.
  const x = c.x - 26, y = c.y - 14, w = 30, h = 32, zb = z + 6;
  let out = roundedBox(ctx, { x: x + 4, y: y - 4, z, w: w - 8, d: 10, h: 6, r: 2, material: "charcoal" });
  out += slab(ctx, { y, t: 3, material: "blue", pts: [[x, zb], [x + w, zb], [x + w, zb + h], [x, zb + h]] });
  const pw = (w - 7) / 2, ph = (h - 7) / 2;
  let panes = "";
  for (const u of [2.5, 4.5 + pw]) for (const v of [2.5, 4.5 + ph]) panes += `<rect x="${u}" y="${v}" width="${pw}" height="${ph}" rx="1" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.7 })}/>`;
  panes += `<path d="M5 ${ph - 2}L${pw - 2} 5" ${ctx.paint({ stroke: "blue-top", sw: 1.4 })}/>`;
  out += onFace(ctx, "left", x, y + 3, zb + h, panes);
  out += folder(ctx, { x: c.x - 2, y: c.y + 8, z, w: 28, h: 22, material: "yellow" });
  return out;
}

function fsxLustreProp(ctx, c) {
  const z = c.z;
  // A folder, and a cut gem shining on a pedestal: lustre.
  let out = folder(ctx, { x: c.x - 27, y: c.y - 16, z, w: 24, h: 26, material: "yellow" });
  const gx = c.x + 12, gy = c.y + 8;
  out += cylinder(ctx, { cx: gx, cy: gy, z, r: 10, h: 10, material: "charcoal" });
  const zc = z + 10 + 13, r = 11, up = 11, down = 13;
  const T = [gx, gy, zc + up], B = [gx, gy, zc - down];
  const eq = [0, 90, 180, 270].map((a) => [gx + r * Math.cos((a + 45) * DEG), gy + r * Math.sin((a + 45) * DEG), zc]);
  const faces = [];
  for (let k = 0; k < 4; k++) {
    const p = eq[k], q = eq[(k + 1) % 4];
    faces.push({ pts: [p, q, T], material: "teal" }, { pts: [q, p, B], material: "teal" });
  }
  out += polyhedron(ctx, { faces });
  const star = (sx, sy, s) => `<path d="M${sx} ${sy - s}L${sx + s * 0.25} ${sy - s * 0.25} ${sx + s} ${sy} ${sx + s * 0.25} ${sy + s * 0.25} ${sx} ${sy + s} ${sx - s * 0.25} ${sy + s * 0.25} ${sx - s} ${sy} ${sx - s * 0.25} ${sy - s * 0.25}Z" ${ctx.paint({ fill: "yellow-top", stroke: "ink", sw: 0.6 })}/>`;
  const [ax, ay] = ctx.P(gx, gy, zc + up);
  out += star(ax + 12, ay + 2, 4.5) + star(ax - 13, ay + 10, 3);
  return out;
}

function fsxOntapProp(ctx, c) {
  const z = c.z;
  // Two disk shelves, rows of drive slots on the front, a folder on top.
  const x = c.x - 24, y = c.y - 14, w = 48, d = 28, h = 12;
  let out = "";
  for (let i = 0; i < 2; i++) {
    const zz = z + i * h;
    out += roundedBox(ctx, { x, y, z: zz, w, d, h, r: 1.5, material: i ? "metal" : "charcoal" });
    let slots = "";
    for (let k = 0; k < 8; k++) {
      slots += `<rect x="${2.5 + k * 5.5}" y="2" width="4.5" height="${h - 4}" rx="0.8" ${ctx.paint({ fill: i ? "metal-right" : "panel-left", stroke: "ink", sw: 0.6 })}/>`;
      slots += `<circle cx="${4.75 + k * 5.5}" cy="${h - 4}" r="0.9" ${ctx.paint({ fill: k % 4 === 3 ? "yellow-top" : "green-top" })}/>`;
    }
    out += onFace(ctx, "left", x, y + d, zz + h, slots);
  }
  out += folder(ctx, { x: c.x - 12, y: c.y - 6, z: z + 2 * h, w: 22, h: 14, material: "blue" });
  return out;
}

function fsxOpenZfsProp(ctx, c) {
  const z = c.z;
  // A round pool of water, a folder standing in it.
  let out = cylinder(ctx, { cx: c.x, cy: c.y, z, r: 26, h: 8, material: "stone" });
  out += onFace(ctx, "top", c.x, c.y, z + 8,
    `<circle r="22" ${ctx.paint({ fill: "blue-top", stroke: "ink", sw: 0.8 })}/>` +
    `<circle r="15" ${ctx.paint({ stroke: "paperwhite-top", sw: 1, opacity: 0.8 })}/>` +
    `<circle r="8" ${ctx.paint({ stroke: "paperwhite-top", sw: 1, opacity: 0.8 })}/>`);
  out += folder(ctx, { x: c.x - 13, y: c.y - 3, z: z + 8, w: 26, h: 24, material: "orange" });
  return out;
}

function fileCacheProp(ctx, c) {
  const z = c.z;
  // A folder kept close on a memory stick.
  let out = folder(ctx, { x: c.x - 22, y: c.y - 18, z, w: 26, h: 28, material: "yellow" });
  const x = c.x - 26, y = c.y + 6, w = 52, h = 16;
  out += slab(ctx, { y, t: 2, material: "green", pts: [[x, z + 3], [x + w, z + 3], [x + w, z + 3 + h], [x, z + 3 + h]] });
  let face = "";
  for (let k = 0; k < 4; k++) face += `<rect x="${3 + k * 12.5}" y="3" width="9" height="8" rx="0.8" ${ctx.paint({ fill: "charcoal-top", stroke: "ink", sw: 0.6 })}/>`;
  for (let k = 0; k < 16; k++) face += `<rect x="${2.5 + k * 3.05}" y="${h - 3}" width="1.8" height="2.6" ${ctx.paint({ fill: "yellow-top", stroke: "ink", sw: 0.4 })}/>`;
  out += onFace(ctx, "left", x, y + 2, z + 3 + h, face);
  // Two small feet keep it upright.
  for (const u of [6, w - 14]) out += roundedBox(ctx, { x: x + u, y: y - 3, z, w: 8, d: 8, h: 3, r: 1.5, material: "charcoal" });
  return out;
}

function storageGatewayProp(ctx, c) {
  const z = c.z;
  // Your own building, a gate, and a pail on the far side.
  let out = onFace(ctx, "top", c.x, c.y, z, `<path d="M-8 -12V14" ${ctx.paint({ stroke: "ink", sw: 1.4, dash: "3 2.5", opacity: 0.7 })}/>`);
  out += building(ctx, { x: c.x - 27, y: c.y - 27, z, w: 24, d: 18, h: 20, roof: "blue" });
  for (const u of [-4, 16]) out += roundedBox(ctx, { x: c.x + u, y: c.y - 3, z, w: 4, d: 5, h: 24, r: 1, material: "orange" });
  out += roundedBox(ctx, { x: c.x - 6, y: c.y - 4, z: z + 24, w: 28, d: 7, h: 5, r: 1.5, material: "orange" });
  out += pail(ctx, { cx: c.x - 6, cy: c.y + 18, z, r0: 7, r1: 9.5, h: 13, material: "red" });
  out += pailHandle(ctx, { cx: c.x - 6, cy: c.y + 18, z: z + 13, r: 9.5, hh: 8 });
  return out;
}

/** A tape cartridge: a flat case with two reels on top. */
function tape(ctx, { x, y, z, material = "charcoal" }) {
  const w = 30, d = 22, h = 6;
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 1.5, material });
  out += onFace(ctx, "top", x, y, z + h,
    [9, 21].map((u) => `<circle cx="${u}" cy="${d / 2}" r="5.5" ${ctx.paint({ fill: "metal-top", stroke: "ink", sw: 0.7 })}/><circle cx="${u}" cy="${d / 2}" r="1.8" ${ctx.paint({ fill: "panel-left", stroke: "ink", sw: 0.5 })}/>`).join(""));
  out += onFace(ctx, "left", x, y + d, z + h, `<rect x="4" y="1.5" width="${w - 8}" height="3" rx="0.6" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.5 })}/>`);
  return out;
}

function backupProp(ctx, c) {
  const z = c.z;
  // A stack of backup tapes inside a loop arrow.
  let out = loopArrow(ctx, { cx: c.x, cy: c.y, z, r: 25 });
  out += tape(ctx, { x: c.x - 16, y: c.y - 12, z });
  out += tape(ctx, { x: c.x - 14, y: c.y - 10, z: z + 6, material: "blue" });
  out += tape(ctx, { x: c.x - 17, y: c.y - 13, z: z + 12 });
  return out;
}

function dlmProp(ctx, c) {
  const z = c.z;
  // A desk calendar and a camera: snapshots taken on a schedule.
  const x = c.x - 26, y = c.y - 22, w = 30, d = 10, h = 32;
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 1.5, material: "paperwhite" });
  let cal = `<rect x="0" y="0" width="${w}" height="8" ${ctx.paint({ fill: "red-top", stroke: "ink", sw: 0.6 })}/>`;
  for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) {
    const on = r === 1 && k === 2;
    cal += `<rect x="${3 + k * 6.5}" y="${11 + r * 6.6}" width="4.6" height="4.6" rx="0.6" ${ctx.paint({ fill: on ? "orange-top" : "stone-left", stroke: "ink", sw: 0.5 })}/>`;
  }
  out += onFace(ctx, "left", x, y + d, z + h, cal);
  for (const u of [7, 23]) out += cylinder(ctx, { cx: x + u, cy: y + d / 2, z: z + h, r: 1.6, h: 4, material: "charcoal" });
  // The camera.
  const cx0 = c.x - 2, cy0 = c.y + 4, cw = 28, cd = 18, ch = 16;
  out += roundedBox(ctx, { x: cx0 + 4, y: cy0 + 4, z: z + ch, w: 9, d: 8, h: 4, r: 1.5, material: "charcoal" });
  out += roundedBox(ctx, { x: cx0, y: cy0, z, w: cw, d: cd, h: ch, r: 2.5, material: "charcoal" });
  out += cylinder(ctx, { cx: cx0 + cw - 5, cy: cy0 + 4, z: z + ch, r: 2, h: 2, material: "red" });
  out += onFace(ctx, "left", cx0, cy0 + cd, z + ch,
    `<circle cx="${cw / 2}" cy="${ch / 2}" r="6.5" ${ctx.paint({ fill: "metal-top", stroke: "ink", sw: 0.8 })}/>` +
    `<circle cx="${cw / 2}" cy="${ch / 2}" r="4" ${ctx.paint({ fill: "blue-left", stroke: "ink", sw: 0.7 })}/>` +
    `<circle cx="${cw / 2 - 1.4}" cy="${ch / 2 - 1.4}" r="1.1" ${ctx.paint({ fill: "paperwhite-top" })}/>`);
  out += loopArrow(ctx, { cx: cx0 + cw / 2, cy: cy0 + cd / 2, z: z + ch, r: 6.5, from: 150, to: 420, color: "green-top", sw: 1.8 });
  return out;
}

function recycleBinProp(ctx, c) {
  const z = c.z, h = 30;
  // A bin with a drive coming back out of it, its lid beside it.
  let out = cylinder(ctx, { cx: c.x - 18, cy: c.y + 16, z, r: 9, h: 2.5, material: "green" });
  out += pail(ctx, { cx: c.x + 3, cy: c.y - 3, z, r0: 15, r1: 19, h, material: "green" });
  out += drive(ctx, { x: c.x - 6, y: c.y - 10, z: z + h - 10, w: 18, d: 14, h: 18 });
  const arrow = `<path d="M-6 3A6.5 6.5 0 1 1 4 6" ${ctx.paint({ stroke: "paperwhite-top", sw: 1.8 })}/><path d="M0.5 3.5L4.5 6.5 1.5 10" ${ctx.paint({ stroke: "paperwhite-top", sw: 1.8 })}/>`;
  out += onFace(ctx, "left", c.x + 3, c.y - 3 + 17, z + h - 8, `<g transform="translate(0 6)">${arrow}</g>`);
  return out;
}

function snowballProp(ctx, c) {
  const z = c.z;
  // A rugged case with handles, a small screen and ribs.
  const x = c.x - 22, y = c.y - 17, w = 44, d = 34, h = 26;
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 5, material: "metal" });
  out += onFace(ctx, "left", x, y + d, z + h,
    `<rect x="5" y="5" width="15" height="9" rx="1.2" ${ctx.paint({ fill: "panel-left", stroke: "ink", sw: 0.8 })}/>` +
    `<path d="M7.5 9.5h7" ${ctx.paint({ stroke: "green-top", sw: 1.4 })}/>` +
    [0, 1, 2, 3].map((k) => `<path d="M${25 + k * 3.6} 6V${h - 6}" ${ctx.paint({ stroke: "ink", sw: 1, opacity: 0.45 })}/>`).join("") +
    `<rect x="4" y="${h - 4}" width="${w - 8}" height="2" ${ctx.paint({ fill: "orange-top", stroke: "ink", sw: 0.5 })}/>`);
  out += onFace(ctx, "right", x + w, y + d, z + h,
    [0, 1, 2, 3, 4].map((k) => `<path d="M${5 + k * 6} 5V${h - 5}" ${ctx.paint({ stroke: "ink", sw: 1, opacity: 0.4 })}/>`).join(""));
  for (const u of [9, 31]) {
    for (const v of [9, 23]) out += roundedBox(ctx, { x: x + u, y: y + v, z: z + h, w: 3, d: 3, h: 4, r: 1, material: "charcoal" });
    out += roundedBox(ctx, { x: x + u, y: y + 9, z: z + h + 4, w: 3, d: 17, h: 2.5, r: 1, material: "charcoal" });
  }
  return out;
}

function transferTerminalProp(ctx, c) {
  const z = c.z;
  // A terminal with a screen and a slot, a cart of drives wheeled up to it.
  const x = c.x - 27, y = c.y - 27, w = 20, d = 16, h = 38;
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 2, material: "paperwhite" });
  out += onFace(ctx, "left", x, y + d, z + h,
    `<rect x="3" y="4" width="${w - 6}" height="12" rx="1.2" ${ctx.paint({ fill: "blue-top", stroke: "ink", sw: 0.8 })}/>` +
    `<path d="M6 10.5l3 2.5 5-5" ${ctx.paint({ stroke: "green-left", sw: 1.4 })}/>` +
    `<rect x="4" y="21" width="${w - 8}" height="2.4" rx="0.8" ${ctx.paint({ fill: "panel-left", stroke: "ink", sw: 0.6 })}/>`);
  out += onFace(ctx, "top", c.x, c.y, z, `<path d="M-15 -11C-10 -4 -6 -2 0 -1" ${ctx.paint({ stroke: "ink", sw: 1.4, dash: "3 2.5", opacity: 0.7 })}/>`);
  // The cart: a handle at the back, wheels, a deck, two drive cases.
  const px = c.x - 2, py = c.y - 2, pw = 28, pd = 26;
  out += cylinder(ctx, { cx: px + pw - 3, cy: py + 3, z, r: 1.2, h: 26, material: "charcoal" });
  out += cylinder(ctx, { cx: px + 3, cy: py + 3, z, r: 1.2, h: 26, material: "charcoal" });
  for (const [u, v] of [[4, 4], [pw - 4, 4], [4, pd - 4], [pw - 4, pd - 4]]) out += cylinder(ctx, { cx: px + u, cy: py + v, z, r: 2.4, h: 3, material: "charcoal" });
  out += roundedBox(ctx, { x: px, y: py, z: z + 3, w: pw, d: pd, h: 3, r: 1.5, material: "charcoal" });
  out += roundedBox(ctx, { x: px + 2, y: py + 1, z: z + 25, w: pw - 4, d: 3, h: 2.5, r: 1, material: "charcoal" });
  out += drive(ctx, { x: px + 3, y: py + 6, z: z + 6, w: 22, d: 17, h: 8, material: "orange" });
  out += drive(ctx, { x: px + 5, y: py + 8, z: z + 14, w: 18, d: 14, h: 7, material: "metal" });
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, prop, propH) => service({ id, group, name, desc, prop, propH });

export const awsS3 = svc("s3", "Amazon S3", "Object storage", s3Prop, 50);
export const awsS3Glacier = svc("s3-glacier", "Amazon S3 Glacier", "Lưu trữ dữ liệu dài hạn", glacierProp, 37);
export const awsS3Express = svc("s3-express-one-zone", "Amazon S3 Express One Zone", "Object storage tốc độ cao", s3ExpressProp, 40);
export const awsS3Tables = svc("s3-tables", "Amazon S3 Tables", "Lưu trữ bảng Apache Iceberg", s3TablesProp, 26);
export const awsS3Vectors = svc("s3-vectors", "Amazon S3 Vectors", "Lưu trữ vector", s3VectorsProp, 52);
export const awsEbs = svc("ebs", "Amazon EBS", "Block storage", ebsProp, 30);
export const awsEfs = svc("efs", "Amazon EFS", "File storage co giãn", efsProp, 34);
export const awsFsxWindows = svc("fsx-windows", "Amazon FSx for Windows File Server", "File storage cho Windows", fsxWindowsProp, 38);
export const awsFsxLustre = svc("fsx-lustre", "Amazon FSx for Lustre", "File system hiệu năng cao", fsxLustreProp, 34);
export const awsFsxOntap = svc("fsx-ontap", "Amazon FSx for NetApp ONTAP", "File storage NetApp", fsxOntapProp, 42);
export const awsFsxOpenZfs = svc("fsx-openzfs", "Amazon FSx for OpenZFS", "File storage OpenZFS", fsxOpenZfsProp, 36);
export const awsFileCache = svc("file-cache", "Amazon File Cache", "Bộ nhớ đệm file hiệu năng cao", fileCacheProp, 32);
export const awsStorageGateway = svc("storage-gateway", "AWS Storage Gateway", "Kết nối lưu trữ on-premises và cloud", storageGatewayProp, 30);
export const awsBackup = svc("backup", "AWS Backup", "Sao lưu tập trung", backupProp, 18);
export const awsDataLifecycleManager = svc("data-lifecycle-manager", "Amazon Data Lifecycle Manager", "Quản lý vòng đời snapshot", dlmProp, 36);
export const awsEbsRecycleBin = svc("ebs-recycle-bin", "Amazon EBS Recycle Bin", "Khôi phục snapshot và AMI đã xóa", recycleBinProp, 38);
export const awsSnowballEdge = svc("snowball-edge", "AWS Snowball Edge", "Thiết bị truyền tải và xử lý dữ liệu", snowballProp, 33);
export const awsDataTransferTerminal = svc("data-transfer-terminal", "AWS Data Transfer Terminal", "Truyền dữ liệu vật lý tốc độ cao", transferTerminalProp, 38);

/** Group 3, catalog order. */
export const STORAGE_SERVICES = Object.freeze([
  awsS3, awsS3Glacier, awsS3Express, awsS3Tables, awsS3Vectors, awsEbs,
  awsEfs, awsFsxWindows, awsFsxLustre, awsFsxOntap, awsFsxOpenZfs, awsFileCache,
  awsStorageGateway, awsBackup, awsDataLifecycleManager, awsEbsRecycleBin, awsSnowballEdge, awsDataTransferTerminal,
]);
