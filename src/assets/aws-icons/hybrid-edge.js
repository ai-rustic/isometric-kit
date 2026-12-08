/**
 * Icon set · Group 23 · Hybrid & Edge – Hybrid và Edge (4 items with their
 * own icon, COMP-939).
 *
 * Each prop redraws the main shape of the official service icon as solids
 * (COMP-939 option A). Props draw around c = the centre of the footprint on
 * the ground; keep them inside ±28.
 */

import { roundedBox, cylinder, sphere, onFace, slab, plate, rod, gear, cloudPts, arcPts } from "./parts.js";
import { iconService } from "./define.js";

const group = "hybrid-edge";
const M = "aws-hybrid-edge";

/* ---------- local helpers ---------- */

/**
 * Outline of a curved arrow: a band of width `w` along a circle arc from a0
 * to a1 (degrees), with an arrow head at a1. 2D points in any plane.
 */
function arcArrowPts(cu, cv, R, a0, a1, { w = 4, hw = 10, hl = 8, head = true, n = 16 } = {}) {
  const dir = Math.sign(a1 - a0) || 1, rad = (a) => (a * Math.PI) / 180;
  const at = (r, a) => [cu + r * Math.cos(rad(a)), cv + r * Math.sin(rad(a))];
  const pts = arcPts(cu, cv, R + w / 2, a0, a1, n);
  if (head) {
    const tip = a1 + (dir * hl * 180) / (Math.PI * R);
    pts.push(at(R + hw / 2, a1), at(R, tip), at(R - hw / 2, a1));
  }
  return pts.concat(arcPts(cu, cv, R - w / 2, a1, a0, n));
}

/** A globe: a ball with two meridians and three parallels. */
function globe(ctx, cx, cy, cz, r, fill) {
  let out = sphere(ctx, { cx, cy, cz, r, fill, shine: false });
  const [sx, sy] = ctx.P(cx, cy, cz), R = r * Math.sqrt(1.5);
  const line = ctx.paint({ stroke: "ink", sw: 0.9 });
  out += `<ellipse cx="${sx}" cy="${sy}" rx="${R * 0.42}" ry="${R}" ${line}/>`;
  out += `<path d="M${sx} ${sy - R}V${sy + R}M${sx - R} ${sy}H${sx + R}" ${line}/>`;
  for (const k of [-0.55, 0.55]) {
    const yy = sy + k * R, half = R * Math.sqrt(1 - k * k);
    out += `<path d="M${sx - half} ${yy}H${sx + half}" ${line}/>`;
  }
  return out;
}

/* ---------- props ---------- */

/** Outposts: an office building in front of a cloud, two curved arrows around it. */
function outpostsProp(ctx, c) {
  let out = plate(ctx, { z: 0, h: 2, material: "paperwhite", pts: [[c.x - 24, c.y - 8], [c.x + 22, c.y - 8], [c.x + 22, c.y + 14], [c.x - 24, c.y + 14]] });
  out += slab(ctx, { y: c.y - 14, t: 6, material: M, smooth: true, pts: cloudPts(c.x + 5, 18, 0.85) });
  // The two arrows circle the building: up on the left, down on the right.
  out += slab(ctx, { y: c.y - 6, t: 3, material: M, pts: arcArrowPts(c.x - 1, 24, 23, 215, 140) });
  out += slab(ctx, { y: c.y - 6, t: 3, material: M, pts: arcArrowPts(c.x - 1, 24, 23, 35, -25) });
  const x = c.x - 10, y = c.y - 3, w = 18, d = 13, h = 30;
  out += roundedBox(ctx, { x, y, z: 2, w, d, h, r: 1.5, material: M });
  let win = "";
  for (const r of [0, 1]) for (const k of [0, 1]) {
    win += `<rect x="${3 + k * 7.5}" y="${4 + r * 7}" width="4.5" height="4.5" rx="0.6" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.8 })}/>`;
  }
  win += `<rect x="${w / 2 - 3}" y="${h - 9}" width="6" height="9" rx="0.6" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.8 })}/>`;
  out += onFace(ctx, "left", x, y + d, h + 2, win);
  return out;
}

/** Local Zones: a standing map pin with a radar sweep on its face. */
function localZonesProp(ctx, c) {
  const cz = 31, r = 16, y = c.y - 3, t = 7;
  let out = cylinder(ctx, { cx: c.x, cy: c.y + 1, z: 0, r: 9, h: 1.5, material: "paperwhite" });
  const pts = [[c.x, 1.5], ...arcPts(c.x, cz, r, -30, 210, 28)];
  out += slab(ctx, { y, t, material: M, pts });
  const ring = ctx.paint({ stroke: "ink", sw: 2.4 });
  out += onFace(ctx, "left", c.x, y + t, cz,
    `<path d="M-11 0A11 11 0 0 1 0 -11M0 11A11 11 0 0 1 -11 0" ${ring}/>` +
    `<path d="M-6.5 0A6.5 6.5 0 0 1 0 -6.5M0 6.5A6.5 6.5 0 0 1 -6.5 0" ${ring}/>` +
    `<path d="M0 0L10 -10" ${ctx.paint({ stroke: "ink", sw: 2 })}/>` +
    `<circle r="2.6" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 1 })}/>`);
  return out;
}

/** Wavelength: a globe on a lattice mast, ringed by a circling arrow. */
function wavelengthProp(ctx, c) {
  const cz = 34, R = 21, zr = cz - 1;
  const ring = (a0, a1, head) => plate(ctx, { z: zr, h: 1.6, material: M, pts: arcArrowPts(c.x, c.y, R, a0, a1, { w: 3.5, hw: 9, hl: 7, head }) });
  let out = ring(150, 300, false);
  const P = (u, z) => [c.x + u, c.y, z];
  out += rod(ctx, P(-13, 0), P(0, 26), { material: M, w: 4 }) + rod(ctx, P(13, 0), P(0, 26), { material: M, w: 4 });
  out += rod(ctx, P(-8.5, 9), P(8.5, 9), { material: M, w: 3 }) + rod(ctx, P(-8.5, 9), P(4.5, 17), { material: M, w: 3 });
  out += globe(ctx, c.x, c.y, cz, 13, M + "-top");
  out += ring(325, 470, true);
  return out;
}

/** Telco Network Builder: a cloud with a gear in front and signal arcs above. */
function telcoProp(ctx, c) {
  const band = (R, w) => [...arcPts(c.x - 4, 15, R + w / 2, 72, 130, 12), ...arcPts(c.x - 4, 15, R - w / 2, 130, 72, 12)];
  let out = slab(ctx, { y: c.y - 12, t: 3, material: M, pts: band(33, 3.5) });
  out += slab(ctx, { y: c.y - 12, t: 3, material: M, pts: band(26.5, 3.5) });
  out += slab(ctx, { y: c.y - 6, t: 7, material: M, smooth: true, pts: cloudPts(c.x, 4, 0.95) });
  out += gear(ctx, { cx: c.x + 2, y: c.y + 1, cz: 16, r: 12, t: 4, teeth: 8, material: "paperwhite" });
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconOutposts = svc("outposts", "AWS Outposts", "Hạ tầng AWS tại doanh nghiệp", "AWS-Outposts-family", outpostsProp, 47);
export const awsIconLocalZones = svc("local-zones", "AWS Local Zones", "Hạ tầng cloud gần khu vực người dùng", "AWS-Local-Zones", localZonesProp, 47);
export const awsIconWavelength = svc("wavelength", "AWS Wavelength", "Edge computing trên mạng viễn thông", "AWS-Wavelength", wavelengthProp, 47);
export const awsIconTelcoNetworkBuilder = svc("telco-network-builder", "AWS Telco Network Builder", "Triển khai hạ tầng viễn thông", "AWS-Telco-Network-Builder", telcoProp, 50);

/** Group 23 in the icon set, catalog order. */
export const ICON_HYBRID_EDGE_SERVICES = Object.freeze([
  awsIconOutposts, awsIconLocalZones, awsIconWavelength, awsIconTelcoNetworkBuilder,
]);
