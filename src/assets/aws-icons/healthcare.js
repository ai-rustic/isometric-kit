/**
 * Icon set · Group 24 · Healthcare – Y tế (4 items with their own icon,
 * COMP-939).
 *
 * Each prop redraws the main shape of the official service icon as solids
 * (COMP-939 option A). Props draw around c = the centre of the footprint on
 * the ground; keep them inside ±28.
 */

import { roundedBox, cylinder, onFace, slab, rod, ball, cloudPts } from "./parts.js";
import { iconService } from "./define.js";

const group = "healthcare";
const M = "aws-healthcare";

/* ---------- local helpers ---------- */

/** Outline of a plus sign in the x–z plane: centre (cu, cv), size s, arm width a. */
function plusPts(cu, cv, s, a) {
  const h = s / 2, k = a / 2;
  return [[-k, -h], [k, -h], [k, -k], [h, -k], [h, k], [k, k], [k, h], [-k, h], [-k, k], [-h, k], [-h, -k], [-k, -k]]
    .map(([u, v]) => [cu + u, cv + v]);
}

/** A standing plus sign, red with a white face edge. */
const plusSign = (ctx, cu, y, cv, s = 17) => slab(ctx, { y, t: 5, material: "red", pts: plusPts(cu, cv, s, s * 0.38) });

/* ---------- props ---------- */

/** HealthLake: a clipboard with a heartbeat line, a plus sign in front. */
function healthLakeProp(ctx, c) {
  const x = c.x - 18, y = c.y - 6, w = 30, d = 4, h = 42;
  let out = roundedBox(ctx, { x, y, z: 0, w, d, h, r: 1.5, material: M });
  const pen = (k, sw = 2) => ctx.paint({ stroke: k, sw });
  out += onFace(ctx, "left", x, y + d, h,
    `<rect x="3.5" y="5" width="${w - 7}" height="${h - 9}" rx="1" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.9 })}/>` +
    `<path d="M5.5 15H10L12.5 10L15.5 20L18.5 13L20 15H24.5" ${pen("ink", 1.8)}/>` +
    `<path d="M7 25H17M7 30H14" ${pen(M + "-right", 2.4)}/>`);
  // The clip at the top edge.
  out += roundedBox(ctx, { x: c.x - 9, y: y - 1, z: h - 3, w: 12, d: d + 2, h: 6, r: 1, material: "paperwhite" });
  out += plusSign(ctx, c.x + 11, c.y + 6, 10);
  return out;
}

/** HealthImaging: a scan frame with slice lines in front of a cloud, a plus sign. */
function healthImagingProp(ctx, c) {
  let out = slab(ctx, { y: c.y - 14, t: 6, material: M, smooth: true, pts: cloudPts(c.x + 2, 16, 0.95) });
  const x = c.x - 20, y = c.y - 4, w = 26, d = 3, h = 26;
  out += roundedBox(ctx, { x, y, z: 2, w, d, h, r: 1, material: "paperwhite" });
  const br = ctx.paint({ stroke: "ink", sw: 1.8 });
  out += onFace(ctx, "left", x, y + d, h + 2,
    `<path d="M3 8V3H8M${w - 8} 3H${w - 3}V8M${w - 3} ${h - 8}V${h - 3}H${w - 8}M8 ${h - 3}H3V${h - 8}" ${br}/>` +
    `<path d="M10 6V20M15 4V12M15 16V22M20 8V14" ${ctx.paint({ stroke: M + "-right", sw: 2.4, dash: "3 2" })}/>`);
  out += plusSign(ctx, c.x + 13, c.y + 5, 9);
  return out;
}

/** HealthOmics: a double helix with rungs, three data lines beside it. */
function healthOmicsProp(ctx, c) {
  const hx = c.x - 9, hy = c.y - 1, r = 10, z0 = 5, z1 = 46, turns = 1.5, N = 72;
  const at = (t, ph) => {
    const a = t * turns * Math.PI * 2 + ph;
    return [hx + r * Math.cos(a), hy + r * Math.sin(a), z0 + (z1 - z0) * t];
  };
  // Each strand is cut into runs on the far side and runs on the near side
  // of the axis (by x + y), so far runs go behind the rungs, near runs in front.
  const runs = { far: [], near: [] };
  for (const ph of [0, Math.PI]) {
    let cur = null, side = null;
    for (let k = 0; k <= N; k++) {
      const p = at(k / N, ph), s = p[0] + p[1] - hx - hy >= 0 ? "near" : "far";
      if (s !== side) {
        if (cur) cur.push(p);
        cur = cur && side ? [cur[cur.length - 1]] : [];
        runs[s].push(cur);
        side = s;
      }
      cur.push(p);
    }
  }
  const tube = (pts) => {
    const d = "M" + pts.map((p) => ctx.P(...p).map((v) => v.toFixed(2)).join(" ")).join("L");
    return `<path d="${d}" ${ctx.paint({ stroke: "ink", sw: 7.2 })}/><path d="${d}" ${ctx.paint({ stroke: M + "-top", sw: 5 })}/>`;
  };
  let out = runs.far.map(tube).join("");
  for (let k = 1; k < 10; k++) {
    const t = (k - 0.5) / 9.5;
    out += rod(ctx, at(t, 0), at(t, Math.PI), { material: "paperwhite", w: 2.2 });
  }
  out += runs.near.map(tube).join("");
  // Three bars, the middle one shorter.
  for (const [z, len] of [[34, 20], [25, 13], [16, 20]]) {
    out += roundedBox(ctx, { x: c.x + 5, y: c.y - 2, z, w: len, d: 4, h: 3.5, r: 1, material: M });
  }
  return out;
}

/** HealthScribe: a page with a folded corner and text, a winged staff in front. */
function healthScribeProp(ctx, c) {
  const u0 = c.x - 4, u1 = c.x + 22, v0 = 8, v1 = 48, f = 8;
  const page = [[u0, v0], [u1, v0], [u1, v1 - f], [u1 - f, v1], [u0, v1]];
  // A second page behind, offset up and to the back.
  let out = slab(ctx, { y: c.y - 12, t: 2, material: "paperwhite", pts: page.map(([u, v]) => [u - 6, v + 3]) });
  const y = c.y - 7, t = 3;
  out += slab(ctx, { y, t, material: M, pts: page });
  out += slab(ctx, { y: y + t, t: 1.2, material: M, pts: [[u1 - f, v1 - f], [u1, v1 - f], [u1 - f, v1]] });
  out += onFace(ctx, "left", u0, y + t, v1,
    `<path d="M5 14H18M5 20H20M5 26H20M5 32H14" ${ctx.paint({ stroke: "paperwhite-top", sw: 2.4 })}/>`);
  // The staff: a base, a rod, two wings, two coils and a knob.
  const sx = c.x - 13, sy = c.y + 9;
  out += cylinder(ctx, { cx: sx, cy: sy, z: 0, r: 6, h: 2.5, material: "paperwhite" });
  out += rod(ctx, [sx, sy, 2], [sx, sy, 34], { material: "metal", w: 2.6 });
  // Wings spread level on screen, so they are drawn as flat screen shapes.
  const [wx, wy] = ctx.P(sx, sy, 27);
  const wing = (k) => "M" + [[0, 1], [6, -3], [12, -7], [19, -8], [17, -4], [19, -3], [13, 0], [15, 1], [7, 3]]
    .map(([u, v]) => `${(wx + k * u).toFixed(2)} ${(wy + v).toFixed(2)}`).join("L") + "Z";
  for (const k of [-1, 1]) out += `<path d="${wing(k)}" ${ctx.paint({ fill: "paperwhite-left", stroke: "ink", sw: 1 })}/>`;
  // The serpent, as two coils around the rod.
  for (const z of [10, 17]) out += cylinder(ctx, { cx: sx, cy: sy, z, r: 3.4, h: 2, material: M });
  out += ball(ctx, [sx, sy, 36], 3.2, M);
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconHealthLake = svc("healthlake", "AWS HealthLake", "Lưu trữ và phân tích dữ liệu y tế", "AWS-HealthLake", healthLakeProp, 45);
export const awsIconHealthImaging = svc("healthimaging", "AWS HealthImaging", "Quản lý hình ảnh y khoa", "AWS-HealthImaging", healthImagingProp, 48);
export const awsIconHealthOmics = svc("healthomics", "AWS HealthOmics", "Phân tích dữ liệu sinh học và gene", "AWS-HealthOmics", healthOmicsProp, 49);
export const awsIconHealthScribe = svc("healthscribe", "AWS HealthScribe", "Tạo ghi chú lâm sàng bằng AI", "AWS-HealthScribe", healthScribeProp, 48);

/** Group 24 in the icon set, catalog order. */
export const ICON_HEALTHCARE_SERVICES = Object.freeze([
  awsIconHealthLake, awsIconHealthImaging, awsIconHealthOmics, awsIconHealthScribe,
]);
