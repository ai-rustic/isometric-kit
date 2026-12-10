/**
 * Group 20 · Business Applications – Ứng dụng doanh nghiệp (9 items).
 *
 * Built after the Compute template (`compute.js`):
 *   1. one `service()` per catalog item, each with its own prop drawing
 *   2. `reference()` for a service drawn in an earlier group (none here: no
 *      item of this group is listed in groups 1–19)
 *   3. the group list `BUSINESS_APPS_SERVICES`, in catalog order
 * Motifs: a speech bubble is a message; an envelope is email; a phone is a
 * mobile app; a gold coin with "$" is money; a crate is goods in a supply
 * chain; a person is an employee or a candidate; a four-point star is AI.
 * Props draw around c = the centre of the footprint; keep them inside ±28.
 */

import { roundedBox, cylinder, onFace, sphere } from "../../core/shapes.js";
import { service } from "./service.js";
import { slab, crate } from "./props.js";

const group = "business-apps";
const DEG = Math.PI / 180;
const f2 = (n) => n.toFixed(2);
/** The group colour: bubbles, mats, awnings, frames. */
const BA = "aws-business-apps";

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

/** A straight line between two world points, drawn in screen space. */
function line3(ctx, a, b, { color = "ink", sw = 1.4, dash, opacity } = {}) {
  const p = ctx.P(...a), q = ctx.P(...b);
  return `<path d="M${f2(p[0])} ${f2(p[1])}L${f2(q[0])} ${f2(q[1])}" ${ctx.paint({ stroke: color, sw, dash, opacity })}/>`;
}

/** A rod between two world points: dark outline, light core. */
function rod(ctx, a, b, core = "metal-top", w = 1.4) {
  return line3(ctx, a, b, { sw: w + 1.4 }) + line3(ctx, a, b, { color: core, sw: w });
}

/** A rectangle on a face. */
const box2 = (ctx, x, y, w, h, fill, { rx = 0.6, sw = 0.5 } = {}) =>
  `<rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}" rx="${rx}" ${ctx.paint({ fill, stroke: "ink", sw })}/>`;

/** n text lines on a face, starting at (u, v). */
function lines(ctx, u, v, w, n, { gap = 2.6, sw = 0.8 } = {}) {
  let d = "";
  for (let k = 0; k < n; k++) d += `M${f2(u)} ${f2(v + k * gap)}h${f2(k === n - 1 ? w * 0.6 : w)}`;
  return `<path d="${d}" ${ctx.paint({ stroke: "ink", sw, opacity: 0.5 })}/>`;
}

/** A person: a body and a head, 22·s tall. */
function person(ctx, { cx, cy, z, s = 1, shirt = "purple" }) {
  return cylinder(ctx, { cx, cy, z, r: 5 * s, h: 13 * s, material: shirt }) +
    sphere(ctx, { cx, cy, cz: z + 13 * s + 4.5 * s, r: 4.5 * s, fill: "skin-top" });
}

/** A head-and-shoulders portrait on a face, centred at (u, v), s its size. */
function portrait(ctx, u, v, s = 1, shirt = "purple-top") {
  return `<path d="M${f2(u - 3.4 * s)} ${f2(v + 3.6 * s)}c0-2.6 1.4-3.6 3.4-3.6s3.4 1 3.4 3.6Z" ${ctx.paint({ fill: shirt, stroke: "ink", sw: 0.5 })}/>` +
    `<circle cx="${f2(u)}" cy="${f2(v - 1.6 * s)}" r="${f2(1.9 * s)}" ${ctx.paint({ fill: "skin-top", stroke: "ink", sw: 0.5 })}/>`;
}

/** A "$" sign on a face, centred at (u, v). */
function dollar(ctx, u, v, s = 1, color = "ink", sw = 1) {
  return `<path d="M${f2(u + 1.8 * s)} ${f2(v - 1.4 * s)}C${f2(u + 1.2 * s)} ${f2(v - 2.4 * s)} ${f2(u - 1.8 * s)} ${f2(v - 2.4 * s)} ${f2(u - 1.8 * s)} ${f2(v - 0.9 * s)}` +
    `C${f2(u - 1.8 * s)} ${f2(v + 0.4 * s)} ${f2(u + 1.8 * s)} ${f2(v - 0.2 * s)} ${f2(u + 1.8 * s)} ${f2(v + 1.1 * s)}` +
    `C${f2(u + 1.8 * s)} ${f2(v + 2.4 * s)} ${f2(u - 1.2 * s)} ${f2(v + 2.4 * s)} ${f2(u - 1.8 * s)} ${f2(v + 1.4 * s)}` +
    `M${f2(u)} ${f2(v - 2.8 * s)}V${f2(v + 2.8 * s)}" ${ctx.paint({ stroke: color, sw })}/>`;
}

/** A stack of n gold coins lying flat, the top one marked with "$". */
function coins(ctx, { cx, cy, z, n = 3, r = 6, h = 2.6 }) {
  let out = "";
  for (let k = 0; k < n; k++) out += cylinder(ctx, { cx, cy, z: z + k * h, r, h, material: "yellow" });
  out += onFace(ctx, "top", cx, cy, z + n * h,
    `<circle r="${f2(r * 0.72)}" ${ctx.paint({ stroke: "ink", sw: 0.6, opacity: 0.45 })}/>` + dollar(ctx, 0, 0, r / 6.5, "ink", 1));
  return out;
}

/** A gold coin standing upright (face toward the viewer), centre (ox, oz). */
function coinUp(ctx, { ox, y, oz, r = 6 }) {
  let out = slab(ctx, { y, t: 2, material: "yellow", smooth: true, pts: ring(ox, oz, r, 0, 360, 20).slice(0, -1) });
  out += onFace(ctx, "left", ox - r, y + 2, oz + r,
    `<circle cx="${r}" cy="${r}" r="${f2(r * 0.74)}" ${ctx.paint({ stroke: "ink", sw: 0.6, opacity: 0.45 })}/>` + dollar(ctx, r, r, r / 6.5, "ink", 1.1));
  return out;
}

/** An envelope drawn flat on a face, w × h, at local (u, v). */
function envelopeFace(ctx, u, v, w, h, fill = "paperwhite-top") {
  return box2(ctx, u, v, w, h, fill, { sw: 0.6 }) +
    `<path d="M${f2(u)} ${f2(v)}L${f2(u + w / 2)} ${f2(v + h * 0.58)}L${f2(u + w)} ${f2(v)}" ${ctx.paint({ stroke: "ink", sw: 0.6 })}/>`;
}

/**
 * An upright speech bubble in the x–z plane: a rounded body with a tail at
 * its lower left. (x, z) is the lower-left corner of the body.
 */
function speech(ctx, { x, y, z, w, h, t = 3, material = BA }) {
  const r = Math.min(4, h / 3);
  const pts = [
    ...ring(x + w - r, z + h - r, r, 0, 90, 4),
    ...ring(x + r, z + h - r, r, 90, 180, 4),
    ...ring(x + r, z + r, r, 180, 230, 2),
    [x - 1, z - 6],
    [x + r + 5, z],
    ...ring(x + w - r, z + r, r, 270, 360, 4),
  ];
  return slab(ctx, { y, t, material, pts });
}

/** A phone standing upright, its screen toward the viewer's left. */
function phone(ctx, { x, y, z, w = 14, h = 24, t = 3, material = "charcoal", screen }) {
  let out = roundedBox(ctx, { x, y, z, w, d: t, h, r: 1.4, material });
  const sw = w - 3.2, sh = h - 7;
  let face = box2(ctx, 1.6, 3, sw, sh, "paperwhite-top", { rx: 1, sw: 0.6 });
  face += `<circle cx="${f2(w / 2)}" cy="${f2(h - 2)}" r="0.9" ${ctx.paint({ fill: "metal-top", stroke: "ink", sw: 0.4 })}/>`;
  if (screen) face += `<g transform="translate(1.6 3)">${screen(sw, sh)}</g>`;
  out += onFace(ctx, "left", x, y + t, z + h, face);
  return out;
}

/** An upright sheet of paper in the x–z plane; `draw(w, h)` fills its front. */
function sheet(ctx, { x, y, z, w, h, t = 1.2, material = "paperwhite", draw }) {
  let out = slab(ctx, { y, t, material, pts: [[x, z], [x + w, z], [x + w, z + h], [x, z + h]] });
  if (draw) out += onFace(ctx, "left", x, y + t, z + h, draw(w, h));
  return out;
}

/** A four-point star in the x–z plane, (ox, oz) its centre: AI. */
function star4(ctx, { ox, y, oz, R, material = "yellow" }) {
  const pts = [];
  for (let k = 0; k < 8; k++) {
    const a = 90 + k * 45, r = k % 2 === 0 ? R : R * 0.32;
    pts.push([ox + r * Math.cos(a * DEG), oz + r * Math.sin(a * DEG)]);
  }
  return slab(ctx, { y, t: 1.6, material, pts });
}

/** A green check mark on a face, centred at (u, v). */
const check = (ctx, u, v, s = 3) =>
  `<path d="M${f2(u - s)} ${f2(v)}l${f2(s * 0.7)} ${f2(s * 0.7)}l${f2(s * 1.3)} ${f2(-s * 1.4)}" ${ctx.paint({ stroke: "green-left", sw: 1.6 })} stroke-linecap="round" stroke-linejoin="round"/>`;

/** A red cross on a face, centred at (u, v). */
const cross = (ctx, u, v, s = 2.2) =>
  `<path d="M${f2(u - s)} ${f2(v - s)}L${f2(u + s)} ${f2(v + s)}M${f2(u + s)} ${f2(v - s)}L${f2(u - s)} ${f2(v + s)}" ${ctx.paint({ stroke: "red-left", sw: 1.6 })} stroke-linecap="round"/>`;

/* ---------- props ---------- */

function appFabricProp(ctx, c) {
  // A woven mat in the group colour; three app tiles of different colours stand on it, joined by threads to a centre knot.
  const z = c.z, x = c.x - 26, y = c.y - 26, s = 52, h = 3;
  let out = roundedBox(ctx, { x, y, z, w: s, d: s, h, r: 2, material: BA });
  // The weave: strips over and under, light and dark.
  let weave = "";
  const n = 6, sw = s / n;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if ((i + j) % 2) continue;
      weave += `<rect x="${f2(i * sw + 0.8)}" y="${f2(j * sw + 0.8)}" width="${f2(sw - 1.6)}" height="${f2(sw - 1.6)}" rx="0.6" ${ctx.paint({ fill: "paperwhite-top", opacity: 0.55 })}/>`;
    }
  }
  out += onFace(ctx, "top", x, y, z + h, weave);
  const Z = z + h, hub = [c.x, c.y, Z + 10];
  const apps = [[c.x + 6, c.y - 20, "red"], [c.x - 22, c.y - 8, "blue"], [c.x + 4, c.y + 8, "yellow"]];
  // Threads from the hub down to each tile (back ones first).
  for (const [ax, ay] of apps.slice(0, 2)) out += rod(ctx, [ax + 6, ay + 6, Z + 10], hub, `${BA}-left`, 1.4);
  for (const [ax, ay, m] of apps.slice(0, 2)) out += roundedBox(ctx, { x: ax, y: ay, z: Z, w: 12, d: 12, h: 10, r: 2.4, material: m });
  out += sphere(ctx, { cx: hub[0], cy: hub[1], cz: hub[2], r: 3.4, fill: `${BA}-top` });
  const [ax, ay, m] = apps[2];
  out += rod(ctx, [ax + 6, ay + 6, Z + 10], hub, `${BA}-left`, 1.4);
  out += roundedBox(ctx, { x: ax, y: ay, z: Z, w: 12, d: 12, h: 10, r: 2.4, material: m });
  return out;
}

function appMonetizationProp(ctx, c) {
  // A phone with an app on its screen; a gold coin with "$" stands beside it and a stack of coins in front.
  const z = c.z;
  let out = phone(ctx, { x: c.x - 6, y: c.y - 18, z, w: 18, h: 30, screen: (W, H) =>
    box2(ctx, 0, 0, W, 3.4, `${BA}-top`) +
    box2(ctx, 2, 5.4, W - 4, W - 4, `${BA}-left`, { rx: 2 }) +
    dollar(ctx, W / 2, 5.4 + (W - 4) / 2, 1.1, "paperwhite-top", 1.3) +
    lines(ctx, 2, W + 4.4, W - 4, 2, { gap: 2.6, sw: 0.8 }) });
  out += coinUp(ctx, { ox: c.x + 20, y: c.y - 12, oz: z + 10, r: 7 });
  out += coins(ctx, { cx: c.x - 18, cy: c.y + 12, z, n: 3, r: 7 });
  return out;
}

function chimeSdkProp(ctx, c) {
  // A video-call screen with four faces in tiles; a phone handset lies on the base in front.
  const z = c.z, x = c.x - 22, y = c.y - 8, w = 38, d = 3, h = 26;
  // Foot and stem.
  let out = roundedBox(ctx, { x: x + w / 2 - 6, y: y - 3, z, w: 12, d: d + 6, h: 2, r: 1, material: "metal" });
  out += roundedBox(ctx, { x: x + w / 2 - 1.5, y: y + 0.5, z: z + 2, w: 3, d: 2, h: 4, r: 0.6, material: "metal" });
  const Z = z + 6;
  out += roundedBox(ctx, { x, y, z: Z, w, d, h, r: 1, material: "charcoal" });
  const tw = (w - 6) / 2, th = (h - 9) / 2;
  const shirts = ["purple-top", "orange-top", "green-top", `${BA}-top`];
  let face = "";
  for (let r = 0; r < 2; r++) {
    for (let q = 0; q < 2; q++) {
      const u = 2 + q * (tw + 2), v = 2 + r * (th + 2);
      face += box2(ctx, u, v, tw, th, "panel-left", { rx: 0.8 });
      face += portrait(ctx, u + tw / 2, v + th / 2 + 0.6, 1.25, shirts[r * 2 + q]);
    }
  }
  // A call bar at the bottom: a red hang-up and a group-colour mic button.
  face += `<circle cx="${f2(w / 2 - 4)}" cy="${f2(h - 3)}" r="1.6" ${ctx.paint({ fill: "red-top", stroke: "ink", sw: 0.5 })}/>`;
  face += `<circle cx="${f2(w / 2 + 4)}" cy="${f2(h - 3)}" r="1.6" ${ctx.paint({ fill: `${BA}-top`, stroke: "ink", sw: 0.5 })}/>`;
  out += onFace(ctx, "left", x, y + d, Z + h, `<g transform="translate(1 1)">${face}</g>`);
  return out;
}

function wickrProp(ctx, c) {
  // A speech bubble in the group colour, a padlock standing in front of it: messages encrypted end to end.
  const z = c.z;
  let out = speech(ctx, { x: c.x - 20, y: c.y - 10, z: z + 10, w: 40, h: 26, t: 4 });
  // Three dots on the bubble.
  out += onFace(ctx, "left", c.x - 20, c.y - 6, z + 36,
    [10, 20, 30].map((u) => `<circle cx="${u}" cy="13" r="2" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.5 })}/>`).join(""));
  // The padlock: a shackle (thick arc) on a body box, in front at the right.
  const lx = c.x + 4, ly = c.y + 6, lw = 16, ld = 8, lh = 13;
  out += roundedBox(ctx, { x: lx, y: ly, z, w: lw, d: ld, h: lh, r: 1.6, material: "yellow" });
  // The shackle stands on the top of the body, so it draws after it.
  out += slab(ctx, { y: ly + 2.5, t: 3, material: "metal", pts: [
    ...ring(lx + lw / 2, z + lh, 5.6, 0, 180, 12),
    ...ring(lx + lw / 2, z + lh, 3.2, 180, 0, 12),
  ] });
  out += onFace(ctx, "left", lx, ly + ld, z + lh,
    `<circle cx="${lw / 2}" cy="5" r="1.8" ${ctx.paint({ fill: "charcoal-top" })}/>` +
    `<path d="M${lw / 2 - 0.8} 5.6h1.6l0.4 4h-2.4Z" ${ctx.paint({ fill: "charcoal-top" })}/>`);
  return out;
}

function workMailProp(ctx, c) {
  // A mailbox on a post with a raised red flag; a letter sticks out of its open end on the right.
  const z = c.z, bx = c.x - 18, by = c.y - 7, bw = 28, bd = 14, wh = 8, pz = z + 18;
  const zr = pz + wh, X = bx + bw;
  // The post and its foot.
  let out = roundedBox(ctx, { x: c.x - 6, y: c.y - 6, z, w: 12, d: 12, h: 2, r: 1, material: "metal" });
  out += roundedBox(ctx, { x: c.x - 2, y: c.y - 2, z, w: 4, d: 4, h: 18, r: 0.8, material: "charcoal" });
  // The flag on the far side (back), drawn before the box.
  out += slab(ctx, { y: by - 1.4, t: 1.2, material: "red", pts: [[bx + 4, pz + 4], [bx + 6, pz + 4], [bx + 6, pz + 26], [bx + 4, pz + 26]] });
  out += slab(ctx, { y: by - 1.4, t: 1.2, material: "red", pts: [[bx + 6, pz + 26], [bx + 15, pz + 26], [bx + 15, pz + 20], [bx + 6, pz + 20]] });
  // The body: a low box with a half-cylinder lid along x.
  out += roundedBox(ctx, { x: bx, y: by, z: pz, w: bw, d: bd, h: wh, r: 0.6, material: BA, top: `${BA}-top` });
  const arc = ring(by + bd / 2, zr, bd / 2, 0, 180, 12);
  for (let k = 0; k < arc.length - 1; k++) {
    const [y0, z0] = arc[k], [y1, z1] = arc[k + 1];
    const quad = [[bx, y0, z0], [X, y0, z0], [X, y1, z1], [bx, y1, z1]];
    const shade = k < 3 ? "left" : "top";
    out += `<path d="M${quad.map((p) => ctx.P(...p).map(f2).join(" ")).join("L")}Z" ${ctx.paint({ fill: `${BA}-${shade}`, stroke: `${BA}-${shade}`, sw: 0.6 })}/>`;
  }
  // Outline of the lid along its two long edges and the back curve.
  out += line3(ctx, [bx, by + bd, zr], [X, by + bd, zr], { sw: 0.9 });
  out += `<path d="M${arc.map(([yy, zz]) => ctx.P(bx, yy, zz).map(f2).join(" ")).join("L")}" ${ctx.paint({ stroke: "ink", sw: 0.9 })}/>`;
  // The open end on the right: a rim in the group colour around a dark mouth.
  const end = [...arc, [by, pz], [by + bd, pz]];
  const inner = [...ring(by + bd / 2, zr, bd / 2 - 1.6, 0, 180, 12), [by + 1.6, pz + 1.6], [by + bd - 1.6, pz + 1.6]];
  out += `<path d="M${end.map(([yy, zz]) => ctx.P(X, yy, zz).map(f2).join(" ")).join("L")}Z" ${ctx.paint({ fill: `${BA}-right`, stroke: "ink", sw: 0.9 })}/>`;
  out += `<path d="M${inner.map(([yy, zz]) => ctx.P(X, yy, zz).map(f2).join(" ")).join("L")}Z" ${ctx.paint({ fill: "charcoal-right", stroke: "ink", sw: 0.6 })}/>`;
  // The letter: an envelope standing in the mouth, sticking out to the right.
  out += slab(ctx, { y: by + bd / 2, t: 0.8, material: "paperwhite", pts: [[X - 4, pz + 3], [X + 10, pz + 3], [X + 10, pz + 13], [X - 4, pz + 13]] });
  out += onFace(ctx, "left", X - 4, by + bd / 2 + 0.8, pz + 13, envelopeFace(ctx, 0, 0, 14, 10, "paperwhite-left"));
  return out;
}

function supplyChainProp(ctx, c) {
  // A delivery truck with crates on its bed; the cab faces the viewer's left.
  const z = c.z, x = c.x - 18, y = c.y - 10, d = 18, wz = z + 4;
  let out = "";
  // Wheels on the far side are hidden; draw the bed, crates, cab, then the near wheels.
  out += roundedBox(ctx, { x: x + 2, y: y + 1, z, w: 40, d: d - 2, h: 4, r: 1, material: "charcoal" });
  // The cargo box in the group colour (back), crates in front of it... a flat bed with two crates and a box.
  out += roundedBox(ctx, { x: x + 14, y, z: wz, w: 28, d, h: 3, r: 1, material: BA });
  out += crate(ctx, { x: x + 28, y: y + 1, z: wz + 3, s: 12 });
  out += crate(ctx, { x: x + 15, y: y + 4, z: wz + 3, s: 12 });
  out += crate(ctx, { x: x + 28, y: y + 3, z: wz + 15, s: 10 });
  // The cab.
  out += roundedBox(ctx, { x, y, z: wz, w: 13, d, h: 18, r: 2, material: BA });
  out += onFace(ctx, "right", x + 13, y + d, wz + 18, box2(ctx, 3, 2.4, d - 6, 6, "blue-top", { rx: 1 }));
  out += onFace(ctx, "left", x, y + d, wz + 18, box2(ctx, 2, 2.4, 8, 6, "blue-top", { rx: 1 }) +
    `<path d="M1.6 12h3" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.6 })}/>`);
  // Near wheels on the y + d side.
  for (const wx of [x + 7, x + 34]) {
    out += slab(ctx, { y: y + d, t: 2.4, material: "charcoal", smooth: true, pts: ring(wx, z + 4, 4.4, 0, 360, 20).slice(0, -1) });
    out += onFace(ctx, "left", wx - 1.8, y + d + 2.4, z + 5.8, `<circle cx="1.8" cy="1.8" r="1.8" ${ctx.paint({ fill: "metal-top", stroke: "ink", sw: 0.5 })}/>`);
  }
  return out;
}

function connectDecisionsProp(ctx, c) {
  // A crate on the left; a board on the right shows a path that forks into a check and a cross; an AI star above it.
  const z = c.z;
  let out = sheet(ctx, { x: c.x - 4, y: c.y - 14, z: z + 4, w: 28, h: 24, t: 2, material: "paperwhite", draw: (w, h) => {
    const p = `M4 ${h - 4}V${h / 2 + 1}M4 ${h / 2 + 1}C4 ${h / 2 - 4} 8 6 ${w - 8} 6M4 ${h / 2 + 1}C4 ${h / 2 + 4} 10 ${h - 6} ${w - 8} ${h - 6}`;
    return `<path d="${p}" ${ctx.paint({ stroke: `${BA}-left`, sw: 1.8 })} fill="none" stroke-linecap="round"/>` +
      `<circle cx="4" cy="${h / 2 + 1}" r="1.6" ${ctx.paint({ fill: `${BA}-top`, stroke: "ink", sw: 0.5 })}/>` +
      check(ctx, w - 4.4, 6.6, 2.4) + cross(ctx, w - 4, h - 6, 1.9);
  } });
  out += roundedBox(ctx, { x: c.x - 2, y: c.y - 16, z, w: 24, d: 6, h: 4, r: 1, material: "charcoal" });
  out += star4(ctx, { ox: c.x + 18, y: c.y - 16, oz: z + 34, R: 7 });
  out += crate(ctx, { x: c.x - 28, y: c.y + 4, z, s: 16 });
  return out;
}

function connectTalentProp(ctx, c) {
  // A résumé sheet with a portrait and lines stands on the right; a candidate stands on the left; an AI star above them.
  const z = c.z;
  let out = sheet(ctx, { x: c.x - 2, y: c.y - 16, z: z + 2, w: 22, h: 30, t: 1.6, draw: (w, h) =>
    box2(ctx, 2.4, 2.4, 8, 9, `${BA}-top`, { rx: 0.8 }) + portrait(ctx, 6.4, 7.4, 1.1) +
    lines(ctx, 12.4, 4.6, w - 15, 2, { gap: 3, sw: 0.9 }) +
    lines(ctx, 2.6, 15, w - 5.2, 4, { gap: 3, sw: 0.8 }) });
  out += roundedBox(ctx, { x: c.x - 4, y: c.y - 18, z, w: 26, d: 5, h: 2.4, r: 1, material: "charcoal" });
  out += star4(ctx, { ox: c.x + 22, y: c.y - 18, oz: z + 36, R: 6.4 });
  out += person(ctx, { cx: c.x - 16, cy: c.y + 10, z, s: 1.15, shirt: BA });
  return out;
}

function marketplaceProp(ctx, c) {
  // A market stall: a counter, four posts and a striped awning; software boxes sit on the counter.
  const z = c.z, x = c.x - 24, y = c.y - 18, w = 48, d = 30, ch = 12, top = z + 34;
  let out = "";
  // Back posts.
  for (const [px, py] of [[x + 1, y + 1], [x + w - 3, y + 1]]) out += roundedBox(ctx, { x: px, y: py, z, w: 2, d: 2, h: top - z, r: 0.5, material: "metal" });
  // Counter at the front half.
  const cy0 = y + d - 14;
  out += roundedBox(ctx, { x, y: cy0, z, w, d: 14, h: ch, r: 1.2, material: "stone" });
  out += onFace(ctx, "left", x, cy0 + 14, z + ch,
    `<rect x="0" y="0" width="${w}" height="3" ${ctx.paint({ fill: `${BA}-left` })}/>`);
  // Boxes on the counter: three packages in different colours.
  out += roundedBox(ctx, { x: x + 30, y: cy0 + 2, z: z + ch, w: 10, d: 10, h: 8, r: 1, material: "purple" });
  out += roundedBox(ctx, { x: x + 17, y: cy0 + 3, z: z + ch, w: 9, d: 9, h: 10, r: 1, material: "orange" });
  out += roundedBox(ctx, { x: x + 5, y: cy0 + 2, z: z + ch, w: 10, d: 10, h: 7, r: 1, material: BA });
  out += onFace(ctx, "top", x + 5, cy0 + 2, z + ch + 7, `<path d="M5 0V10" ${ctx.paint({ stroke: "ink", sw: 0.7, opacity: 0.55 })}/>`);
  // Front posts.
  for (const px of [x + 1, x + w - 3]) out += roundedBox(ctx, { x: px, y: y + d - 3, z: z + ch, w: 2, d: 2, h: top - z - ch, r: 0.5, material: "metal" });
  // The awning: a sloped roof falling toward the viewer, striped.
  const n = 8, sw = w / n, ya = y - 1, yb = y + d + 3, za = top + 6, zb = top;
  for (let k = 0; k < n; k++) {
    const x0 = x + k * sw, x1 = x0 + sw;
    const quad = [[x0, ya, za], [x1, ya, za], [x1, yb, zb], [x0, yb, zb]].map((p) => ctx.P(...p));
    out += `<path d="M${quad.map((p) => p.map(f2).join(" ")).join("L")}Z" ${ctx.paint({ fill: k % 2 ? "paperwhite-top" : `${BA}-top`, stroke: "ink", sw: 0.7 })}/>`;
  }
  // Scalloped valance along the front edge.
  let val = "";
  for (let k = 0; k < n; k++) val += `<path d="M${f2(k * sw)} 0h${f2(sw)}v2.4a${f2(sw / 2)} 2.6 0 0 1 ${f2(-sw)} 0Z" ${ctx.paint({ fill: k % 2 ? "paperwhite-left" : `${BA}-left`, stroke: "ink", sw: 0.6 })}/>`;
  out += onFace(ctx, "left", x, yb, zb, val);
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, prop, propH) => service({ id, group, name, desc, prop, propH });

export const awsAppFabric = svc("appfabric", "AWS AppFabric", "Tích hợp ứng dụng SaaS", appFabricProp, 18);
export const awsAppMonetization = svc("app-monetization", "AWS App Monetization", "Quản lý thương mại hóa ứng dụng", appMonetizationProp, 30);
export const amazonChimeSdk = svc("chime-sdk", "Amazon Chime SDK", "Tích hợp gọi thoại và video", chimeSdkProp, 32);
export const awsWickr = svc("wickr", "AWS Wickr", "Giao tiếp mã hóa đầu cuối", wickrProp, 36);
export const amazonWorkMail = svc("workmail", "Amazon WorkMail", "Email doanh nghiệp", workMailProp, 40);
export const awsSupplyChain = svc("supply-chain", "AWS Supply Chain", "Quản lý chuỗi cung ứng", supplyChainProp, 32);
export const amazonConnectDecisions = svc("connect-decisions", "Amazon Connect Decisions", "AI hỗ trợ quyết định chuỗi cung ứng", connectDecisionsProp, 41);
export const amazonConnectTalent = svc("connect-talent", "Amazon Connect Talent", "AI hỗ trợ tuyển dụng", connectTalentProp, 43);
export const awsMarketplace = svc("marketplace", "AWS Marketplace", "Chợ phần mềm cloud", marketplaceProp, 40);

/** Group 20, catalog order. */
export const BUSINESS_APPS_SERVICES = Object.freeze([
  awsAppFabric, awsAppMonetization, amazonChimeSdk, awsWickr, amazonWorkMail,
  awsSupplyChain, amazonConnectDecisions, amazonConnectTalent, awsMarketplace,
]);
