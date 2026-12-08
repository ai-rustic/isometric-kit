/**
 * Icon set · Group 20 · Business Applications – Ứng dụng doanh nghiệp (6 items
 * with their own icon, COMP-939).
 *
 * Each prop redraws the main shape of the official service icon as solids
 * (COMP-939 option A). Props draw around c = the centre of the footprint on
 * the ground; keep them inside ±28.
 */

import { roundedBox, onFace, slab, plate, rod, ball, arcPts, cube } from "./parts.js";
import { iconService } from "./define.js";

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

/* ---------- props ---------- */

/** AppFabric: a paper clip standing on its end, tilted 45°. */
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
  // Into the world: the clip stands in the x–z plane, its long axis at 45°.
  const k = 1.35, a = Math.SQRT1_2;
  const world = pts.map(([s, t]) => {
    const S = (s - L / 2) * k, T = t * k;
    return [c.x + S * a - T * a, c.y, 27 + S * a + T * a];
  });
  return wire(ctx, world, 7, M);
}

/** Chime SDK: a speech bubble with sound bars, a brain in front of it. */
function chimeSdkProp(ctx, c) {
  const y = c.y - 10, t = 5;
  let out = slab(ctx, { y, t, material: M, pts: bubblePts(c.x - 14, 18, c.x + 24, 48, 3, c.x + 18, 8) });
  // The sound bars stand out from the front of the bubble.
  const bars = [[-8, 8], [-3, 14], [2, 20], [7, 12], [12, 18], [17, 9]];
  for (const [u, h] of bars) out += roundedBox(ctx, { x: c.x + u, y: y + t, z: 33 - h / 2, w: 2.6, d: 1.5, h, r: 0.6, material: "paperwhite" });
  // The brain: a cluster of lobes, back to front.
  const lobes = [[-15, 6, 18, 6], [-7, 6, 19, 5.5], [-18, 11, 9, 6], [-9, 12, 10, 6.5], [-13, 15, 17, 5]];
  lobes.sort((p, q) => p[0] + p[1] + p[2] - (q[0] + q[1] + q[2]));
  for (const [u, v, z, r] of lobes) out += ball(ctx, [c.x + u, c.y + v, z], r, "paperwhite");
  return out;
}

/** Wickr: a padlock standing on a speech bubble lying flat. */
function wickrProp(ctx, c) {
  // The bubble's tail points toward the viewer (+y): mirror it across y.
  const bubble = bubblePts(c.x - 24, -16, c.x + 24, 20, 4, c.x - 10, 9, true).map(([u, v]) => [u, c.y - v]);
  let out = plate(ctx, { z: 0, h: 3, material: "paperwhite", pts: bubble });
  const x = c.x - 13, y = c.y - 8, w = 26, d = 14, z = 3, h = 22;
  out += roundedBox(ctx, { x, y, z, w, d, h, r: 2, material: M });
  // The shackle: a thick arch over the body.
  out += slab(ctx, { y: c.y - 2.5, t: 5, material: "metal", smooth: true, pts: [...arcPts(c.x, z + h, 9.5, 0, 180, 14), ...arcPts(c.x, z + h, 5.5, 180, 0, 14)] });
  // The panel on the front with its two slashes.
  out += onFace(ctx, "left", x, y + d, z + h,
    `<rect x="4" y="4" width="${w - 8}" height="${h - 8}" rx="1.5" ${ctx.paint({ stroke: "paperwhite-top", sw: 1.8 })}/>` +
    `<path d="M8 ${h - 8}L14 9M12 ${h - 8}L18 9" ${ctx.paint({ stroke: "paperwhite-top", sw: 2 })}/>`);
  return out;
}

/** WorkMail: a large envelope standing, its flap a raised triangle. */
function workMailProp(ctx, c) {
  const x = c.x - 22, y = c.y - 3, w = 44, d = 6, h = 34;
  let out = roundedBox(ctx, { x, y, z: 0, w, d, h, r: 1.5, material: M });
  out += slab(ctx, { y: y + d, t: 2, material: "paperwhite", pts: [[x + 2.5, h - 2.5], [c.x, 13], [x + w - 2.5, h - 2.5]] });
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

/** Marketplace: a shopping cart carrying a stack of cubes. */
function marketplaceProp(ctx, c) {
  const x = c.x - 17, y = c.y - 12, w = 30, d = 24, z = 9, h = 11;
  // Back wheels and legs, then the basket, then the front ones.
  let out = "";
  for (const [u, v] of [[x + 4, y + 3], [x + w - 4, y + 3]]) out += rod(ctx, [u, v, 4], [u, v, z], { material: "metal", w: 2.2 }) + ball(ctx, [u, v, 3.5], 3.5, "metal");
  out += roundedBox(ctx, { x, y, z, w, d, h, r: 1.5, material: "paperwhite" });
  out += onFace(ctx, "left", x, y + d, z + h, `<path d="M3 4H${w - 3}M3 7.5H${w - 3}" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.5 })}/>`);
  for (const [u, v] of [[x + 4, y + d - 3], [x + w - 4, y + d - 3]]) out += rod(ctx, [u, v, 4], [u, v, z], { material: "metal", w: 2.2 }) + ball(ctx, [u, v, 3.5], 3.5, "metal");
  // The cubes: four on the basket, one on top.
  const zt = z + h, s = 11;
  for (const [u, v] of [[-6, -6], [6, -6], [-6, 6], [6, 6]]) out += cube(ctx, { cx: c.x - 4 + u, cy: c.y + v, z: zt, s, r: 1.5, material: M });
  out += cube(ctx, { cx: c.x - 4, cy: c.y, z: zt + s, s, r: 1.5, material: M });
  // The handle rising at the right end.
  out += rod(ctx, [x + w, c.y - 10, zt], [x + w + 9, c.y - 10, zt + 12], { material: "metal", w: 3 });
  out += rod(ctx, [x + w + 9, c.y - 10, zt + 12], [x + w + 9, c.y - 2, zt + 12], { material: "metal", w: 3 });
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconAppFabric = svc("appfabric", "AWS AppFabric", "Tích hợp ứng dụng SaaS", "AWS-AppFabric", appFabricProp, 56);
export const awsIconChimeSdk = svc("chime-sdk", "Amazon Chime SDK", "Tích hợp gọi thoại và video", "Amazon-Chime-SDK", chimeSdkProp, 48);
export const awsIconWickr = svc("wickr", "AWS Wickr", "Giao tiếp mã hóa đầu cuối", "AWS-Wickr", wickrProp, 37);
export const awsIconWorkMail = svc("workmail", "Amazon WorkMail", "Email doanh nghiệp", "Amazon-WorkMail", workMailProp, 34);
export const awsIconSupplyChain = svc("supply-chain", "AWS Supply Chain", "Quản lý chuỗi cung ứng", "AWS-Supply-Chain", supplyChainProp, 32);
export const awsIconMarketplace = svc("marketplace", "AWS Marketplace", "Chợ phần mềm cloud", "AWS-Marketplace_Light", marketplaceProp, 42);

/** Group 20 in the icon set, catalog order. */
export const ICON_BUSINESS_APPS_SERVICES = Object.freeze([
  awsIconAppFabric, awsIconChimeSdk, awsIconWickr, awsIconWorkMail, awsIconSupplyChain, awsIconMarketplace,
]);
