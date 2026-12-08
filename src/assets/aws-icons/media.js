/**
 * Icon set · Group 19 · Media Services – Truyền thông và video (10 items with
 * their own icon, COMP-939).
 *
 * Each prop redraws the main shape of the official service icon as solids
 * (COMP-939 option A). Most Elemental icons are built from small hexagons:
 * here they become hexagonal tiles. Props draw around c = the centre of the
 * footprint on the ground; keep them inside ±28.
 */

import { roundedBox, onFace, slab, plate, arrowPts, rod, arcPts, cube } from "./parts.js";
import { iconService } from "./define.js";

const group = "media";
const M = "aws-media";

/* ---------- shared pieces ---------- */

/** Corners of a regular hexagon in a 2D plane. */
const hexPts = (cu, cv, r, a0 = 0) => arcPts(cu, cv, r, a0, a0 + 360, 6).slice(0, 6);

/** A hexagonal tile lying flat, centred on (cx, cy), from z to z + h. */
const hexTile = (ctx, cx, cy, z, r, h, material = M) => plate(ctx, { z, h, material, pts: hexPts(cx, cy, r) });

/** A thick line through world points, shaded like a tube. */
function tube(ctx, pts, w, material) {
  const d = "M" + pts.map((p) => ctx.P(...p).map((v) => v.toFixed(2)).join(" ")).join("L");
  return `<path d="${d}" ${ctx.paint({ stroke: "ink", sw: w + 2.4 })}/>` +
    `<path d="${d}" ${ctx.paint({ stroke: `${material}-left`, sw: w })}/>`;
}

/**
 * The corner brackets of the Elemental icons, lying on the ground around a
 * square of half size `s`. Returns `[back, front]`: the front corner goes
 * after the centre piece.
 */
function brackets(ctx, c, s, material = M) {
  const L = 9, w = 3;
  const corner = (sx, sy) => {
    const x0 = c.x + sx * s, y0 = c.y + sy * s;
    const leg1 = [[x0, y0], [x0 - sx * L, y0], [x0 - sx * L, y0 - sy * w], [x0, y0 - sy * w]];
    const leg2 = [[x0, y0], [x0, y0 - sy * L], [x0 - sx * w, y0 - sy * L], [x0 - sx * w, y0]];
    return plate(ctx, { z: 0, h: 2.5, material, pts: leg1 }) + plate(ctx, { z: 0, h: 2.5, material, pts: leg2 });
  };
  return [corner(-1, -1) + corner(1, -1) + corner(-1, 1), corner(1, 1)];
}

/* ---------- props ---------- */

/** MediaConnect: a row of three hexagons over a diamond, a two-way arrow between. */
function mediaConnectProp(ctx, c) {
  const s = 22, w = 4, z = 0, h = 3;
  // The diamond: a square frame on the ground, back bars first.
  let out = roundedBox(ctx, { x: c.x - s, y: c.y - s, z, w: 2 * s, d: w, h, r: 1, material: M });
  out += roundedBox(ctx, { x: c.x - s, y: c.y - s, z, w, d: 2 * s, h, r: 1, material: M });
  // The two-way arrow standing in the middle.
  const z0 = 3, z1 = 31, hl = 7, hw = 6, sw = 2;
  const arrow = [[-sw, z0 + hl], [-hw, z0 + hl], [0, z0], [hw, z0 + hl], [sw, z0 + hl], [sw, z1 - hl], [hw, z1 - hl], [0, z1], [-hw, z1 - hl], [-sw, z1 - hl]];
  out += slab(ctx, { y: c.y - 2, t: 4, material: "paperwhite", pts: arrow.map(([u, v]) => [c.x + u, v]) });
  out += roundedBox(ctx, { x: c.x + s - w, y: c.y - s, z, w, d: 2 * s, h, r: 1, material: M });
  out += roundedBox(ctx, { x: c.x - s, y: c.y + s - w, z, w: 2 * s, d: w, h, r: 1, material: M });
  // Three hexagons in a row across the screen, the middle one on the arrow.
  for (const k of [-1, 0, 1]) out += hexTile(ctx, c.x + k * 11, c.y - k * 11, z1 + 1, 8, 6);
  return out;
}

/** MediaConvert: a cube holding a small cube, inside four corner brackets. */
function mediaConvertProp(ctx, c) {
  const [back, front] = brackets(ctx, c, 27);
  let out = back + cube(ctx, { cx: c.x, cy: c.y, z: 0, s: 26, material: M });
  out += cube(ctx, { cx: c.x, cy: c.y, z: 26, s: 11, r: 1.5, material: "paperwhite" });
  return out + front;
}

/** MediaLive: a play triangle standing among three hexagons. */
function mediaLiveProp(ctx, c) {
  let out = hexTile(ctx, c.x - 17, c.y - 17, 0, 8, 6);
  out += slab(ctx, { y: c.y - 3, t: 6, material: M, pts: [[c.x - 13, 4], [c.x + 16, 22], [c.x - 13, 40]] });
  out += hexTile(ctx, c.x - 6, c.y + 18, 0, 8, 6);
  out += hexTile(ctx, c.x + 18, c.y - 6, 0, 8, 6);
  // The arrow out of the bottom of the icon, lying on the ground in front.
  out += plate(ctx, { z: 0, h: 2.5, material: "paperwhite", pts: arrowPts([c.x + 8, c.y + 8], [c.x + 24, c.y + 24], 4, 10, 7) });
  return out;
}

/** MediaPackage: a box with three small hexagons on its lid. */
function mediaPackageProp(ctx, c) {
  const s = 36, h = 22, x = c.x - s / 2, y = c.y - s / 2;
  let out = roundedBox(ctx, { x, y, z: 0, w: s, d: s, h, r: 2.5, material: M });
  // The seams of the box: a line down the middle of each visible side.
  const seam = (len) => `<path d="M${len / 2} 0V${h}" ${ctx.paint({ stroke: "paperwhite-top", sw: 2 })}/>`;
  out += onFace(ctx, "left", x, y + s, h, seam(s));
  out += onFace(ctx, "right", x + s, y + s, h, seam(s));
  for (const [u, v] of [[-8, -8], [-4, 9], [9, -4]]) out += hexTile(ctx, c.x + u, c.y + v, h, 6.5, 5, "paperwhite");
  return out;
}

/** MediaTailor: two stacked layers on a post, a hexagon on top, corner brackets. */
function mediaTailorProp(ctx, c) {
  const [back, front] = brackets(ctx, c, 27);
  const s = 16, layer = (z, m) => roundedBox(ctx, { x: c.x - s, y: c.y - s, z, w: 2 * s, d: 2 * s, h: 4, r: 2, material: m });
  const P = (z) => [c.x, c.y, z];
  let out = back + rod(ctx, P(0), P(6), { material: "metal" });
  out += layer(6, M) + rod(ctx, P(10), P(17), { material: "metal" });
  out += layer(17, "paperwhite") + rod(ctx, P(21), P(27), { material: "metal" });
  out += hexTile(ctx, c.x, c.y, 27, 9, 6);
  return out + front;
}

/** Elemental Inference: a panel with a play mark, curved streams flowing into it, an arrow up. */
function inferenceProp(ctx, c) {
  const y = c.y - 3;
  // Three curved streams coming in from the left side of the panel.
  let out = "";
  for (const [z0, z1] of [[40, 28], [21, 21], [3, 14]]) {
    const pts = [];
    for (let k = 0; k <= 10; k++) {
      const t = k / 10, u = c.x - 28 + 14 * t;
      pts.push([u, y + 3, z0 + (z1 - z0) * (1 - (1 - t) ** 2)]);
    }
    out += tube(ctx, pts, 5, M);
  }
  const x = c.x - 14, w = 30, d = 6, h = 34;
  out += roundedBox(ctx, { x, y, z: 0, w, d, h, r: 1.5, material: M });
  out += onFace(ctx, "left", x, y + d, h, `<path d="M11 9L22 17L11 25Z" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink" })}/>`);
  out += slab(ctx, { y: y + 1, t: 4, material: "paperwhite", pts: arrowPts([c.x + 1, h], [c.x + 1, h + 14], 4, 11, 7) });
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

/** IVS: two large triangles meeting tip to tip (a bow tie), three small triangles around them. */
function ivsProp(ctx, c) {
  const T = (y, m, pts) => slab(ctx, { y, t: 4, material: m, pts: pts.map(([u, v]) => [c.x + u, v]) });
  let out = T(c.y - 3, M, [[-16, 4], [0, 24], [-16, 44]]);
  out += T(c.y - 3, M, [[16, 4], [16, 44], [0, 24]]);
  out += T(c.y + 2, "paperwhite", [[-28, 14], [-18, 24], [-28, 34]]);
  out += T(c.y + 2, "paperwhite", [[19, 31], [28, 39], [19, 47]]);
  out += T(c.y + 2, "paperwhite", [[19, 1], [28, 9], [19, 17]]);
  return out;
}

/** Deadline Cloud: nested hexagons stepped up like terraces, two small hexagons on top. */
function deadlineCloudProp(ctx, c) {
  let out = hexTile(ctx, c.x, c.y, 0, 27, 4);
  out += hexTile(ctx, c.x, c.y, 4, 20, 4, "paperwhite");
  out += hexTile(ctx, c.x, c.y, 8, 13, 4);
  out += hexTile(ctx, c.x - 3, c.y - 3, 12, 4.5, 6, "paperwhite");
  out += hexTile(ctx, c.x + 3, c.y + 4, 12, 4.5, 6, "paperwhite");
  return out;
}

/** Thinkbox Deadline: a wire cube with a cross through it and a small block at the centre. */
function thinkboxProp(ctx, c) {
  const s = 16, z0 = 0, z1 = 2 * s, zc = s;
  const x0 = c.x - s, x1 = c.x + s, y0 = c.y - s, y1 = c.y + s;
  const R = (a, b, m = M) => rod(ctx, a, b, { material: m, w: 3.4 });
  // Back edges (meeting at the hidden corner), then the cross to the back faces.
  let out = R([x0, y0, z0], [x1, y0, z0]) + R([x0, y0, z0], [x0, y1, z0]) + R([x0, y0, z0], [x0, y0, z1]);
  const C = [c.x, c.y, zc];
  out += R([x0, c.y, zc], C, "metal") + R([c.x, y0, zc], C, "metal") + R([c.x, c.y, z0], C, "metal");
  out += cube(ctx, { cx: c.x, cy: c.y, z: zc - 7, s: 14, r: 1.5, material: M });
  out += R(C, [x1, c.y, zc], "metal") + R(C, [c.x, y1, zc], "metal") + R([c.x, c.y, zc + 7], [c.x, c.y, z1], "metal");
  // Remaining edges, front last.
  out += R([x1, y0, z0], [x1, y0, z1]) + R([x0, y1, z0], [x0, y1, z1]);
  out += R([x0, y0, z1], [x1, y0, z1]) + R([x0, y0, z1], [x0, y1, z1]);
  out += R([x1, y0, z0], [x1, y1, z0]) + R([x0, y1, z0], [x1, y1, z0]);
  out += R([x1, y0, z1], [x1, y1, z1]) + R([x0, y1, z1], [x1, y1, z1]) + R([x1, y1, z0], [x1, y1, z1]);
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconElementalMediaConnect = svc("mediaconnect", "AWS Elemental MediaConnect", "Truyền tín hiệu video trực tiếp", "AWS-Elemental-MediaConnect", mediaConnectProp, 38);
export const awsIconElementalMediaConvert = svc("mediaconvert", "AWS Elemental MediaConvert", "Chuyển đổi định dạng video", "AWS-Elemental-MediaConvert", mediaConvertProp, 37);
export const awsIconElementalMediaLive = svc("medialive", "AWS Elemental MediaLive", "Mã hóa video trực tiếp", "AWS-Elemental-MediaLive", mediaLiveProp, 40);
export const awsIconElementalMediaPackage = svc("mediapackage", "AWS Elemental MediaPackage", "Đóng gói nội dung video", "AWS-Elemental-MediaPackage", mediaPackageProp, 27);
export const awsIconElementalMediaTailor = svc("mediatailor", "AWS Elemental MediaTailor", "Chèn quảng cáo và cá nhân hóa video", "AWS-Elemental-MediaTailor", mediaTailorProp, 33);
export const awsIconElementalInference = svc("elemental-inference", "AWS Elemental Inference", "Áp dụng AI vào video", "AWS-Elemental-Inference", inferenceProp, 48);
export const awsIconElementalOnPremises = svc("elemental-on-premises", "AWS Elemental On-Premises", "Xử lý video tại chỗ", "AWS-Elemental-Appliances-&-Software", onPremisesProp, 36);
export const awsIconInteractiveVideoService = svc("ivs", "Amazon Interactive Video Service (IVS)", "Livestream tương tác", "Amazon-Interactive-Video-Service", ivsProp, 47);
export const awsIconDeadlineCloud = svc("deadline-cloud", "AWS Deadline Cloud", "Render đồ họa trên cloud", "AWS-Deadline-Cloud", deadlineCloudProp, 18);
export const awsIconThinkboxDeadline = svc("thinkbox-deadline", "AWS Thinkbox Deadline 10", "Quản lý render farm", "AWS-Thinkbox-Deadline", thinkboxProp, 32);

/** Group 19 in the icon set, catalog order. */
export const ICON_MEDIA_SERVICES = Object.freeze([
  awsIconElementalMediaConnect, awsIconElementalMediaConvert, awsIconElementalMediaLive, awsIconElementalMediaPackage,
  awsIconElementalMediaTailor, awsIconElementalInference, awsIconElementalOnPremises, awsIconInteractiveVideoService,
  awsIconDeadlineCloud, awsIconThinkboxDeadline,
]);
