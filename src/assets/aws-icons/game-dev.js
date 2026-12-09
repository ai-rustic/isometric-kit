/**
 * Icon set · Group 25 · Game Development – Phát triển game (2 items with
 * their own icon, COMP-939).
 *
 * Both GameLift icons put a game controller in front of a second symbol: a
 * globe for Servers, a cloud with a play button for Streams.
 * Props draw around c = the centre of the footprint; keep them inside ±28.
 */

import { sphere, arcPts, gearPts, cloudPts } from "./parts.js";
import { iconService } from "./define.js";
import { polyPath, openPath } from "../../core/context.js";
import { shadeFor } from "../../core/shapes.js";

const group = "game-dev";
const M = "aws-game-dev";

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

/* ---------- shared pieces ---------- */

/**
 * A game controller standing in the front plane: a flat top, two round
 * grips, a plus pad on the left and two buttons on the right. (cu, v0) is
 * its bottom centre, `s` its scale (1 = 36 wide).
 */
function controller(ctx, { cx, cy, k, cu, v0 = 0, s = 1, t = 6 }) {
  const P = (pts) => pts.map(([u, v]) => [cu + u * s, v0 + (v + 7) * s]);
  const pts = P([
    ...arcPts(-13, 13, 5, 180, 90, 6),
    ...arcPts(13, 13, 5, 90, 0, 6),
    ...arcPts(11, 1, 7, 0, -150, 10),
    [2.5, 3.5], [-2.5, 3.5],
    ...arcPts(-11, 1, 7, -30, -180, 10),
  ]);
  let out = fslab(ctx, { cx, cy, k, t, material: M, pts });
  const f = k + t, L = (pts) => pts.map(([u, v]) => [cu + u * s, v0 + v * s]);
  out += fline(ctx, cx, cy, f, L([[-14, 14], [-6, 14]]), 2.8 * s) + fline(ctx, cx, cy, f, L([[-10, 10], [-10, 18]]), 2.8 * s);
  out += fdisc(ctx, cx, cy, f, cu + 7 * s, v0 + 12 * s, 2.3 * s, "paperwhite-top");
  out += fdisc(ctx, cx, cy, f, cu + 11.5 * s, v0 + 16 * s, 2.3 * s, "paperwhite-top");
  return out;
}

/** A globe: a ball with meridians and parallels. */
function globe(ctx, cx, cy, cz, r) {
  let out = sphere(ctx, { cx, cy, cz, r, fill: "paperwhite-top", shine: false });
  const [sx, sy] = ctx.P(cx, cy, cz), R = r * Math.sqrt(1.5);
  const line = ctx.paint({ stroke: M + "-right", sw: 2 });
  out += `<ellipse cx="${sx}" cy="${sy}" rx="${R * 0.45}" ry="${R}" ${line}/>`;
  out += `<path d="M${sx} ${sy - R}V${sy + R}M${sx - R} ${sy}H${sx + R}" ${line}/>`;
  for (const k of [-0.55, 0.55]) {
    const yy = sy + k * R, half = R * Math.sqrt(1 - k * k);
    out += `<path d="M${sx - half} ${yy}H${sx + half}" ${line}/>`;
  }
  return out;
}

/* ---------- props ---------- */

/** GameLift Servers: a large globe, a game controller in front of its lower right. */
function serversProp(ctx, c) {
  const cx = c.x, cy = c.y;
  let out = globe(ctx, ...fw(cx, cy, -7, 33, -6), 19);
  out += controller(ctx, { cx, cy, k: 6, cu: 9, s: 1.12 });
  return out;
}

/** GameLift Streams: a cloud with a play button, a game controller in front of its lower right. */
function streamsProp(ctx, c) {
  const cx = c.x, cy = c.y, k = -8, t = 6;
  let out = fslab(ctx, { cx, cy, k, t, pts: cloudPts(-2, 12, 1.15) });
  // The play button sits in the upper left of the cloud, like the icon.
  out += fdisc(ctx, cx, cy, k + t, -6, 34, 9.5, "paperwhite-top");
  out += `<path d="${polyPath(fscr(ctx, cx, cy, [[-9, 39], [-9, 29], [-0.5, 34]], k + t))}" ${ctx.paint({ fill: M + "-right", stroke: "ink", sw: 1 })}/>`;
  out += controller(ctx, { cx, cy, k: 6, cu: 9, s: 1.08 });
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconGameLiftServers = svc("gamelift-servers", "Amazon GameLift Servers", "Hosting game server", "Amazon-GameLift-Servers", serversProp, 56);
export const awsIconGameLiftStreams = svc("gamelift-streams", "Amazon GameLift Streams", "Streaming trò chơi", "Amazon-GameLift-Streams", streamsProp, 52);

/** Group 25 in the icon set, catalog order. */
export const ICON_GAME_DEV_SERVICES = Object.freeze([awsIconGameLiftServers, awsIconGameLiftStreams]);
