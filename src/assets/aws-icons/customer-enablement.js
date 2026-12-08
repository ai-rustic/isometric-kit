/**
 * Icon set · Group 30 · Customer Enablement – Hỗ trợ khách hàng (7 items
 * with their own icon, COMP-939).
 *
 * Most icons here show a person. The person is a pawn (a round body and a
 * head); each service adds what its icon adds: a broken hexagon frame, a
 * gear, a star, a speech bubble, a rising arrow.
 * Props draw around c = the centre of the footprint; keep them inside ±28.
 */

import { roundedBox, cylinder, onFace, slab, plate, gear, arcPts, arrowPts } from "./parts.js";
import { iconService } from "./define.js";

const group = "customer-enablement";
const M = "aws-customer-enablement";

/* ---------- shared pieces ---------- */

/** A person as a pawn: a round body and a head, `s` = body radius. */
function person(ctx, { cx, cy, z = 0, s, material = M }) {
  const bh = s * 1.2;
  let out = cylinder(ctx, { cx, cy, z, r: s, h: bh, material });
  const [hx, hy] = ctx.P(cx, cy, z + bh + s * 0.78);
  out += `<circle cx="${hx}" cy="${hy}" r="${s * 0.72 * Math.sqrt(1.5)}" ${ctx.paint({ fill: material + "-top", stroke: "ink" })}/>`;
  return out;
}

/** A person glyph (head and shoulders) for a face, local units, top-left at (u, v). */
const personGlyph = (ctx, u, v, k, fill) =>
  `<circle cx="${u + 5 * k}" cy="${v + 3.5 * k}" r="${3.2 * k}" ${ctx.paint({ fill, stroke: "ink", sw: 0.9 })}/>` +
  `<path d="M${u} ${v + 13 * k}A${5 * k} ${5 * k} 0 0 1 ${u + 10 * k} ${v + 13 * k}Z" ${ctx.paint({ fill, stroke: "ink", sw: 0.9 })}/>`;

/** Turns a polyline into a closed band of width w (mitred joins). */
function bandPts(path, w) {
  const L = [], R = [], n = path.length;
  const nrm = (a, b) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    return [-dy / l, dx / l];
  };
  for (let i = 0; i < n; i++) {
    const n1 = i > 0 ? nrm(path[i - 1], path[i]) : nrm(path[i], path[i + 1]);
    const n2 = i < n - 1 ? nrm(path[i], path[i + 1]) : n1;
    let m = [n1[0] + n2[0], n1[1] + n2[1]];
    const ml = Math.hypot(...m) || 1;
    m = [m[0] / ml, m[1] / ml];
    const k = w / 2 / Math.max(0.3, m[0] * n1[0] + m[1] * n1[1]);
    L.push([path[i][0] + m[0] * k, path[i][1] + m[1] * k]);
    R.push([path[i][0] - m[0] * k, path[i][1] - m[1] * k]);
  }
  return L.concat(R.reverse());
}

/**
 * A pointy-top hexagon frame standing in the x–z plane, open between two
 * points: `from` and `to` are positions along the outline (0–6, one unit per
 * side, counted from the top corner going clockwise on screen).
 */
function hexFrame(ctx, { cu, cv, y, R, w = 3.5, t = 3, from = 0, to = 6, material = M }) {
  const corner = (k) => {
    const a = ((90 - 60 * k) * Math.PI) / 180;
    return [cu + R * Math.cos(a), cv + R * Math.sin(a)];
  };
  const along = (s) => {
    const k = Math.floor(s), f = s - k, a = corner(k), b = corner(k + 1);
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  };
  const path = [along(from)];
  for (let k = Math.floor(from) + 1; k < to; k++) path.push(corner(k));
  path.push(along(to));
  return slab(ctx, { y, t, material, pts: bandPts(path, w) });
}

/** Outline of a speech bubble in the x–z plane, with its tail at the bottom left. */
function bubblePts(u0, v0, u1, v1, r = 5) {
  return [
    ...arcPts(u0 + r, v0 + r, r, 180, 270, 5),
    [u0 + r + 2, v0], [u0 + 2, v0 - 7], [u0 + r + 8, v0],
    ...arcPts(u1 - r, v0 + r, r, 270, 360, 5),
    ...arcPts(u1 - r, v1 - r, r, 0, 90, 5),
    ...arcPts(u0 + r, v1 - r, r, 90, 180, 5),
  ];
}

/** Outline of a five-point star in the x–z plane. */
function starPts(cu, cv, R, r = R * 0.45) {
  const pts = [];
  for (let k = 0; k < 10; k++) {
    const a = ((90 + k * 36) * Math.PI) / 180, rr = k % 2 ? r : R;
    pts.push([cu + rr * Math.cos(a), cv + rr * Math.sin(a)]);
  }
  return pts;
}

/** A curved arrow lying on the ground: a band along a circle arc, head at a1. */
function groundArcArrow(ctx, { cx, cy, R, a0, a1, w = 3.5, material = M }) {
  const dir = Math.sign(a1 - a0), rad = (a) => (a * Math.PI) / 180;
  const at = (r, a) => [cx + r * Math.cos(rad(a)), cy + r * Math.sin(rad(a))];
  const tip = a1 + (dir * 7 * 180) / (Math.PI * R);
  const pts = [...arcPts(cx, cy, R + w / 2, a0, a1, 16), at(R + 5, a1), at(R, tip), at(R - 5, a1), ...arcPts(cx, cy, R - w / 2, a1, a0, 16)];
  return plate(ctx, { z: 0, h: 2.5, material, pts });
}

/* ---------- props ---------- */

/** Support: a person in a hexagon frame, a gear at the lower right. */
function supportProp(ctx, c) {
  let out = hexFrame(ctx, { cu: c.x - 3, cv: 24, y: c.y - 12, R: 23, from: 2.6, to: 7.6 });
  out += person(ctx, { cx: c.x - 5, cy: c.y - 2, s: 10.5, material: "paperwhite" });
  out += gear(ctx, { cx: c.x + 14, y: c.y + 9, cz: 12, r: 12, t: 4.5, teeth: 8, material: M });
  return out;
}

/** Managed Services: a large and a small gear inside two circling arrows, an up arrow. */
function managedServicesProp(ctx, c) {
  let out = groundArcArrow(ctx, { cx: c.x, cy: c.y, R: 25, a0: 150, a1: 290 });
  out += gear(ctx, { cx: c.x - 5, y: c.y - 6, cz: 24, r: 16, t: 5, teeth: 9, material: M });
  out += gear(ctx, { cx: c.x + 11, y: c.y + 6, cz: 11, r: 10, t: 4, teeth: 7, material: "paperwhite" });
  out += slab(ctx, { y: c.y + 4, t: 3, material: M, pts: arrowPts([c.x + 24, 22], [c.x + 24, 38], 3.5, 9, 6) });
  out += groundArcArrow(ctx, { cx: c.x, cy: c.y, R: 25, a0: 330, a1: 470 });
  return out;
}

/** Professional Services: a person with a star at the lower right. */
function professionalServicesProp(ctx, c) {
  let out = person(ctx, { cx: c.x - 5, cy: c.y - 5, s: 12 });
  out += slab(ctx, { y: c.y + 7, t: 5, material: "yellow", pts: starPts(c.x + 11, 12, 12) });
  return out;
}

/** Training and Certification: a hexagon frame, a board with a person, a badge. */
function trainingProp(ctx, c) {
  let out = hexFrame(ctx, { cu: c.x - 2, cv: 25, y: c.y - 12, R: 25, from: 0.4, to: 5.6 });
  const x = c.x - 22, y = c.y - 5, w = 32, d = 3, z = 9, h = 24;
  out += roundedBox(ctx, { x, y, z, w, d, h, r: 1, material: "paperwhite" });
  out += onFace(ctx, "left", x, y + d, z + h,
    `<rect x="2.5" y="2.5" width="${w - 5}" height="${h - 5}" rx="1" ${ctx.paint({ stroke: M + "-right", sw: 1.6 })}/>` +
    personGlyph(ctx, 5, 5, 1.05, M + "-top"));
  // The badge: a small hexagon with two ribbon tails.
  const bu = c.x + 12, bv = 17;
  out += slab(ctx, { y: c.y + 2, t: 2, material: M, pts: [[bu - 5, bv - 2], [bu - 7, bv - 14], [bu - 3.5, bv - 11.5], [bu, bv - 14], [bu + 1, bv - 2]] });
  out += slab(ctx, { y: c.y + 4, t: 4, material: M, pts: arcPts(bu, bv, 8, 90, 450, 6).slice(0, 6) });
  out += onFace(ctx, "left", bu, c.y + 8, bv, `<circle r="3.2" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.9 })}/>`);
  return out;
}

/** re:Post: a large speech bubble with a person and lines, a small one in front with a person. */
function rePostProp(ctx, c) {
  const y1 = c.y - 10, t1 = 6;
  let out = slab(ctx, { y: y1, t: t1, material: M, pts: bubblePts(c.x - 24, 26, c.x + 12, 48) });
  out += onFace(ctx, "left", c.x - 24, y1 + t1, 48,
    personGlyph(ctx, 5, 4, 1, "paperwhite-top") +
    `<path d="M19 8H31M19 14H27" ${ctx.paint({ stroke: "paperwhite-top", sw: 2.6 })}/>`);
  const y2 = c.y + 2, t2 = 5;
  out += slab(ctx, { y: y2, t: t2, material: "paperwhite", pts: bubblePts(c.x - 10, 10, c.x + 14, 25, 4) });
  out += onFace(ctx, "left", c.x - 10, y2 + t2, 25, `<path d="M5 7H17" ${ctx.paint({ stroke: M + "-right", sw: 2.6 })}/>`);
  out += person(ctx, { cx: c.x + 17, cy: c.y + 15, s: 6.5 });
  return out;
}

/** re:Post Private: a speech bubble in front of a hexagon frame, a person beside it. */
function rePostPrivateProp(ctx, c) {
  let out = hexFrame(ctx, { cu: c.x - 1, cv: 25, y: c.y - 12, R: 25, from: 4.3, to: 8.5 });
  const y = c.y - 4, t = 5;
  out += slab(ctx, { y, t, material: "paperwhite", pts: bubblePts(c.x - 20, 18, c.x + 10, 36) });
  out += onFace(ctx, "left", c.x - 20, y + t, 36, `<path d="M7 9H22" ${ctx.paint({ stroke: M + "-right", sw: 2.8 })}/>`);
  out += person(ctx, { cx: c.x + 12, cy: c.y + 11, s: 7.5 });
  return out;
}

/** Partner Central: two people and a rising zigzag arrow. */
function partnerCentralProp(ctx, c) {
  let out = person(ctx, { cx: c.x + 6, cy: c.y - 16, s: 8.5 });
  out += person(ctx, { cx: c.x - 9, cy: c.y + 1, s: 9 });
  // The arrow: a zigzag band, its last leg ending in a head.
  const y = c.y + 13, t = 3.5;
  out += slab(ctx, { y, t, material: "paperwhite", pts: bandPts([[c.x - 15, 3], [c.x - 4, 15], [c.x + 3, 8], [c.x + 5, 10]], 4) });
  out += slab(ctx, { y, t, material: "paperwhite", pts: arrowPts([c.x + 2.5, 7.5], [c.x + 23, 28], 4, 12, 9) });
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconSupport = svc("support", "AWS Support", "Hỗ trợ kỹ thuật", "AWS-Support", supportProp, 49);
export const awsIconManagedServices = svc("managed-services", "AWS Managed Services (AMS)", "Vận hành hạ tầng được quản lý", "AWS-Managed-Services", managedServicesProp, 40);
export const awsIconProfessionalServices = svc("professional-services", "AWS Professional Services", "Tư vấn và triển khai doanh nghiệp", "AWS-Professional-Services", professionalServicesProp, 34);
export const awsIconTrainingCertification = svc("training-certification", "AWS Training and Certification", "Đào tạo và chứng chỉ", "AWS-Training-Certification", trainingProp, 50);
export const awsIconRePost = svc("repost", "AWS re:Post", "Cộng đồng hỗ trợ kỹ thuật", "AWS-rePost", rePostProp, 48);
export const awsIconRePostPrivate = svc("repost-private", "AWS re:Post Private", "Nền tảng tri thức nội bộ", "AWS-rePost-Private", rePostPrivateProp, 50);
export const awsIconPartnerCentral = svc("partner-central", "AWS Partner Central", "Quản lý đối tác AWS", "AWS-Partner-Central", partnerCentralProp, 33);

/** Group 30 in the icon set, catalog order. */
export const ICON_CUSTOMER_ENABLEMENT_SERVICES = Object.freeze([
  awsIconSupport, awsIconManagedServices, awsIconProfessionalServices, awsIconTrainingCertification,
  awsIconRePost, awsIconRePostPrivate, awsIconPartnerCentral,
]);
