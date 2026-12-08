/**
 * Icon set · Group 11 · Cryptography & Compliance – Mã hóa và tuân thủ
 * (7 items with their own icon, COMP-939).
 *
 * Each prop redraws the main shape of the official service icon as solids
 * (COMP-939 option A): keys, cards, a safe, certificate windows and audit
 * documents. Props draw around c = the centre of the footprint on the
 * ground; keep them inside ±28.
 */

import { roundedBox, onFace, slab, plate, arrowPts, arcPts } from "./parts.js";
import { iconService } from "./define.js";

const group = "cryptography";
const M = "aws-cryptography";

/* ---------- shared pieces ---------- */

/** A full circle in a 2D plane, without the repeated closing point. */
const circlePts = (cu, cv, r, n = 28) => arcPts(cu, cv, r, 0, 360, n).slice(0, -1);

/** Rounded rectangle outline in a 2D plane, (u0, v0) the lower-left corner. */
const roundRectPts = (u0, v0, w, h, r) => [
  ...arcPts(u0 + w - r, v0 + r, r, -90, 0, 4),
  ...arcPts(u0 + w - r, v0 + h - r, r, 0, 90, 4),
  ...arcPts(u0 + r, v0 + h - r, r, 90, 180, 4),
  ...arcPts(u0 + r, v0 + r, r, 180, 270, 4),
];

/** Five-point star outline in a 2D plane, point up. */
function starPts(cu, cv, R, k = 0.45) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = ((90 + i * 36) * Math.PI) / 180, r = i % 2 ? R * k : R;
    pts.push([cu + r * Math.cos(a), cv + r * Math.sin(a)]);
  }
  return pts;
}

/** A rectangle outline from (u0, v0) to (u1, v1) in a 2D plane. */
const rect = (u0, v0, u1, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];

/** Raised bars (text lines, dashes) on an upright face at y: each item is [u, v, length]. */
const bars = (ctx, y, list, { hgt = 3.4, t = 1.8, material = "paperwhite" } = {}) =>
  list.map(([u, v, L]) => slab(ctx, { y, t, material, pts: rect(u, v, u + L, v + hgt) })).join("");

/** Text lines on a face, local units. */
function textLines(ctx, u, v, w, n, gap = 5) {
  let f = "";
  for (let k = 0; k < n; k++) {
    const len = k % 2 ? w * 0.65 : w;
    f += `<path d="M${u} ${v + k * gap}h${len.toFixed(1)}" ${ctx.paint({ stroke: "ink", sw: 1.7, opacity: 0.85 })}/>`;
  }
  return f;
}

/**
 * A key standing in the x–z plane at y: ring head centred on (cu, cv) with
 * radius R, the shaft running `L` from the head centre toward angle `dir`
 * (degrees, −90 = straight down), teeth on one side.
 */
function key(ctx, { cu, cv, y, R, L, dir = -90, t = 4, material = M }) {
  const b = R * 0.3, sq = Math.sqrt(R * R - b * b), a = (Math.atan2(-sq, b) * 180) / Math.PI;
  const tw = R * 0.45, s = R / 8;
  const local = [
    ...arcPts(0, 0, R, a, 180 - a, 22),
    [-b, -L], [b, -L],
    [b + tw, -L], [b + tw, -L + 3.5 * s], [b, -L + 3.5 * s],
    [b, -L + 7 * s], [b + tw * 0.75, -L + 7 * s], [b + tw * 0.75, -L + 10.5 * s], [b, -L + 10.5 * s],
  ];
  const rot = ((dir + 90) * Math.PI) / 180, co = Math.cos(rot), si = Math.sin(rot);
  const pts = local.map(([u, v]) => [cu + u * co - v * si, cv + u * si + v * co]);
  let out = slab(ctx, { y, t, material, pts, smooth: true });
  out += onFace(ctx, "left", cu, y + t, cv, `<circle r="${(R * 0.42).toFixed(2)}" ${ctx.paint({ fill: `${material}-right`, stroke: "ink", sw: 1.1 })}/>`);
  return out;
}

/** Outline of a check mark of half-width s and stroke width w centred on (u, v). */
function ribbonCheck(u, v, s, w) {
  const h = w / 2;
  return [[u - s - h * 0.7, v + h * 0.7], [u - 0.3 * s, v - 0.65 * s + h * 1.4], [u + s - h * 0.7, v + 0.7 * s + h * 0.7], [u + s + h * 0.7, v + 0.7 * s - h * 0.7], [u - 0.3 * s, v - 0.65 * s - h * 1.4], [u - s + h * 0.7, v - h * 0.7]];
}

/* ---------- props ---------- */

/** KMS: an upright key beside a card with two round marks and a dashed line. */
function kmsProp(ctx, c) {
  const x = c.x - 8, z = 8, w = 36, h = 26, y = c.y - 10, yf = y + 3.5;
  let out = slab(ctx, { y, t: 3.5, material: "paperwhite", pts: roundRectPts(x, z, w, h, 2.5) });
  for (const u of [x + 8, x + 17]) out += slab(ctx, { y: yf, t: 1.8, material: M, smooth: true, pts: circlePts(u, z + h - 8, 3.6, 18) });
  out += bars(ctx, yf, [[x + 4, z + 6, 5], [x + 11, z + 6, 5], [x + 18, z + 6, 5], [x + 25, z + 6, 5]], { material: M });
  out += key(ctx, { cu: c.x - 15, cv: 37, y: c.y - 2, R: 10, L: 37, t: 5 });
  return out;
}

/** CloudHSM: a safe with hinges and a round dial, a key leaning on its front. */
function cloudHsmProp(ctx, c) {
  const x = c.x - 24, y = c.y - 20, w = 30, d = 26, h = 36;
  let out = roundedBox(ctx, { x, y, z: 0, w, d, h, r: 2, material: M });
  for (const z of [7, 26]) out += roundedBox(ctx, { x: x + 1.5, y: y + d, z, w: 3, d: 1.6, h: 5, r: 0.6, material: "metal" });
  const u = w / 2 + 1, v = h / 2 - 2;
  out += onFace(ctx, "left", x, y + d, h,
    `<circle cx="${u}" cy="${v}" r="8.5" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 1.2 })}/>` +
    `<path d="M${u + 4.5} ${v - 2.5}A5 5 0 1 0 ${u + 4.5} ${v + 2.5}" ${ctx.paint({ stroke: "ink", sw: 1.8 })}/>` +
    `<path d="M${u} ${v}H${u + 6.5}" ${ctx.paint({ stroke: "ink", sw: 1.8 })}/>`);
  out += key(ctx, { cu: c.x + 6, cv: 20, y: c.y + 8, R: 7.5, L: 26, dir: -45, t: 3.5, material: "paperwhite" });
  return out;
}

/** Certificate Manager: a window with a title bar, a large star and text lines below it. */
function acmProp(ctx, c) {
  const x = c.x - 26, z = 4, w = 48, h = 40, y = c.y - 6, yf = y + 4;
  let out = slab(ctx, { y, t: 4, material: M, pts: roundRectPts(x, z, w, h, 2) });
  out += onFace(ctx, "left", x, yf, z + h, `<path d="M0 6.5H${w}" ${ctx.paint({ stroke: "ink", sw: 1.6 })}/>`);
  out += slab(ctx, { y: yf, t: 2.5, material: "yellow", pts: starPts(x + w / 2, z + 25, 9.5) });
  out += bars(ctx, yf, [[x + 10, z + 11, 28], [x + 10, z + 5, 18]]);
  return out;
}

/** Private CA: two stacked certificates with a rosette badge and a check mark. */
function privateCaProp(ctx, c) {
  let out = slab(ctx, { y: c.y - 12, t: 2.5, material: "paperwhite", pts: roundRectPts(c.x - 20, 10, 44, 38, 2) });
  const x = c.x - 26, z = 4, w = 44, h = 38, y = c.y - 6;
  out += slab(ctx, { y, t: 3, material: M, pts: roundRectPts(x, z, w, h, 2) });
  out += onFace(ctx, "left", x, y + 3, z + h, `<path d="M0 5H${w}" ${ctx.paint({ stroke: "ink", sw: 1.3 })}/>`);
  const cu = x + w / 2, cv = z + 22, r = 9;
  const ribbon = [[cu - 7, cv - 4], [cu + 7, cv - 4], [cu + 7, z + 4], [cu + 3.5, z + 7], [cu, z + 4], [cu - 3.5, z + 7], [cu - 7, z + 4]];
  out += slab(ctx, { y: y + 3, t: 2, material: "red", pts: ribbon });
  out += slab(ctx, { y: y + 3, t: 3, material: "paperwhite", smooth: true, pts: circlePts(cu, cv, r) });
  out += onFace(ctx, "left", cu, y + 6, cv, `<path d="M-4.5 0L-1.2 3.4L4.8 -3.4" ${ctx.paint({ stroke: "teal-right", sw: 2.2 })}/>`);
  return out;
}

/** Payment Cryptography: an upright payment card with a chip and a dashed line, a key over its top. */
function paymentProp(ctx, c) {
  const x = c.x - 26, z = 3, w = 46, h = 30, y = c.y - 8, yf = y + 3.5;
  let out = slab(ctx, { y, t: 3.5, material: M, pts: roundRectPts(x, z, w, h, 3) });
  out += slab(ctx, { y: yf, t: 1.8, material: "yellow", pts: rect(x + 5, z + 14, x + 15, z + 21) });
  out += bars(ctx, yf, [[x + 5, z + 5, 7], [x + 15, z + 5, 7], [x + 25, z + 5, 7], [x + 35, z + 5, 6]]);
  out += key(ctx, { cu: c.x + 3, cv: 38, y: c.y - 1, R: 9, L: 28, dir: -45, t: 4.5, material: "paperwhite" });
  return out;
}

/** Artifact: a document inside a broken ring, an arrow pointing down out of it through the gap. */
function artifactProp(ctx, c) {
  const cv = 27, R = 22, w = 5, y = c.y - 6;
  let out = slab(ctx, { y, t: 4, material: M, smooth: true, pts: [...arcPts(c.x, cv, R + w / 2, -64, 244, 28), ...arcPts(c.x, cv, R - w / 2, 244, -64, 28)] });
  const dx = c.x - 10, dz = 16, dw = 20, dh = 26, f = 7;
  out += slab(ctx, { y: y + 1, t: 3.5, material: "paperwhite", pts: [[dx, dz], [dx + dw, dz], [dx + dw, dz + dh - f], [dx + dw - f, dz + dh], [dx, dz + dh]] });
  out += onFace(ctx, "left", dx, y + 4.5, dz + dh,
    `<path d="M${dw - f} 0V${f}H${dw}Z" ${ctx.paint({ fill: "paperwhite-right", stroke: "ink", sw: 1 })}/>` + textLines(ctx, 4, 10, 11, 3, 4.5));
  out += slab(ctx, { y: y + 1, t: 3.5, material: M, pts: arrowPts([c.x, 15], [c.x, 0.5], 4.5, 12, 7) });
  return out;
}

/** Audit Manager: a checklist document with form fields, a row of three arrows along its foot. */
function auditManagerProp(ctx, c) {
  const x = c.x - 24, y = c.y - 12, w = 34, z = 12, h = 40, f = 9, yf = y + 3.5;
  let out = slab(ctx, { y, t: 3.5, material: M, pts: [[x, z], [x + w, z], [x + w, z + h - f], [x + w - f, z + h], [x, z + h]] });
  out += onFace(ctx, "left", x, yf, z + h, `<path d="M${w - f} 0V${f}H${w}Z" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 1 })}/>`);
  out += slab(ctx, { y: yf, t: 1.8, material: "paperwhite", pts: ribbonCheck(x + 9, z + h - 11, 4.5, 3) });
  out += bars(ctx, yf, [[x + 17, z + h - 17, 9], [x + 5, z + 15, 11]], { hgt: 4 });
  out += bars(ctx, yf + 1.8, [[x + 17, z + 13.5, 25]], { hgt: 5, t: 2 });
  for (let k = 0; k < 3; k++) {
    const a = [c.x - 27 + k * 18, 6.5], b = [c.x - 10 + k * 18, 6.5];
    out += slab(ctx, { y: c.y - 2, t: 4, material: "paperwhite", pts: arrowPts(a, b, 4.6, 13, 7.5) });
  }
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconKms = svc("kms", "AWS Key Management Service (KMS)", "Quản lý khóa mã hóa", "AWS-Key-Management-Service", kmsProp, 47);
export const awsIconCloudHsm = svc("cloudhsm", "AWS CloudHSM", "Hardware Security Module", "AWS-CloudHSM", cloudHsmProp, 36);
export const awsIconCertificateManager = svc("certificate-manager", "AWS Certificate Manager (ACM)", "Quản lý chứng chỉ TLS/SSL", "AWS-Certificate-Manager", acmProp, 44);
export const awsIconPrivateCertificateAuthority = svc("private-certificate-authority", "AWS Private Certificate Authority", "Cơ quan cấp chứng chỉ riêng", "AWS-Private-Certificate-Authority", privateCaProp, 48);
export const awsIconPaymentCryptography = svc("payment-cryptography", "AWS Payment Cryptography", "Mã hóa hệ thống thanh toán", "AWS-Payment-Cryptography", paymentProp, 49);
export const awsIconArtifact = svc("artifact", "AWS Artifact", "Tài liệu kiểm toán và tuân thủ", "AWS-Artifact", artifactProp, 52);
export const awsIconAuditManager = svc("audit-manager", "AWS Audit Manager", "Tự động hóa kiểm toán", "AWS-Audit-Manager", auditManagerProp, 52);

/** Group 11 in the icon set, catalog order. */
export const ICON_CRYPTOGRAPHY_SERVICES = Object.freeze([
  awsIconKms, awsIconCloudHsm, awsIconCertificateManager, awsIconPrivateCertificateAuthority,
  awsIconPaymentCryptography, awsIconArtifact, awsIconAuditManager,
]);
