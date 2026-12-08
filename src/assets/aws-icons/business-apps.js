/**
 * Icon set · Group 20 · Business Applications – Ứng dụng doanh nghiệp (6 items
 * with their own icon, COMP-939).
 *
 * Each prop redraws the main shape of the official service icon as solids
 * (COMP-939 option A). Props draw around c = the centre of the footprint on
 * the ground; keep them inside ±28.
 */

import { roundedBox, onFace, rod, ball, arcPts, cube } from "./parts.js";
import { iconService } from "./define.js";
import { polyPath } from "../../core/context.js";

const group = "business-apps";
const M = "aws-business-apps";

/* ---------- shared pieces ---------- */

/** A thick bent wire through world points: ink rim, body, a thin highlight. */
function wire(ctx, pts, w, material) {
  const d = "M" + pts.map((p) => ctx.P(...p).map((v) => v.toFixed(2)).join(" ")).join("L");
  return `<path d="${d}" ${ctx.paint({ stroke: "ink", sw: w + 2.4 })}/>` +
    `<path d="${d}" ${ctx.paint({ stroke: `${material}-left`, sw: w })}/>` +
    `<path d="${d}" ${ctx.paint({ stroke: `${material}-top`, sw: w * 0.35 })}/>`;
}

/**
 * Outline of a speech bubble in a 2D plane: a rounded rectangle from (u0, v0)
 * to (u1, v1) with a tail hanging below its bottom edge at `tu`. `flip`
 * makes the tail lean left instead of right.
 */
function bubblePts(u0, v0, u1, v1, r, tu, tl = 8, flip = false) {
  const tw = 6, dir = flip ? -1 : 1;
  return [
    ...arcPts(u1 - r, v1 - r, r, 0, 90, 5), ...arcPts(u0 + r, v1 - r, r, 90, 180, 5),
    ...arcPts(u0 + r, v0 + r, r, 180, 270, 5),
    [tu - tw / 2, v0], [tu - (dir * tw) / 2, v0 - tl], [tu + tw / 2, v0],
    ...arcPts(u1 - r, v0 + r, r, 270, 360, 5),
  ];
}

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


/** Outline of a rounded rectangle in icon coordinates (y down). */
function rrect(x0, y0, x1, y1, r, tail = []) {
  return [
    ...arcPts(x0 + r, y0 + r, r, 180, 270, 4), ...arcPts(x1 - r, y0 + r, r, 270, 360, 4),
    ...arcPts(x1 - r, y1 - r, r, 0, 90, 4), ...tail, ...arcPts(x0 + r, y1 - r, r, 90, 180, 4),
  ];
}

/* ---------- props ---------- */

/** AppFabric: a paper clip standing upright and facing the viewer, tilted 45°. */
function appFabricProp(ctx, c) {
  // The clip in its own plane: s along the clip, t across it.
  const R = 9, L = 40, r2 = 7, r3 = 4.5, pts = [];
  const seg = (a, b) => { for (let k = 0; k <= 4; k++) pts.push([a[0] + ((b[0] - a[0]) * k) / 4, a[1] + ((b[1] - a[1]) * k) / 4]); };
  seg([33, -R], [0, -R]);
  pts.push(...arcPts(0, 0, R, 270, 90, 14).slice(1));
  seg([0, R], [L, R]);
  pts.push(...arcPts(L, R - r2, r2, 90, -90, 12).slice(1));
  seg([L, R - 2 * r2], [8, R - 2 * r2]);
  pts.push(...arcPts(8, R - 2 * r2 + r3, r3, 270, 90, 10).slice(1));
  seg([8, R - 2 * r2 + 2 * r3], [30, R - 2 * r2 + 2 * r3]);
  // Into the world: the clip stands on the plane facing the viewer, its long axis at 45°.
  const k = 1.15, a = Math.SQRT1_2;
  const world = pts.map(([s, t]) => {
    // Across that plane a unit shows √1.5 times wider than a unit up: narrow u to match.
    const S = (s - L / 2) * k, T = t * k, U = (S * a - T * a) * Math.sqrt(2 / 3);
    return [c.x + U * a, c.y - U * a, 32 + S * a + T * a];
  });
  return wire(ctx, world, 8.5, M);
}

/** Chime SDK: a speech bubble full of sound bars, a brain in front of its lower left (upright glyph). */
function chimeSdkProp(ctx, c) {
  const map = iconUZ(28, 56, 1.1);
  const G = (pts, m, s, t) => faceSlab(ctx, c, { pts: map(pts), s, t, material: m });
  let out = G(rrect(8, -3.5, 56.5, 36.5, 3, [[48.5, 36.5], [41.5, 47], [40.5, 36.5]]), M, -2, 6);
  for (const [x, y0, y1] of [[14, 11, 19], [21, 5, 20], [28, 9, 23], [35, 5, 28], [42, 11, 22], [49, 9, 18]]) {
    out += G([[x - 1.6, y0], [x + 1.6, y0], [x + 1.6, y1], [x - 1.6, y1]], "paperwhite", -0.5, 1.5);
  }
  // The brain: a lobed outline with its folds.
  out += G([[33, 36], [33, 43], [29, 46], [29, 50], [22, 56], [16, 54], [12, 56], [4, 51], [4, 46], [0, 44], [0, 36], [4, 32], [4, 28], [12, 23], [16, 25], [20, 23], [28, 27], [28, 32], [32, 35]], "paperwhite", 5, 5);
  for (const pts of [[[16, 25.5], [16, 34], [22, 38]], [[4.5, 33], [10, 33], [10, 40]], [[16, 40], [16, 53.5]], [[22, 44], [27, 40.5], [32.5, 40.5]], [[4.5, 46], [10, 46], [10, 51]]]) {
    out += G(band(pts, 2.4), M, 6, 1);
  }
  return out;
}

/** Wickr: a padlock standing in front of a speech bubble, its shackle rising over the top (upright glyph). */
function wickrProp(ctx, c) {
  const map = iconUZ(40, 67.5, 1.1);
  const G = (pts, m, s, t) => faceSlab(ctx, c, { pts: map(pts), s, t, material: m });
  let out = G(rrect(14, 21, 66, 60, 3, [[37.5, 60], [36.5, 67.5], [28.5, 60]]), M, -2, 5);
  out += G(band([[32, 28], [32, 19.5], ...arcPts(40, 19.5, 8, 180, 360, 10).slice(1, -1), [48, 19.5], [48, 28]], 3.6), "paperwhite", 1, 3);
  out += G(rrect(26.5, 26.5, 53.5, 49.5, 2), "paperwhite", 5, 5);
  for (const pts of [[[31, 44], [43, 32]], [[38.5, 44.5], [50, 33]]]) out += G(band(pts, 2.6), M, 6, 1);
  return out;
}

/** WorkMail: a square envelope facing the viewer, its flap a V from the top corners (upright glyph). */
function workMailProp(ctx, c) {
  const map = iconUZ(40, 67, 1.0);
  let out = faceSlab(ctx, c, { pts: map(rrect(12, 12, 68, 67, 1.5)), s: 4, t: 12, material: M });
  out += faceSlab(ctx, c, { pts: map(band([[15, 15], [40, 40], [65, 15]], 4.4)), s: 5.5, t: 1.5, material: "paperwhite" });
  return out;
}

/** Supply Chain: a cube with a winding path across its two visible sides. */
function supplyChainProp(ctx, c) {
  const s = 32, x = c.x - s / 2, y = c.y - s / 2;
  let out = roundedBox(ctx, { x, y, z: 0, w: s, d: s, h: s, r: 2, material: M });
  const path = (d) => `<path d="${d}" ${ctx.paint({ stroke: "ink", sw: 5.4 })}/>` + `<path d="${d}" ${ctx.paint({ stroke: "paperwhite-top", sw: 3.2 })}/>`;
  // Left side: in from the left edge, down, and across to the front corner.
  out += onFace(ctx, "left", x, y + s, s, path(`M0 9H15V22H${s}`));
  // Right side: it carries on from the front corner, up, and out.
  out += onFace(ctx, "right", x + s, y + s, s, path(`M0 22H12V9H${s}`));
  out += onFace(ctx, "top", x, y, s, `<rect x="9" y="9" width="${s - 18}" height="${s - 18}" rx="2" ${ctx.paint({ stroke: "paperwhite-top", sw: 2 })}/>`);
  return out;
}

/** Marketplace: a shopping cart carrying three cubes, two side by side and one in front. */
function marketplaceProp(ctx, c) {
  const x = c.x - 18, y = c.y - 14, w = 32, d = 28, z = 9, h = 10;
  const wheel = (u, v) => rod(ctx, [u, v, 4], [u, v, z], { material: "metal", w: 2.4 }) + ball(ctx, [u, v, 4.5], 4.5, "metal");
  // Back wheels, then the basket, then the front wheels.
  let out = wheel(x + 5, y + 4) + wheel(x + w - 5, y + 4);
  out += roundedBox(ctx, { x, y, z, w, d, h, r: 1.5, material: "paperwhite" });
  out += onFace(ctx, "left", x, y + d, z + h, `<path d="M3 3.5H${w - 3}M3 6.5H${w - 3}" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.5 })}/>`);
  out += onFace(ctx, "right", x + w, y + d, z + h, `<path d="M3 3.5H${d - 3}M3 6.5H${d - 3}" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.5 })}/>`);
  out += wheel(x + 5, y + d - 4) + wheel(x + w - 5, y + d - 4);
  // The cubes: two side by side at the back (screen left and right), one in front.
  const zt = z + h, s = 13, cx = c.x - 2, cy = c.y;
  for (const [u, v] of [[-8, 6], [6, -8]]) out += cube(ctx, { cx: cx + u, cy: cy + v, z: zt, s, r: 1.5, material: M });
  out += cube(ctx, { cx: cx + 6, cy: cy + 6, z: zt, s, r: 1.5, material: M });
  // The handle rising at the right end.
  out += rod(ctx, [x + w, c.y - 12, zt], [x + w + 8, c.y - 12, zt + 13], { material: "metal", w: 3 });
  out += rod(ctx, [x + w + 8, c.y - 12, zt + 13], [x + w + 8, c.y - 3, zt + 13], { material: "metal", w: 3 });
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconAppFabric = svc("appfabric", "AWS AppFabric", "Tích hợp ứng dụng SaaS", "AWS-AppFabric", appFabricProp, 64);
export const awsIconChimeSdk = svc("chime-sdk", "Amazon Chime SDK", "Tích hợp gọi thoại và video", "Amazon-Chime-SDK", chimeSdkProp, 66);
export const awsIconWickr = svc("wickr", "AWS Wickr", "Giao tiếp mã hóa đầu cuối", "AWS-Wickr", wickrProp, 63);
export const awsIconWorkMail = svc("workmail", "Amazon WorkMail", "Email doanh nghiệp", "Amazon-WorkMail", workMailProp, 55);
export const awsIconSupplyChain = svc("supply-chain", "AWS Supply Chain", "Quản lý chuỗi cung ứng", "AWS-Supply-Chain", supplyChainProp, 32);
export const awsIconMarketplace = svc("marketplace", "AWS Marketplace", "Chợ phần mềm cloud", "AWS-Marketplace_Light", marketplaceProp, 32);

/** Group 20 in the icon set, catalog order. */
export const ICON_BUSINESS_APPS_SERVICES = Object.freeze([
  awsIconAppFabric, awsIconChimeSdk, awsIconWickr, awsIconWorkMail, awsIconSupplyChain, awsIconMarketplace,
]);
