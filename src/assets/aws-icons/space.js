/**
 * Icon set · Group 28 · Space – Không gian và vệ tinh (1 item with its own
 * icon, COMP-939).
 *
 * The prop redraws the main shape of the official service icon as solids
 * (COMP-939 option A). It draws around c = the centre of the footprint on
 * the ground and keeps inside ±28.
 */

import { sphere, arcPts, gearPts } from "./parts.js";
import { iconService } from "./define.js";
import { polyPath, openPath } from "../../core/context.js";
import { shadeFor } from "../../core/shapes.js";

const group = "space";
const M = "aws-space";

/* ---------- front-facing plane ---------- */

/*
 * The "front" plane is the vertical plane that faces the viewer: u runs to
 * the screen right (along x − y), v runs up (z), k comes toward the viewer
 * (along x + y). u is scaled so one unit of u is as long on screen as one
 * unit of v: a circle in this plane stays a circle on screen, so round icon
 * glyphs (rings, gears, bubbles) keep their shape.
 */
const S2 = Math.SQRT1_2, Q = Math.sqrt(2 / 3);
const fw = (cx, cy, u, v, k = 0) => [cx + (u * Q + k) * S2, cy + (k - u * Q) * S2, v];
/** Screen points of a 2D outline in the front plane at depth k. */
const fscr = (ctx, cx, cy, pts, k = 0) => pts.map(([u, v]) => ctx.P(...fw(cx, cy, u, v, k)));

/**
 * A flat shape standing in the front plane, `t` thick, its back face at
 * depth k. Only the edges that face up show their thickness.
 */
function fslab(ctx, { cx, cy, k = 0, t = 4, pts, material = M }) {
  let area = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    area += a[0] * b[1] - b[0] * a[1];
  }
  const sign = area >= 0 ? 1 : -1;
  const walls = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const du = b[0] - a[0], dv = b[1] - a[1], len = Math.hypot(du, dv) || 1;
    const nu = (sign * dv) / len, nv = (-sign * du) / len;
    if (nv <= 1e-6) continue;
    const quad = [fw(cx, cy, a[0], a[1], k), fw(cx, cy, b[0], b[1], k), fw(cx, cy, b[0], b[1], k + t), fw(cx, cy, a[0], a[1], k + t)];
    walls.push({ quad, n: [nu * S2, -nu * S2, nv], depth: a[1] + b[1] });
  }
  walls.sort((p, q) => p.depth - q.depth);
  let out = `<path d="${polyPath(fscr(ctx, cx, cy, pts, k))}" ${ctx.paint({ fill: `${material}-right`, stroke: "ink" })}/>`;
  for (const wl of walls) {
    const fill = `${material}-${shadeFor(wl.n)}`;
    out += `<path d="${polyPath(wl.quad.map((p) => ctx.P(...p)))}" ${ctx.paint({ fill, stroke: fill, sw: 0.6 })}/>`;
  }
  out += `<path d="${polyPath(fscr(ctx, cx, cy, pts, k + t))}" ${ctx.paint({ fill: `${material}-left`, stroke: "ink" })}/>`;
  return out;
}

/** A band of width w along a circle arc in the front plane, with an optional arrow head at a1. */
function fArcPts(cu, cv, R, a0, a1, { w = 4, head = false, hw = 11, hl = 8, n = 24 } = {}) {
  const dir = Math.sign(a1 - a0) || 1, rad = (a) => (a * Math.PI) / 180;
  const at = (r, a) => [cu + r * Math.cos(rad(a)), cv + r * Math.sin(rad(a))];
  const pts = arcPts(cu, cv, R + w / 2, a0, a1, n);
  if (head) pts.push(at(R + hw / 2, a1), at(R, a1 + (dir * hl * 180) / (Math.PI * R)), at(R - hw / 2, a1));
  return pts.concat(arcPts(cu, cv, R - w / 2, a1, a0, n));
}

/** An open line through 2D points on the front face at depth k, drawn white with an ink edge. */
function fline(ctx, cx, cy, k, pts, sw = 2.4, color = "paperwhite-top") {
  const d = openPath(fscr(ctx, cx, cy, pts, k));
  return `<path d="${d}" ${ctx.paint({ stroke: "ink", sw: sw + 1.6 })}/><path d="${d}" ${ctx.paint({ stroke: color, sw })}/>`;
}

/** A flat disc in the front plane at depth k (no thickness). */
const fdisc = (ctx, cx, cy, k, cu, cv, r, fill) =>
  `<path d="${polyPath(fscr(ctx, cx, cy, arcPts(cu, cv, r, 0, 360, 24), k))}" ${ctx.paint({ fill, stroke: "ink", sw: 1 })}/>`;

/** A gear standing in the front plane with a hub hole. */
function fgear(ctx, { cx, cy, k = 0, t = 4, cu, cv, r, teeth = 8, material = M, hub = M + "-right" }) {
  return fslab(ctx, { cx, cy, k, t, material, pts: gearPts(cu, cv, r * 0.76, r, teeth) }) + fdisc(ctx, cx, cy, k + t, cu, cv, r * 0.34, hub);
}

/* ---------- props ---------- */

/**
 * Ground Station, drawn face-on like the icon: a big dish bowl with ribs on
 * a column, signal arcs over its feed, and a small tilted dish on a second
 * post at the right.
 */
function groundStationProp(ctx, c) {
  const cx = c.x, cy = c.y, k = -3, t = 6, f = k + t;
  // The second post and its small dish, turned toward the upper right.
  let out = fslab(ctx, { cx, cy, k: k - 4, t: 5, pts: [[10, 0], [15, 0], [15, 26], [10, 26]] });
  const rot = (pts, a, [ou, ov]) => pts.map(([u, v]) => [ou + u * Math.cos(a) - v * Math.sin(a), ov + u * Math.sin(a) + v * Math.cos(a)]);
  out += fslab(ctx, { cx, cy, k: k - 4, t: 5, pts: rot([[-13, 11], [13, 11], [5, 0], [-5, 0]], -0.5, [14, 25]) });
  // The column under the big dish: two legs joined at the top.
  out += fslab(ctx, { cx, cy, k, t, pts: [[-14, 0], [-8, 0], [-8, 20], [-2, 20], [-2, 0], [4, 0], [4, 29], [-14, 29]] });
  // The bowl: wide rim on top, narrow base, ribs running down its face.
  const bowl = [[-27, 44], [17, 44], [17, 40], [8, 28], [-18, 28], [-27, 40]];
  out += fslab(ctx, { cx, cy, k: k + 1, t, pts: bowl });
  for (const u of [-14, -5, 4]) out += fline(ctx, cx, cy, f + 1, [[u * 1.25, 40], [u, 30]], 2.6);
  out += fline(ctx, cx, cy, f + 1, [[-24, 40.5], [14, 40.5]], 2.6);
  // The feed on a short mast, and two signal arcs above it.
  out += fslab(ctx, { cx, cy, k: k + 2, t: 3, material: "paperwhite", pts: [[-6.5, 44], [-3.5, 44], [-3.5, 50], [-6.5, 50]] });
  const p = fw(cx, cy, -5, 51.5, k + 3);
  out += sphere(ctx, { cx: p[0], cy: p[1], cz: p[2], r: 3.4, fill: "paperwhite-top" });
  for (const R of [7.5, 13]) out += fslab(ctx, { cx, cy, k: k + 2, t: 3, pts: fArcPts(-5, 51.5, R, 35, 145, { w: 3.6 }) });
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconGroundStation = svc("ground-station", "AWS Ground Station", "Điều khiển và thu nhận dữ liệu vệ tinh", "AWS-Ground-Station", groundStationProp, 66);

/** Group 28 in the icon set, catalog order. */
export const ICON_SPACE_SERVICES = Object.freeze([awsIconGroundStation]);
