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
import { polyhedron } from "../../core/shapes.js";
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
  out += front(ctx, y + t, `<path d="${d}" ${ctx.paint({ stroke: line, sw: 1.8 })}/>`);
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

/** A portrait frame (head and shoulders) at local (u, v), size s, for a card face. */
const portrait = (ctx, u, v, s) =>
  `<rect x="${f2(u)}" y="${f2(v)}" width="${f2(s)}" height="${f2(s)}" rx="1" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 1 })}/>` +
  `<circle cx="${f2(u + s / 2)}" cy="${f2(v + s * 0.38)}" r="${f2(s * 0.18)}" ${ctx.paint({ stroke: M + "-right", sw: 1.6 })}/>` +
  `<path d="M${f2(u + s * 0.2)} ${f2(v + s * 0.88)}A${f2(s * 0.32)} ${f2(s * 0.3)} 0 0 1 ${f2(u + s * 0.8)} ${f2(v + s * 0.88)}" ${ctx.paint({ stroke: M + "-right", sw: 1.6 })}/>`;

/** Short text lines at local (u, v) on a card face. */
const textLines = (ctx, u, v, w, n, gap = 5, color = "paperwhite-top") => {
  let f = "";
  for (let k = 0; k < n; k++) f += `<path d="M${f2(u)} ${f2(v + k * gap)}h${f2(w - (k % 2) * w * 0.35)}" ${ctx.paint({ stroke: color, sw: 1.8 })}/>`;
  return f;
};

/** A radial bar lying on the ground, from radius r0 to r1 at angle a. */
const barPts = (cx, cy, a, r0, r1, w) => turn([[r0, -w / 2], [r1, -w / 2], [r1, w / 2], [r0, w / 2]], cx, cy, a);

/**
 * The target frame of Secrets Manager and WAF, lying on the ground: a ring
 * broken at the diagonals, a tick across it at each side, diagonal strokes
 * through the gaps. `centre` draws the symbol standing in the middle.
 */
function targetFrame(ctx, c, centre) {
  const R = 23, w = 2.6, back = [], fwd = [];
  const put = (depth, svg) => (depth > 0.5 ? fwd : back).push(svg);
  const P = (pts) => plate(ctx, { z: 0, h: 2, material: "paperwhite", pts });
  for (const a of [0, 90, 180, 270]) {
    const k = (a * Math.PI) / 180, dep = Math.cos(k) + Math.sin(k);
    put(dep, P([...arcPts(c.x, c.y, R, a - 33, a + 33, 10), ...arcPts(c.x, c.y, R - w, a + 33, a - 33, 10)]));
    put(dep, plate(ctx, { z: 0, h: 3, material: M, pts: barPts(c.x, c.y, a, R - 5, R + 4, 2.6) }));
  }
  for (const a of [45, 135, 225, 315]) {
    const k = (a * Math.PI) / 180;
    put(Math.cos(k) + Math.sin(k), plate(ctx, { z: 0, h: 2, material: M, pts: barPts(c.x, c.y, a, R - 7, R + 5, 2.4) }));
  }
  return back.join("") + centre + fwd.join("");
}

/* ---------- props ---------- */

/** IAM: a panel with a padlock on its left half and text lines on its right. */
function iamProp(ctx, c) {
  const x = c.x - 26, y = c.y - 8, w = 52, h = 34;
  let out = card(ctx, { x, y, w, h, d: 3.5, material: M, draw: (W) => textLines(ctx, W * 0.56, 12, W * 0.34, 3, 6) });
  out += padlock(ctx, { cx: c.x - 12, y: c.y - 2, z: 0, w: 18, d: 7, h: 15, material: "paperwhite" });
  return out;
}

/** IAM Identity Center: a cloud with a key in front of it. */
function identityCenterProp(ctx, c) {
  let out = slab(ctx, { y: c.y - 10, t: 6, material: M, smooth: true, pts: cloudPts(c.x - 2, 12, 1.0) });
  out += keyUp(ctx, { u: c.x - 6, v: 24, y: c.y + 2, r: 8.5, len: 32, a: -42, t: 3.5, material: "paperwhite" });
  return out;
}

/** Cognito: an ID card with a portrait, a round check badge in front. */
function cognitoProp(ctx, c) {
  let out = card(ctx, { x: c.x - 26, y: c.y - 8, z: 8, w: 46, h: 30, d: 3, draw: (W, H) => portrait(ctx, W - 19, 5, 15) + textLines(ctx, 5, 13, 16, 2, 6) });
  out += roundedBox(ctx, { x: c.x - 22, y: c.y - 9, z: 0, w: 38, d: 5, h: 8, r: 1.5, material: "stone" });
  out += disc(ctx, { cu: c.x + 14, cv: 11, r: 10, y: c.y + 2, t: 3.5, material: "paperwhite" });
  out += front(ctx, c.y + 5.5, `<path d="${checkD(c.x + 14, 11, 5)}" ${ctx.paint({ stroke: M + "-right", sw: 2.4 })}/>`);
  return out;
}

/** Directory Service: two ID cards, one behind and above the other, a portrait on the front one. */
function directoryServiceProp(ctx, c) {
  let out = card(ctx, { x: c.x - 22, y: c.y - 12, z: 14, w: 46, h: 30, d: 3, material: "paperwhite" });
  out += card(ctx, { x: c.x - 26, y: c.y - 2, z: 0, w: 46, h: 30, d: 3, draw: (W) => portrait(ctx, W - 19, 6, 15) + textLines(ctx, 5, 14, 16, 2, 6) });
  return out;
}

/** Cloud Directory: a database cylinder with a small node tree on its top. */
function cloudDirectoryProp(ctx, c) {
  const h = 34, cx = c.x, cy = c.y;
  let out = cylinder(ctx, { cx, cy, z: 0, r: 20, h, material: M });
  const root = [cx - 9, cy - 9], kids = [[cx - 8, cy + 9], [cx + 1, cy + 6], [cx + 9, cy - 1]], mid = [cx - 2, cy - 2];
  const L = (a, b) => `M${f2(a[0] - cx)} ${f2(a[1] - cy)}L${f2(b[0] - cx)} ${f2(b[1] - cy)}`;
  const d = L(root, mid) + kids.map((k) => L(mid, k)).join("");
  out += onFace(ctx, "top", cx, cy, h, `<path d="${d}" ${ctx.paint({ stroke: "ink", sw: 2 })}/>`);
  for (const [x, y] of [root, ...kids].sort((p, q) => p[0] + p[1] - q[0] - q[1])) out += cylinder(ctx, { cx: x, cy: y, z: h, r: 3.2, h: 3.5, material: "paperwhite" });
  return out;
}

/** Resource Access Manager: a tray with four shapes on it and a key lying in front. */
function ramProp(ctx, c) {
  let out = plate(ctx, { z: 0, h: 3, material: M, pts: [[c.x - 26, c.y - 26], [c.x + 26, c.y - 26], [c.x + 26, c.y + 26], [c.x - 26, c.y + 26]] });
  const z = 3, s = 10;
  // Triangle: a pyramid.
  const [tx, ty] = [c.x - 12, c.y - 13], ap = [tx, ty, z + 13];
  const b = [[tx - 6, ty - 6, z], [tx + 6, ty - 6, z], [tx + 6, ty + 6, z], [tx - 6, ty + 6, z]];
  out += polyhedron(ctx, { material: "paperwhite", faces: [{ pts: b }, ...b.map((p, i) => ({ pts: [p, b[(i + 1) % 4], ap] }))] });
  // Circle: a short cylinder.
  out += cylinder(ctx, { cx: c.x - 12, cy: c.y + 3, z, r: 6, h: s, material: "paperwhite" });
  // Diamond: a square turned 45 degrees.
  const [dx, dy] = [c.x + 12, c.y - 13];
  out += plate(ctx, { z, h: s, material: "paperwhite", pts: [[dx, dy - 8], [dx + 8, dy], [dx, dy + 8], [dx - 8, dy]] });
  // Square: a cube.
  out += cube(ctx, { cx: c.x + 12, cy: c.y + 3, z, s, r: 1.2, material: "paperwhite" });
  // The key lies flat along the front edge.
  const k = keyPts(c.x - 15, c.y + 18, 5.5, 30, 0);
  out += plate(ctx, { z, h: 2.5, material: "yellow", pts: k.shaft }) + plate(ctx, { z, h: 2.5, material: "yellow", pts: k.head });
  out += onFace(ctx, "top", c.x - 15, c.y + 18, z + 2.5, `<circle r="2.2" ${ctx.paint({ fill: "yellow-right", stroke: "ink", sw: 1 })}/>`);
  return out;
}

/** Verified Permissions: a page with two checks and a cross, a gear in front. */
function verifiedPermissionsProp(ctx, c) {
  const x0 = c.x - 24, x1 = c.x + 10, h = 46, y = c.y - 8, t = 3, f = 8;
  let out = slab(ctx, { y, t, material: "paperwhite", pts: [[x0, 0], [x1, 0], [x1, h - f], [x1 - f, h], [x0, h]] });
  let d = `<path d="M${x1 - f} ${-h}V${-(h - f)}H${x1}" ${ctx.paint({ stroke: "ink", sw: 1.2 })}/>`;
  d += `<path d="${checkD(x0 + 8, 38, 3.5)}${checkD(x0 + 8, 28, 3.5)}" ${ctx.paint({ stroke: M + "-right", sw: 2.4 })}/>`;
  d += `<path d="M${x0 + 5} ${-21}L${x0 + 11} ${-15}M${x0 + 11} ${-21}L${x0 + 5} ${-15}" ${ctx.paint({ stroke: "red-right", sw: 2.4 })}/>`;
  out += front(ctx, y + t, d);
  out += gear(ctx, { cx: c.x + 10, y: c.y + 2, cz: 14, r: 14, t: 5, teeth: 8, material: M });
  return out;
}

/** Secrets Manager: a padlock standing in the target frame. */
const secretsManagerProp = (ctx, c) => targetFrame(ctx, c, padlock(ctx, { cx: c.x, y: c.y - 4, z: 0, w: 20, d: 8, h: 17, material: M }));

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
  out += rod(ctx, N[0], N[1], { material: "stone", w: 2 }) + rod(ctx, N[0], N[2], { material: "stone", w: 2 });
  for (const p of N) out += ball(ctx, p, 3.2, "paperwhite");
  out += slab(ctx, { y: y - 0.5, t: t + 1, material: M, pts: turn([[R - 1, -3.5], [R + 24, -3.5], [R + 24, 3.5], [R - 1, 3.5]], u, v, -45) });
  return out;
}

/** Detective: a figure in a brimmed hat holding a magnifier. */
function detectiveProp(ctx, c) {
  const cx = c.x + 5, cy = c.y - 4;
  let out = roundedBox(ctx, { x: cx - 10, y: cy - 7, z: 0, w: 20, d: 14, h: 22, r: 5, material: M });
  out += sphere(ctx, { cx, cy, cz: 28, r: 6.5, fill: "paperwhite-top" });
  out += cylinder(ctx, { cx, cy, z: 32.5, r: 11.5, h: 1.6, material: "charcoal" });
  out += cylinder(ctx, { cx, cy, z: 34, r: 6.5, h: 7, material: "charcoal" });
  // The magnifier, held up in front on the left.
  const u = c.x - 13, v = 18, y = c.y + 9;
  out += slab(ctx, { y, t: 3, material: "paperwhite", pts: turn([[6, -2], [17, -2], [17, 2], [6, 2]], u, v, -50) });
  out += disc(ctx, { cu: u, cv: v, r: 6.5, y: y + 0.5, t: 1.2, material: "blue" });
  out += slab(ctx, { y, t: 3, material: "paperwhite", smooth: true, pts: ringPts(u, v, 9, 6.5, 24) });
  return out;
}

/** Macie: the zigzag of three peaks, a thick ribbon standing on the ground. */
function macieProp(ctx, c) {
  const line = [[-27, 3], [-17, 32], [-8, 5], [2, 23], [8, 12], [17, 32], [27, 3]].map(([u, v]) => [c.x + u, v]);
  return slab(ctx, { y: c.y - 3, t: 6, material: M, pts: ribbonPts(line, 5.5) });
}

/** Security Hub: a hub with six spokes and nodes, a shield in its centre. */
function securityHubProp(ctx, c) {
  const y = c.y - 3, cz = 27, A = [0, 60, 120, 180, 240, 300];
  const at = (r, a) => [c.x + r * Math.cos((a * Math.PI) / 180), y + 2.5, cz + r * Math.sin((a * Math.PI) / 180)];
  let out = "";
  for (const a of A) out += rod(ctx, at(10, a), at(20, a), { material: "stone", w: 2.4 });
  for (const a of A) out += ball(ctx, at(22, a), 4, "paperwhite");
  out += disc(ctx, { cu: c.x, cv: cz, r: 11.5, y, t: 5, material: M });
  out += shield(ctx, { cu: c.x, y: y + 5, v0: cz - 8, w: 13, h: 16, t: 1.8, material: "paperwhite", line: M + "-right" });
  return out;
}

/** Security Lake: a shield with three rows of waves in front of it. */
function securityLakeProp(ctx, c) {
  let out = shield(ctx, { cu: c.x - 8, y: c.y - 12, v0: 6, w: 32, h: 42 });
  const wave = (y, z) => {
    const line = [];
    for (let k = 0; k <= 16; k++) line.push([c.x - 10 + k * 2.3, z + 2.2 * Math.sin((k / 16) * Math.PI * 4)]);
    return slab(ctx, { y, t: 3, material: "blue", smooth: true, pts: ribbonPts(line, 3) });
  };
  out += wave(c.y + 2, 20) + wave(c.y + 9, 12) + wave(c.y + 16, 4);
  return out;
}

/** Security Incident Response: a shield inside two round arrows. */
function incidentResponseProp(ctx, c) {
  const y = c.y - 3, cz = 26;
  let out = slab(ctx, { y, t: 3.5, material: "paperwhite", smooth: true, pts: arcArrowPts(c.x, cz, 23, 3.5, 115, 5) });
  out += slab(ctx, { y, t: 3.5, material: "paperwhite", smooth: true, pts: arcArrowPts(c.x, cz, 23, 3.5, 295, 185) });
  out += shield(ctx, { cu: c.x, y: y - 1, v0: 9, w: 26, h: 33, t: 5 });
  return out;
}

/** Firewall Manager: a flame under an arc that carries three nodes. */
function firewallManagerProp(ctx, c) {
  const y = c.y - 6, cz = 20, R = 23;
  let out = slab(ctx, { y, t: 2.5, material: "paperwhite", smooth: true, pts: [...arcPts(c.x, cz, R, -25, 205, 24), ...arcPts(c.x, cz, R - 2.5, 205, -25, 24)] });
  for (const a of [168, 112, 45]) {
    const k = (a * Math.PI) / 180;
    out += ball(ctx, [c.x + (R - 1.2) * Math.cos(k), y + 1.2, cz + (R - 1.2) * Math.sin(k)], 4, M);
  }
  out += flame(ctx, { cu: c.x, y: c.y - 1, v0: 0, s: 0.68 });
  return out;
}

/** Network Firewall: a cloud with a brick wall in front of its lower right. */
function networkFirewallProp(ctx, c) {
  let out = slab(ctx, { y: c.y - 12, t: 6, material: M, smooth: true, pts: cloudPts(c.x - 4, 10, 1.0) });
  const x0 = c.x - 2, y = c.y + 4, d = 7, bh = 7, g = 0.6;
  const rows = [[[0, 13], [13, 26]], [[0, 6.5], [6.5, 19.5], [19.5, 26]], [[0, 13], [13, 26]]];
  rows.forEach((row, i) => {
    for (const [a, b] of row) out += roundedBox(ctx, { x: x0 + a + g, y, z: i * bh, w: b - a - 2 * g, d, h: bh - g, r: 1, material: "red" });
  });
  return out;
}

/** WAF: a flame standing in the target frame. */
const wafProp = (ctx, c) => targetFrame(ctx, c, flame(ctx, { cu: c.x, y: c.y - 2, v0: 0, s: 0.62 }));

/** Shield: a large shield with a round plus badge at its lower right. */
function shieldProp(ctx, c) {
  let out = shield(ctx, { cu: c.x - 5, y: c.y - 6, v0: 0, w: 36, h: 48 });
  out += disc(ctx, { cu: c.x + 14, cv: 11, r: 10, y: c.y + 2, t: 3.5 });
  const plus = [[-1.6, -6], [1.6, -6], [1.6, -1.6], [6, -1.6], [6, 1.6], [1.6, 1.6], [1.6, 6], [-1.6, 6], [-1.6, 1.6], [-6, 1.6], [-6, -1.6], [-1.6, -1.6]];
  out += slab(ctx, { y: c.y + 5.5, t: 1.6, material: M, pts: plus.map(([u, v]) => [c.x + 14 + u, 11 + v]) });
  return out;
}

/** Signer: a scalloped seal with a check, a pen nib signing on a line. */
function signerProp(ctx, c) {
  // The signature line lies on the ground in front.
  let out = plate(ctx, { z: 0, h: 1.5, material: "charcoal", pts: [[c.x - 24, c.y + 12], [c.x + 20, c.y + 12], [c.x + 20, c.y + 15], [c.x - 24, c.y + 15]] });
  const u = c.x - 10, v = 33, n = 12, seal = [];
  for (let k = 0; k < n * 4; k++) {
    const a = (k / (n * 4)) * Math.PI * 2, r = 12 + 1.8 * Math.cos(a * n);
    seal.push([u + r * Math.cos(a), v + r * Math.sin(a)]);
  }
  out += slab(ctx, { y: c.y - 10, t: 4, material: M, smooth: true, pts: seal });
  out += front(ctx, c.y - 6, `<path d="${checkD(u, v, 5.5)}" ${ctx.paint({ stroke: "paperwhite-top", sw: 2.6 })}/>`);
  // The pen: nib tip near the line, barrel rising to the upper right.
  const tip = [c.x - 2, 4], a = 55, y = c.y;
  out += slab(ctx, { y, t: 4, material: "charcoal", pts: turn([[17, -5], [40, -5], [40, 5], [17, 5]], ...tip, a) });
  out += slab(ctx, { y: y + 0.5, t: 3, material: "metal", pts: turn([[0, 0], [9, -6], [17, -6], [17, 6], [9, 6]], ...tip, a) });
  const hole = turn([[10, 0]], ...tip, a)[0], slit = turn([[1.5, 0], [8, 0]], ...tip, a);
  out += front(ctx, y + 3.5, `<path d="M${f2(slit[0][0])} ${f2(-slit[0][1])}L${f2(slit[1][0])} ${f2(-slit[1][1])}" ${ctx.paint({ stroke: "ink", sw: 1 })}/>` +
    `<circle cx="${f2(hole[0])}" cy="${f2(-hole[1])}" r="1.6" ${ctx.paint({ fill: "ink" })}/>`);
  return out;
}

/** Security Agent: a large shield with a round badge: a check inside a refresh arrow. */
function securityAgentProp(ctx, c) {
  let out = shield(ctx, { cu: c.x - 5, y: c.y - 6, v0: 0, w: 36, h: 48 });
  const u = c.x + 13, v = 14, y = c.y + 4;
  out += disc(ctx, { cu: u, cv: v, r: 9.5, y, t: 3 });
  out += slab(ctx, { y: y + 0.5, t: 3.2, material: M, smooth: true, pts: arcArrowPts(u, v, 14.5, 3.2, 110, 340, 2.6, 22) });
  out += front(ctx, y + 3, `<path d="${checkD(u, v, 5)}" ${ctx.paint({ stroke: M + "-right", sw: 2.4 })}/>`);
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconIam = svc("iam", "AWS IAM", "Quản lý danh tính và quyền truy cập", "AWS-Identity-and-Access-Management", iamProp, 34);
export const awsIconIamIdentityCenter = svc("iam-identity-center", "AWS IAM Identity Center", "Single Sign-On", "AWS-IAM-Identity-Center", identityCenterProp, 48);
export const awsIconCognito = svc("cognito", "Amazon Cognito", "Xác thực người dùng ứng dụng", "Amazon-Cognito", cognitoProp, 38);
export const awsIconDirectoryService = svc("directory-service", "AWS Directory Service", "Dịch vụ Active Directory", "AWS-Directory-Service", directoryServiceProp, 44);
export const awsIconCloudDirectory = svc("cloud-directory", "Amazon Cloud Directory", "Quản lý dữ liệu phân cấp", "Amazon-Cloud-Directory", cloudDirectoryProp, 38);
export const awsIconResourceAccessManager = svc("resource-access-manager", "AWS Resource Access Manager", "Chia sẻ tài nguyên giữa tài khoản", "AWS-Resource-Access-Manager", ramProp, 16);
export const awsIconVerifiedPermissions = svc("verified-permissions", "Amazon Verified Permissions", "Quản lý quyền cấp ứng dụng", "Amazon-Verified-Permissions", verifiedPermissionsProp, 46);
export const awsIconSecretsManager = svc("secrets-manager", "AWS Secrets Manager", "Quản lý thông tin bí mật", "AWS-Secrets-Manager", secretsManagerProp, 28);
export const awsIconGuardDuty = svc("guardduty", "Amazon GuardDuty", "Phát hiện mối đe dọa", "Amazon-GuardDuty", guardDutyProp, 51);
export const awsIconInspector = svc("inspector", "Amazon Inspector", "Quét lỗ hổng bảo mật", "Amazon-Inspector", inspectorProp, 49);
export const awsIconDetective = svc("detective", "Amazon Detective", "Điều tra sự cố bảo mật", "Amazon-Detective", detectiveProp, 41);
export const awsIconMacie = svc("macie", "Amazon Macie", "Phát hiện dữ liệu nhạy cảm", "Amazon-Macie", macieProp, 35);
export const awsIconSecurityHub = svc("security-hub", "AWS Security Hub", "Quản lý bảo mật tập trung", "AWS-Security-Hub", securityHubProp, 53);
export const awsIconSecurityLake = svc("security-lake", "Amazon Security Lake", "Data lake bảo mật", "Amazon-Security-Lake", securityLakeProp, 48);
export const awsIconSecurityIncidentResponse = svc("security-incident-response", "AWS Security Incident Response", "Ứng phó sự cố bảo mật", "AWS-Security-Incident-Response", incidentResponseProp, 52);
export const awsIconFirewallManager = svc("firewall-manager", "AWS Firewall Manager", "Quản trị firewall tập trung", "AWS-Firewall-Manager", firewallManagerProp, 47);
export const awsIconNetworkFirewall = svc("network-firewall", "AWS Network Firewall", "Firewall mạng", "AWS-Network-Firewall", networkFirewallProp, 44);
export const awsIconWaf = svc("waf", "AWS WAF", "Web Application Firewall", "AWS-WAF", wafProp, 35);
export const awsIconShield = svc("shield", "AWS Shield", "Bảo vệ chống DDoS", "AWS-Shield", shieldProp, 48);
export const awsIconSigner = svc("signer", "AWS Signer", "Ký mã kỹ thuật số", "AWS-Signer", signerProp, 47);
export const awsIconSecurityAgent = svc("security-agent", "AWS Security Agent", "AI agent bảo mật", "AWS-Security-Agent", securityAgentProp, 48);

/** Group 10 in the icon set, catalog order. */
export const ICON_SECURITY_SERVICES = Object.freeze([
  awsIconIam, awsIconIamIdentityCenter, awsIconCognito, awsIconDirectoryService, awsIconCloudDirectory,
  awsIconResourceAccessManager, awsIconVerifiedPermissions, awsIconSecretsManager, awsIconGuardDuty, awsIconInspector,
  awsIconDetective, awsIconMacie, awsIconSecurityHub, awsIconSecurityLake, awsIconSecurityIncidentResponse,
  awsIconFirewallManager, awsIconNetworkFirewall, awsIconWaf, awsIconShield, awsIconSigner, awsIconSecurityAgent,
]);
