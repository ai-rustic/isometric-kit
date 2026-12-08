/**
 * Group 11 · Cryptography & Compliance – Mã hóa và tuân thủ (11 items).
 *
 * Built after the Compute template (`compute.js`):
 *   1. one `service()` per catalog item, each with its own prop drawing
 *   2. `reference()` for a service drawn in an earlier group (none here: no
 *      item of this group is listed in groups 1–10)
 *   3. the group list `CRYPTOGRAPHY_SERVICES`, in catalog order
 * Motifs: a key in the group colour is an encryption key; a certificate
 * sheet with a rosette is a TLS certificate; a padlock is encryption; a
 * check list or a binder is an audit or compliance record.
 * Props draw around c = the centre of the footprint; keep them inside ±28.
 */

import { roundedBox, cylinder, sphere, onFace, polyhedron } from "../../core/shapes.js";
import { service } from "./service.js";
import { slab } from "./props.js";

const group = "cryptography";
const DEG = Math.PI / 180;
const f2 = (n) => n.toFixed(2);
/** The group colour, used for keys, seals and check marks. */
const CRY = "aws-cryptography";

/* ---------- shared pieces ---------- */

/** Points of a circle (or arc) in a plane, angles in degrees. */
function ring(cx, cy, r, a0, a1, n = 16) {
  const out = [];
  for (let k = 0; k <= n; k++) {
    const a = (a0 + ((a1 - a0) * k) / n) * DEG;
    out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return out;
}

/** A full circle without the repeated closing point. */
const circle = (cx, cy, r, n = 24) => ring(cx, cy, r, 0, 360, n).slice(0, -1);

/** An upright panel in the x–z plane; `draw(w, h)` fills its front face. */
function panel(ctx, { x, y, z, w, h, t = 1.6, material = "paperwhite", draw }) {
  let out = slab(ctx, { y, t, material, pts: [[x, z], [x + w, z], [x + w, z + h], [x, z + h]] });
  if (draw) out += onFace(ctx, "left", x, y + t, z + h, draw(w, h));
  return out;
}

/** A low foot under an upright panel, centred on (x .. x + w, y). */
function foot(ctx, { x, y, w, z, material = "charcoal" }) {
  return roundedBox(ctx, { x, y: y - 2.5, z, w, d: 6, h: 3, r: 1, material });
}

/** Text lines on a face, starting at local (u, v). */
function textLines(ctx, u, v, w, n, gap = 4) {
  let f = "";
  for (let k = 0; k < n; k++) f += `<path d="M${f2(u)} ${f2(v + k * gap)}h${f2(w - (k % 3) * 3)}" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.45 })}/>`;
  return f;
}

/** A check mark at local (u, v), size s. */
const tick = (ctx, u, v, s = 1, color = "green-left", sw = 1.6) =>
  `<path d="M${f2(u - 3 * s)} ${f2(v)}L${f2(u - s)} ${f2(v + 2.4 * s)}L${f2(u + 3.2 * s)} ${f2(v - 2.6 * s)}" ${ctx.paint({ stroke: color, sw })}/>`;

/** A flat padlock sign at local (u, v), the middle of its body, size s. */
const lockSign = (ctx, u, v, s = 1, fill = "yellow-top") =>
  `<path d="M${f2(u - 2.6 * s)} ${f2(v - 2.6 * s)}V${f2(v - 4.6 * s)}a${f2(2.6 * s)} ${f2(2.6 * s)} 0 0 1 ${f2(5.2 * s)} 0V${f2(v - 2.6 * s)}" ${ctx.paint({ stroke: "ink", sw: 1.1 * s })}/>` +
  `<rect x="${f2(u - 4 * s)}" y="${f2(v - 2.8 * s)}" width="${f2(8 * s)}" height="${f2(6.4 * s)}" rx="${f2(1 * s)}" ${ctx.paint({ fill, stroke: "ink", sw: 0.7 })}/>` +
  `<circle cx="${f2(u)}" cy="${f2(v)}" r="${f2(0.9 * s)}" ${ctx.paint({ fill: "ink" })}/>`;

/** A flat key sign at local (u, v), the middle of its bow, size s, pointing right. */
const keySign = (ctx, u, v, s = 1, fill = `${CRY}-top`) =>
  `<path d="M${f2(u + 2.6 * s)} ${f2(v - 1 * s)}H${f2(u + 11 * s)}V${f2(v + 2.4 * s)}H${f2(u + 9 * s)}V${f2(v + 1 * s)}H${f2(u + 7.4 * s)}V${f2(v + 2.6 * s)}H${f2(u + 5.6 * s)}V${f2(v + 1 * s)}H${f2(u + 2.6 * s)}Z" ${ctx.paint({ fill, stroke: "ink", sw: 0.7 })}/>` +
  `<circle cx="${f2(u)}" cy="${f2(v)}" r="${f2(3.4 * s)}" ${ctx.paint({ fill, stroke: "ink", sw: 0.7 })}/>` +
  `<circle cx="${f2(u - 0.6 * s)}" cy="${f2(v)}" r="${f2(1.2 * s)}" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.5 })}/>`;

/** A padlock standing in the x–z plane, (x, z) its lower left. */
function padlock(ctx, { x, y, z, s = 1, material = "yellow" }) {
  const w = 14 * s, h = 11 * s, R = 4.4 * s, b = 1.8 * s;
  const ox = x + w / 2, oz = z + h;
  const shackle = ring(ox, oz, R, 0, 180, 14).concat(ring(ox, oz, R - b, 180, 0, 14));
  let out = slab(ctx, { y: y + 1, t: 1.6, material: "metal", pts: shackle, smooth: true });
  out += roundedBox(ctx, { x, y, z, w, d: 4 * s, h, r: 1.2, material });
  out += onFace(ctx, "left", x, y + 4 * s, z + h,
    `<circle cx="${f2(w / 2)}" cy="${f2(h * 0.4)}" r="${f2(1.6 * s)}" ${ctx.paint({ fill: "charcoal-top" })}/>` +
    `<path d="M${f2(w / 2)} ${f2(h * 0.4)}V${f2(h * 0.72)}" ${ctx.paint({ stroke: "charcoal-top", sw: 1.4 })}/>`);
  return out;
}

/**
 * A key hanging bow up in the x–z plane: (ox, oz) the centre of its bow,
 * L the shaft length, teeth on the right.
 */
function hangingKey(ctx, { ox, y, oz, s = 1, L = 14, material = CRY }) {
  const r = 4.2 * s, b = 1.1 * s, top = oz - r + 0.6;
  const shaft = [[ox - b, top], [ox + b, top], [ox + b, top - L * 0.55], [ox + b + 3 * s, top - L * 0.55], [ox + b + 3 * s, top - L * 0.68],
    [ox + b, top - L * 0.68], [ox + b, top - L * 0.8], [ox + b + 3.6 * s, top - L * 0.8], [ox + b + 3.6 * s, top - L], [ox - b, top - L]];
  let out = slab(ctx, { y, t: 1.4, material, pts: shaft });
  out += slab(ctx, { y, t: 1.4, material, pts: circle(ox, oz, r, 20), smooth: true });
  out += onFace(ctx, "left", ox - r, y + 1.4, oz + r, `<circle cx="${f2(r)}" cy="${f2(r * 0.9)}" r="${f2(r * 0.38)}" ${ctx.paint({ fill: "charcoal-left", stroke: "ink", sw: 0.6 })}/>`);
  return out;
}

/** A rosette standing in the x–z plane: a disc with two ribbon tails, (ox, oz) the disc centre. */
function rosette(ctx, { ox, y, oz, r = 5.5, material = CRY }) {
  let out = "";
  for (const k of [-1, 1]) {
    out += slab(ctx, { y: y - 0.4, t: 0.8, material: "red", pts: [[ox + k * 1, oz], [ox + k * 4.6, oz - r - 6], [ox + k * 2.6, oz - r - 4.4], [ox + k * 1, oz - r - 6.4], [ox - k * 1.4, oz]] });
  }
  out += slab(ctx, { y, t: 1.8, material, smooth: true, pts: circle(ox, oz, r, 20) });
  out += onFace(ctx, "left", ox - r, y + 1.8, oz + r,
    `<circle cx="${f2(r)}" cy="${f2(r)}" r="${f2(r * 0.66)}" ${ctx.paint({ stroke: "ink", sw: 0.6, opacity: 0.5 })}/>` + tick(ctx, r, r, 0.6, "ink", 1.1));
  return out;
}

/* ---------- props ---------- */

function kmsProp(ctx, c) {
  // A key board on the wall: three keys hang on hooks. Many keys, kept and handed out in one place.
  const z = c.z, x = c.x - 20, y = c.y - 4, w = 40, h = 30;
  let out = foot(ctx, { x: x + 4, y: y + 1, w: w - 8, z });
  out += panel(ctx, {
    x, y, z: z + 3, w, h, t: 2.4, material: "charcoal",
    draw: (W) => `<rect x="2" y="2" width="${W - 4}" height="3" rx="1" ${ctx.paint({ fill: `${CRY}-left`, stroke: "ink", sw: 0.5 })}/>`,
  });
  const keys = [[x + 9, 15, CRY], [x + 20, 11, "yellow"], [x + 31, 15, CRY]];
  for (const [kx, L, m] of keys) {
    out += roundedBox(ctx, { x: kx - 0.9, y: y + 2.4, z: z + h - 3, w: 1.8, d: 2.4, h: 1.8, r: 0.5, material: "metal" });
    out += hangingKey(ctx, { ox: kx, y: y + 3.4, oz: z + h - 6.4, s: 1.1, L, material: m });
  }
  return out;
}

function cloudHsmProp(ctx, c) {
  // A dark hardware box with a keypad and lights, a padlock on top: keys kept inside tamper-proof hardware.
  const z = c.z, x = c.x - 18, y = c.y - 14, w = 36, d = 26, h = 18;
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 2, material: "charcoal" });
  let front = `<rect x="3" y="3" width="13" height="6" rx="1" ${ctx.paint({ fill: `${CRY}-top`, stroke: "ink", sw: 0.6 })}/>`;
  front += `<path d="M5 6h9" ${ctx.paint({ stroke: "ink", sw: 0.7, opacity: 0.5 })}/>`;
  for (let r = 0; r < 2; r++) for (let k = 0; k < 4; k++) {
    front += `<rect x="${f2(19 + k * 3.8)}" y="${f2(3 + r * 3.6)}" width="2.8" height="2.6" rx="0.5" ${ctx.paint({ fill: "metal-top", stroke: "ink", sw: 0.4 })}/>`;
  }
  front += `<rect x="3" y="12" width="${w - 6}" height="2.2" rx="1" ${ctx.paint({ fill: "panel-left", stroke: "ink", sw: 0.5 })}/>`;
  out += onFace(ctx, "left", x, y + d, z + h, front);
  let side = "";
  for (let i = 0; i < 4; i++) side += `<path d="M${f2(d * 0.2)} ${f2(4 + i * 3.2)}h${f2(d * 0.6)}" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.5 })}/>`;
  side += `<circle cx="${f2(d * 0.88)}" cy="4" r="1.2" ${ctx.paint({ fill: "green-top", stroke: "ink", sw: 0.4 })}/>`;
  out += onFace(ctx, "right", x + w, y + d, z + h, side);
  out += padlock(ctx, { x: c.x - 9, y: c.y - 4, z: z + h, s: 1.3, material: CRY });
  return out;
}

function acmProp(ctx, c) {
  // A certificate with a padlock in its header and a rosette seal: a TLS certificate, issued and renewed.
  const z = c.z, x = c.x - 19, y = c.y - 4, w = 38, h = 28;
  let out = foot(ctx, { x: x + 4, y: y + 1, w: w - 8, z });
  out += panel(ctx, {
    x, y, z: z + 3, w, h, t: 1.6,
    draw: (W, H) => {
      let f = `<rect x="1.5" y="1.5" width="${f2(W - 3)}" height="${f2(H - 3)}" rx="1" ${ctx.paint({ stroke: `${CRY}-right`, sw: 1.2 })}/>`;
      f += lockSign(ctx, 8, 8.6, 0.7, `${CRY}-top`);
      f += `<path d="M14 7h${f2(W - 20)}" ${ctx.paint({ stroke: "ink", sw: 1.4, opacity: 0.7 })}/>`;
      f += textLines(ctx, 5, 15, W - 22, 3, 3.6);
      return f;
    },
  });
  out += rosette(ctx, { ox: x + w - 8, y: y + 1.8, oz: z + 13, r: 5.6 });
  return out;
}

function privateCaProp(ctx, c) {
  // A rubber stamp pressing its green seal onto a sheet on the ground: your own authority that issues certificates.
  const z = c.z;
  // The sheet lies flat, its printed seal on the left.
  let out = roundedBox(ctx, { x: c.x - 24, y: c.y - 14, z, w: 42, d: 32, h: 1.2, r: 0.8, material: "paperwhite" });
  out += onFace(ctx, "top", c.x - 24, c.y - 14, z + 1.2,
    textLines(ctx, 4, 5, 18, 2, 4) +
    `<circle cx="11" cy="21" r="6.5" ${ctx.paint({ stroke: `${CRY}-right`, sw: 1.4 })}/>` +
    `<circle cx="11" cy="21" r="4" ${ctx.paint({ stroke: `${CRY}-right`, sw: 0.8 })}/>` +
    tick(ctx, 11, 21, 0.6, `${CRY}-right`, 1.2));
  // The stamp: block, neck and round knob.
  const sx = c.x + 2, sy = c.y - 10;
  out += roundedBox(ctx, { x: sx, y: sy, z: z + 1.2, w: 14, d: 14, h: 2, r: 1, material: "charcoal" });
  out += roundedBox(ctx, { x: sx, y: sy, z: z + 3.2, w: 14, d: 14, h: 6, r: 1.5, material: CRY });
  out += cylinder(ctx, { cx: sx + 7, cy: sy + 7, z: z + 9.2, r: 2.6, h: 12, material: "yellow" });
  out += sphere(ctx, { cx: sx + 7, cy: sy + 7, cz: z + 25, r: 5, fill: "red-top" });
  return out;
}

function paymentCryptoProp(ctx, c) {
  // A card terminal with a card pushed in and a padlock on its screen: card payments kept secret.
  const z = c.z, x = c.x - 11, y = c.y - 10, w = 22, d = 18, h = 26;
  // The card sticks out of the slot on top.
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 2.5, material: "charcoal" });
  out += panel(ctx, {
    x: x + 3, y: y + d / 2 - 0.6, z: z + h - 2, w: w - 6, h: 13, t: 1.2, material: "blue",
    draw: (W, H) => `<rect x="2" y="${f2(H - 6)}" width="4" height="3" rx="0.6" ${ctx.paint({ fill: "yellow-top", stroke: "ink", sw: 0.4 })}/>` +
      `<path d="M0.6 3h${f2(W - 1.2)}" ${ctx.paint({ stroke: "charcoal-left", sw: 2 })}/>`,
  });
  out += roundedBox(ctx, { x: x + 2.5, y: y + d / 2 - 1.5, z: z + h - 0.2, w: w - 5, d: 3, h: 0.4, r: 0.5, material: "panel" });
  let front = `<rect x="3" y="3" width="${w - 6}" height="9" rx="1" ${ctx.paint({ fill: `${CRY}-top`, stroke: "ink", sw: 0.6 })}/>`;
  front += lockSign(ctx, w / 2, 8, 0.65, "yellow-top");
  for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) {
    front += `<rect x="${f2(4 + k * 5)}" y="${f2(14.5 + r * 3.6)}" width="3.6" height="2.6" rx="0.5" ${ctx.paint({ fill: r === 2 && k === 2 ? "green-top" : "metal-top", stroke: "ink", sw: 0.4 })}/>`;
  }
  out += onFace(ctx, "left", x, y + d, z + h, front);
  return out;
}

function cryptoToolsProp(ctx, c) {
  // A toolbox with a key sign on its front: a set of tools for encryption.
  const z = c.z, x = c.x - 20, y = c.y - 11, w = 40, d = 22, h = 18;
  let out = roundedBox(ctx, { x, y, z, w, d, h: h - 6, r: 2, material: "red" });
  out += roundedBox(ctx, { x: x - 0.5, y: y - 0.5, z: z + h - 6, w: w + 1, d: d + 1, h: 6, r: 2, material: "red" });
  // The handle: an arch across the lid.
  const hy = y + d / 2 - 1, ox = c.x;
  const arch = [[ox - 10, z + h], [ox - 10, z + h + 6], [ox - 8, z + h + 8], [ox + 8, z + h + 8], [ox + 10, z + h + 6], [ox + 10, z + h],
    [ox + 7.6, z + h], [ox + 7.6, z + h + 5], [ox + 6.6, z + h + 5.8], [ox - 6.6, z + h + 5.8], [ox - 7.6, z + h + 5], [ox - 7.6, z + h]];
  out += slab(ctx, { y: hy, t: 2, material: "charcoal", pts: arch });
  let front = `<path d="M0 6H${w}" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.6 })}/>`;
  for (const u of [5, w - 9]) front += `<rect x="${u}" y="4" width="4" height="4" rx="0.6" ${ctx.paint({ fill: "metal-top", stroke: "ink", sw: 0.5 })}/>`;
  front += `<rect x="${f2(w / 2 - 9)}" y="8.5" width="18" height="8" rx="1.4" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.6 })}/>`;
  front += keySign(ctx, w / 2 - 5, 12.5, 0.7);
  out += onFace(ctx, "left", x - 0.5, y + d + 0.5, z + h, front);
  return out;
}

function encryptionSdkProp(ctx, c) {
  // A code block: angle brackets on the front, a padlock on its side. Encryption built into your own code.
  const z = c.z, x = c.x - 16, y = c.y - 14, w = 30, d = 26, h = 26;
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 3, material: "blue" });
  const front = `<rect x="3" y="3" width="${w - 6}" height="${h - 6}" rx="2" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.6 })}/>` +
    `<path d="M10 9L5.5 13L10 17M${w - 10} 9L${w - 5.5} 13L${w - 10} 17M${w / 2 + 2.4} 7.5L${w / 2 - 2.4} 18.5" ${ctx.paint({ stroke: "blue-left", sw: 1.8 })}/>`;
  out += onFace(ctx, "left", x, y + d, z + h, front);
  out += onFace(ctx, "right", x + w, y + d, z + h,
    `<rect x="${f2(d / 2 - 8)}" y="4" width="16" height="16" rx="2" ${ctx.paint({ fill: `${CRY}-top`, stroke: "ink", sw: 0.6 })}/>` + lockSign(ctx, d / 2, 13.4, 0.9));
  return out;
}

function artifactProp(ctx, c) {
  // Three binders standing in a row, the green one checked: audit reports ready to download.
  const z = c.z, y = c.y - 14, d = 26;
  let out = "";
  const binders = [[c.x - 19, "blue", 32], [c.x - 7, CRY, 34], [c.x + 5, "yellow", 30]];
  for (const [x, m, H] of binders) {
    out += roundedBox(ctx, { x, y, z, w: 10, d, h: H, r: 1.2, material: m });
    out += onFace(ctx, "left", x, y + d, z + H,
      `<rect x="2" y="4" width="6" height="9" rx="0.8" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.5 })}/>` +
      `<circle cx="5" cy="${f2(H - 6)}" r="1.8" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.6 })}/>` +
      (m === CRY ? tick(ctx, 5, 8.6, 0.6, "ink", 1.1) : `<path d="M3 7h4M3 9.5h3" ${ctx.paint({ stroke: "ink", sw: 0.6, opacity: 0.5 })}/>`));
  }
  return out;
}

function auditManagerProp(ctx, c) {
  // A clipboard with a check list ticked off by itself, a small gear on the corner: audits that run automatically.
  const z = c.z, x = c.x - 15, y = c.y - 4, w = 30, h = 36;
  let out = foot(ctx, { x: x + 4, y: y + 1, w: w - 8, z });
  out += panel(ctx, { x, y, z: z + 3, w, h, t: 2, material: "yellow" });
  out += panel(ctx, {
    x: x + 3, y: y + 2, z: z + 6, w: w - 6, h: h - 9, t: 0.6,
    draw: (W) => {
      let f = "";
      for (let r = 0; r < 3; r++) {
        const v = 7 + r * 6.4;
        f += `<rect x="3" y="${f2(v - 2.4)}" width="4.6" height="4.6" rx="0.6" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.6 })}/>`;
        f += tick(ctx, 5.4, v - 0.2, 0.55, `${CRY}-right`, 1.3);
        f += `<path d="M10 ${f2(v)}h${f2(W - 14 - r * 2)}" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.45 })}/>`;
      }
      // A gear in the lower right corner.
      const gu = W - 6, gv = 23.5;
      let teeth = "";
      for (let k = 0; k < 8; k++) {
        const a = k * 45 * DEG;
        teeth += `<path d="M${f2(gu + 2.6 * Math.cos(a))} ${f2(gv + 2.6 * Math.sin(a))}L${f2(gu + 4.2 * Math.cos(a))} ${f2(gv + 4.2 * Math.sin(a))}" ${ctx.paint({ stroke: "charcoal-left", sw: 1.8 })}/>`;
      }
      f += teeth + `<circle cx="${f2(gu)}" cy="${f2(gv)}" r="3" ${ctx.paint({ fill: "metal-top", stroke: "charcoal-left", sw: 1 })}/>` +
        `<circle cx="${f2(gu)}" cy="${f2(gv)}" r="1.1" ${ctx.paint({ fill: "charcoal-left" })}/>`;
      return f;
    },
  });
  // The metal clip on top.
  out += roundedBox(ctx, { x: c.x - 6, y: y + 1.6, z: z + h, w: 12, d: 2.4, h: 4, r: 1, material: "metal" });
  return out;
}

function assuranceProp(ctx, c) {
  // A gauge standing on its flat edge, its needle pointing into the green: how ready you are for an audit.
  const z = c.z, R = 25, ox = c.x, y = c.y - 2, oz = z, t = 4;
  const face = [[ox - R, oz]].concat(ring(ox, oz, R, 180, 0, 24)).concat([[ox + R, oz]]);
  let out = slab(ctx, { y, t, material: "paperwhite", pts: face, smooth: true });
  // Coloured bands, needle and hub, drawn on the face (local origin at the top left of the dial box).
  const u0 = R, v0 = R - 2.5;
  const arc = (a0, a1, color) => {
    const p = (a, r) => [u0 + r * Math.cos(a * DEG), v0 - r * Math.sin(a * DEG)];
    const [a, b] = [p(a0, R - 4), p(a1, R - 4)];
    return `<path d="M${f2(a[0])} ${f2(a[1])}A${R - 4} ${R - 4} 0 0 1 ${f2(b[0])} ${f2(b[1])}" ${ctx.paint({ stroke: color, sw: 5.4 })}/>`;
  };
  let f = arc(176, 120, "red-top") + arc(118, 64, "yellow-top") + arc(62, 4, `${CRY}-left`);
  for (let k = 0; k <= 6; k++) {
    const a = (180 - k * 30) * DEG;
    f += `<path d="M${f2(u0 + (R - 9) * Math.cos(a))} ${f2(v0 - (R - 9) * Math.sin(a))}L${f2(u0 + (R - 11) * Math.cos(a))} ${f2(v0 - (R - 11) * Math.sin(a))}" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.6 })}/>`;
  }
  const na = 38 * DEG;
  f += `<path d="M${u0} ${v0}L${f2(u0 + (R - 6) * Math.cos(na))} ${f2(v0 - (R - 6) * Math.sin(na))}" ${ctx.paint({ stroke: "ink", sw: 2.6 })}/>`;
  f += `<circle cx="${u0}" cy="${v0}" r="2.4" ${ctx.paint({ fill: "charcoal-top", stroke: "ink", sw: 0.6 })}/>`;
  out += onFace(ctx, "left", ox - R, y + t, oz + R, f);
  return out;
}

function govCloudProp(ctx, c) {
  // A columned government hall with a cloud on its gable: a cloud region kept apart for government work.
  const z = c.z, x = c.x - 22, y = c.y - 18, w = 40, d = 36;
  // Steps.
  let out = roundedBox(ctx, { x, y, z, w, d, h: 2, r: 1, material: "stone" });
  out += roundedBox(ctx, { x: x + 2, y: y + 2, z: z + 2, w: w - 4, d: d - 4, h: 2, r: 1, material: "stone" });
  // The hall behind the columns, then the columns along the front (the +x end).
  const Z0 = z + 4, H = 16, X1 = x + w - 4;
  out += roundedBox(ctx, { x: x + 4, y: y + 6, z: Z0, w: w - 16, d: d - 12, h: H, r: 1, material: "stone" });
  for (const k of [0, 1, 2, 3]) out += cylinder(ctx, { cx: X1 - 3.5, cy: y + 7 + k * 7.3, z: Z0, r: 2, h: H, material: "paperwhite" });
  // Beam and gable roof, ridge along x.
  const ZB = Z0 + H, x0 = x + 3, x1 = X1, y0 = y + 3, y1 = y + d - 3;
  out += roundedBox(ctx, { x: x0, y: y0, z: ZB, w: x1 - x0, d: y1 - y0, h: 3, r: 0.8, material: "paperwhite" });
  const Z = ZB + 3, R = Z + 9, ym = (y0 + y1) / 2;
  out += polyhedron(ctx, {
    material: CRY,
    faces: [
      { pts: [[x0, y0, Z], [x1, y0, Z], [x1, ym, R], [x0, ym, R]] },
      { pts: [[x0, y1, Z], [x1, y1, Z], [x1, ym, R], [x0, ym, R]] },
      { pts: [[x0, y0, Z], [x0, y1, Z], [x0, ym, R]] },
      { pts: [[x1, y0, Z], [x1, y1, Z], [x1, ym, R]] },
      { pts: [[x0, y0, Z], [x1, y0, Z], [x1, y1, Z], [x0, y1, Z]] },
    ],
  });
  // A cloud on the gable (the triangle on the +x end).
  const half = (y1 - y0) / 2;
  out += onFace(ctx, "right", x1, y1, R,
    `<path d="M${f2(half - 6)} 7.2h12a2.4 2.4 0 0 0 -1.2 -4.4a3.6 3.6 0 0 0 -6.6 -0.8a2.8 2.8 0 0 0 -4.2 2.4a1.6 1.6 0 0 0 0 2.8Z" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.6 })}/>`);
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, prop, propH) => service({ id, group, name, desc, prop, propH });

export const awsKms = svc("kms", "AWS Key Management Service (KMS)", "Quản lý khóa mã hóa", kmsProp, 33);
export const awsCloudHsm = svc("cloudhsm", "AWS CloudHSM", "Hardware Security Module", cloudHsmProp, 38);
export const awsCertificateManager = svc("certificate-manager", "AWS Certificate Manager (ACM)", "Quản lý chứng chỉ TLS/SSL", acmProp, 31);
export const awsPrivateCa = svc("private-ca", "AWS Private Certificate Authority", "Cơ quan cấp chứng chỉ riêng", privateCaProp, 30);
export const awsPaymentCryptography = svc("payment-cryptography", "AWS Payment Cryptography", "Mã hóa hệ thống thanh toán", paymentCryptoProp, 37);
export const awsCryptoTools = svc("crypto-tools", "AWS Crypto Tools", "Bộ công cụ mã hóa", cryptoToolsProp, 26);
export const awsEncryptionSdk = svc("encryption-sdk", "AWS Encryption SDK", "SDK mã hóa dữ liệu", encryptionSdkProp, 26);
export const awsArtifact = svc("artifact", "AWS Artifact", "Tài liệu kiểm toán và tuân thủ", artifactProp, 34);
export const awsAuditManager = svc("audit-manager", "AWS Audit Manager", "Tự động hóa kiểm toán", auditManagerProp, 43);
export const awsAssurance = svc("assurance", "AWS Assurance", "Đánh giá mức độ sẵn sàng tuân thủ", assuranceProp, 25);
export const awsGovCloud = svc("govcloud", "AWS GovCloud (US)", "Hạ tầng cloud chuyên biệt cho chính phủ", govCloudProp, 32);

/** Group 11, catalog order. */
export const CRYPTOGRAPHY_SERVICES = Object.freeze([
  awsKms, awsCloudHsm, awsCertificateManager, awsPrivateCa, awsPaymentCryptography, awsCryptoTools,
  awsEncryptionSdk, awsArtifact, awsAuditManager, awsAssurance, awsGovCloud,
]);
