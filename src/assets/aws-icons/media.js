/**
 * Icon set · Group 19 · Media Services – Truyền thông và video (10 items with
 * their own icon, COMP-939).
 *
 * Each prop redraws the main shape of the official service icon as solids
 * (COMP-939 option A). Most Elemental icons are built from small hexagons:
 * here they become hexagonal tiles. Props draw around c = the centre of the
 * footprint on the ground; keep them inside ±28.
 */

import { roundedBox, onFace, plate, arrowPts, rod, arcPts, cube } from "./parts.js";
import { iconService } from "./define.js";
import { polyPath } from "../../core/context.js";

const group = "media";
const M = "aws-media";

/* ---------- shared pieces ---------- */

/** Corners of a regular hexagon in a 2D plane. */
const hexPts = (cu, cv, r, a0 = 0) => arcPts(cu, cv, r, a0, a0 + 360, 6).slice(0, 6);

/** A hexagonal tile lying flat, centred on (cx, cy), from z to z + h. */
const hexTile = (ctx, cx, cy, z, r, h, material = M) => plate(ctx, { z, h, material, pts: hexPts(cx, cy, r) });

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

/** Points on a quadratic curve from a to b with control point k. */
function curve(a, k, b, n = 12) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    out.push([s * s * a[0] + 2 * s * t * k[0] + t * t * b[0], s * s * a[1] + 2 * s * t * k[1] + t * t * b[1]]);
  }
  return out;
}

/**
 * The broken outline of the Elemental icons: their hexagon is the outline of
 * a cube seen from the corner, broken into corner brackets. Here each bracket
 * is two short rods along the matching edges of a cube s wide and h high,
 * centred on c. `which` lists corners: top, ul, ur, ll, lr, bottom.
 */
function cageCorners(ctx, c, { s, h, z = 0, L = 11, w = 4, which, material = M }) {
  const x0 = c.x - s / 2, x1 = c.x + s / 2, y0 = c.y - s / 2, y1 = c.y + s / 2, z0 = z, z1 = z + h;
  const corners = {
    top: [[x0, y0, z1], [1, 0, 0], [0, 1, 0]],
    ul: [[x0, y1, z1], [0, -1, 0], [0, 0, -1]],
    ur: [[x1, y0, z1], [-1, 0, 0], [0, 0, -1]],
    ll: [[x0, y1, z0], [0, 0, 1], [1, 0, 0]],
    lr: [[x1, y0, z0], [0, 0, 1], [0, 1, 0]],
    bottom: [[x1, y1, z0], [0, -1, 0], [-1, 0, 0]],
  };
  let out = "";
  for (const key of which) {
    const [p, a, b] = corners[key];
    const end = (d) => [p[0] + d[0] * L, p[1] + d[1] * L, p[2] + d[2] * L];
    out += rod(ctx, end(a), p, { material, w }) + rod(ctx, p, end(b), { material, w });
  }
  return out;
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

/* ---------- props ---------- */

/** MediaConnect: three hexagons over a diamond, a two-way arrow between them. */
function mediaConnectProp(ctx, c) {
  const s = 23, w = 5, z = 0, h = 4;
  // The diamond: a square frame on the ground, back bars first.
  let out = roundedBox(ctx, { x: c.x - s, y: c.y - s, z, w: 2 * s, d: w, h, r: 1, material: M });
  out += roundedBox(ctx, { x: c.x - s, y: c.y - s, z, w, d: 2 * s, h, r: 1, material: M });
  // The two-way arrow standing in the middle.
  const z0 = 4, z1 = 31, hl = 8, hw = 8, sw = 2.4;
  const arrow = [[-sw, z0 + hl], [-hw, z0 + hl], [0, z0], [hw, z0 + hl], [sw, z0 + hl], [sw, z1 - hl], [hw, z1 - hl], [0, z1], [-hw, z1 - hl], [-sw, z1 - hl]];
  out += faceSlab(ctx, c, { pts: arrow, s: 2, t: 4, material: "paperwhite" });
  out += roundedBox(ctx, { x: c.x + s - w, y: c.y - s, z, w, d: 2 * s, h, r: 1, material: M });
  out += roundedBox(ctx, { x: c.x - s, y: c.y + s - w, z, w: 2 * s, d: w, h, r: 1, material: M });
  // Three hexagons: two low at the sides, the middle one higher, as in the icon.
  out += hexTile(ctx, c.x - 13, c.y + 13, 31, 9, 6) + hexTile(ctx, c.x + 13, c.y - 13, 31, 9, 6);
  out += hexTile(ctx, c.x, c.y, 37, 9, 6);
  return out;
}

/** MediaConvert: a cube with a small cube on top, inside the broken cube outline, an arrow out. */
function mediaConvertProp(ctx, c) {
  const cage = { s: 50, h: 44, L: 12, w: 4.2 };
  let out = cageCorners(ctx, c, { ...cage, which: ["top", "ul", "ur"] });
  out += cube(ctx, { cx: c.x, cy: c.y, z: 0, s: 26, material: M });
  out += cube(ctx, { cx: c.x, cy: c.y, z: 26, s: 12, r: 1.5, material: "paperwhite" });
  out += cageCorners(ctx, c, { ...cage, which: ["ll", "lr"] });
  // The arrow leaving through the bottom corner, lying on the ground.
  out += plate(ctx, { z: 0, h: 3, material: M, pts: arrowPts([c.x + 14, c.y + 14], [c.x + 27, c.y + 27], 4.5, 12, 7) });
  return out;
}

/** MediaLive: a play triangle among three hexagons, brackets above, an arrow down (upright glyph). */
function mediaLiveProp(ctx, c) {
  const map = iconUZ(40, 68, 1.15);
  const G = (pts, m = M, t = 4, s = 0) => faceSlab(ctx, c, { pts: map(pts), t, s, material: m });
  const hex = [[40.5, 21.5], [24, 49.5], [56.5, 49.5]];
  let out = "";
  for (const [x, v] of hex) out += G(hexPts(x, v, 9.5, 90), M, 5);
  out += G(band([[26, 21.5], [16.5, 27], [16.5, 37]], 5)) + G(band([[54, 21.5], [63.5, 27], [63.5, 37]], 5));
  out += G([[32.5, 28.5], [53, 40], [32.5, 51.5]], M, 6);
  out += G(band([[30.5, 60.5], [40, 66.5], [49.5, 60.5]], 5)) + G(band([[40, 55], [40, 66]], 5));
  // The open centres of the outlined hexagons and triangle.
  for (const [x, v] of hex) out += G(hexPts(x, v, 4.5, 90), "paperwhite", 1, 1);
  out += G([[36.5, 35], [46, 40], [36.5, 45]], "paperwhite", 1, 1);
  return out;
}

/** MediaPackage: a box with three hexagons on its lid. */
function mediaPackageProp(ctx, c) {
  const s = 40, h = 24, x = c.x - s / 2, y = c.y - s / 2;
  let out = roundedBox(ctx, { x, y, z: 0, w: s, d: s, h, r: 2.5, material: M });
  // The seams of the box: a line down the middle of each visible side.
  const seam = (len) => `<path d="M${len / 2} 0V${h}" ${ctx.paint({ stroke: "paperwhite-top", sw: 2.4 })}/>`;
  out += onFace(ctx, "left", x, y + s, h, seam(s));
  out += onFace(ctx, "right", x + s, y + s, h, seam(s));
  for (const [u, v] of [[-9, -9], [-3, 10], [10, -3]]) out += hexTile(ctx, c.x + u, c.y + v, h, 8, 5, "paperwhite");
  return out;
}

/** MediaTailor: two stacked layers on a stem, a hexagon on top, side brackets of the broken outline. */
function mediaTailorProp(ctx, c) {
  const cage = { s: 50, h: 44, L: 12, w: 4.2 };
  const s = 16, layer = (z, m) => roundedBox(ctx, { x: c.x - s, y: c.y - s, z, w: 2 * s, d: 2 * s, h: 5, r: 2, material: m });
  const P = (z) => [c.x, c.y, z];
  let out = cageCorners(ctx, c, { ...cage, which: ["ul", "ur"] });
  out += rod(ctx, P(0), P(12), { material: M, w: 4 });
  out += layer(12, M) + rod(ctx, P(17), P(23), { material: M, w: 4 });
  out += layer(23, "paperwhite") + rod(ctx, P(28), P(32), { material: M, w: 4 });
  out += hexTile(ctx, c.x, c.y, 32, 10, 7);
  out += cageCorners(ctx, c, { ...cage, which: ["ll", "lr"] });
  return out;
}

/** Elemental Inference: a screen with a play mark, four curved streams flowing in, arrows up and down (upright glyph). */
function inferenceProp(ctx, c) {
  const map = iconUZ(40, 67.5, 1.1);
  const G = (pts, m = M, t = 4, s = 0, smooth = false) => faceSlab(ctx, c, { pts: map(pts), t, s, material: m, smooth });
  let out = "";
  for (const [a, k, b] of [[[18.9, 21], [19, 32.3], [35, 32.3]], [[15, 29], [15, 40], [35, 40]], [[15, 51], [15, 40], [35, 40]], [[18.9, 59], [19, 47.7], [35, 47.7]]]) {
    out += G(band(curve(a, k, b), 4.6), M, 4, 0, true);
  }
  // The screen: a solid panel carrying the play mark.
  out += G([[34, 26], [53.5, 26], [53.5, 54], [34, 54]], M, 6);
  out += G([[38.5, 33], [50, 40], [38.5, 47]], "paperwhite", 1.5, 1.5);
  // Arrows up and down, and the brackets on the right.
  for (const pts of [[[33, 18.5], [42, 13.2], [51, 18.5]], [[42, 13.5], [42, 24]], [[33, 61.5], [42, 66.8], [51, 61.5]], [[42, 56], [42, 66.5]],
    [[56, 20.7], [65, 25.9], [65, 37]], [[56, 59.3], [65, 54.1], [65, 43]]]) out += G(band(pts, 4.6), "paperwhite", 3);
  return out;
}

/** Elemental On-Premises: an appliance box on a post, over a hexagon on a bar. */
function onPremisesProp(ctx, c) {
  let out = rod(ctx, [c.x - 21, c.y + 21, 2], [c.x + 21, c.y - 21, 2], { material: "metal", w: 3.5 });
  out += hexTile(ctx, c.x, c.y, 0, 9, 7);
  out += rod(ctx, [c.x, c.y, 7], [c.x, c.y, 24], { material: "metal", w: 3.5 });
  const x = c.x - 20, y = c.y - 8, w = 40, d = 16, h = 12, z = 24;
  out += roundedBox(ctx, { x, y, z, w, d, h, r: 1.5, material: M });
  // The two slots on the front of the appliance: a short one and a long one.
  out += onFace(ctx, "left", x, y + d, z + h,
    `<path d="M5 6H11M19 6H35" ${ctx.paint({ stroke: "ink", sw: 4.2 })}/>` +
    `<path d="M5 6H11M19 6H35" ${ctx.paint({ stroke: "paperwhite-top", sw: 2.4 })}/>`);
  return out;
}

/**
 * IVS: a stem with a flag at each end and a large play triangle meeting a
 * smaller reversed one tip to tip, three small triangles around (upright glyph).
 */
function ivsProp(ctx, c) {
  const map = iconUZ(28, 56.5, 1.1);
  const G = (pts, m = M, t = 5, s = 0) => faceSlab(ctx, c, { pts: map(pts), t, s, material: m });
  let out = G([[19.5, 0.5], [22.5, 0.5], [22.5, 16.5], [42.5, 28], [22.5, 39.5], [22.5, 56], [19.5, 56], [19.5, 55.5], [6.5, 47.8], [19.5, 40], [19.5, 16.5], [6.5, 8.7], [19.5, 1]]);
  out += G([[55.5, 19.5], [43, 28], [55.5, 36.5]]);
  for (const pts of [[[1, 19.5], [15.5, 28], [1, 36.5]], [[34.5, 0], [49.5, 8.7], [34.5, 17.3]], [[34.5, 39], [49.5, 47.7], [34.5, 56.3]]]) out += G(pts, "paperwhite", 4);
  // The open centres of the outlined triangles.
  for (const pts of [[[24.5, 20.5], [37.5, 28], [24.5, 35.5]], [[52.5, 24], [46.5, 28], [52.5, 32]], [[17.5, 4.5], [11.5, 8.7], [17.5, 13]], [[17.5, 43.5], [11.5, 47.7], [17.5, 52]]]) {
    out += G(pts, "paperwhite", 1, 1);
  }
  return out;
}

/** Deadline Cloud: nested hexagons stepped up like terraces, two small hexagons on top. */
function deadlineCloudProp(ctx, c) {
  let out = hexTile(ctx, c.x, c.y, 0, 27, 4);
  out += hexTile(ctx, c.x, c.y, 4, 20, 4, "paperwhite");
  out += hexTile(ctx, c.x, c.y, 8, 13, 4);
  // The two small hexagons of the icon, one above and behind the other.
  out += hexTile(ctx, c.x - 5, c.y - 5, 12, 6, 9, "paperwhite");
  out += hexTile(ctx, c.x + 5, c.y + 5, 12, 6, 5, "paperwhite");
  return out;
}

/** Thinkbox Deadline: a wire cube with a cross through it and a small block at the centre. */
function thinkboxProp(ctx, c) {
  const s = 18, z0 = 0, z1 = 2 * s, zc = s;
  const x0 = c.x - s, x1 = c.x + s, y0 = c.y - s, y1 = c.y + s;
  const R = (a, b, m = M) => rod(ctx, a, b, { material: m, w: m === M ? 4.6 : 4 });
  // Back edges (meeting at the hidden corner), then the cross to the back faces.
  let out = R([x0, y0, z0], [x1, y0, z0]) + R([x0, y0, z0], [x0, y1, z0]) + R([x0, y0, z0], [x0, y0, z1]);
  const C = [c.x, c.y, zc], W = "paperwhite";
  out += R([x0, c.y, zc], C, W) + R([c.x, y0, zc], C, W) + R([c.x, c.y, z0], C, W);
  out += cube(ctx, { cx: c.x, cy: c.y, z: zc - 7, s: 14, r: 1.5, material: M });
  out += R([c.x + 7, c.y, zc], [x1, c.y, zc], W) + R([c.x, c.y + 7, zc], [c.x, y1, zc], W) + R([c.x, c.y, zc + 7], [c.x, c.y, z1], W);
  // Remaining edges, front last.
  out += R([x1, y0, z0], [x1, y0, z1]) + R([x0, y1, z0], [x0, y1, z1]);
  out += R([x0, y0, z1], [x1, y0, z1]) + R([x0, y0, z1], [x0, y1, z1]);
  out += R([x1, y0, z0], [x1, y1, z0]) + R([x0, y1, z0], [x1, y1, z0]);
  out += R([x1, y0, z1], [x1, y1, z1]) + R([x0, y1, z1], [x1, y1, z1]) + R([x1, y1, z0], [x1, y1, z1]);
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconElementalMediaConnect = svc("mediaconnect", "AWS Elemental MediaConnect", "Truyền tín hiệu video trực tiếp", "AWS-Elemental-MediaConnect", mediaConnectProp, 43);
export const awsIconElementalMediaConvert = svc("mediaconvert", "AWS Elemental MediaConvert", "Chuyển đổi định dạng video", "AWS-Elemental-MediaConvert", mediaConvertProp, 44);
export const awsIconElementalMediaLive = svc("medialive", "AWS Elemental MediaLive", "Mã hóa video trực tiếp", "AWS-Elemental-MediaLive", mediaLiveProp, 63);
export const awsIconElementalMediaPackage = svc("mediapackage", "AWS Elemental MediaPackage", "Đóng gói nội dung video", "AWS-Elemental-MediaPackage", mediaPackageProp, 29);
export const awsIconElementalMediaTailor = svc("mediatailor", "AWS Elemental MediaTailor", "Chèn quảng cáo và cá nhân hóa video", "AWS-Elemental-MediaTailor", mediaTailorProp, 44);
export const awsIconElementalInference = svc("elemental-inference", "AWS Elemental Inference", "Áp dụng AI vào video", "AWS-Elemental-Inference", inferenceProp, 60);
export const awsIconElementalOnPremises = svc("elemental-on-premises", "AWS Elemental On-Premises", "Xử lý video tại chỗ", "AWS-Elemental-Appliances-&-Software", onPremisesProp, 36);
export const awsIconInteractiveVideoService = svc("ivs", "Amazon Interactive Video Service (IVS)", "Livestream tương tác", "Amazon-Interactive-Video-Service", ivsProp, 63);
export const awsIconDeadlineCloud = svc("deadline-cloud", "AWS Deadline Cloud", "Render đồ họa trên cloud", "AWS-Deadline-Cloud", deadlineCloudProp, 21);
export const awsIconThinkboxDeadline = svc("thinkbox-deadline", "AWS Thinkbox Deadline 10", "Quản lý render farm", "AWS-Thinkbox-Deadline", thinkboxProp, 36);

/** Group 19 in the icon set, catalog order. */
export const ICON_MEDIA_SERVICES = Object.freeze([
  awsIconElementalMediaConnect, awsIconElementalMediaConvert, awsIconElementalMediaLive, awsIconElementalMediaPackage,
  awsIconElementalMediaTailor, awsIconElementalInference, awsIconElementalOnPremises, awsIconInteractiveVideoService,
  awsIconDeadlineCloud, awsIconThinkboxDeadline,
]);
