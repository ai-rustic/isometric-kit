/**
 * Icon set · Group 17 · Frontend Web & Mobile – Phát triển Web và Mobile
 * (4 items with their own icon, COMP-939).
 *
 * Each prop redraws the main shape of the official service icon as solids
 * (COMP-939 option A). Props draw around c = the centre of the footprint on
 * the ground; keep them inside ±28.
 */

import { roundedBox, cylinder, onFace, slab, plate, rod, ball, arcPts } from "./parts.js";
import { iconService } from "./define.js";

const group = "frontend-mobile";
const M = "aws-frontend-mobile";

/** Hexagon outline lying on the ground, one corner pointing toward the viewer. */
const hexPts = (cx, cy, r) => arcPts(cx, cy, r, 45, 405, 6).slice(0, 6);

/* ---------- props ---------- */

/** Amplify: the two strokes of the logo standing up, an open triangle and a long slanted bar. */
function amplifyProp(ctx, c) {
  const y = c.y - 4, t = 7, u0 = c.x - 2;
  const P = (pts) => pts.map(([u, v]) => [u0 + u, v]);
  // The triangle, with its hole painted on the front face.
  let out = slab(ctx, { y, t, material: M, pts: P([[-26, 0], [6, 0], [-8, 26]]) });
  const hole = [[-17, 4.5], [-1, 4.5], [-9, 18.5]].map(([u, v]) => `${u - -26} ${26 - v}`).join("L");
  out += onFace(ctx, "left", u0 - 26, y + t, 26, `<path d="M${hole}Z" ${ctx.paint({ fill: M + "-right", stroke: "ink", sw: 0.9 })}/>`);
  // The long bar, parallel to the triangle's right side.
  out += slab(ctx, { y, t, material: M, pts: P([[19, 0], [29, 0], [4, 46], [-6, 46]]) });
  return out;
}

/**
 * Device Farm: a wire cube with a node on every corner, on a hexagon base.
 * Seen from this angle its outline is the icon's hexagon and its near corner
 * is the icon's centre node with three spokes.
 */
function deviceFarmProp(ctx, c) {
  const s = 15, z0 = 6;
  let out = plate(ctx, { z: 0, h: 3, material: "paperwhite", pts: hexPts(c.x, c.y, 25) });
  const V = (i, j, k) => [c.x + (i ? s : -s), c.y + (j ? s : -s), k ? z0 + 2 * s : z0];
  // Edges that touch the hidden back corner are dashed lines.
  const hidden = [[V(0, 0, 0), V(1, 0, 0)], [V(0, 0, 0), V(0, 1, 0)], [V(0, 0, 0), V(0, 0, 1)]];
  for (const [a, b] of hidden) out += `<path d="M${ctx.P(...a).join(" ")}L${ctx.P(...b).join(" ")}" ${ctx.paint({ stroke: "ink", sw: 1.6, dash: "3 3" })}/>`;
  out += ball(ctx, V(0, 0, 0), 3, "paperwhite");
  // Visible edges and nodes, back to front.
  const items = [];
  const E = (a, b) => items.push({ d: a[0] + a[1] + a[2] + b[0] + b[1] + b[2], f: () => rod(ctx, a, b, { material: M, w: 2.8 }) });
  const N = (p, r, m) => items.push({ d: 2 * (p[0] + p[1] + p[2]) + 0.1, f: () => ball(ctx, p, r, m) });
  const vis = [];
  for (const i of [0, 1]) for (const j of [0, 1]) for (const k of [0, 1]) if (i + j + k > 0) vis.push([i, j, k]);
  for (const a of vis) for (const b of vis) {
    const diff = a.reduce((n, v, q) => n + (v !== b[q]), 0);
    if (diff === 1 && a.join("") < b.join("")) E(V(...a), V(...b));
  }
  for (const a of vis) N(V(...a), a.join("") === "111" ? 4.4 : 3.6, "paperwhite");
  items.sort((p, q) => p.d - q.d);
  for (const it of items) out += it.f();
  return out;
}

/** Location Service: three stacked map sheets with a push pin standing in the top one. */
function locationProp(ctx, c) {
  const s = 40, x = c.x - s / 2, y = c.y - s / 2;
  const sheet = (z, m) => plate(ctx, { z, h: 2.5, material: m, pts: [[x, y], [x + s, y], [x + s, y + s], [x, y + s]] });
  let out = sheet(0, M) + sheet(7, M) + sheet(14, "paperwhite");
  // A folded-map crease on the top sheet.
  out += onFace(ctx, "top", x, y, 16.5, `<path d="M${s / 3} 0V${s}M${(2 * s) / 3} 0V${s}" ${ctx.paint({ stroke: M + "-right", sw: 1.2, dash: "3 2" })}/>`);
  // The pin: needle, waist and a flat head.
  out += rod(ctx, [c.x, c.y, 16.5], [c.x, c.y, 34], { material: "metal", w: 2.2 });
  out += cylinder(ctx, { cx: c.x, cy: c.y, z: 32, r: 3.2, h: 10, material: "red" });
  out += cylinder(ctx, { cx: c.x, cy: c.y, z: 42, r: 8, h: 3.5, material: "red" });
  return out;
}

/** App Studio: an open box with its lid flaps up, standing in a hexagon frame. */
function appStudioProp(ctx, c) {
  let out = plate(ctx, { z: 0, h: 5, material: M, pts: hexPts(c.x, c.y, 27) });
  out += plate(ctx, { z: 5, h: 0.01, material: "paperwhite", pts: hexPts(c.x, c.y, 21) });
  const s = 22, x = c.x - s / 2, y = c.y - s / 2, z = 5, h = 18;
  // Back flaps lean outward, behind the box.
  out += slab(ctx, { y, t: 1.8, material: M, pts: [[x, z + h], [x + s, z + h], [x + s - 2, z + h + 9], [x + 2, z + h + 9]] });
  out += roundedBox(ctx, { x, y: y + 1.8, z: z + h, w: 1.8, d: s - 1.8, h: 9, r: 0.4, material: M });
  out += roundedBox(ctx, { x, y, z, w: s, d: s, h, r: 1.2, material: M });
  // The open top: a dark well.
  out += onFace(ctx, "top", x, y, z + h, `<rect x="2" y="2" width="${s - 4}" height="${s - 4}" ${ctx.paint({ fill: M + "-right", stroke: "ink", sw: 0.8 })}/>`);
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconAmplify = svc("amplify", "AWS Amplify", "Phát triển và triển khai ứng dụng", "AWS-Amplify", amplifyProp, 46);
export const awsIconDeviceFarm = svc("device-farm", "AWS Device Farm", "Kiểm thử trên thiết bị thực", "AWS-Device-Farm", deviceFarmProp, 40);
export const awsIconLocationService = svc("location-service", "Amazon Location Service", "Bản đồ và dữ liệu vị trí", "Amazon-Location-Service", locationProp, 46);
export const awsIconAppStudio = svc("app-studio", "AWS App Studio", "Xây dựng ứng dụng doanh nghiệp low-code", "AWS-App-Studio", appStudioProp, 32);

/** Group 17 in the icon set, catalog order. */
export const ICON_FRONTEND_MOBILE_SERVICES = Object.freeze([
  awsIconAmplify, awsIconDeviceFarm, awsIconLocationService, awsIconAppStudio,
]);
