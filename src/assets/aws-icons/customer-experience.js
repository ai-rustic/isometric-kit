/**
 * Icon set · Group 21 · Customer Experience – Trải nghiệm khách hàng (3 items
 * with their own icon, COMP-939).
 *
 * Each prop redraws the main shape of the official service icon as solids
 * (COMP-939 option A). Props draw around c = the centre of the footprint on
 * the ground; keep them inside ±28.
 */

import { arcPts, cloudPts } from "./parts.js";
import { iconService } from "./define.js";
import { polyPath } from "../../core/context.js";

const group = "customer-experience";
const M = "aws-customer-experience";

/* ---------- shared pieces ---------- */

/** Outline of a thick polyline (mitred joints) in a 2D plane, `w` wide. */
function band(pts, w) {
  const h = w / 2, L = [], R = [], n = pts.length;
  const unit = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const d1 = unit(pts[Math.max(i - 1, 0)], pts[Math.max(i, 1)]), d2 = unit(pts[Math.min(i, n - 2)], pts[Math.min(i + 1, n - 1)]);
    const n1 = [-d1[1], d1[0]], n2 = [-d2[1], d2[0]];
    let m = [n1[0] + n2[0], n1[1] + n2[1]];
    const ml = Math.hypot(...m) || 1;
    m = [m[0] / ml, m[1] / ml];
    const s = h / Math.max(0.35, m[0] * n1[0] + m[1] * n1[1]);
    L.push([p[0] + m[0] * s, p[1] + m[1] * s]);
    R.push([p[0] - m[0] * s, p[1] - m[1] * s]);
  }
  return [...L, ...R.reverse()];
}


/**
 * An upright glyph facing the viewer: the outline `pts` (u across the screen,
 * z up, u = 0 at c) is cut out of a board t thick whose back sits `s` behind
 * c, on the plane that faces the viewer squarely (normal along x = y). Only
 * the upward edges show as walls, so the glyph reads like the flat icon.
 * `smooth` suits curved outlines.
 */
function faceSlab(ctx, c, { pts, s = 0, t = 5, material = M, smooth = false }) {
  const k = Math.SQRT1_2, W = (u, z, d) => ctx.P(c.x + (u + d) * k, c.y + (d - u) * k, z);
  let area = 0;
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; area += a[0] * b[1] - b[0] * a[1]; }
  const sign = area >= 0 ? 1 : -1, walls = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length], du = b[0] - a[0], dz = b[1] - a[1];
    const nz = (-sign * du) / (Math.hypot(du, dz) || 1);
    if (nz <= 1e-6) continue;
    walls.push({ q: [W(a[0], a[1], s - t), W(b[0], b[1], s - t), W(b[0], b[1], s), W(a[0], a[1], s)], z: a[1] + b[1] });
  }
  walls.sort((p, q) => q.z - p.z);
  // Smooth outlines (curves) hide the seams between their many small walls.
  let out = smooth ? `<path d="${polyPath(pts.map(([u, z]) => W(u, z, s - t)))}" ${ctx.paint({ fill: `${material}-top`, stroke: "ink" })}/>` : "";
  const edge = (f) => smooth ? { fill: f, stroke: f, sw: 0.6 } : { fill: f, stroke: "ink", sw: 0.9 };
  for (const wl of walls) out += `<path d="${polyPath(wl.q)}" ${ctx.paint(edge(`${material}-top`))}/>`;
  return out + `<path d="${polyPath(pts.map(([u, z]) => W(u, z, s)))}" ${ctx.paint({ fill: `${material}-left`, stroke: "ink" })}/>`;
}

/**
 * Maps icon coordinates (x right, y down) to (u, z) for `faceSlab`. On that
 * plane one unit across shows √1.5 times wider than one unit up, so u is
 * narrowed to keep the icon's proportions on screen.
 */
const iconUZ = (ox, oy, k) => (pts) => pts.map(([x, y]) => [(x - ox) * k * Math.sqrt(2 / 3), (oy - y) * k]);


/** Outline of a rounded rectangle in icon coordinates (y down), `tail` inserted along the bottom edge. */
function rrect(x0, y0, x1, y1, r, tail = []) {
  return [
    ...arcPts(x0 + r, y0 + r, r, 180, 270, 4), ...arcPts(x1 - r, y0 + r, r, 270, 360, 4),
    ...arcPts(x1 - r, y1 - r, r, 0, 90, 4), ...tail, ...arcPts(x0 + r, y1 - r, r, 90, 180, 4),
  ];
}

/** A circle outline in icon coordinates. */
const circle = (x, y, r, n = 16) => arcPts(x, y, r, 0, 360, n).slice(0, n);

/* ---------- props ---------- */

/** Connect: a cloud-shaped speech bubble carrying a line chart of four points (upright glyph). */
function connectProp(ctx, c) {
  const map = iconUZ(40, 64.5, 1.25);
  const G = (pts, m, s, t, smooth = false) => faceSlab(ctx, c, { pts: map(pts), s, t, material: m, smooth });
  // The tail under the cloud's left half, then the cloud (icon coordinates, y down).
  let out = G([[30, 50], [32, 64.5], [50, 50]], M, 0, 6);
  out += G(cloudPts(40, 0, 1.08).map(([u, v]) => [u, 52 - v]), M, 0, 6, true);
  // The chart on the cloud's face: a zigzag line through four rings.
  const pts = [[25, 43], [35.5, 32], [43.5, 44], [53, 33]];
  out += G(band(pts, 2.8), "paperwhite", 1.5, 1.5);
  for (const [x, y] of pts) out += G(circle(x, y, 3.6), "paperwhite", 2, 2) + G(circle(x, y, 1.6, 10), M, 2.5, 0.5);
  return out;
}

/** SES: an envelope inside a ring open at the bottom, a line branching down to three rings (upright glyph). */
function sesProp(ctx, c) {
  const map = iconUZ(40, 68, 1.15);
  const G = (pts, m, s, t, smooth = false) => faceSlab(ctx, c, { pts: map(pts), s, t, material: m, smooth });
  let out = G(band(arcPts(40, 40, 27, 145, 395, 36), 3.6), M, -2, 4, true);
  // The tree below the envelope.
  for (const pts of [[[40, 44], [40, 52]], [[26, 52], [54, 52]], [[26, 52], [26, 58]], [[40, 52], [40, 60]], [[54, 52], [54, 58]]]) out += G(band(pts, 3), "paperwhite", -1, 3);
  for (const [x, y] of [[26, 61], [40, 63], [54, 61]]) out += G(circle(x, y, 4.8), M, 0, 5) + G(circle(x, y, 2.2, 10), "paperwhite", 0.5, 0.5);
  // The envelope and its flap lines.
  out += G([[24.5, 25], [55.5, 25], [55.5, 45], [24.5, 45]], "paperwhite", 1, 6);
  for (const pts of [[[26.5, 27], [40, 37.5], [53.5, 27]], [[26.5, 43], [35, 35.5]], [[53.5, 43], [45, 35.5]]]) out += G(band(pts, 2.4), M, 2, 1);
  return out;
}

/** End User Messaging: two chat bubbles, the front one showing a person (upright glyph). */
function endUserMessagingProp(ctx, c) {
  const map = iconUZ(40, 67, 1.15);
  const G = (pts, m, s, t) => faceSlab(ctx, c, { pts: map(pts), s, t, material: m });
  let out = G(rrect(12, 13, 58, 51, 3.5), "paperwhite", -5, 4);
  out += G(rrect(17, 20, 68, 58, 3.5, [[54.5, 58], [43, 67], [42, 58]]), M, 0, 6);
  // The person: a round head over rounded shoulders.
  out += G(circle(42.8, 33.5, 6.2, 20), "paperwhite", 1.5, 1.5);
  out += G([...arcPts(42.8, 52, 10.5, 180, 360, 14)], "paperwhite", 1.5, 1.5);
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconConnect = svc("connect", "Amazon Connect Customer", "Contact Center trên cloud", "Amazon-Connect", connectProp, 62);
export const awsIconSimpleEmailService = svc("ses", "Amazon Simple Email Service (SES)", "Gửi và nhận email", "Amazon-Simple-Email-Service", sesProp, 64);
export const awsIconEndUserMessaging = svc("end-user-messaging", "AWS End User Messaging", "Nhắn tin đa kênh", "AWS-End-User-Messaging", endUserMessagingProp, 63);

/** Group 21 in the icon set, catalog order. */
export const ICON_CUSTOMER_EXPERIENCE_SERVICES = Object.freeze([
  awsIconConnect, awsIconSimpleEmailService, awsIconEndUserMessaging,
]);
