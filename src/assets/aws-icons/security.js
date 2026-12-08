/**
 * Icon set · Group 10 · Security, Identity & Access Management – Bảo mật và
 * danh tính (21 items with their own icon, COMP-939).
 *
 * Each prop redraws the main shape of the official service icon as solids
 * (COMP-939 option A). Many icons of this group share a shield; each one keeps
 * the detail that sets it apart in the official set (a gear, a hub, waves,
 * round arrows, a plus badge, a refresh badge).
 * Props draw around c = the centre of the footprint on the ground; keep them
 * inside ±28.
 */

import { roundedBox, cylinder, sphere, onFace, slab, plate, rod, ball, gear, cloudPts, arcPts, cube } from "./parts.js";
import { polyhedron, shadeFor } from "../../core/shapes.js";
import { polyPath } from "../../core/context.js";
import { iconService } from "./define.js";

const group = "security";
const M = "aws-security";
const f2 = (n) => n.toFixed(2);

/* ---------- shared pieces ---------- */

/** Content on the front (+y) face of an upright slab; path coords are (x, −z). */
const front = (ctx, y, svg) => onFace(ctx, "left", 0, y, 0, svg);

/** A closed face path from x–z points, in `front` coordinates. */
const facePath = (pts) => "M" + pts.map(([u, v]) => `${f2(u)} ${f2(-v)}`).join("L") + "Z";

/** A check mark centred on (x, z) in `front` coordinates, half-width s. */
const checkD = (x, z, s) => `M${f2(x - s)} ${f2(-z)}L${f2(x - 0.3 * s)} ${f2(-z + 0.65 * s)}L${f2(x + s)} ${f2(-z - 0.7 * s)}`;

/** A full circle without the repeated closing point. */
const circlePts = (cu, cv, r, n = 28) => arcPts(cu, cv, r, 0, 360, n).slice(0, -1);

/** An annulus outline (outer one way, inner back) for a ring with a hole. */
const ringPts = (cu, cv, R, r, n = 32) => [...arcPts(cu, cv, R, 0, 360, n), ...arcPts(cu, cv, r, 360, 0, n)];

/** Rotates local (s, n) points by `a` degrees and moves them to (u, v). */
const turn = (pts, u, v, a) => {
  const k = (a * Math.PI) / 180, co = Math.cos(k), si = Math.sin(k);
  return pts.map(([s, n]) => [u + s * co - n * si, v + s * si + n * co]);
};

/** A thick line along a polyline: outline of a ribbon `w` wide, mitred joins. */
function ribbonPts(line, w) {
  const dir = (q, r) => {
    const dx = r[0] - q[0], dy = r[1] - q[1], l = Math.hypot(dx, dy) || 1;
    return [dx / l, dy / l];
  };
  const L = [], R = [];
  for (let i = 0; i < line.length; i++) {
    const p = line[i], a = line[i - 1], b = line[i + 1];
    const d1 = a ? dir(a, p) : dir(p, b), d2 = b ? dir(p, b) : d1;
    let nx = -(d1[1] + d2[1]), ny = d1[0] + d2[0];
    const nl = Math.hypot(nx, ny) || 1;
    nx /= nl; ny /= nl;
    const m = w / 2 / Math.max(nx * -d1[1] + ny * d1[0], 0.5);
    L.push([p[0] + nx * m, p[1] + ny * m]);
    R.push([p[0] - nx * m, p[1] - ny * m]);
  }
  return [...L, ...R.reverse()];
}

/** A band along a circle arc ending in an arrowhead (angles in degrees). */
function arcArrowPts(cu, cv, R, w, a0, a1, head = 2.6, tip = 16) {
  const dir = Math.sign(a1 - a0), mid = R - w / 2;
  const at = (r, a) => [cu + r * Math.cos((a * Math.PI) / 180), cv + r * Math.sin((a * Math.PI) / 180)];
  return [...arcPts(cu, cv, R, a0, a1, 18), at(R + head, a1), at(mid, a1 + dir * tip), at(R - w - head, a1), ...arcPts(cu, cv, R - w, a1, a0, 18)];
}

/** Shield outline in the x–z plane: peaked top, straight sides, round point below. */
function shieldPts(cu, v0, w, h) {
  const hw = w / 2, R = [[0, h], [hw, h * 0.86], [hw, h * 0.5]];
  for (let k = 1; k <= 8; k++) {
    const t = k / 8;
    R.push([(1 - t) ** 2 * hw + 2 * (1 - t) * t * hw * 0.95, (1 - t) ** 2 * h * 0.5 + 2 * (1 - t) * t * h * 0.1]);
  }
  const L = R.slice(1, -1).reverse().map(([u, v]) => [-u, v]);
  return [...R, ...L].map(([u, v]) => [cu + u, v0 + v]);
}

/** An upright shield with the icon's inner outline and centre seam on its face. */
function shield(ctx, { cu, y, v0 = 0, w, h, t = 5, material = M, line = "paperwhite-top" }) {
  let out = slab(ctx, { y, t, material, smooth: true, pts: shieldPts(cu, v0, w, h) });
  const d = facePath(shieldPts(cu, v0 + h * 0.16, w * 0.6, h * 0.7)) + `M${f2(cu)} ${f2(-(v0 + h * 0.16))}V${f2(-(v0 + h * 0.86))}`;
  out += front(ctx, y + t, `<path d="${d}" ${ctx.paint({ stroke: line, sw: 2.4 })}/>`);
  return out;
}

/** An upright round disc in the x–z plane. */
const disc = (ctx, { cu, cv, r, y, t = 3, material = "paperwhite" }) => slab(ctx, { y, t, material, smooth: true, pts: circlePts(cu, cv, r) });

/** Flame outline in the x–z plane, about 34·s wide and 58·s high. */
function flamePts(cu, v0, s) {
  const pts = [
    ...arcPts(0, 0.4, 0.4, 200, 340, 10),
    [0.41, 0.56], [0.37, 0.78], [0.27, 0.95], [0.31, 1.12], [0.13, 1.0], [0.08, 1.22], [0.02, 1.44],
    [-0.18, 1.2], [-0.35, 0.95], [-0.42, 0.68], [-0.4, 0.5],
  ];
  return pts.map(([u, v]) => [cu + u * 42 * s, v0 + v * 40 * s]);
}

/** A standing flame: a red outer flame with a yellow core in front. */
function flame(ctx, { cu, y, v0 = 0, s = 1 }) {
  let out = slab(ctx, { y, t: 4, material: "red", smooth: true, pts: flamePts(cu, v0, s) });
  out += slab(ctx, { y: y + 4, t: 1.6, material: "yellow", smooth: true, pts: flamePts(cu + 1 * s, v0 + 2 * s, s * 0.5) });
  return out;
}

/** A padlock: shackle loop behind, body with a keyhole on its front. */
function padlock(ctx, { cx, y, z = 0, w = 18, d = 7, h = 14, material = M }) {
  const R = w * 0.33, r = R - 2.8, zb = z + h - 1, L = h * 0.3;
  const loop = [[cx + R, zb], ...arcPts(cx, zb + L, R, 0, 180, 14), [cx - R, zb], [cx - r, zb], ...arcPts(cx, zb + L, r, 180, 0, 14), [cx + r, zb]];
  let out = slab(ctx, { y: y + d / 2 - 1.5, t: 3, material: "metal", smooth: true, pts: loop });
  out += roundedBox(ctx, { x: cx - w / 2, y, z, w, d, h, r: 1.5, material });
  out += front(ctx, y + d, `<circle cx="${f2(cx)}" cy="${f2(-(z + h * 0.62))}" r="${f2(w * 0.1)}" ${ctx.paint({ fill: "ink" })}/>` +
    `<path d="M${f2(cx)} ${f2(-(z + h * 0.6))}V${f2(-(z + h * 0.28))}" ${ctx.paint({ stroke: "ink", sw: 2 })}/>`);
  return out;
}

/** Outline pieces of a key: a round head at (u, v) and a toothed shaft toward angle `a`. */
function keyPts(u, v, r, len, a) {
  const hw = 1.9;
  const shaft = [[r * 0.6, hw], [r * 0.6, -hw], [len, -hw], [len, hw + 4], [len - 3, hw + 4], [len - 3, hw], [len - 5.5, hw], [len - 5.5, hw + 3], [len - 8.5, hw + 3], [len - 8.5, hw]];
  return { head: circlePts(u, v, r, 24), shaft: turn(shaft, u, v, a) };
}

/** An upright key in the x–z plane with a hole in its head. */
function keyUp(ctx, { u, v, y, r = 7, len = 30, a = -40, t = 3, material = "yellow" }) {
  const k = keyPts(u, v, r, len, a);
  let out = slab(ctx, { y, t, material, pts: k.shaft });
  out += slab(ctx, { y, t, material, smooth: true, pts: k.head });
  out += front(ctx, y + t, `<circle cx="${f2(u)}" cy="${f2(-v)}" r="${f2(r * 0.4)}" ${ctx.paint({ fill: material + "-right", stroke: "ink", sw: 1 })}/>`);
  return out;
}

/** A thin upright card; `draw(w, h)` fills its front face (local u right, v down). */
function card(ctx, { x, y, z = 0, w, h, d = 3, material = M, draw }) {
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 1.2, material });
  if (draw) out += onFace(ctx, "left", x, y + d, z + h, draw(w, h));
  return out;
}

/**
 * A thick flat shape standing in the vertical plane that faces the viewer
 * (the ground diagonal through (x, y)), so its outline reads level on screen:
 * u runs to the right on screen, v is the height. Concave outlines are fine.
 */
function facingSlab(ctx, { x, y, pts, t = 6, material = M }) {
  const k = Math.SQRT1_2, b = t * k;
  const W = (u, v, back) => [x + u * k - (back ? b : 0), y - u * k - (back ? b : 0), v];
  let area = 0;
  for (let i = 0; i < pts.length; i++) area += pts[i][0] * pts[(i + 1) % pts.length][1] - pts[(i + 1) % pts.length][0] * pts[i][1];
  const sign = area >= 0 ? 1 : -1, walls = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], q = pts[(i + 1) % pts.length];
    const du = q[0] - a[0], dv = q[1] - a[1], L = Math.hypot(du, dv) || 1;
    const nu = (sign * dv) / L, nv = (-sign * du) / L;
    if (nv <= 1e-9) continue;
    const n = [nu * k, -nu * k, nv];
    walls.push({ quad: [W(...a, false), W(...q, false), W(...q, true), W(...a, true)], n, depth: a[1] + q[1] });
  }
  walls.sort((p, q) => p.depth - q.depth);
  let out = "";
  for (const wl of walls) out += `<path d="${polyPath(wl.quad.map((p) => ctx.P(...p)))}" ${ctx.paint({ fill: `${material}-${shadeFor(wl.n)}`, stroke: "ink", sw: 0.9 })}/>`;
  return out + `<path d="${polyPath(pts.map(([u, v]) => ctx.P(...W(u, v, false))))}" ${ctx.paint({ fill: `${material}-left`, stroke: "ink" })}/>`;
}

/** A rectangle outline from (u0, v0) to (u1, v1) in a 2D plane. */
const rect = (u0, v0, u1, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];

/** Raised bars (text lines) on an upright face at y: each item is [u, v, length]. */
const bars = (ctx, y, list, { hgt = 3.6, t = 1.8, material = "paperwhite" } = {}) =>
  list.map(([u, v, L]) => slab(ctx, { y, t, material, pts: rect(u, v, u + L, v + hgt) })).join("");

/** A raised check mark in the x–z plane centred on (u, v), half-width s. */
const checkMark = (ctx, { u, v, s, y, w = 3, t = 1.8, material = "paperwhite" }) =>
  slab(ctx, { y, t, material, pts: ribbonPts([[u - s, v], [u - 0.3 * s, v - 0.65 * s], [u + s, v + 0.7 * s]], w) });

/** A portrait (head and shoulders) on a raised paperwhite plate, lower-left corner (u, v), size s. */
function portraitPlate(ctx, { u, v, s, y }) {
  let out = slab(ctx, { y, t: 1.8, material: "paperwhite", pts: rect(u, v, u + s, v + s) });
  const head = `<circle cx="${f2(u + s / 2)}" cy="${f2(-(v + s * 0.64))}" r="${f2(s * 0.19)}" ${ctx.paint({ stroke: "ink", sw: 1.8 })}/>`;
  const body = `<path d="M${f2(u + s * 0.18)} ${f2(-(v + s * 0.1))}A${f2(s * 0.32)} ${f2(s * 0.3)} 0 0 1 ${f2(u + s * 0.82)} ${f2(-(v + s * 0.1))}" ${ctx.paint({ stroke: "ink", sw: 1.8 })}/>`;
  return out + front(ctx, y + 1.8, head + body);
}

/** A radial bar in a 2D plane, from radius r0 to r1 at angle a. */
const barPts = (cx, cy, a, r0, r1, w) => turn([[r0, -w / 2], [r1, -w / 2], [r1, w / 2], [r0, w / 2]], cx, cy, a);

/**
 * The target frame of Secrets Manager and WAF, standing upright: a thick
 * ring broken at the diagonals, a tick across it at each side and diagonal
 * strokes through the gaps. `centre(cz)` draws the symbol in front of it.
 */
function targetFrame(ctx, c, centre) {
  const R = 22, w = 3.6, cz = 27, y = c.y - 6, t = 2.5;
  let out = slab(ctx, { y, t, material: M, smooth: true, pts: ringPts(c.x, cz, R, R - w, 40) });
  for (const a of [0, 90, 180, 270]) out += slab(ctx, { y: y - 0.3, t: t + 0.6, material: M, pts: barPts(c.x, cz, a, R - 6, R + 5, 3.4) });
  for (const [a, r0] of [[45, R + 1], [135, R - 12], [225, R + 1], [315, R - 12]]) out += slab(ctx, { y, t, material: M, pts: barPts(c.x, cz, a, r0, R + 7, 3) });
  return out + centre(cz);
}

/** A plus sign outline centred on (u, v), arm half-length a and half-width b. */
const plusPts = (u, v, a, b) => [[-b, -a], [b, -a], [b, -b], [a, -b], [a, b], [b, b], [b, a], [-b, a], [-b, b], [-a, b], [-a, -b], [-b, -b]].map(([p, q]) => [u + p, v + q]);

/* ---------- props ---------- */

/** IAM: an ID card with a padlock on its left half and text lines on its right. */
function iamProp(ctx, c) {
  const x = c.x - 26, y = c.y - 8, d = 4, yf = y + d;
  let out = card(ctx, { x, y, w: 52, h: 36, d, material: M });
  out += bars(ctx, yf, [[c.x + 3, 25, 18], [c.x + 3, 17.5, 12], [c.x + 3, 10, 18]]);
  out += padlock(ctx, { cx: c.x - 12, y: yf, z: 5, w: 19, d: 6, h: 15, material: "paperwhite" });
  return out;
}

/** IAM Identity Center: a cloud with a key in front of it. */
function identityCenterProp(ctx, c) {
  let out = slab(ctx, { y: c.y - 10, t: 6, material: M, smooth: true, pts: cloudPts(c.x - 2, 12, 1.0) });
  out += keyUp(ctx, { u: c.x - 6, v: 24, y: c.y + 2, r: 8.5, len: 32, a: -42, t: 3.5, material: "paperwhite" });
  return out;
}

/** Cognito: an ID card with text lines and a portrait, a round check badge on its lower right. */
function cognitoProp(ctx, c) {
  const x = c.x - 26, y = c.y - 8, d = 4, w = 46, yf = y + d;
  let out = card(ctx, { x, y, w, h: 34, d });
  out += bars(ctx, yf, [[x + 5, 23, 16], [x + 5, 15, 11]]);
  out += portraitPlate(ctx, { u: x + w - 21, v: 14, s: 16, y: yf });
  out += disc(ctx, { cu: c.x + 16, cv: 9.5, r: 9.5, y: yf + 2, t: 4 });
  out += checkMark(ctx, { u: c.x + 16, v: 9.5, s: 5, y: yf + 6, material: M });
  return out;
}

/** Directory Service: two ID cards, the back one offset up and to the left, a portrait on the front one. */
function directoryServiceProp(ctx, c) {
  let out = card(ctx, { x: c.x - 28, y: c.y - 10, z: 11, w: 42, h: 30, d: 3.5, material: "paperwhite" });
  const x = c.x - 16, w = 44, yf = c.y - 4 + 4;
  out += card(ctx, { x, y: c.y - 4, w, h: 32, d: 4 });
  out += bars(ctx, yf, [[x + 5, 20, 16], [x + 5, 12.5, 11]]);
  out += portraitPlate(ctx, { u: x + w - 21, v: 8, s: 16, y: yf });
  return out;
}

/** Cloud Directory: a database cylinder with a one-to-three node tree on its front. */
function cloudDirectoryProp(ctx, c) {
  const h = 40, r = 20, cx = c.x, cy = c.y;
  let out = cylinder(ctx, { cx, cy, z: 0, r, h, material: M });
  const S = (a, z) => [cx + (r + 1.6) * Math.cos((a * Math.PI) / 180), cy + (r + 1.6) * Math.sin((a * Math.PI) / 180), z];
  const R = { material: "paperwhite", w: 2.6 };
  out += rod(ctx, S(45, 31), S(45, 21), R) + rod(ctx, S(12, 21), S(45, 21), R) + rod(ctx, S(45, 21), S(78, 21), R);
  for (const a of [12, 45, 78]) out += rod(ctx, S(a, 21), S(a, 9), R);
  out += ball(ctx, S(45, 32), 4.6, "paperwhite");
  for (const a of [12, 78, 45]) out += ball(ctx, S(a, 8), 4.2, "paperwhite");
  return out;
}

/** Resource Access Manager: a tray with four shapes on it and a key lying in front. */
function ramProp(ctx, c) {
  let out = plate(ctx, { z: 0, h: 3, material: M, pts: rect(c.x - 26, c.y - 26, c.x + 26, c.y + 26) });
  const z = 3, s = 12;
  // Triangle: a pyramid.
  const [tx, ty] = [c.x - 12, c.y - 13], ap = [tx, ty, z + 16];
  const b = [[tx - 7.5, ty - 7.5, z], [tx + 7.5, ty - 7.5, z], [tx + 7.5, ty + 7.5, z], [tx - 7.5, ty + 7.5, z]];
  out += polyhedron(ctx, { material: "paperwhite", faces: [{ pts: b }, ...b.map((p, i) => ({ pts: [p, b[(i + 1) % 4], ap] }))] });
  // Circle: a short cylinder.
  out += cylinder(ctx, { cx: c.x - 12, cy: c.y + 3, z, r: 7, h: s, material: "paperwhite" });
  // Diamond: a square turned 45 degrees.
  const [dx, dy] = [c.x + 12, c.y - 13];
  out += plate(ctx, { z, h: s, material: "paperwhite", pts: [[dx, dy - 9], [dx + 9, dy], [dx, dy + 9], [dx - 9, dy]] });
  // Square: a cube.
  out += cube(ctx, { cx: c.x + 12, cy: c.y + 3, z, s: 13, r: 1.2, material: "paperwhite" });
  // The key lies flat along the front edge.
  const k = keyPts(c.x - 14, c.y + 18, 6.5, 34, 0);
  out += plate(ctx, { z, h: 3, material: "yellow", pts: k.shaft }) + plate(ctx, { z, h: 3, material: "yellow", pts: k.head });
  out += onFace(ctx, "top", c.x - 14, c.y + 18, z + 3, `<circle r="2.6" ${ctx.paint({ fill: "yellow-right", stroke: "ink", sw: 1 })}/>`);
  return out;
}

/** Verified Permissions: a page with two checks and a cross, a gear in front of its lower right. */
function verifiedPermissionsProp(ctx, c) {
  const x0 = c.x - 25, x1 = c.x + 9, h = 46, y = c.y - 8, t = 4, f = 9, yf = y + t;
  let out = slab(ctx, { y, t, material: M, pts: [[x0, 0], [x1, 0], [x1, h - f], [x1 - f, h], [x0, h]] });
  out += front(ctx, yf, `<path d="M${x1 - f} ${-h}V${-(h - f)}H${x1}Z" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 1 })}/>`);
  out += checkMark(ctx, { u: x0 + 8, v: 37, s: 4.5, y: yf }) + checkMark(ctx, { u: x0 + 8, v: 26, s: 4.5, y: yf });
  out += bars(ctx, yf, [[x0 + 15, 35, 11], [x0 + 15, 24, 8]]);
  out += slab(ctx, { y: yf, t: 1.8, material: "red", pts: turn(plusPts(0, 0, 5.5, 1.5), x0 + 8, 15, 45) });
  out += gear(ctx, { cx: c.x + 11, y: c.y + 2, cz: 15, r: 15, t: 5, teeth: 8, material: "paperwhite" });
  return out;
}

/** Secrets Manager: a padlock in the middle of the target frame. */
const secretsManagerProp = (ctx, c) => targetFrame(ctx, c, (cz) => padlock(ctx, { cx: c.x, y: c.y - 2, z: cz - 10, w: 17, d: 6, h: 14, material: "paperwhite" }));

/** GuardDuty: a shield in front of a gear. */
function guardDutyProp(ctx, c) {
  let out = gear(ctx, { cx: c.x, y: c.y - 8, cz: 26, r: 25, t: 5, teeth: 9, material: M });
  out += shield(ctx, { cu: c.x, y: c.y - 3, v0: 10, w: 24, h: 31, t: 4, material: "paperwhite", line: M + "-right" });
  return out;
}

/** Inspector: a magnifier whose lens holds three linked nodes. */
function inspectorProp(ctx, c) {
  const u = c.x - 6, v = 31, R = 18, r = 13, y = c.y - 3, t = 5;
  let out = disc(ctx, { cu: u, cv: v, r: r + 0.5, y: y + 1, t: 1.5, material: "blue" });
  out += slab(ctx, { y, t, material: M, smooth: true, pts: ringPts(u, v, R, r) });
  const N = [[u - 6, v + 4], [u + 5, v + 6], [u, v - 6]].map(([a, b]) => [a, y + 3, b]);
  out += rod(ctx, N[0], N[1], { material: "stone", w: 2.4 }) + rod(ctx, N[0], N[2], { material: "stone", w: 2.4 });
  for (const p of N) out += ball(ctx, p, 3.6, "paperwhite");
  out += slab(ctx, { y: y - 0.5, t: t + 1, material: M, pts: turn([[R - 1, -4], [R + 24, -4], [R + 24, 4], [R - 1, 4]], u, v, -45) });
  return out;
}

/** Detective: a figure with shoulders and a brimmed hat, a large magnifier held up in front on the left. */
function detectiveProp(ctx, c) {
  const cx = c.x + 8, cy = c.y - 5;
  let out = roundedBox(ctx, { x: cx - 13, y: cy - 8, z: 0, w: 26, d: 16, h: 21, r: 7, material: M });
  out += sphere(ctx, { cx, cy, cz: 28, r: 7.5, fill: "paperwhite-top" });
  out += cylinder(ctx, { cx, cy, z: 32.5, r: 13, h: 2, material: "charcoal" });
  out += cylinder(ctx, { cx, cy, z: 34.5, r: 7.5, h: 8, material: "charcoal" });
  // The magnifier.
  const u = c.x - 12, v = 19, y = c.y + 9, R = 11, r = 7.5;
  out += slab(ctx, { y, t: 4, material: "paperwhite", pts: turn([[R - 1, -2.8], [R + 12, -2.8], [R + 12, 2.8], [R - 1, 2.8]], u, v, -55) });
  out += disc(ctx, { cu: u, cv: v, r: r + 0.5, y: y + 0.5, t: 1.5, material: "blue" });
  out += slab(ctx, { y, t: 4, material: "paperwhite", smooth: true, pts: ringPts(u, v, R, r, 28) });
  return out;
}

/** Macie: the wide line of two tall peaks around a lower middle peak, a thick ribbon standing on the ground. */
function macieProp(ctx, c) {
  const line = [[-30, 3.5], [-16, 27], [-7, 4], [1, 17], [7, 5], [16, 27], [30, 3.5]];
  return facingSlab(ctx, { x: c.x + 3, y: c.y + 3, t: 7, pts: ribbonPts(line, 6.5) });
}

/** Security Hub: a hub with six spokes and nodes, a shield in its centre. */
function securityHubProp(ctx, c) {
  const y = c.y - 3, cz = 28, A = [90, 30, 150, 210, 270, 330];
  const at = (r, a) => [c.x + r * Math.cos((a * Math.PI) / 180), y + 2.5, cz + r * Math.sin((a * Math.PI) / 180)];
  let out = "";
  for (const a of A) out += rod(ctx, at(11, a), at(20, a), { material: "stone", w: 3 });
  for (const a of A) out += ball(ctx, at(22, a), 5, M);
  out += disc(ctx, { cu: c.x, cv: cz, r: 13, y, t: 5, material: "paperwhite" });
  out += shield(ctx, { cu: c.x, y: y + 5, v0: cz - 9, w: 15, h: 18, t: 2.2, material: M, line: "ink" });
  return out;
}

/** Security Lake: a shield with three rows of waves in front of its lower right. */
function securityLakeProp(ctx, c) {
  let out = shield(ctx, { cu: c.x - 8, y: c.y - 12, v0: 6, w: 32, h: 44, t: 6 });
  const wave = (y, z) => {
    const line = [];
    for (let k = 0; k <= 20; k++) line.push([c.x - 11 + k * 1.9, z + 2.8 * Math.sin((k / 20) * Math.PI * 4)]);
    return slab(ctx, { y, t: 3.5, material: "blue", smooth: true, pts: ribbonPts(line, 4.4) });
  };
  out += wave(c.y + 2, 22) + wave(c.y + 9, 13.5) + wave(c.y + 16, 5);
  return out;
}

/** Security Incident Response: a shield inside two thick round arrows. */
function incidentResponseProp(ctx, c) {
  const y = c.y - 4, cz = 27;
  let out = slab(ctx, { y, t: 4, material: M, smooth: true, pts: arcArrowPts(c.x, cz, 25, 5, 120, 10, 3.2, 16) });
  out += slab(ctx, { y, t: 4, material: M, smooth: true, pts: arcArrowPts(c.x, cz, 25, 5, 300, 190, 3.2, 16) });
  out += shield(ctx, { cu: c.x, y: y + 1, v0: 10, w: 26, h: 34, t: 5, material: "paperwhite", line: M + "-right" });
  return out;
}

/** Firewall Manager: a flame under a thick arc that carries four nodes. */
function firewallManagerProp(ctx, c) {
  const y = c.y - 6, cz = 23, R = 24, w = 4;
  let out = slab(ctx, { y, t: 3, material: M, smooth: true, pts: [...arcPts(c.x, cz, R, -22, 202, 24), ...arcPts(c.x, cz, R - w, 202, -22, 24)] });
  for (const a of [165, 115, 65, 15]) {
    const k = (a * Math.PI) / 180;
    out += ball(ctx, [c.x + (R - w / 2) * Math.cos(k), y + 1.5, cz + (R - w / 2) * Math.sin(k)], 4.6, "paperwhite");
  }
  out += flame(ctx, { cu: c.x, y: c.y - 1, v0: 0, s: 0.66 });
  return out;
}

/** Network Firewall: a cloud with a flame inside, a brick wall in front of its lower right. */
function networkFirewallProp(ctx, c) {
  let out = slab(ctx, { y: c.y - 12, t: 6, material: M, smooth: true, pts: cloudPts(c.x - 4, 10, 1.0) });
  out += flame(ctx, { cu: c.x - 13, y: c.y - 6, v0: 13, s: 0.42 });
  const x0 = c.x - 2, y = c.y + 4, d = 7, bh = 7, g = 0.6;
  const rows = [[[0, 13], [13, 26]], [[0, 6.5], [6.5, 19.5], [19.5, 26]], [[0, 13], [13, 26]]];
  rows.forEach((row, i) => {
    for (const [a, b] of row) out += roundedBox(ctx, { x: x0 + a + g, y, z: i * bh, w: b - a - 2 * g, d, h: bh - g, r: 1, material: "red" });
  });
  return out;
}

/** WAF: a flame in the middle of the target frame. */
const wafProp = (ctx, c) => targetFrame(ctx, c, (cz) => flame(ctx, { cu: c.x, y: c.y - 2, v0: cz - 15, s: 0.55 }));

/** Shield: a large shield with a round plus badge at its lower right. */
function shieldProp(ctx, c) {
  let out = shield(ctx, { cu: c.x - 5, y: c.y - 7, v0: 0, w: 36, h: 48, t: 7 });
  out += disc(ctx, { cu: c.x + 14, cv: 11, r: 11, y: c.y + 2, t: 4 });
  out += slab(ctx, { y: c.y + 6, t: 2, material: M, pts: plusPts(c.x + 14, 11, 7, 2) });
  return out;
}

/** Signer: a scalloped seal with a check, a large pen nib signing on a line. */
function signerProp(ctx, c) {
  // The signature line lies on the ground in front.
  let out = plate(ctx, { z: 0, h: 2, material: "charcoal", pts: rect(c.x - 26, c.y + 12, c.x + 22, c.y + 16) });
  const u = c.x - 13, v = 38, n = 10, seal = [];
  for (let k = 0; k < n * 4; k++) {
    const a = (k / (n * 4)) * Math.PI * 2, r = 13.5 + 2 * Math.cos(a * n);
    seal.push([u + r * Math.cos(a), v + r * Math.sin(a)]);
  }
  out += slab(ctx, { y: c.y - 12, t: 5, material: M, smooth: true, pts: seal });
  out += checkMark(ctx, { u, v, s: 6.5, y: c.y - 7, w: 3.6 });
  // The pen: a large nib whose tip touches the line, its shaft a thin rod rising to the upper right.
  const tip = [c.x - 3, 3], a = 48, y = c.y - 2;
  const far = turn([[52, 0]], ...tip, a)[0], near = turn([[28, 0]], ...tip, a)[0];
  out += rod(ctx, [near[0], y + 3, near[1]], [far[0], y + 3, far[1]], { material: "charcoal", w: 3.6 });
  out += slab(ctx, { y, t: 6, material: M, pts: turn([[0, 0], [13, -10], [27, -10], [27, 10], [13, 10]], ...tip, a) });
  out += slab(ctx, { y: y - 0.5, t: 7, material: "paperwhite", pts: turn([[26, -11], [31, -11], [31, 11], [26, 11]], ...tip, a) });
  const hole = turn([[14, 0]], ...tip, a)[0], slit = turn([[2, 0], [11, 0]], ...tip, a);
  out += front(ctx, y + 6, `<path d="M${f2(slit[0][0])} ${f2(-slit[0][1])}L${f2(slit[1][0])} ${f2(-slit[1][1])}" ${ctx.paint({ stroke: "ink", sw: 1.8 })}/>` +
    `<circle cx="${f2(hole[0])}" cy="${f2(-hole[1])}" r="3" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 1.2 })}/>`);
  return out;
}

/** Security Agent: a large shield with a round badge: a check inside a refresh arrow. */
function securityAgentProp(ctx, c) {
  let out = shield(ctx, { cu: c.x - 5, y: c.y - 7, v0: 0, w: 36, h: 48, t: 7 });
  const u = c.x + 13, v = 14, y = c.y + 2;
  out += disc(ctx, { cu: u, cv: v, r: 10, y, t: 3.5 });
  out += slab(ctx, { y: y + 0.5, t: 4, material: M, smooth: true, pts: arcArrowPts(u, v, 15, 4, 120, 350, 3, 24) });
  out += checkMark(ctx, { u, v, s: 5, y: y + 3.5, material: M });
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconIam = svc("iam", "AWS IAM", "Quản lý danh tính và quyền truy cập", "AWS-Identity-and-Access-Management", iamProp, 36);
export const awsIconIamIdentityCenter = svc("iam-identity-center", "AWS IAM Identity Center", "Single Sign-On", "AWS-IAM-Identity-Center", identityCenterProp, 48);
export const awsIconCognito = svc("cognito", "Amazon Cognito", "Xác thực người dùng ứng dụng", "Amazon-Cognito", cognitoProp, 34);
export const awsIconDirectoryService = svc("directory-service", "AWS Directory Service", "Dịch vụ Active Directory", "AWS-Directory-Service", directoryServiceProp, 41);
export const awsIconCloudDirectory = svc("cloud-directory", "Amazon Cloud Directory", "Quản lý dữ liệu phân cấp", "Amazon-Cloud-Directory", cloudDirectoryProp, 40);
export const awsIconResourceAccessManager = svc("resource-access-manager", "AWS Resource Access Manager", "Chia sẻ tài nguyên giữa tài khoản", "AWS-Resource-Access-Manager", ramProp, 19);
export const awsIconVerifiedPermissions = svc("verified-permissions", "Amazon Verified Permissions", "Quản lý quyền cấp ứng dụng", "Amazon-Verified-Permissions", verifiedPermissionsProp, 46);
export const awsIconSecretsManager = svc("secrets-manager", "AWS Secrets Manager", "Quản lý thông tin bí mật", "AWS-Secrets-Manager", secretsManagerProp, 54);
export const awsIconGuardDuty = svc("guardduty", "Amazon GuardDuty", "Phát hiện mối đe dọa", "Amazon-GuardDuty", guardDutyProp, 51);
export const awsIconInspector = svc("inspector", "Amazon Inspector", "Quét lỗ hổng bảo mật", "Amazon-Inspector", inspectorProp, 49);
export const awsIconDetective = svc("detective", "Amazon Detective", "Điều tra sự cố bảo mật", "Amazon-Detective", detectiveProp, 43);
export const awsIconMacie = svc("macie", "Amazon Macie", "Phát hiện dữ liệu nhạy cảm", "Amazon-Macie", macieProp, 31);
export const awsIconSecurityHub = svc("security-hub", "AWS Security Hub", "Quản lý bảo mật tập trung", "AWS-Security-Hub", securityHubProp, 55);
export const awsIconSecurityLake = svc("security-lake", "Amazon Security Lake", "Data lake bảo mật", "Amazon-Security-Lake", securityLakeProp, 50);
export const awsIconSecurityIncidentResponse = svc("security-incident-response", "AWS Security Incident Response", "Ứng phó sự cố bảo mật", "AWS-Security-Incident-Response", incidentResponseProp, 55);
export const awsIconFirewallManager = svc("firewall-manager", "AWS Firewall Manager", "Quản trị firewall tập trung", "AWS-Firewall-Manager", firewallManagerProp, 50);
export const awsIconNetworkFirewall = svc("network-firewall", "AWS Network Firewall", "Firewall mạng", "AWS-Network-Firewall", networkFirewallProp, 44);
export const awsIconWaf = svc("waf", "AWS WAF", "Web Application Firewall", "AWS-WAF", wafProp, 54);
export const awsIconShield = svc("shield", "AWS Shield", "Bảo vệ chống DDoS", "AWS-Shield", shieldProp, 48);
export const awsIconSigner = svc("signer", "AWS Signer", "Ký mã kỹ thuật số", "AWS-Signer", signerProp, 54);
export const awsIconSecurityAgent = svc("security-agent", "AWS Security Agent", "AI agent bảo mật", "AWS-Security-Agent", securityAgentProp, 48);

/** Group 10 in the icon set, catalog order. */
export const ICON_SECURITY_SERVICES = Object.freeze([
  awsIconIam, awsIconIamIdentityCenter, awsIconCognito, awsIconDirectoryService, awsIconCloudDirectory,
  awsIconResourceAccessManager, awsIconVerifiedPermissions, awsIconSecretsManager, awsIconGuardDuty, awsIconInspector,
  awsIconDetective, awsIconMacie, awsIconSecurityHub, awsIconSecurityLake, awsIconSecurityIncidentResponse,
  awsIconFirewallManager, awsIconNetworkFirewall, awsIconWaf, awsIconShield, awsIconSigner, awsIconSecurityAgent,
]);
