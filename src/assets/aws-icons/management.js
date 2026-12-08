/**
 * Icon set · Group 12 · Management – Quản lý và quản trị (19 items with
 * their own icon, COMP-939).
 *
 * Each prop redraws the main shape of the official service icon as solids
 * (COMP-939 option A). Props draw around c = the centre of the footprint on
 * the ground; keep them inside ±28.
 */

import { roundedBox, cylinder, onFace, slab, plate, arrowPts, rod, ball, gear, gearPts, cloudPts, arcPts, cube } from "./parts.js";
import { polyPath } from "../../core/context.js";
import { polyhedron } from "../../core/shapes.js";
import { iconService } from "./define.js";

const group = "management";
const M = "aws-management";

/* ---------- local pieces ---------- */

/** A ring (or an open arc of it) standing in the x–z plane, `t` thick from y. */
function ringSlab(ctx, { cu, cv, y, t, ro, ri, a0 = 0, a1 = 360, material, n = 28 }) {
  const pts = [...arcPts(cu, cv, ro, a0, a1, n), ...arcPts(cu, cv, ri, a1, a0, n)];
  return slab(ctx, { y, t, material, smooth: true, pts });
}

/** Triangle head at the end angle `a` of an arc of radius r, pointing along the travel. */
function arcHead(cu, cv, r, a, dir, len = 6, half = 4.5) {
  const ar = (a * Math.PI) / 180, cs = Math.cos(ar), sn = Math.sin(ar);
  const at = (rr) => [cu + rr * cs, cv + rr * sn];
  const [mu, mv] = at(r);
  return [at(r + half), [mu - sn * dir * len, mv + cs * dir * len], at(r - half)];
}

/** Two turning arrows on a circle (the "refresh" mark), standing in the x–z plane. */
function turnArrows(ctx, { cu, cv, y, ro, ri, t = 2, material }) {
  const rm = (ro + ri) / 2, half = (ro - ri) * 1.25, len = (ro - ri) * 1.6;
  let out = "";
  for (const [a0, a1] of [[30, 150], [210, 330]]) {
    out += ringSlab(ctx, { cu, cv, y, t, ro, ri, a0, a1, material, n: 14 });
    out += slab(ctx, { y, t, material, pts: arcHead(cu, cv, rm, a1, 1, len, half) });
  }
  return out;
}

/** A four-point sparkle in a 2D plane. */
const star = (u, v, r, k = 0.24) => [[u, v + r], [u + r * k, v + r * k], [u + r, v], [u + r * k, v - r * k], [u, v - r], [u - r * k, v - r * k], [u - r, v], [u - r * k, v + r * k]];

/** A plus sign in a 2D plane, arm half-length r and arm width w. */
const plusPts = (u, v, r, w = 2.4) => {
  const h = w / 2;
  return [[u - h, v + r], [u + h, v + r], [u + h, v + h], [u + r, v + h], [u + r, v - h], [u + h, v - h], [u + h, v - r], [u - h, v - r], [u - h, v - h], [u - r, v - h], [u - r, v + h], [u - h, v + h]];
};

/** A rectangle in a 2D plane. */
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

/** A straight bar of width w from 2D point a to b. */
function barPts(a, b, w) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  const nx = (-dy / L) * (w / 2), ny = (dx / L) * (w / 2);
  return [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]];
}

/** A square bar of width w between two world points, as a solid. */
function prism(ctx, a, b, w, material) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], dl = Math.hypot(...d);
  const n = d.map((v) => v / dl);
  let e1 = [n[1], -n[0], 0];
  const l1 = Math.hypot(...e1) || 1;
  e1 = e1.map((v) => (v / l1) * (w / 2));
  const e2 = [n[1] * e1[2] - n[2] * e1[1], n[2] * e1[0] - n[0] * e1[2], n[0] * e1[1] - n[1] * e1[0]];
  const corner = (p, s1, s2) => p.map((v, i) => v + s1 * e1[i] + s2 * e2[i]);
  const ring = (p) => [corner(p, 1, 1), corner(p, -1, 1), corner(p, -1, -1), corner(p, 1, -1)];
  const A = ring(a), B = ring(b);
  const faces = [{ pts: A }, { pts: B.slice().reverse() }];
  for (let i = 0; i < 4; i++) faces.push({ pts: [A[i], A[(i + 1) % 4], B[(i + 1) % 4], B[i]] });
  return polyhedron(ctx, { faces, material });
}

/** Outline of a polyline drawn with width w (mitred joins), for `slab`. */
function strokePts(line, w) {
  const h = w / 2, L = [], R = [];
  const nrm = (a, b) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    return [-dy / l, dx / l];
  };
  for (let i = 0; i < line.length; i++) {
    const n0 = i > 0 ? nrm(line[i - 1], line[i]) : null;
    const n1 = i < line.length - 1 ? nrm(line[i], line[i + 1]) : null;
    let m = n0 && n1 ? [n0[0] + n1[0], n0[1] + n1[1]] : (n0 ?? n1);
    const ml = Math.hypot(m[0], m[1]) || 1;
    m = [m[0] / ml, m[1] / ml];
    const ref = n0 ?? n1, k = Math.min(h / Math.max(0.35, m[0] * ref[0] + m[1] * ref[1]), h * 2.6);
    L.push([line[i][0] + m[0] * k, line[i][1] + m[1] * k]);
    R.push([line[i][0] - m[0] * k, line[i][1] - m[1] * k]);
  }
  return [...L, ...R.reverse()];
}

/**
 * A flat shape on the ground (or at height z) with smooth curved walls: one
 * ink silhouette instead of an outline per wall segment.
 */
function smoothPlate(ctx, { pts, z = 0, h = 3, material }) {
  let area = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    area += a[0] * b[1] - b[0] * a[1];
  }
  const sign = area >= 0 ? 1 : -1;
  const walls = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    const n = [(sign * dy) / len, (-sign * dx) / len, 0];
    if (n[0] + n[1] <= 1e-9) continue;
    walls.push({ quad: [[a[0], a[1], z], [b[0], b[1], z], [b[0], b[1], z + h], [a[0], a[1], z + h]], n, depth: a[0] + b[0] + a[1] + b[1] });
  }
  walls.sort((p, q) => p.depth - q.depth);
  let out = `<path d="${polyPath(pts.map((p) => ctx.P(p[0], p[1], z)))}" ${ctx.paint({ fill: `${material}-right`, stroke: "ink" })}/>`;
  for (const wl of walls) {
    const fill = `${material}-${wl.n[1] >= wl.n[0] ? "left" : "right"}`;
    out += `<path d="${polyPath(wl.quad.map((p) => ctx.P(...p)))}" ${ctx.paint({ fill, stroke: fill, sw: 0.6 })}/>`;
  }
  out += `<path d="${polyPath(pts.map((p) => ctx.P(p[0], p[1], z + h)))}" ${ctx.paint({ fill: `${material}-top`, stroke: "ink" })}/>`;
  return out;
}

/**
 * A flat solid standing in the screen plane (the vertical plane along
 * x = -y, so it faces the viewer like the icon). `W(u, v, d)` maps plane
 * units (u across, v up) and depth d toward the viewer to world. `inner`
 * cuts a hole. `smooth` hides the seams between wall segments of curves.
 */
function planeSlab(ctx, { W, t, material, outer, inner = [], smooth = false }) {
  const k = Math.SQRT1_2, walls = [];
  const add = (pts, out) => {
    let area = 0;
    for (let i = 0; i < pts.length; i++) area += pts[i][0] * pts[(i + 1) % pts.length][1] - pts[(i + 1) % pts.length][0] * pts[i][1];
    const sign = (area >= 0 ? 1 : -1) * (out ? 1 : -1);
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      const du = b[0] - a[0], dv = b[1] - a[1], len = Math.hypot(du, dv) || 1;
      const nu = (sign * dv) / len, nv = (-sign * du) / len;
      if (nv <= 1e-9) continue;
      walls.push({ quad: [W(a[0], a[1], 0), W(b[0], b[1], 0), W(b[0], b[1], t), W(a[0], a[1], t)], nv, nu, depth: -(a[1] + b[1]) });
    }
  };
  add(outer, true);
  if (inner.length) add(inner, false);
  walls.sort((p, q) => p.depth - q.depth);
  const face = (pts, d) => (pts.length ? polyPath(pts.map(([u, v]) => ctx.P(...W(u, v, d)))) : "");
  let out = smooth ? `<path d="${face(outer, 0)}" ${ctx.paint({ fill: `${material}-top`, stroke: "ink" })}/>` : "";
  for (const wl of walls) {
    const fill = `${material}-${wl.nv > 0.55 ? "top" : wl.nu < 0 ? "left" : "right"}`;
    out += `<path d="${polyPath(wl.quad.map((p) => ctx.P(...p)))}" ${ctx.paint({ fill, stroke: smooth ? fill : "ink", sw: smooth ? 0.6 : 0.9 })}/>`;
  }
  out += `<path d="${face(outer, t)}${face(inner, t)}" fill-rule="evenodd" ${ctx.paint({ fill: `${material}-left`, stroke: "ink" })}/>`;
  return out;
}

/**
 * Maps the screen plane through the footprint centre (shifted d0 back) to
 * world. u is scaled so one unit across is as long on screen as one unit up.
 */
const SU = 1 / (Math.SQRT2 * Math.cos(Math.PI / 6));
const screenPlane = (c, d0 = 0) => (u, v, d) => [c.x + (u * SU + d - d0) * Math.SQRT1_2, c.y + (d - d0 - u * SU) * Math.SQRT1_2, v];

/** A check mark outline in a 2D plane, centred near (u, v), scale s. */
const checkPts = (u, v, s = 1) => [[-6, 1], [-3.2, 3.8], [-1, 1.6], [5, 7.6], [7.8, 4.8], [-1, -4]].map(([a, b]) => [u + a * s, v + b * s]);

/* ---------- props ---------- */

/** Organizations: a cube on top of a tree that branches down to three smaller cubes. */
function organizationsProp(ctx, c) {
  const y = c.y - 2.5, bar = (pts) => slab(ctx, { y, t: 5, material: M, pts });
  let out = "";
  for (const u of [-20, 0, 20]) out += cube(ctx, { cx: c.x + u, cy: c.y, z: 0, s: 13, r: 1.5, material: "paperwhite" });
  for (const u of [-20, 0, 20]) out += bar(rect(c.x + u - 2.2, 13, c.x + u + 2.2, 24));
  out += bar(rect(c.x - 22.2, 22, c.x + 22.2, 26.4));
  out += bar(rect(c.x - 2.2, 26, c.x + 2.2, 34));
  out += cube(ctx, { cx: c.x, cy: c.y, z: 33, s: 18, material: M });
  return out;
}

/** Control Tower: a round post with a crosshair, arrows out to four diamonds on a dashed square. */
function controlTowerProp(ctx, c) {
  // World diagonals, so the square and its markers read as diamonds on screen.
  const R = 19, k = Math.SQRT1_2, dirs = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  let out = onFace(ctx, "top", c.x, c.y, 0, `<rect x="${-R}" y="${-R}" width="${2 * R}" height="${2 * R}" ${ctx.paint({ stroke: M + "-right", sw: 2.6, dash: "4 3.5" })}/>`);
  const piece = ([dx, dy]) => {
    const px = c.x + dx * R, py = c.y + dy * R, s = 5.5;
    return plate(ctx, { z: 0, h: 3, material: M, pts: arrowPts([c.x + dx * k * 11, c.y + dy * k * 11], [c.x + dx * k * 21, c.y + dy * k * 21], 4.5, 11, 6) }) +
      plate(ctx, { z: 0, h: 8, material: M, pts: rect(px - s, py - s, px + s, py + s) });
  };
  out += piece(dirs[0]) + piece(dirs[1]) + piece(dirs[2]);
  out += cylinder(ctx, { cx: c.x, cy: c.y, z: 0, r: 8, h: 10, material: M });
  out += cylinder(ctx, { cx: c.x, cy: c.y, z: 10, r: 11, h: 3.5, material: "paperwhite" });
  out += onFace(ctx, "top", c.x, c.y, 13.5,
    `<circle r="5.5" ${ctx.paint({ stroke: M + "-right", sw: 2.2 })}/>` +
    `<path d="M-8.5 0H8.5M0 -8.5V8.5" ${ctx.paint({ stroke: M + "-right", sw: 2.2 })}/>`);
  out += piece(dirs[3]);
  return out;
}

/** Management Console: a browser window with a gear standing in front of it. */
function managementConsoleProp(ctx, c) {
  const x = c.x - 23, y = c.y - 6, w = 46, d = 5, h = 42;
  let out = roundedBox(ctx, { x, y, z: 0, w, d, h, r: 1.5, material: M });
  out += onFace(ctx, "left", x, y + d, h,
    `<rect x="3" y="8" width="${w - 6}" height="${h - 11}" rx="1" ${ctx.paint({ fill: "paperwhite-left", stroke: "ink", sw: 0.9 })}/>` +
    [4.5, 9, 13.5].map((u) => `<circle cx="${u}" cy="4" r="1.6" ${ctx.paint({ fill: "paperwhite-top" })}/>`).join(""));
  out += gear(ctx, { cx: c.x, y: y + d, cz: 18, r: 13, t: 4.5, teeth: 8, material: M });
  return out;
}

/** Console Mobile Application: a phone with a cloud over its left edge and speed lines from the left. */
function consoleMobileProp(ctx, c) {
  const x = c.x + 2, y = c.y - 3, w = 24, d = 5, h = 46;
  let out = roundedBox(ctx, { x, y, z: 0, w, d, h, r: 3, material: M });
  out += onFace(ctx, "left", x, y + d, h,
    `<rect x="2.5" y="7" width="${w - 5}" height="${h - 14}" rx="1" ${ctx.paint({ fill: "paperwhite-left", stroke: "ink", sw: 0.9 })}/>` +
    `<path d="M${w / 2 - 3.5} 3.5H${w / 2 + 3.5}" ${ctx.paint({ stroke: "paperwhite-top", sw: 1.8 })}/>` +
    `<circle cx="${w / 2}" cy="${h - 3.6}" r="1.8" ${ctx.paint({ fill: "paperwhite-top" })}/>`);
  const yy = y + d;
  out += slab(ctx, { y: yy, t: 1.5, material: M, pts: rect(c.x - 28, 27, c.x - 6, 29.6) });
  out += slab(ctx, { y: yy, t: 1.5, material: M, pts: rect(c.x - 23, 21, c.x - 7, 23.6) });
  out += slab(ctx, { y: yy, t: 4, material: M, smooth: true, pts: cloudPts(c.x + 5, 16, 0.55) });
  return out;
}

/** CloudFormation: a text document standing in front of a cloud, dashes running into the cloud. */
function cloudFormationProp(ctx, c) {
  let out = slab(ctx, { y: c.y - 10, t: 6, material: M, smooth: true, pts: cloudPts(c.x + 4, 12, 0.88) });
  // The dashes of the icon, leaving the document across the cloud.
  out += slab(ctx, { y: c.y - 4, t: 2, material: "paperwhite", pts: rect(c.x - 2, 20, c.x + 11, 23) });
  out += slab(ctx, { y: c.y - 4, t: 2, material: "paperwhite", pts: rect(c.x + 14, 20, c.x + 20, 23) });
  const x = c.x - 26, y = c.y - 2, w = 26, d = 4, h = 36;
  out += roundedBox(ctx, { x, y, z: 0, w, d, h, r: 1, material: "paperwhite" });
  const rows = [[6, 11], [11, 17], [17, 8], [22, 15], [27, 11]];
  out += onFace(ctx, "left", x, y + d, h, rows.map(([v, l]) =>
    `<path d="M4 ${v}H${4 + l}" ${ctx.paint({ stroke: M + "-right", sw: 2.6 })}/>`).join(""));
  return out;
}

/** Config: a board with three sliders and a gear with turning arrows over its lower corner. */
function configProp(ctx, c) {
  const x = c.x - 24, y = c.y - 6, w = 34, d = 4, h = 46;
  let out = roundedBox(ctx, { x, y, z: 0, w, d, h, r: 1.5, material: M });
  const yy = y + d, tracks = [[7, 32], [17, 21], [27, 37]];
  for (const [u] of tracks) out += slab(ctx, { y: yy, t: 1.2, material: "paperwhite", pts: rect(x + u - 1.3, 5, x + u + 1.3, h - 5) });
  for (const [u, z] of tracks) out += roundedBox(ctx, { x: x + u - 4, y: yy, z: z - 3, w: 8, d: 3.5, h: 6, r: 1, material: "paperwhite" });
  const g = { cx: c.x + 12, y: yy, cz: 15.5, r: 15, t: 5 };
  out += gear(ctx, { ...g, teeth: 9, material: "paperwhite" });
  out += turnArrows(ctx, { cu: g.cx, cv: g.cz, y: g.y + g.t, ro: 10, ri: 7, t: 2, material: M });
  return out;
}

/** CloudTrail: a cloud with three rows of dashed trails running out of its lower left. */
function cloudTrailProp(ctx, c) {
  let out = slab(ctx, { y: c.y - 7, t: 8, material: M, smooth: true, pts: cloudPts(c.x + 4, 0, 0.92) });
  const rows = [[14, [[-24, -18], [-15, 0]]], [8, [[-28, -22], [-19, -12], [-9, 6]]], [2, [[-26, -14], [-11, -3]]]];
  for (const [z, runs] of rows) for (const [a, b] of runs) out += rod(ctx, [c.x + a, c.y + 2, z + 1.5], [c.x + b, c.y + 2, z + 1.5], { material: "paperwhite", w: 3.6 });
  return out;
}

/** Systems Manager: a cloud with a gear in front, three slider lines with knobs on the gear. */
function systemsManagerProp(ctx, c) {
  let out = slab(ctx, { y: c.y - 10, t: 6, material: M, smooth: true, pts: cloudPts(c.x - 5, 14, 0.9) });
  const g = { cx: c.x + 9, y: c.y - 3, cz: 17, r: 17, t: 5 };
  out += gear(ctx, { ...g, teeth: 10, material: "paperwhite" });
  const yy = g.y + g.t;
  for (const [dv, du] of [[6, -4], [0, 4], [-6, -1]]) {
    out += slab(ctx, { y: yy, t: 1, material: M, pts: rect(g.cx - 9.5, g.cz + dv - 1.1, g.cx + 9.5, g.cz + dv + 1.1) });
    out += roundedBox(ctx, { x: g.cx + du - 2, y: yy, z: g.cz + dv - 3, w: 4, d: 3, h: 6, r: 0.8, material: M });
  }
  return out;
}

/** AppConfig: a large gear with an open hub and three speed lines at its lower left. */
function appConfigProp(ctx, c) {
  const g = { cx: c.x + 5, y: c.y - 3, cz: 27, r: 22, t: 7 };
  let out = gear(ctx, { ...g, teeth: 10, material: M });
  const yy = g.y + g.t;
  out += ringSlab(ctx, { cu: g.cx, cv: g.cz, y: yy, t: 2, ro: 9, ri: 5.5, material: "paperwhite" });
  for (const [a, b] of [[[-27, 9], [-12, 22]], [[-25, 2], [-8, 17]], [[-17, 0], [-6, 10]]]) {
    out += rod(ctx, [c.x + a[0], yy + 1, a[1]], [c.x + b[0], yy + 1, b[1]], { material: "paperwhite", w: 4 });
  }
  return out;
}

/** Service Catalog: three stacked cubes inside an orbit ring with three beads. */
function serviceCatalogProp(ctx, c) {
  const R = 25, w = 4.5;
  const ring = (a0, a1) => smoothPlate(ctx, { z: 0, h: 3, material: M, pts: [...arcPts(c.x, c.y, R, a0, a1, 20), ...arcPts(c.x, c.y, R - w, a1, a0, 20)] });
  const bead = (a) => {
    const r = R - w / 2, ar = (a * Math.PI) / 180;
    return ball(ctx, [c.x + r * Math.cos(ar), c.y + r * Math.sin(ar), 4], 4.6, "paperwhite");
  };
  let out = ring(135, 315);
  out += cube(ctx, { cx: c.x + 7, cy: c.y - 7, z: 0, s: 14, r: 1.5, material: M });
  out += cube(ctx, { cx: c.x - 7, cy: c.y + 7, z: 0, s: 14, r: 1.5, material: M });
  out += cube(ctx, { cx: c.x, cy: c.y, z: 14, s: 14, r: 1.5, material: M });
  out += ring(-45, 135) + bead(135) + bead(-45) + bead(45);
  return out;
}

/** Resource Explorer: a cube with a large magnifying glass over its front, a small tree in the lens. */
function resourceExplorerProp(ctx, c) {
  let out = cube(ctx, { cx: c.x - 4, cy: c.y - 6, z: 0, s: 32, r: 2, material: M });
  const y = c.y + 10, cu = c.x + 3, cv = 17, ro = 13.5, ri = 9.5;
  const a = (-45 * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a);
  out += slab(ctx, { y, t: 4, material: "paperwhite", pts: barPts([cu + ro * ca, cv + ro * sa], [cu + (ro + 11) * ca, cv + (ro + 11) * sa], 5.5) });
  out += onFace(ctx, "left", cu, y + 2, cv,
    `<circle r="${ri + 0.5}" ${ctx.paint({ fill: "paperwhite-left" })}/>` +
    `<path d="M0 -5V0M0 0L-4.5 5M0 0L4.5 5" ${ctx.paint({ stroke: M + "-right", sw: 2.2, dash: "2.2 1.6" })}/>` +
    `<circle cy="-5.5" r="1.8" ${ctx.paint({ fill: M + "-right" })}/>`);
  out += ringSlab(ctx, { cu, cv, y, t: 4, ro, ri, material: "paperwhite" });
  return out;
}

/** Launch Wizard: a magic wand rising toward a block grid with one cell missing, plus signs around. */
function launchWizardProp(ctx, c) {
  const y = c.y - 8, U = (u) => c.x + u;
  let out = "";
  // The 2 x 2 grid of the icon with its lower left cell empty.
  for (const [u, z] of [[4, 34], [18, 34], [18, 20]]) out += roundedBox(ctx, { x: U(u) - 6, y, z, w: 12, d: 12, h: 12, r: 1.5, material: M });
  const yy = c.y + 4, sign = (u, z, r) => slab(ctx, { y: yy, t: 2.5, material: "yellow", pts: plusPts(U(u), z, r, 2.8) });
  out += sign(-14, 32, 5) + slab(ctx, { y: yy, t: 2.5, material: "yellow", pts: rect(U(-27), 43, U(-17), 45.8) });
  // The wand: a square bar from the ground at the front left up toward the empty cell.
  const a = [c.x - 22, c.y + 14, 2], b = [c.x + 3, c.y - 3, 30], k = 0.76;
  const m = a.map((v, i) => v + (b[i] - v) * k);
  out += prism(ctx, a, m, 5, M) + prism(ctx, m, b, 5, "paperwhite");
  out += sign(10, 11, 5) + sign(22, 3, 4.5);
  return out;
}

/** License Manager: a certificate page with a rosette seal and two ribbon tails. */
function licenseManagerProp(ctx, c) {
  const x = c.x - 18, y = c.y - 5, w = 36, d = 5, h = 48;
  let out = roundedBox(ctx, { x, y, z: 0, w, d, h, r: 1, material: "paperwhite" });
  out += onFace(ctx, "left", x, y + d, h,
    `<path d="M${w - 9} 0V8H${w}" ${ctx.paint({ fill: "stone-right", stroke: "ink", sw: 0.9 })}/>` +
    [[7, 18], [12, 24], [17, 24]].map(([v, l]) => `<path d="M5 ${v}H${5 + l}" ${ctx.paint({ stroke: M + "-right", sw: 2.4 })}/>`).join(""));
  const yy = y + d, cu = c.x, cv = 20;
  out += slab(ctx, { y: yy, t: 2, material: M, pts: [[cu - 9, cv - 4], [cu - 2, cv - 4], [cu - 2, 2], [cu - 5.5, 5.5], [cu - 9, 2]] });
  out += slab(ctx, { y: yy, t: 2, material: M, pts: [[cu + 2, cv - 4], [cu + 9, cv - 4], [cu + 9, 2], [cu + 5.5, 5.5], [cu + 2, 2]] });
  out += slab(ctx, { y: yy + 0.5, t: 3, material: M, smooth: true, pts: gearPts(cu, cv, 10.5, 13, 12) });
  out += onFace(ctx, "left", cu, yy + 3.5, cv,
    `<circle r="7.5" ${ctx.paint({ fill: "paperwhite-left", stroke: "ink", sw: 0.9 })}/>` +
    `<path d="M-3.8 0L-1.2 3L4 -3" ${ctx.paint({ stroke: M + "-right", sw: 2.4 })}/>`);
  return out;
}

/** Trusted Advisor: a shield held in a cradle arc with three pins ending in balls. */
function trustedAdvisorProp(ctx, c) {
  const cv = 33, R = 22, y = c.y - 5;
  const at = (a, r) => [c.x + r * Math.cos((a * Math.PI) / 180), cv + r * Math.sin((a * Math.PI) / 180)];
  const ends = [[215, [-24, 11]], [270, [0, 5]], [325, [24, 11]]];
  let out = "";
  for (const [a, [u, z]] of ends) out += slab(ctx, { y: y + 1, t: 3, material: M, pts: barPts(at(a, R - 3), [c.x + u, z], 3) });
  out += ringSlab(ctx, { cu: c.x, cv, y, t: 5, ro: R, ri: R - 5, a0: 192, a1: 348, material: M });
  for (const [, [u, z]] of ends) out += ball(ctx, [c.x + u, y + 2.5, z], 4.8, "paperwhite");
  const shield = (s, dv = 0) => [[-13, 53], [0, 57], [13, 53], [13, 40], [9, 31], [0, 24], [-9, 31], [-13, 40]]
    .map(([u, v]) => [c.x + u * s, 40 + (v - 40) * s + dv]);
  out += slab(ctx, { y: y + 2, t: 6, material: M, pts: shield(1, -3) });
  out += slab(ctx, { y: y + 8, t: 1.5, material: "paperwhite", pts: shield(0.62, -2) });
  out += slab(ctx, { y: y + 9.5, t: 1, material: M, pts: rect(c.x - 1.3, 27, c.x + 1.3, 47) });
  return out;
}

/** Well-Architected Tool: three hexagon rings in a chain, upper left, right and lower left, facing the viewer. */
function wellArchitectedProp(ctx, c) {
  const hex = (u, v, r) => arcPts(u, v, r, 0, 300, 5);
  const ring = (u, v, d0, material) => planeSlab(ctx, { W: screenPlane(c, d0), t: 5, material, outer: hex(u, v, 15.5), inner: hex(u, v, 10) });
  return ring(-11, 41, 6, M) + ring(-11, 14, 6, M) + ring(13, 27.5, 0, "paperwhite");
}

/** Health Dashboard: a heart facing the viewer with a pulse line running across its front. */
function healthDashboardProp(ctx, c) {
  const pts = [];
  for (let k = 0; k < 64; k++) {
    const t = (k / 64) * Math.PI * 2;
    const hx = 16 * Math.sin(t) ** 3, hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    pts.push([hx * 1.75, 2 + (17 + hy) * 1.4]);
  }
  let out = planeSlab(ctx, { W: screenPlane(c, 4), t: 7, material: M, outer: pts.reverse(), smooth: true });
  const line = [[-34, 25], [-13, 25], [-8, 17], [-2, 37], [4.5, 10], [10.5, 25], [34, 25]];
  out += planeSlab(ctx, { W: screenPlane(c, -3), t: 3, material: "paperwhite", outer: strokePts(line, 3.8) });
  return out;
}

/** Resilience Hub: a cloud with a round arrow holding a check mark over its lower right. */
function resilienceHubProp(ctx, c) {
  let out = slab(ctx, { y: c.y - 10, t: 6, material: M, smooth: true, pts: cloudPts(c.x - 4, 16, 0.85) });
  const cu = c.x + 10, cv = 16, y = c.y - 4;
  out += slab(ctx, { y, t: 2, material: M, smooth: true, pts: arcPts(cu, cv, 13, 0, 360, 28) });
  out += ringSlab(ctx, { cu, cv, y, t: 4, ro: 16, ri: 12.5, a0: 20, a1: 315, material: "paperwhite" });
  out += slab(ctx, { y, t: 4, material: "paperwhite", pts: arcHead(cu, cv, 14.25, 315, 1, 7, 5.5) });
  out += slab(ctx, { y: y + 2, t: 1.5, material: "paperwhite", pts: checkPts(cu - 1, cv - 1, 1.15) });
  return out;
}

/** User Notifications: a thick bell with a clapper and two sparkles. */
function userNotificationsProp(ctx, c) {
  const y = c.y - 5, t = 9, bx = c.x - 6;
  let out = slab(ctx, { y: c.y - 7, t: 1.5, material: "yellow", pts: star(c.x + 20, 41, 7.5) }) +
    slab(ctx, { y: c.y - 7, t: 1.5, material: "yellow", pts: star(c.x + 22, 23, 6) });
  out += ball(ctx, [bx, y + t / 2, 46], 3.2, M) + ball(ctx, [bx, y + t / 2, 5], 4.5, M);
  const bell = [[-18, 8], [18, 8], [18, 11.5], [14, 13.5], [13, 22], ...arcPts(0, 30, 12.5, 0, 180, 16).slice(1, -1), [-13, 22], [-14, 13.5], [-18, 11.5]]
    .map(([u, v]) => [bx + u, v]);
  out += slab(ctx, { y, t, material: M, smooth: true, pts: bell });
  return out;
}

/** Service Management Connector: an open ring with a power plug inside, its cord out the top gap. */
function smConnectorProp(ctx, c) {
  const cv = 25, y = c.y - 3, cu = c.x;
  let out = ringSlab(ctx, { cu, cv, y, t: 6, ro: 23, ri: 18, a0: 102, a1: 438, material: M, n: 40 });
  out += slab(ctx, { y: y + 1.5, t: 3, material: "paperwhite", pts: rect(cu - 2, 31, cu + 2, 51) });
  for (const u of [-4.5, 4.5]) out += roundedBox(ctx, { x: cu + u - 1.6, y: y + 1.5, z: 8, w: 3.2, d: 3, h: 9, r: 0.6, material: "metal" });
  out += slab(ctx, { y: y + 1, t: 4, material: "paperwhite", smooth: true, pts: [[cu - 10, 33], [cu - 10, 25], ...arcPts(cu, 25, 10, 180, 360, 12).slice(1, -1), [cu + 10, 25], [cu + 10, 33]] });
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconOrganizations = svc("organizations", "AWS Organizations", "Quản lý nhiều tài khoản", "AWS-Organizations", organizationsProp, 51);
export const awsIconControlTower = svc("control-tower", "AWS Control Tower", "Thiết lập landing zone", "AWS-Control-Tower", controlTowerProp, 14);
export const awsIconManagementConsole = svc("management-console", "AWS Management Console", "Giao diện quản lý AWS", "AWS-Management-Console", managementConsoleProp, 42);
export const awsIconConsoleMobileApplication = svc("console-mobile-application", "AWS Console Mobile Application", "Quản lý AWS trên thiết bị di động", "AWS-Console-Mobile-Application", consoleMobileProp, 46);
export const awsIconCloudFormation = svc("cloudformation", "AWS CloudFormation", "Infrastructure as Code", "AWS-CloudFormation", cloudFormationProp, 42);
export const awsIconConfig = svc("config", "AWS Config", "Theo dõi cấu hình tài nguyên", "AWS-Config", configProp, 46);
export const awsIconCloudTrail = svc("cloudtrail", "AWS CloudTrail", "Nhật ký hoạt động AWS", "AWS-CloudTrail", cloudTrailProp, 31);
export const awsIconSystemsManager = svc("systems-manager", "AWS Systems Manager", "Quản lý tài nguyên và máy chủ", "AWS-Systems-Manager", systemsManagerProp, 45);
export const awsIconAppConfig = svc("appconfig", "AWS AppConfig", "Quản lý cấu hình ứng dụng", "AWS-AppConfig", appConfigProp, 49);
export const awsIconServiceCatalog = svc("service-catalog", "AWS Service Catalog", "Danh mục tài nguyên tiêu chuẩn", "AWS-Service-Catalog", serviceCatalogProp, 28);
export const awsIconResourceExplorer = svc("resource-explorer", "AWS Resource Explorer", "Tìm kiếm tài nguyên", "AWS-Resource-Explorer", resourceExplorerProp, 32);
export const awsIconLaunchWizard = svc("launch-wizard", "AWS Launch Wizard", "Triển khai hệ thống phức tạp", "AWS-Launch-Wizard", launchWizardProp, 46);
export const awsIconLicenseManager = svc("license-manager", "AWS License Manager", "Quản lý giấy phép phần mềm", "AWS-License-Manager", licenseManagerProp, 48);
export const awsIconTrustedAdvisor = svc("trusted-advisor", "AWS Trusted Advisor", "Tư vấn tối ưu hệ thống", "AWS-Trusted-Advisor", trustedAdvisorProp, 54);
export const awsIconWellArchitectedTool = svc("well-architected-tool", "AWS Well-Architected Tool", "Đánh giá kiến trúc cloud", "AWS-Well-Architected-Tool", wellArchitectedProp, 55);
export const awsIconHealthDashboard = svc("health-dashboard", "AWS Health Dashboard", "Theo dõi tình trạng dịch vụ AWS", "AWS-Health-Dashboard", healthDashboardProp, 43);
export const awsIconResilienceHub = svc("resilience-hub", "AWS Resilience Hub", "Đánh giá khả năng phục hồi", "AWS-Resilience-Hub", resilienceHubProp, 45);
export const awsIconUserNotifications = svc("user-notifications", "AWS User Notifications", "Quản lý thông báo", "AWS-User-Notifications", userNotificationsProp, 49);
export const awsIconServiceManagementConnector = svc("service-management-connector", "AWS Service Management Connector", "Tích hợp ITSM", "AWS-Service-Management-Connector", smConnectorProp, 51);

/** Group 12 in the icon set, catalog order. */
export const ICON_MANAGEMENT_SERVICES = Object.freeze([
  awsIconOrganizations, awsIconControlTower, awsIconManagementConsole, awsIconConsoleMobileApplication,
  awsIconCloudFormation, awsIconConfig, awsIconCloudTrail, awsIconSystemsManager, awsIconAppConfig,
  awsIconServiceCatalog, awsIconResourceExplorer, awsIconLaunchWizard, awsIconLicenseManager,
  awsIconTrustedAdvisor, awsIconWellArchitectedTool, awsIconHealthDashboard, awsIconResilienceHub,
  awsIconUserNotifications, awsIconServiceManagementConnector,
]);
