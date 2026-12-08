/**
 * Icon set · Group 17 · Frontend Web & Mobile – Phát triển Web và Mobile
 * (4 items with their own icon, COMP-939).
 *
 * Each prop redraws the main shape of the official service icon as solids
 * (COMP-939 option A). Props draw around c = the centre of the footprint on
 * the ground; keep them inside ±28.
 */

import { roundedBox, cylinder, onFace, plate, rod, ball, arcPts } from "./parts.js";
import { iconService } from "./define.js";

const group = "frontend-mobile";
const M = "aws-frontend-mobile";

/** Hexagon outline lying on the ground, one corner pointing toward the viewer. */
const hexPts = (cx, cy, r) => arcPts(cx, cy, r, 45, 405, 6).slice(0, 6);

/**
 * An upright slab in the y–z plane, facing +x (the right face): like `slab`,
 * but turned a quarter. `pts` are [u, v] with u running to the viewer's
 * right (world −y from `cu`) and v up; the face sits at x + t.
 */
function sideSlab(ctx, { x, cy, t = 4, pts, material = M }) {
  const W = (u, v, xx) => ctx.P(xx, cy - u, v).map((n) => n.toFixed(2)).join(" ");
  const path = (q) => `M${q.join("L")}Z`;
  let out = "";
  // Walls: an edge faces the viewer when its outward normal has +y or +z.
  let area = 0;
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; area += a[0] * b[1] - b[0] * a[1]; }
  const sg = area >= 0 ? 1 : -1, walls = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const nu = sg * (b[1] - a[1]), nv = -sg * (b[0] - a[0]);
    if (-nu + nv <= 1e-9) continue; // world normal (0, −nu, nv) must face (1, 1, 1)
    walls.push({ q: [W(a[0], a[1], x), W(b[0], b[1], x), W(b[0], b[1], x + t), W(a[0], a[1], x + t)], shade: nv > Math.abs(nu) * 1.2 ? "top" : "left", d: -(a[0] + b[0]) + a[1] + b[1] });
  }
  walls.sort((p, q) => p.d - q.d);
  for (const w of walls) out += `<path d="${path(w.q)}" ${ctx.paint({ fill: `${material}-${w.shade}`, stroke: "ink", sw: 0.9 })}/>`;
  return out + `<path d="${path(pts.map(([u, v]) => W(u, v, x + t)))}" ${ctx.paint({ fill: `${material}-right`, stroke: "ink" })}/>`;
}

/* ---------- props ---------- */

/**
 * Amplify: the three strokes of the logo standing up, traced on the icon
 * grid: an open triangle at the left and two long bars slanting up-left.
 */
function amplifyProp(ctx, c) {
  const x = c.x - 3, t = 6, k = 1;
  const G = (pts) => pts.map(([px, py]) => [(px - 40) * k, (61 - py) * k]);
  let out = sideSlab(ctx, { x, cy: c.y, t, pts: G([[12, 61], [42.5, 61], [28.5, 33.5]]) });
  // The triangle's hole, painted on its face.
  const hole = G([[27.7, 52.2], [39.3, 52.2], [33.8, 41.7]]).map(([u, v]) => ctx.P(x + t, c.y - u, v).map((n) => n.toFixed(2)).join(" ")).join("L");
  out += `<path d="M${hole}Z" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.9 })}/>`;
  out += sideSlab(ctx, { x, cy: c.y, t, pts: G([[47, 61], [55.5, 61], [36.3, 23], [34.6, 23], [30.8, 29.8]]) });
  out += sideSlab(ctx, { x, cy: c.y, t, pts: G([[59.5, 61], [68, 61], [46.8, 18], [38.3, 18]]) });
  return out;
}

/**
 * Device Farm: a wire cube with a node on every corner, on a hexagon base.
 * Seen from this angle its outline is the icon's hexagon and its near corner
 * is the icon's centre node with three spokes.
 */
function deviceFarmProp(ctx, c) {
  const s = 15, z0 = 6;
  let out = plate(ctx, { z: 0, h: 4, material: M, pts: hexPts(c.x, c.y, 26) });
  const V = (i, j, k) => [c.x + (i ? s : -s), c.y + (j ? s : -s), k ? z0 + 2 * s : z0];
  // Edges that touch the hidden back corner are dashed lines.
  const hidden = [[V(0, 0, 0), V(1, 0, 0)], [V(0, 0, 0), V(0, 1, 0)], [V(0, 0, 0), V(0, 0, 1)]];
  for (const [a, b] of hidden) out += `<path d="M${ctx.P(...a).join(" ")}L${ctx.P(...b).join(" ")}" ${ctx.paint({ stroke: "ink", sw: 1.6, dash: "3 3" })}/>`;
  out += ball(ctx, V(0, 0, 0), 3, "paperwhite");
  // Visible edges and nodes, back to front.
  const items = [];
  const E = (a, b) => items.push({ d: a[0] + a[1] + a[2] + b[0] + b[1] + b[2], f: () => rod(ctx, a, b, { material: M, w: 3.6 }) });
  const N = (p, r, m) => items.push({ d: 2 * (p[0] + p[1] + p[2]) + 0.1, f: () => ball(ctx, p, r, m) });
  const vis = [];
  for (const i of [0, 1]) for (const j of [0, 1]) for (const k of [0, 1]) if (i + j + k > 0) vis.push([i, j, k]);
  for (const a of vis) for (const b of vis) {
    const diff = a.reduce((n, v, q) => n + (v !== b[q]), 0);
    if (diff === 1 && a.join("") < b.join("")) E(V(...a), V(...b));
  }
  for (const a of vis) N(V(...a), a.join("") === "111" ? 5 : 4, "paperwhite");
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

/**
 * App Studio: a hexagon tray holding a box whose lid has lifted off, as in
 * the icon where the box's top edges float apart from its body.
 */
function appStudioProp(ctx, c) {
  let out = plate(ctx, { z: 0, h: 5, material: M, pts: hexPts(c.x, c.y, 27) });
  out += onFace(ctx, "top", c.x, c.y, 5, `<path d="${hexPts(0, 0, 21).map(([u, v], i) => `${i ? "L" : "M"}${u.toFixed(2)} ${v.toFixed(2)}`).join("")}Z" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.9 })}/>`);
  const s = 24, x = c.x - s / 2, y = c.y - s / 2, z = 5, h = 17;
  out += roundedBox(ctx, { x, y, z, w: s, d: s, h, r: 1.2, material: M });
  // The open top: a dark well.
  out += onFace(ctx, "top", x, y, z + h, `<rect x="2.5" y="2.5" width="${s - 5}" height="${s - 5}" ${ctx.paint({ fill: M + "-right", stroke: "ink", sw: 0.8 })}/>`);
  // The lid, hovering above.
  out += roundedBox(ctx, { x: x - 1, y: y - 1, z: z + h + 7, w: s + 2, d: s + 2, h: 3.5, r: 1.2, material: "paperwhite" });
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconAmplify = svc("amplify", "AWS Amplify", "Phát triển và triển khai ứng dụng", "AWS-Amplify", amplifyProp, 43);
export const awsIconDeviceFarm = svc("device-farm", "AWS Device Farm", "Kiểm thử trên thiết bị thực", "AWS-Device-Farm", deviceFarmProp, 40);
export const awsIconLocationService = svc("location-service", "Amazon Location Service", "Bản đồ và dữ liệu vị trí", "Amazon-Location-Service", locationProp, 46);
export const awsIconAppStudio = svc("app-studio", "AWS App Studio", "Xây dựng ứng dụng doanh nghiệp low-code", "AWS-App-Studio", appStudioProp, 33);

/** Group 17 in the icon set, catalog order. */
export const ICON_FRONTEND_MOBILE_SERVICES = Object.freeze([
  awsIconAmplify, awsIconDeviceFarm, awsIconLocationService, awsIconAppStudio,
]);
