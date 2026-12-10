/**
 * Group 28 · Satellite & Space (1 item).
 *
 * Built after the Compute template (`compute.js`):
 *   1. one `service()` per catalog item, each with its own prop drawing
 *   2. the group list `SATELLITE_SERVICES`, in catalog order
 * Motifs: a big dish in the group colour is a ground station; a golden box
 * with two blue solar panels is a satellite; a cabinet with lights is the
 * control and data side on the ground.
 * Props draw around c = the centre of the footprint; keep them inside ±28.
 */

import { cylinder, polyhedron, boxFaces, sphere } from "../../core/shapes.js";
import { service } from "./service.js";
import { server } from "./props.js";

const group = "space";
const f2 = (n) => n.toFixed(2);
/** The group colour: the dish and its mount. */
const SPACE = "aws-space";

/* ---------- shared pieces ---------- */

const screen = (ctx, pts) => pts.map((p) => ctx.P(...p).map(f2).join(" ")).join("L");

/** A path through world points, drawn in screen space. */
const path3 = (ctx, pts, { color = "ink", sw = 1.4, dash, opacity } = {}) =>
  `<path d="M${screen(ctx, pts)}" ${ctx.paint({ stroke: color, sw, dash, opacity })}/>`;

/** A rod through world points: dark outline, coloured core. */
const rod = (ctx, pts, core = "metal-top", w = 2) => path3(ctx, pts, { sw: w + 1.8 }) + path3(ctx, pts, { color: core, sw: w });

const add = (p, v, k = 1) => [p[0] + v[0] * k, p[1] + v[1] * k, p[2] + v[2] * k];
const unit = (v) => { const l = Math.hypot(...v); return v.map((n) => n / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** Convex hull of screen points (monotone chain). */
function hull(pts) {
  const s = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list) => {
    const h = [];
    for (const p of list) {
      while (h.length > 1) {
        const [a, b] = [h[h.length - 2], h[h.length - 1]];
        if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0) break;
        h.pop();
      }
      h.push(p);
    }
    return h.slice(0, -1);
  };
  return half(s).concat(half(s.reverse()));
}

/**
 * A parabolic dish that looks along `axis` (it must lean toward the viewer,
 * so the inside shows). `m` = the middle of its bowl, at the back.
 * Draws the shell, the inside with its panel seams, then the feed on three struts.
 */
function dish(ctx, { m, axis, r, depth, focus }) {
  const a = unit(axis), u = unit(cross(a, [0, 0, 1])), v = cross(a, u);
  /** A point of the bowl: k = 0 in the middle, 1 at the rim; t in turns. */
  const at = (k, t, out = 0) => {
    const c = Math.cos(t * 2 * Math.PI) * r * k, s = Math.sin(t * 2 * Math.PI) * r * k;
    return add(add(add(m, a, depth * k * k + out), u, c), v, s);
  };
  const ring = (k, out = 0, n = 64) => Array.from({ length: n }, (_, i) => at(k, i / n, out));
  const thick = -1.6;
  const shell = hull([0, 0.25, 0.5, 0.75, 1].flatMap((k) => ring(k, thick)).concat(ring(1)).map((p) => ctx.P(...p)));
  let out = `<path d="M${shell.map((p) => p.map(f2).join(" ")).join("L")}Z" ${ctx.paint({ fill: `${SPACE}-right`, stroke: "ink" })}/>`;
  out += `<path d="M${screen(ctx, ring(1))}Z" ${ctx.paint({ fill: `${SPACE}-top`, stroke: "ink" })}/>`;
  out += `<path d="M${screen(ctx, ring(0.93, -0.2))}Z" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.9 })}/>`;
  // Panel seams: ribs from the middle to the rim, one ring between.
  for (let i = 0; i < 12; i++) {
    out += path3(ctx, [0.22, 0.4, 0.6, 0.8, 0.93].map((k) => at(k, i / 12)), { sw: 0.8, opacity: 0.4 });
  }
  out += `<path d="M${screen(ctx, ring(0.6))}Z" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.4 })}/>`;
  out += `<path d="M${screen(ctx, ring(0.22))}Z" ${ctx.paint({ fill: `${SPACE}-left`, stroke: "ink", sw: 0.9 })}/>`;
  const feed = add(m, a, focus);
  for (const t of [0.17, 0.5, 0.83]) out += rod(ctx, [at(0.86, t), feed], "metal-top", 1);
  out += sphere(ctx, { cx: feed[0], cy: feed[1], cz: feed[2], r: 2.6, fill: "red-top", sw: 1.2 });
  return { svg: out, feed };
}

/** A satellite: a golden box between two solar panels along x, a small antenna under it. (x, y, z) = the middle of the box. */
function satellite(ctx, { x, y, z, s = 10, wing = 13, depth = 11 }) {
  const panel = (dir) => {
    const x0 = dir > 0 ? x + s / 2 + 4 : x - s / 2 - 4 - wing, y0 = y - depth / 2;
    let g = rod(ctx, [[x + (dir * s) / 2, y, z], [x + dir * (s / 2 + 4), y, z]], "metal-top", 1.4);
    g += polyhedron(ctx, { material: "blue", sw: 1.2, faces: boxFaces(x0, y0, z - 0.7, wing, depth, 1.4) });
    for (const k of [1 / 3, 2 / 3]) g += path3(ctx, [[x0 + wing * k, y0, z + 0.7], [x0 + wing * k, y0 + depth, z + 0.7]], { sw: 0.8, opacity: 0.6 });
    return g + path3(ctx, [[x0, y, z + 0.7], [x0 + wing, y, z + 0.7]], { sw: 0.8, opacity: 0.6 });
  };
  return panel(-1) +
    cylinder(ctx, { cx: x, cy: y, z: z - s / 2 - 5, r: 3.2, h: 6, material: "metal", sw: 1.2 }) +
    polyhedron(ctx, { material: "yellow", faces: boxFaces(x - s / 2, y - s / 2, z - s / 2, s, s, s) }) +
    panel(1);
}

/** Signal arcs that leave world point `from` toward `to`, in the group colour. */
function signal(ctx, from, to, radii, spread = 27) {
  const [ax, ay] = ctx.P(...from), [bx, by] = ctx.P(...to), mid = Math.atan2(by - ay, bx - ax), w = (spread * Math.PI) / 180;
  const arc = (r) => `M${f2(ax + r * Math.cos(mid - w))} ${f2(ay + r * Math.sin(mid - w))}A${r} ${r} 0 0 1 ${f2(ax + r * Math.cos(mid + w))} ${f2(ay + r * Math.sin(mid + w))}`;
  return radii.map((r) => `<path d="${arc(r)}" ${ctx.paint({ stroke: "ink", sw: 4.4 })}/><path d="${arc(r)}" ${ctx.paint({ stroke: `${SPACE}-top`, sw: 2.2 })}/>`).join("");
}

/* ---------- props ---------- */

function groundStationProp(ctx, c) {
  // A big dish follows a satellite and takes its signal; a cabinet beside it controls the pass and keeps the data.
  const z = c.z, dx = c.x - 10, dy = c.y + 10;
  const sat = [c.x + 14, c.y - 14, z + 70];
  // The cabinet at the right, its cable on the ground to the foot of the dish.
  let out = server(ctx, { x: c.x + 6, y: c.y - 27, z, w: 22, d: 18, h: 24, bays: 2 });
  out += rod(ctx, [[c.x + 17, c.y - 8, z + 1], [c.x + 17, dy, z + 1], [dx + 13, dy, z + 1]], "blue-top", 1.6);
  // The mount: a round foot, a column, a turning head.
  out += cylinder(ctx, { cx: dx, cy: dy, z, r: 13, h: 4, material: "stone" });
  out += cylinder(ctx, { cx: dx, cy: dy, z: z + 4, r: 5.5, h: 17, material: SPACE });
  out += cylinder(ctx, { cx: dx, cy: dy, z: z + 21, r: 7.5, h: 5, material: "charcoal" });
  const d = dish(ctx, { m: [dx, dy, z + 31], axis: [0.68, -0.4, 0.62], r: 20, depth: 6.5, focus: 13 });
  return out + d.svg + signal(ctx, d.feed, sat, [14, 20, 26]) + satellite(ctx, { x: sat[0], y: sat[1], z: sat[2] });
}

/* ---------- services ---------- */
// propH frames the drawing: the satellite hangs over the middle of the footprint, so 60 clears its top on screen.

const svc = (id, name, desc, prop, propH) => service({ id, group, name, desc, prop, propH });

export const awsGroundStation = svc("ground-station", "AWS Ground Station", "Điều khiển và thu nhận dữ liệu vệ tinh", groundStationProp, 60);

/** The 1 Satellite & Space item, in catalog order. */
export const SATELLITE_SERVICES = Object.freeze([awsGroundStation]);
