/**
 * Icon set · Group 27 · Quantum – Điện toán lượng tử (1 item with its own
 * icon, COMP-939).
 *
 * The prop redraws the main shape of the official service icon as solids
 * (COMP-939 option A). It draws around c = the centre of the footprint on
 * the ground and keeps inside ±28.
 */

import { arcPts, gearPts } from "./parts.js";
import { iconService } from "./define.js";
import { polyPath, openPath } from "../../core/context.js";
import { shadeFor } from "../../core/shapes.js";

const group = "quantum";
const M = "aws-quantum";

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

/** Outline of a rounded square centred on (cu, cv), side s. */
const rsq = (cu, cv, s, r) => {
  const h = s / 2 - r;
  return [...arcPts(cu + h, cv - h, r, -90, 0, 4), ...arcPts(cu + h, cv + h, r, 0, 90, 4), ...arcPts(cu - h, cv + h, r, 90, 180, 4), ...arcPts(cu - h, cv - h, r, 180, 270, 4)];
};

/**
 * Braket: a chip standing face-on with pins on all four sides, a tilted
 * orbit crossing it from the lower left to the upper right, and a particle
 * on the orbit at the lower right of the chip.
 */
function braketProp(ctx, c) {
  const cx = c.x, cy = c.y, cv = 31, S = 42, k = -2, t = 6;
  // The orbit: an ellipse turned 45°, its upper-left half behind the chip.
  const rx = 41, ry = 13, a = Math.PI / 4;
  const at = (q) => {
    const u = rx * Math.cos(q), v = ry * Math.sin(q);
    return [u * Math.cos(a) - v * Math.sin(a), cv + u * Math.sin(a) + v * Math.cos(a)];
  };
  const run = (q0, q1) => Array.from({ length: 33 }, (_, i) => at(q0 + ((q1 - q0) * i) / 32));
  let out = fline(ctx, cx, cy, k - 3, run(0, Math.PI), 5.2);
  // Pins on all four sides, then the body and its die.
  const n = 6, step = (S - 10) / (n - 1), h = S / 2;
  for (let i = 0; i < n; i++) {
    const o = -h + 5 + i * step;
    for (const p of [[o - 1.6, cv + h - 1, o + 1.6, cv + h + 5], [o - 1.6, cv - h - 5, o + 1.6, cv - h + 1], [h - 1, cv + o - 1.6, h + 5, cv + o + 1.6], [-h - 5, cv + o - 1.6, -h + 1, cv + o + 1.6]]) {
      out += fslab(ctx, { cx, cy, k: k + 1, t: 3, material: "metal", pts: [[p[0], p[1]], [p[2], p[1]], [p[2], p[3]], [p[0], p[3]]] });
    }
  }
  out += fslab(ctx, { cx, cy, k, t, pts: rsq(0, cv, S, 3) });
  out += fslab(ctx, { cx, cy, k: k + t, t: 1, material: "paperwhite", pts: rsq(0, cv, S - 10, 2) });
  // The near half of the orbit, in front of the chip, and the particle on it.
  out += fline(ctx, cx, cy, k + t + 3, run(Math.PI, 2 * Math.PI), 5.2);
  const [pu, pv] = at(Math.PI * 1.62);
  out += fdisc(ctx, cx, cy, k + t + 4, pu, pv, 7.5, "paperwhite-top") + fdisc(ctx, cx, cy, k + t + 4, pu, pv, 3.8, M + "-top");
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconBraket = svc("braket", "Amazon Braket", "Nền tảng điện toán lượng tử", "Amazon-Braket", braketProp, 60);

/** Group 27 in the icon set, catalog order. */
export const ICON_QUANTUM_SERVICES = Object.freeze([awsIconBraket]);
