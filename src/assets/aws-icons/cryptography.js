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

/** Faint text lines on a face, local units. */
function textLines(ctx, u, v, w, n, gap = 5) {
  let f = "";
  for (let k = 0; k < n; k++) {
    const len = k % 2 ? w * 0.65 : w;
    f += `<path d="M${u} ${v + k * gap}h${len.toFixed(1)}" ${ctx.paint({ stroke: "ink", sw: 1.3, opacity: 0.6 })}/>`;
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

/* ---------- props ---------- */

/** KMS: an upright key in front of a card with two round marks and lines. */
function kmsProp(ctx, c) {
  const x = c.x - 10, z = 6, w = 36, h = 24, y = c.y - 10;
  let out = slab(ctx, { y, t: 3, material: "paperwhite", pts: roundRectPts(x, z, w, h, 2.5) });
  out += onFace(ctx, "left", x, y + 3, z + h,
    [9, 17].map((u) => `<circle cx="${u}" cy="8" r="3" ${ctx.paint({ fill: M + "-left", stroke: "ink", sw: 1.1 })}/>`).join("") +
    textLines(ctx, 6, 15, w - 12, 2, 4));
  out += key(ctx, { cu: c.x - 12, cv: 38, y: c.y - 2, R: 9, L: 37, t: 4.5 });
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

/** Certificate Manager: a window with a star and text lines below it. */
function acmProp(ctx, c) {
  const x = c.x - 26, z = 4, w = 48, h = 40, y = c.y - 6;
  let out = slab(ctx, { y, t: 3, material: M, pts: roundRectPts(x, z, w, h, 2) });
  out += onFace(ctx, "left", x, y + 3, z + h,
    `<path d="M0 6H${w}" ${ctx.paint({ stroke: "ink", sw: 1.3 })}/>` + textLines(ctx, 9, 30, 20, 2, 4.5));
  out += slab(ctx, { y: y + 3, t: 2.5, material: "yellow", pts: starPts(x + w / 2 - 2, z + h - 17, 8.5) });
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

/** Payment Cryptography: a payment card lying flat, a key leaning on it. */
function paymentProp(ctx, c) {
  const x = c.x - 26, y = c.y - 8, w = 42, d = 30;
  let out = plate(ctx, { z: 0, h: 2.5, material: M, pts: roundRectPts(x, y, w, d, 3) });
  out += onFace(ctx, "top", x, y, 2.5,
    `<rect x="5" y="6" width="9" height="6" rx="1" ${ctx.paint({ fill: "yellow-top", stroke: "ink", sw: 1 })}/>` +
    `<path d="M5 22H${w - 5}" ${ctx.paint({ stroke: "ink", sw: 1.6, dash: "6 3" })}/>`);
  out += key(ctx, { cu: c.x - 6, cv: 30, y: c.y - 1, R: 8, L: 32, dir: -55, t: 4, material: "paperwhite" });
  return out;
}

/** Artifact: a document inside a broken ring, an arrow pointing down out of it. */
function artifactProp(ctx, c) {
  const cv = 24, R = 22, w = 3.6, y = c.y - 6;
  let out = slab(ctx, { y, t: 3.5, material: M, smooth: true, pts: [...arcPts(c.x, cv, R + w / 2, -62, 242, 28), ...arcPts(c.x, cv, R - w / 2, 242, -62, 28)] });
  const dx = c.x - 9, dz = 15, dw = 18, dh = 24, f = 6;
  out += slab(ctx, { y: y + 1, t: 3, material: "paperwhite", pts: [[dx, dz], [dx + dw, dz], [dx + dw, dz + dh - f], [dx + dw - f, dz + dh], [dx, dz + dh]] });
  out += onFace(ctx, "left", dx, y + 4, dz + dh,
    `<path d="M${dw - f} 0V${f}H${dw}Z" ${ctx.paint({ fill: "paperwhite-right", stroke: "ink", sw: 0.9 })}/>` + textLines(ctx, 3.5, 9, 10, 3, 4));
  out += slab(ctx, { y: y + 1, t: 3, material: M, pts: arrowPts([c.x, 13.5], [c.x, 0], 3.5, 10, 6) });
  return out;
}

/** Audit Manager: a checklist document and three arrows on the ground in front. */
function auditManagerProp(ctx, c) {
  const x = c.x - 22, y = c.y - 12, w = 34, h = 44, f = 8;
  let out = slab(ctx, { y, t: 3, material: M, pts: [[x, 0], [x + w, 0], [x + w, h - f], [x + w - f, h], [x, h]] });
  out += onFace(ctx, "left", x, y + 3, h,
    `<path d="M${w - f} 0V${f}H${w}Z" ${ctx.paint({ fill: M + "-right", stroke: "ink", sw: 0.9 })}/>` +
    `<path d="M5 11L8.5 14.5L15 7" ${ctx.paint({ stroke: "ink", sw: 2 })}/>` +
    `<rect x="17" y="17" width="9" height="5" rx="1" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 1 })}/>` +
    `<path d="M5 24H14" ${ctx.paint({ stroke: "ink", sw: 1.6 })}/>` +
    `<rect x="15" y="27" width="${w - 11}" height="5" rx="1" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 1 })}/>`);
  for (let k = 0; k < 3; k++) {
    const a = [c.x - 26 + k * 18, c.y + 15], b = [c.x - 11 + k * 18, c.y + 15];
    out += plate(ctx, { z: 0, h: 3, material: "paperwhite", pts: arrowPts(a, b, 4.5, 12, 7) });
  }
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconKms = svc("kms", "AWS Key Management Service (KMS)", "Quản lý khóa mã hóa", "AWS-Key-Management-Service", kmsProp, 47);
export const awsIconCloudHsm = svc("cloudhsm", "AWS CloudHSM", "Hardware Security Module", "AWS-CloudHSM", cloudHsmProp, 36);
export const awsIconCertificateManager = svc("certificate-manager", "AWS Certificate Manager (ACM)", "Quản lý chứng chỉ TLS/SSL", "AWS-Certificate-Manager", acmProp, 44);
export const awsIconPrivateCertificateAuthority = svc("private-certificate-authority", "AWS Private Certificate Authority", "Cơ quan cấp chứng chỉ riêng", "AWS-Private-Certificate-Authority", privateCaProp, 48);
export const awsIconPaymentCryptography = svc("payment-cryptography", "AWS Payment Cryptography", "Mã hóa hệ thống thanh toán", "AWS-Payment-Cryptography", paymentProp, 38);
export const awsIconArtifact = svc("artifact", "AWS Artifact", "Tài liệu kiểm toán và tuân thủ", "AWS-Artifact", artifactProp, 48);
export const awsIconAuditManager = svc("audit-manager", "AWS Audit Manager", "Tự động hóa kiểm toán", "AWS-Audit-Manager", auditManagerProp, 44);

/** Group 11 in the icon set, catalog order. */
export const ICON_CRYPTOGRAPHY_SERVICES = Object.freeze([
  awsIconKms, awsIconCloudHsm, awsIconCertificateManager, awsIconPrivateCertificateAuthority,
  awsIconPaymentCryptography, awsIconArtifact, awsIconAuditManager,
]);
