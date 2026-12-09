/**
 * Building blocks for the icon-based AWS set. Each function draws in world
 * units and returns an SVG fragment; the caller orders the parts back to
 * front (smaller x + y first, lower z first).
 *
 * The set redraws the main shape of each official service icon as solids
 * (member decision, COMP-939 option A). No icon file is copied: every shape
 * here is built from points, boxes, balls and rods.
 */

import { polyPath, openPath } from "../../core/context.js";
import { roundedBox, cylinder, sphere, onFace, shadeFor } from "../../core/shapes.js";
import { slab } from "../aws/props.js";

export { slab };

/** Points on a circle arc in a 2D plane; angles in degrees. */
export function arcPts(cu, cv, r, a0, a1, n = 12) {
  const out = [];
  for (let k = 0; k <= n; k++) {
    const a = ((a0 + ((a1 - a0) * k) / n) * Math.PI) / 180;
    out.push([cu + r * Math.cos(a), cv + r * Math.sin(a)]);
  }
  return out;
}

/**
 * A flat shape lying on the ground (or at height z) with a small thickness:
 * the outline `pts` is in the x–y plane. Works for concave outlines when h
 * is small.
 * @param {{pts:number[][], z?:number, h?:number, material?:string}} o
 */
export function plate(ctx, o) {
  const { pts } = o;
  const z = o.z ?? 0, h = o.h ?? 2.5, m = o.material ?? "stone";
  let area = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    area += a[0] * b[1] - b[0] * a[1];
  }
  const sign = area >= 0 ? 1 : -1;
  const walls = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    const n = [(sign * dy) / len, (-sign * dx) / len, 0];
    if (n[0] + n[1] <= 1e-9) continue;
    const quad = [[a[0], a[1], z], [b[0], b[1], z], [b[0], b[1], z + h], [a[0], a[1], z + h]];
    walls.push({ quad, n, depth: a[0] + b[0] + a[1] + b[1] });
  }
  walls.sort((p, q) => p.depth - q.depth);
  let out = "";
  for (const wl of walls) {
    out += `<path d="${polyPath(wl.quad.map((p) => ctx.P(...p)))}" ${ctx.paint({ fill: `${m}-${shadeFor(wl.n)}`, stroke: "ink", sw: 0.9 })}/>`;
  }
  out += `<path d="${polyPath(pts.map((p) => ctx.P(p[0], p[1], z + h)))}" ${ctx.paint({ fill: `${m}-top`, stroke: "ink" })}/>`;
  return out;
}

/**
 * Outline of a straight arrow from `a` to `b` (2D points), for `plate` or
 * `slab`. `w` shaft width, `hw` head width, `hl` head length.
 */
export function arrowPts(a, b, w = 5, hw = 12, hl = 9) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const at = (s, t) => [a[0] + ux * s + nx * t, a[1] + uy * s + ny * t];
  const sh = L - hl;
  return [at(0, -w / 2), at(sh, -w / 2), at(sh, -hw / 2), at(L, 0), at(sh, hw / 2), at(sh, w / 2), at(0, w / 2)];
}

/**
 * A rod between two world points, drawn as a rounded tube on screen.
 * @param {number[]} a @param {number[]} b world points [x, y, z]
 */
export function rod(ctx, a, b, { material = "metal", w = 3.2 } = {}) {
  const d = openPath([ctx.P(...a), ctx.P(...b)]);
  return `<path d="${d}" ${ctx.paint({ stroke: "ink", sw: w + 2.2 })}/>` +
    `<path d="${d}" ${ctx.paint({ stroke: `${material}-left`, sw: w })}/>`;
}

/** A ball centred on a world point. */
export const ball = (ctx, p, r, material = "stone") => sphere(ctx, { cx: p[0], cy: p[1], cz: p[2], r, fill: `${material}-top` });

/** Gear outline in a 2D plane: n teeth between radii ri and ro. */
export function gearPts(cu, cv, ri, ro, n) {
  const pts = [];
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2, s = Math.PI / n;
    for (const [da, r] of [[-s * 0.55, ri], [-s * 0.3, ro], [s * 0.3, ro], [s * 0.55, ri]]) {
      pts.push([cu + r * Math.cos(a + da), cv + r * Math.sin(a + da)]);
    }
  }
  return pts;
}

/** A gear standing upright in the x–z plane, with its hub ring on the front. */
export function gear(ctx, { cx, y, cz, r, t = 4, teeth = 8, material = "metal" }) {
  let out = slab(ctx, { y, t, material, pts: gearPts(cx, cz, r * 0.78, r, teeth) });
  out += onFace(ctx, "left", cx, y + t, cz, `<circle r="${r * 0.34}" ${ctx.paint({ fill: `${material}-right`, stroke: "ink", sw: 1 })}/>`);
  return out;
}

/**
 * Cloud outline in the x–z plane: three bumps on a flat bottom.
 * `cu` centre, `v0` bottom height, `s` scale (1 = 52 wide, 34 high).
 */
export function cloudPts(cu, v0, s = 1) {
  const P = (pts) => pts.map(([u, v]) => [cu + u * s, v0 + v * s]);
  return P([
    [-20, 0],
    ...arcPts(-17, 9, 9, 270, 100, 8).slice(1),
    ...arcPts(-2, 19, 13, 175, 20, 12).slice(1),
    ...arcPts(16, 11, 10, 95, -90, 10).slice(1),
  ]);
}

/** Outline of a letter-like K in the x–z plane, `w` wide and `h` high. */
export function kPts(cu, v0, w = 16, h = 20) {
  const s = w / 16, k = h / 20;
  return [[0, 0], [4, 0], [4, 7], [11, 0], [16, 0], [7.5, 9.5], [16, 20], [11, 20], [4, 11.5], [4, 20], [0, 20]]
    .map(([u, v]) => [cu - w / 2 + u * s, v0 + v * k]);
}

/**
 * The container shell of the ECS / EKS icons: an open cradle (floor and two
 * back walls, broken at the corner like the icon's broken hexagon) that
 * holds the service's symbol. `inner(cx, cy, z)` draws the symbol around the
 * floor centre, after the back walls and before nothing else.
 */
export function shell(ctx, { x, y, z = 0, s = 48, h = 34, t = 3.5, material, inner }) {
  const gap = 4;
  // Back walls: one along x (at the back, y = y), one along y (at x = x).
  let out = roundedBox(ctx, { x: x + gap, y, z: z + t, w: s - gap, d: t, h, r: 1, material });
  out += roundedBox(ctx, { x, y: y + gap, z: z + t, w: t, d: s - gap, h: h * 0.72, r: 1, material });
  // Floor, broken at the front corner.
  out += roundedBox(ctx, { x, y, z, w: s - gap, d: s, h: t, r: 2, material });
  out += roundedBox(ctx, { x: x + s - gap + 1.5, y: y + 6, z, w: gap - 1.5, d: s - 12, h: t, r: 0.8, material });
  if (inner) out += inner(x + s / 2, y + s / 2, z + t);
  return out;
}

/** A plain cube with rounded edges. */
export const cube = (ctx, { cx, cy, z, s, material, r = 2 }) =>
  roundedBox(ctx, { x: cx - s / 2, y: cy - s / 2, z, w: s, d: s, h: s, r, material });

/** A small processor chip lying flat: body, pins on the two visible sides, a die. */
export function flatChip(ctx, { cx, cy, z = 0, s = 26, material, die = "paperwhite" }) {
  const x = cx - s / 2, y = cy - s / 2, h = 6;
  // Pins on the back sides first, then the body, then the front pins.
  let out = "";
  const n = 4, step = (s - 8) / (n - 1);
  for (let i = 0; i < n; i++) {
    out += roundedBox(ctx, { x: x + 4 + i * step - 1.2, y: y - 3, z: z + 1.5, w: 2.4, d: 3, h: 2, r: 0.4, material: "metal" });
    out += roundedBox(ctx, { x: x - 3, y: y + 4 + i * step - 1.2, z: z + 1.5, w: 3, d: 2.4, h: 2, r: 0.4, material: "metal" });
  }
  out += roundedBox(ctx, { x, y, z, w: s, d: s, h, r: 2, material });
  for (let i = 0; i < n; i++) {
    out += roundedBox(ctx, { x: x + 4 + i * step - 1.2, y: y + s, z: z + 1.5, w: 2.4, d: 3, h: 2, r: 0.4, material: "metal" });
    out += roundedBox(ctx, { x: x + s, y: y + 4 + i * step - 1.2, z: z + 1.5, w: 3, d: 2.4, h: 2, r: 0.4, material: "metal" });
  }
  const ds = s * 0.5;
  out += roundedBox(ctx, { x: cx - ds / 2, y: cy - ds / 2, z: z + h, w: ds, d: ds, h: 2.5, r: 1.5, material: die });
  return out;
}

/**
 * Four arrows lying on the ground around a centre, as in the scaling icons:
 * two point in along x, two point out along y. Returns `[back, front]` so the
 * caller draws its centre piece between the two halves.
 */
export function scalingArrows(ctx, { cx, cy, z = 0, material, near = 14, far = 28 }) {
  const A = (a, b) => plate(ctx, { z, h: 2.5, material, pts: arrowPts(a, b, 4.5, 11, 7) });
  return [
    A([cx - far, cy], [cx - near, cy]) + A([cx, cy - near], [cx, cy - far]),
    A([cx + far, cy], [cx + near, cy]) + A([cx, cy + near], [cx, cy + far]),
  ];
}

export { roundedBox, cylinder, sphere, onFace };
