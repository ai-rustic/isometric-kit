/**
 * Icon set · Group 28 · Space – Không gian và vệ tinh (1 item with its own
 * icon, COMP-939).
 *
 * The prop redraws the main shape of the official service icon as solids
 * (COMP-939 option A). It draws around c = the centre of the footprint on
 * the ground and keeps inside ±28.
 */

import { roundedBox, onFace, slab, rod, ball, arcPts } from "./parts.js";
import { iconService } from "./define.js";

const group = "space";
const M = "aws-space";

/* ---------- local helpers ---------- */

/** A dish opening upward: a shallow cone from a bottom point to a rim of radius r at height z. */
function dish(ctx, { cx, cy, z, r, depth, material = M }) {
  const [bx, by] = ctx.P(cx, cy, z - depth);
  const k = r / Math.SQRT2, a = ctx.P(cx + k, cy - k, z), b = ctx.P(cx - k, cy + k, z);
  let out = `<path d="M${a[0]} ${a[1]}L${bx} ${by}L${b[0]} ${b[1]}Z" ${ctx.paint({ fill: material + "-left", stroke: "ink" })}/>`;
  out += onFace(ctx, "top", cx, cy, z,
    `<circle r="${r}" ${ctx.paint({ fill: material + "-top", stroke: "ink" })}/>` +
    `<circle r="${r * 0.62}" ${ctx.paint({ fill: material + "-right", opacity: 0.55 })}/>`);
  return out;
}

/* ---------- props ---------- */

/** Ground Station: a dish on a two-leg mast with signal arcs, a small dish on a side post. */
function groundStationProp(ctx, c) {
  const u = c.x - 5, y = c.y - 3;
  // Side post with a small dish, behind and to the right.
  let out = roundedBox(ctx, { x: c.x + 11, y: c.y - 13, z: 0, w: 6, d: 6, h: 20, r: 1, material: M });
  out += dish(ctx, { cx: c.x + 14, cy: c.y - 10, z: 29, r: 7, depth: 9, material: "paperwhite" });
  // The mast: two legs and a neck.
  out += roundedBox(ctx, { x: u - 9, y: y - 2, z: 0, w: 5, d: 5, h: 26, r: 1, material: M });
  out += roundedBox(ctx, { x: u + 4, y: y - 2, z: 0, w: 5, d: 5, h: 26, r: 1, material: M });
  out += roundedBox(ctx, { x: u - 9, y: y - 2, z: 24, w: 18, d: 5, h: 4, r: 1, material: M });
  // The big dish, its feed rod and the feed.
  out += dish(ctx, { cx: u, cy: y + 0.5, z: 41, r: 15, depth: 16 });
  out += rod(ctx, [u, y + 0.5, 36], [u, y + 0.5, 47], { material: "metal" });
  out += ball(ctx, [u, y + 0.5, 48], 2.8, "paperwhite");
  // Signal arcs above the feed.
  const band = (R) => [...arcPts(u, 49, R + 1.6, 35, 145, 12), ...arcPts(u, 49, R - 1.6, 145, 35, 12)];
  for (const R of [6, 10.5]) out += slab(ctx, { y: y - 0.75, t: 2.5, material: "paperwhite", pts: band(R) });
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconGroundStation = svc("ground-station", "AWS Ground Station", "Điều khiển và thu nhận dữ liệu vệ tinh", "AWS-Ground-Station", groundStationProp, 62);

/** Group 28 in the icon set, catalog order. */
export const ICON_SPACE_SERVICES = Object.freeze([awsIconGroundStation]);
