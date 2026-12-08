/**
 * Group 10 · Security, Identity & Access Management – Bảo mật và danh tính
 * (29 items).
 *
 * Built after the Compute template (`compute.js`):
 *   1. one `service()` per catalog item, each with its own prop drawing
 *   2. `reference()` for a service drawn in an earlier group (none here: no
 *      item of this group is listed in groups 1–9)
 *   3. the group list `SECURITY_SERVICES`, in catalog order
 * Motifs: an ID card with a portrait is an identity (the IAM family); a
 * shield in the group colour is protection (GuardDuty, Security Hub,
 * Shield…); a brick wall is a firewall; a padlock is a secret; red cubes are
 * threats or bad traffic.
 * Props draw around c = the centre of the footprint; keep them inside ±28.
 */

import { roundedBox, cylinder, sphere, onFace } from "../../core/shapes.js";
import { service } from "./service.js";
import { server, slab, building, crate, ghostBox } from "./props.js";

const group = "security";
const DEG = Math.PI / 180;
const f2 = (n) => n.toFixed(2);
/** The group colour, used for shields and ID card headers. */
const SEC = "aws-security";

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

/** A line on the ground (or any level z), in world points relative to (cx, cy). */
function groundLine(ctx, cx, cy, z, d, { color = "ink", sw = 1.4, dash, opacity } = {}) {
  return onFace(ctx, "top", cx, cy, z, `<path d="${d}" ${ctx.paint({ stroke: color, sw, dash, opacity })}/>`);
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

/** A dashed link between two world points. */
const link = (ctx, a, b) => line3(ctx, a, b, { sw: 1.2, dash: "2.5 2", opacity: 0.8 });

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

/** A cross at local (u, v), size s. */
const cross = (ctx, u, v, s = 1, color = "red-left", sw = 1.6) =>
  `<path d="M${f2(u - 2.4 * s)} ${f2(v - 2.4 * s)}L${f2(u + 2.4 * s)} ${f2(v + 2.4 * s)}M${f2(u + 2.4 * s)} ${f2(v - 2.4 * s)}L${f2(u - 2.4 * s)} ${f2(v + 2.4 * s)}" ${ctx.paint({ stroke: color, sw })}/>`;

/** A small portrait (head and shoulders) at local (u, v), the head centre. */
const portrait = (ctx, u, v, s = 1, shirt = "blue-left") =>
  `<path d="M${f2(u - 4 * s)} ${f2(v + 7 * s)}a${f2(4 * s)} ${f2(4 * s)} 0 0 1 ${f2(8 * s)} 0Z" ${ctx.paint({ fill: shirt, stroke: "ink", sw: 0.6 })}/>` +
  `<circle cx="${f2(u)}" cy="${f2(v)}" r="${f2(2.4 * s)}" ${ctx.paint({ fill: "skin-top", stroke: "ink", sw: 0.6 })}/>`;

/**
 * An ID card standing on a foot: a header stripe in the group colour, a
 * portrait and text lines. (x, y) is its back left corner on the ground.
 */
function idCard(ctx, { x, y, z, w = 28, h = 20, stripe = `${SEC}-top`, shirt = "blue-left", mark }) {
  let out = foot(ctx, { x: x + 2, y: y + 0.8, w: w - 4, z });
  out += panel(ctx, {
    x, y, z: z + 3, w, h, t: 1.6, material: "paperwhite",
    draw: (W, H) => {
      let f = `<rect x="0.6" y="0.6" width="${f2(W - 1.2)}" height="${f2(H * 0.22)}" ${ctx.paint({ fill: stripe })}/>`;
      const pw = W * 0.34, pv = H * 0.3;
      f += `<rect x="2" y="${f2(pv)}" width="${f2(pw)}" height="${f2(H - pv - 2)}" rx="0.8" ${ctx.paint({ fill: "stone-left", stroke: "ink", sw: 0.5 })}/>`;
      f += portrait(ctx, 2 + pw / 2, pv + (H - pv - 2) * 0.38, (H - pv) / 14, shirt);
      f += textLines(ctx, pw + 5, pv + 2.5, W - pw - 8, 3, 3.6);
      if (mark) f += mark(W, H);
      return f;
    },
  });
  return out;
}

/** Height of an ID card of height h on its foot. */
const cardH = (h = 20) => h + 3;

/** A person: a body and a head, 22·s tall. */
function person(ctx, { cx, cy, z, s = 1, shirt = "purple" }) {
  return cylinder(ctx, { cx, cy, z, r: 5 * s, h: 13 * s, material: shirt }) +
    sphere(ctx, { cx, cy, cz: z + 13 * s + 4.5 * s, r: 4.5 * s, fill: "skin-top" });
}

/** Outline of a shield, 18·s wide and 22·s tall, (ox, oz) its bottom tip. */
const shieldPts = (ox, oz, s) =>
  [[0, 0], [9, 7], [9, 15], [6, 19], [0, 22], [-6, 19], [-9, 15], [-9, 7]].map(([u, v]) => [ox + u * s, oz + v * s]);

/**
 * A shield standing in the x–z plane, (ox, oz) its bottom tip.
 * `draw(W, H)` adds a mark on its face (local units, W × H box).
 */
function shield(ctx, { ox, y, oz, s = 1, t = 3, material = SEC, draw }) {
  let out = slab(ctx, { y, t, material, pts: shieldPts(ox, oz, s) });
  const W = 18 * s, H = 22 * s;
  const inner = shieldPts(W / 2, 0, s * 0.78).map(([u, v]) => [u, H - v - 2.4 * s]);
  let f = `<path d="M${inner.map(([u, v]) => `${f2(u)} ${f2(v)}`).join("L")}Z" ${ctx.paint({ stroke: "ink", sw: 0.7, opacity: 0.45 })}/>`;
  if (draw) f += draw(W, H);
  out += onFace(ctx, "left", ox - 9 * s, y + t, oz + H, f);
  return out;
}

/** An eye at local (u, v), half-width a. */
const eye = (ctx, u, v, a) =>
  `<path d="M${f2(u - a)} ${f2(v)}Q${f2(u)} ${f2(v - a * 0.75)} ${f2(u + a)} ${f2(v)}Q${f2(u)} ${f2(v + a * 0.75)} ${f2(u - a)} ${f2(v)}Z" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.8 })}/>` +
  `<circle cx="${f2(u)}" cy="${f2(v)}" r="${f2(a * 0.34)}" ${ctx.paint({ fill: "teal-left", stroke: "ink", sw: 0.6 })}/>` +
  `<circle cx="${f2(u)}" cy="${f2(v)}" r="${f2(a * 0.14)}" ${ctx.paint({ fill: "ink" })}/>`;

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

/** Bricks drawn on a w × h face. */
function bricks(ctx, w, h, rowH = 4, brickW = 8) {
  let f = "";
  for (let r = 1; r * rowH < h; r++) f += `<path d="M0 ${f2(r * rowH)}H${f2(w)}" ${ctx.paint({ stroke: "ink", sw: 0.6, opacity: 0.5 })}/>`;
  for (let r = 0; r * rowH < h; r++) {
    const off = r % 2 ? brickW / 2 : 0, v0 = r * rowH, v1 = Math.min(h, v0 + rowH);
    for (let u = off + brickW; u < w - 1; u += brickW) f += `<path d="M${f2(u)} ${f2(v0)}V${f2(v1)}" ${ctx.paint({ stroke: "ink", sw: 0.6, opacity: 0.5 })}/>`;
  }
  return f;
}

/** A brick wall running along x: d deep, h tall. */
function brickWall(ctx, { x, y, z, w, d = 5, h, material = "red" }) {
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 0.8, material });
  out += onFace(ctx, "left", x, y + d, z + h, bricks(ctx, w, h));
  out += onFace(ctx, "right", x + w, y + d, z + h, bricks(ctx, d, h, 4, 5));
  return out;
}

/** A flame standing in the x–z plane, (ox, oz) the middle of its base. */
function flame(ctx, { ox, y, oz, s = 1 }) {
  const outer = [[-6, 0], [6, 0], [7, 5], [4, 10], [5, 15], [1, 12], [0, 18], [-3, 11], [-5, 13], [-7, 6]];
  const inner = [[-3, 0.5], [3, 0.5], [3.5, 4], [1, 8], [0, 11], [-2, 6], [-3.5, 4]];
  return slab(ctx, { y, t: 1.6, material: "orange", pts: outer.map(([u, v]) => [ox + u * s, oz + v * s]) }) +
    slab(ctx, { y: y + 1.6, t: 0.6, material: "yellow", pts: inner.map(([u, v]) => [ox + u * s, oz + v * s]) });
}

/** A magnifying glass standing in the x–z plane: (ox, oz) is the centre of the lens. */
function magnifier(ctx, { ox, y, oz, r, L, rim = "metal", handle = "charcoal-top", draw }) {
  const a = Math.SQRT1_2;
  let out = rod(ctx, [ox + r * a, y + 1.2, oz - r * a], [ox + r * a + L, y + 1.2, oz - r * a - L], handle, 3);
  out += slab(ctx, { y, t: 2.5, material: rim, pts: circle(ox, oz, r), smooth: true });
  let f = `<circle cx="${r}" cy="${r}" r="${f2(r * 0.76)}" ${ctx.paint({ fill: "blue-top", stroke: "ink", sw: 0.8, opacity: 0.9 })}/>`;
  if (draw) f += draw(r);
  f += `<path d="M${f2(r * 0.5)} ${f2(r * 0.75)}A${f2(r * 0.5)} ${f2(r * 0.5)} 0 0 1 ${f2(r * 0.85)} ${f2(r * 0.45)}" ${ctx.paint({ stroke: "#ffffff", sw: 1.3, opacity: 0.7 })}/>`;
  out += onFace(ctx, "left", ox - r, y + 2.5, oz + r, f);
  return out;
}

/** A cloud standing in the x–z plane, (ox, oz) the middle of its flat base. */
function cloud(ctx, { ox, y, oz, s = 1, t = 4, material = "blue" }) {
  const P = [[-14, 0], [14, 0]]
    .concat(ring(14, 6, 6, -90, 90, 8).slice(1))
    .concat(ring(5, 11, 8, 10, 150, 10))
    .concat(ring(-8, 9, 7, 40, 200, 10))
    .concat(ring(-14, 5, 5, 140, 270, 6));
  return slab(ctx, { y, t, material, smooth: true, pts: P.map(([u, v]) => [ox + u * s, oz + v * s]) });
}

/** A threat: a small red cube. */
const threat = (ctx, x, y, z, s = 6) => roundedBox(ctx, { x, y, z, w: s, d: s, h: s, r: 1, material: "red" });

/** A ground arrow ring around (cx, cy): two arcs, each with a head. */
function loopArrows(ctx, cx, cy, z, r, color = `${SEC}-left`) {
  let d = "";
  for (const [a0, a1] of [[200, 330], [20, 150]]) {
    const p = ring(0, 0, r, a0, a1, 12);
    d += "M" + p.map(([u, v]) => `${f2(u)} ${f2(v)}`).join("L");
    const [e, q] = [p[p.length - 1], p[p.length - 2]];
    const len = Math.hypot(e[0] - q[0], e[1] - q[1]), ux = (e[0] - q[0]) / len, uy = (e[1] - q[1]) / len;
    d += `M${f2(e[0] - ux * 4 - uy * 3)} ${f2(e[1] - uy * 4 + ux * 3)}L${f2(e[0])} ${f2(e[1])}L${f2(e[0] - ux * 4 + uy * 3)} ${f2(e[1] - uy * 4 - ux * 3)}`;
  }
  return groundLine(ctx, cx, cy, z, d, { sw: 3.4 }) + groundLine(ctx, cx, cy, z, d, { color, sw: 2 });
}

/**
 * A robot: the shape of an AI agent. (x, y, z) is the back corner of its
 * head's footprint; the face looks toward +y.
 */
function robot(ctx, { x, y, z, s = 1, body = "metal", head = SEC }) {
  const hw = 14 * s, hd = 11 * s, hh = 11 * s, bw = 10 * s, bd = 8 * s, bh = 9 * s;
  let out = roundedBox(ctx, { x: x + (hw - bw) / 2, y: y + (hd - bd) / 2, z, w: bw, d: bd, h: bh, r: 2 * s, material: body });
  const Z = z + bh;
  out += roundedBox(ctx, { x, y, z: Z, w: hw, d: hd, h: hh, r: 3 * s, material: head });
  const e = (u) => `<circle cx="${f2(u)}" cy="${f2(hh * 0.42)}" r="${f2(1.9 * s)}" ${ctx.paint({ fill: "teal-top", stroke: "ink", sw: 0.7 })}/>`;
  out += onFace(ctx, "left", x, y + hd, Z + hh, e(hw * 0.3) + e(hw * 0.7) +
    `<path d="M${f2(hw * 0.36)} ${f2(hh * 0.74)}h${f2(hw * 0.28)}" ${ctx.paint({ stroke: "ink", sw: 1 })}/>`);
  const top = [x + hw / 2, y + hd / 2, Z + hh];
  out += line3(ctx, top, [top[0], top[1], top[2] + 5 * s], { sw: 1.2 });
  out += sphere(ctx, { cx: top[0], cy: top[1], cz: top[2] + 6.4 * s, r: 1.6 * s, fill: "red-top" });
  return out;
}

/** A small window tile on a stand: an app. */
function appTile(ctx, { x, y, z, material = "blue" }) {
  let out = roundedBox(ctx, { x, y, z, w: 12, d: 8, h: 12, r: 1.5, material });
  out += onFace(ctx, "left", x, y + 8, z + 12,
    `<rect x="2" y="2" width="8" height="8" rx="0.8" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.6 })}/>` +
    `<path d="M2 4.5h8" ${ctx.paint({ stroke: "ink", sw: 0.6 })}/>`);
  return out;
}

/* ---------- props ---------- */

function iamProp(ctx, c) {
  // An ID card with a portrait and a person beside it: who someone is and what they may do.
  const z = c.z;
  let out = idCard(ctx, { x: c.x - 24, y: c.y - 8, z, w: 32, h: 22, mark: (W, H) => tick(ctx, W - 5, H - 4, 0.8) });
  out += person(ctx, { cx: c.x + 20, cy: c.y + 2, z, shirt: SEC });
  return out;
}

function identityCenterProp(ctx, c) {
  // One ID card with dashed links to three apps: one sign-in for many apps (SSO).
  const z = c.z, from = [c.x - 12, c.y - 16, z + 16];
  let out = idCard(ctx, { x: c.x - 26, y: c.y - 20, z, w: 26, h: 18 });
  const apps = [[c.x + 12, c.y - 20, "blue"], [c.x + 14, c.y + 2, "green"], [c.x - 10, c.y + 14, "orange"]];
  for (const [ax, ay] of apps) out += link(ctx, from, [ax + 6, ay + 4, z + 12]);
  for (const [ax, ay, m] of apps) out += appTile(ctx, { x: ax, y: ay, z, material: m });
  return out;
}

function accessAnalyzerProp(ctx, c) {
  // An ID card looked at through a magnifier, a check in the lens: who can reach what.
  const z = c.z;
  let out = idCard(ctx, { x: c.x - 26, y: c.y - 16, z, w: 30, h: 22, shirt: "green-left" });
  out += magnifier(ctx, { ox: c.x + 8, y: c.y + 8, oz: z + 20, r: 10, L: 10, draw: (r) => tick(ctx, r, r, 1.1, "green-left", 2) });
  return out;
}

function rolesAnywhereProp(ctx, c) {
  // A building outside the cloud gets an ID card that the cloud accepts: identity for outside workloads.
  const z = c.z;
  let out = roundedBox(ctx, { x: c.x + 14, y: c.y - 16, z, w: 4, d: 4, h: 12, r: 1, material: "metal" });
  out += cloud(ctx, { ox: c.x + 16, y: c.y - 18, oz: z + 12, s: 0.8, material: "blue" });
  out += link(ctx, [c.x - 18, c.y + 14, z + 22], [c.x + 10, c.y - 14, z + 20]);
  out += idCard(ctx, { x: c.x - 6, y: c.y - 6, z, w: 18, h: 13, shirt: "orange-left" });
  out += building(ctx, { x: c.x - 28, y: c.y + 6, z, w: 18, d: 16, h: 14, wall: "stone", roof: "red" });
  return out;
}

function stsProp(ctx, c) {
  // An ID card with an hourglass in front: credentials that last a short time.
  const z = c.z;
  let out = idCard(ctx, { x: c.x - 26, y: c.y - 14, z, w: 30, h: 20, stripe: "orange-top" });
  const hx = c.x + 18, hy = c.y - 2;
  out += cylinder(ctx, { cx: hx, cy: hy, z, r: 7, h: 2.5, material: "charcoal" });
  for (const u of [-5, 5]) out += roundedBox(ctx, { x: hx + u - 0.8, y: hy - 0.8, z: z + 2.5, w: 1.6, d: 1.6, h: 20, r: 0.6, material: "metal" });
  const glass = [[-5, 0], [5, 0], [0.9, 10], [5, 20], [-5, 20], [-0.9, 10]].map(([u, v]) => [hx + u, z + 2.5 + v]);
  out += slab(ctx, { y: hy - 1, t: 2, material: "blue", pts: glass });
  out += onFace(ctx, "left", hx - 5, hy + 1, z + 22.5,
    `<path d="M2.4 4L7.6 4L5 9Z" ${ctx.paint({ fill: "yellow-top", stroke: "ink", sw: 0.5 })}/>` +
    `<path d="M1.6 19.5L8.4 19.5L5 15.5Z" ${ctx.paint({ fill: "yellow-top", stroke: "ink", sw: 0.5 })}/>` +
    `<path d="M5 10V15" ${ctx.paint({ stroke: "yellow-left", sw: 0.8, dash: "1 1" })}/>`);
  out += cylinder(ctx, { cx: hx, cy: hy, z: z + 22.5, r: 7, h: 2.5, material: "charcoal" });
  return out;
}

function cognitoProp(ctx, c) {
  // A phone shows a sign-in with a portrait and a check; its user stands beside it.
  const z = c.z;
  let out = foot(ctx, { x: c.x - 4, y: c.y - 5, w: 22, z });
  out += panel(ctx, {
    x: c.x - 4, y: c.y - 6, z: z + 3, w: 22, h: 34, t: 3, material: "charcoal",
    draw: (W, H) => {
      let f = `<rect x="2" y="3" width="${W - 4}" height="${H - 7}" rx="1.2" ${ctx.paint({ fill: "blue-top", stroke: "ink", sw: 0.6 })}/>`;
      f += `<circle cx="${W / 2}" cy="${f2(H * 0.3)}" r="5.5" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.6 })}/>`;
      f += portrait(ctx, W / 2, H * 0.27, 0.7, `${SEC}-left`);
      f += `<rect x="4" y="${f2(H * 0.52)}" width="${W - 8}" height="3.4" rx="1" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.5 })}/>`;
      f += `<rect x="4" y="${f2(H * 0.52 + 5)}" width="${W - 8}" height="3.4" rx="1" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.5 })}/>`;
      f += `<circle cx="${W / 2}" cy="${f2(H * 0.83)}" r="3" ${ctx.paint({ fill: "green-top", stroke: "ink", sw: 0.5 })}/>`;
      f += tick(ctx, W / 2, H * 0.83, 0.55, "#ffffff", 1);
      return f;
    },
  });
  out += person(ctx, { cx: c.x - 18, cy: c.y + 14, z, shirt: "orange" });
  return out;
}

function directoryServiceProp(ctx, c) {
  // A card cabinet: drawers in front, people cards filed on top. A directory of users.
  const z = c.z, x = c.x - 22, y = c.y - 14, w = 34, d = 24, h = 20;
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 1.5, material: "blue" });
  let front = "";
  for (const v of [2.5, 11]) {
    front += `<rect x="3" y="${v}" width="${w - 6}" height="7" rx="1" ${ctx.paint({ fill: "blue-left", stroke: "ink", sw: 0.7 })}/>`;
    front += `<rect x="${w / 2 - 4}" y="${v + 2.6}" width="8" height="1.8" rx="0.9" ${ctx.paint({ fill: "metal-top", stroke: "ink", sw: 0.5 })}/>`;
  }
  out += onFace(ctx, "left", x, y + d, z + h, front);
  const shirts = ["green-left", "orange-left", `${SEC}-left`, "purple-left"];
  shirts.forEach((sh, k) => {
    out += panel(ctx, {
      x: x + 4, y: y + 3 + k * 5, z: z + h, w: w - 8, h: 12 - k, t: 1,
      draw: (W, H) => portrait(ctx, 6, H * 0.4, 0.55, sh) + textLines(ctx, 11, 3, W - 14, 2, 3),
    });
  });
  return out;
}

function cloudDirectoryProp(ctx, c) {
  // A tree: one root, two branches, four leaves, joined by rods. Data kept in a hierarchy.
  const z = c.z;
  const root = [c.x - 6, c.y - 16, 30], br = [[c.x - 20, c.y + 2, 16], [c.x + 10, c.y - 6, 16]];
  const leaves = [[c.x - 24, c.y + 20, 0, 0], [c.x - 8, c.y + 16, 0, 0], [c.x + 8, c.y + 10, 0, 1], [c.x + 22, c.y + 4, 0, 1]];
  const node = (x, y, zz, s, m) => roundedBox(ctx, { x: x - s / 2, y: y - s / 2, z: zz, w: s, d: s, h: s * 0.8, r: 1.4, material: m });
  let out = cylinder(ctx, { cx: root[0], cy: root[1], z, r: 1.4, h: root[2], material: "metal" });
  out += node(root[0], root[1], z + root[2], 10, SEC);
  for (const [bx, by, bz] of br) {
    out += rod(ctx, [root[0], root[1], z + root[2]], [bx, by, z + bz + 6.4]);
    out += cylinder(ctx, { cx: bx, cy: by, z, r: 1.4, h: bz, material: "metal" });
  }
  out += node(br[1][0], br[1][1], z + br[1][2], 8, "teal");
  out += node(br[0][0], br[0][1], z + br[0][2], 8, "teal");
  for (const [lx, ly, , b] of leaves) out += rod(ctx, [br[b][0], br[b][1], z + br[b][2]], [lx, ly, z + 5]);
  for (const [lx, ly] of leaves.slice().sort((a, b) => a[0] + a[1] - b[0] - b[1])) out += node(lx, ly, z, 7, "paperwhite");
  return out;
}

function ramProp(ctx, c) {
  // A crate in one account is shared to another account: a solid crate on the left, its dashed copy on the right.
  const z = c.z;
  let out = roundedBox(ctx, { x: c.x + 6, y: c.y - 28, z, w: 22, d: 22, h: 2, r: 2, material: "purple" });
  out += ghostBox(ctx, { x: c.x + 10, y: c.y - 24, z: z + 2, w: 14, d: 14, h: 14, material: "yellow" });
  out += groundLine(ctx, c.x, c.y, z, "M-8 8L4 -4M-1 -4.5L4 -4L3.5 1", { color: `${SEC}-left`, sw: 2.2 });
  out += roundedBox(ctx, { x: c.x - 28, y: c.y + 6, z, w: 22, d: 22, h: 2, r: 2, material: "green" });
  out += crate(ctx, { x: c.x - 24, y: c.y + 10, z: z + 2, s: 14, material: "yellow" });
  return out;
}

function verifiedPermissionsProp(ctx, c) {
  // A policy checklist, allowed rows ticked and one row crossed, beside the user it decides for.
  const z = c.z;
  let out = foot(ctx, { x: c.x - 22, y: c.y - 9, w: 30, z });
  out += panel(ctx, {
    x: c.x - 24, y: c.y - 10, z: z + 3, w: 34, h: 32, t: 2, material: "paperwhite",
    draw: (W, H) => {
      let f = `<rect x="0.6" y="0.6" width="${W - 1.2}" height="5" ${ctx.paint({ fill: `${SEC}-top` })}/>`;
      [true, true, false, true].forEach((ok, r) => {
        const v = 10 + r * 5.6;
        f += `<rect x="3" y="${f2(v - 2.2)}" width="4.4" height="4.4" rx="0.6" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.5 })}/>`;
        f += ok ? tick(ctx, 5.2, v, 0.5, "green-left", 1.2) : cross(ctx, 5.2, v, 0.6, "red-left", 1.2);
        f += `<path d="M10 ${f2(v)}h${W - 14 - (r % 2) * 4}" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.45 })}/>`;
      });
      return f;
    },
  });
  out += person(ctx, { cx: c.x + 18, cy: c.y + 14, z, shirt: "teal" });
  return out;
}

function secretsManagerProp(ctx, c) {
  // A big padlock in a ring of turning arrows: secrets kept locked and rotated.
  const z = c.z;
  let out = loopArrows(ctx, c.x, c.y, z, 24);
  out += padlock(ctx, { x: c.x - 13, y: c.y - 4, z, s: 1.85, material: SEC });
  return out;
}

function guardDutyProp(ctx, c) {
  // A shield with an open eye, watching; a red threat cube caught in front.
  const z = c.z;
  let out = roundedBox(ctx, { x: c.x - 12, y: c.y - 8, z, w: 24, d: 10, h: 3, r: 1.5, material: "charcoal" });
  out += shield(ctx, { ox: c.x, y: c.y - 5, oz: z + 3, s: 1.5, draw: (W, H) => eye(ctx, W / 2, H * 0.42, 8) });
  out += groundLine(ctx, c.x - 14, c.y + 16, z, "M-6 -6A9 9 0 0 1 6 -6M-10 -10A14 14 0 0 1 10 -10", { color: "red-left", sw: 1.2, opacity: 0.7 });
  out += threat(ctx, c.x - 17, c.y + 13, z, 7);
  return out;
}

function inspectorProp(ctx, c) {
  // A server with a red bug in front of it, seen through a magnifier: scanning for vulnerabilities.
  const z = c.z;
  let out = server(ctx, { x: c.x - 26, y: c.y - 24, z, w: 16, d: 16, h: 30, bays: 3 });
  // The bug: a red shell with spots, a dark head, legs on the ground.
  const bx = c.x - 6, by = c.y + 12;
  out += groundLine(ctx, bx, by, z, "M-7 -5L7 5M-7 5L7 -5M-8 0H8", { sw: 1.2 });
  out += sphere(ctx, { cx: bx + 4, cy: by - 4, cz: z + 3, r: 3, fill: "charcoal-top", shine: false });
  out += sphere(ctx, { cx: bx, cy: by, cz: z + 4, r: 5.6, fill: "red-top" });
  const [sx, sy] = ctx.P(bx, by, z + 4);
  out += `<circle cx="${f2(sx - 2)}" cy="${f2(sy - 1)}" r="1.1" ${ctx.paint({ fill: "ink" })}/><circle cx="${f2(sx + 2.2)}" cy="${f2(sy + 1.4)}" r="1.1" ${ctx.paint({ fill: "ink" })}/>`;
  out += magnifier(ctx, { ox: c.x + 10, y: c.y + 2, oz: z + 22, r: 10, L: 10, draw: (r) => cross(ctx, r, r, 1, "red-left", 2) });
  return out;
}

function detectiveProp(ctx, c) {
  // An evidence board: pinned notes joined by red strings, footprints leading to it.
  const z = c.z, x = c.x - 22, y = c.y - 14, w = 38, h = 28;
  let out = roundedBox(ctx, { x: x + 3, y: y - 1, z, w: 2.5, d: 2.5, h: 8, r: 0.6, material: "charcoal" });
  out += roundedBox(ctx, { x: x + w - 5.5, y: y - 1, z, w: 2.5, d: 2.5, h: 8, r: 0.6, material: "charcoal" });
  out += panel(ctx, {
    x, y, z: z + 8, w, h, t: 2, material: "orange",
    draw: (W, H) => {
      const pins = [[7, 7, "paperwhite-top"], [26, 6, "blue-top"], [16, 17, "paperwhite-top"], [31, 20, "green-top"], [6, 21, "yellow-top"]];
      let f = `<path d="M7 7L26 6L16 17L31 20M16 17L6 21M7 7L16 17" ${ctx.paint({ stroke: "red-left", sw: 0.9 })}/>`;
      for (const [u, v, m] of pins) {
        f += `<rect x="${u - 3.5}" y="${v - 3}" width="7" height="6" rx="0.5" ${ctx.paint({ fill: m, stroke: "ink", sw: 0.5 })}/>`;
        f += `<circle cx="${u}" cy="${v - 2.4}" r="1" ${ctx.paint({ fill: "red-top", stroke: "ink", sw: 0.4 })}/>`;
      }
      return f;
    },
  });
  // Footprints on the ground in front.
  const steps = [[-10, 20], [-4, 16], [2, 21], [8, 16], [14, 21]];
  let d = "";
  for (const [u, v] of steps) d += `M${u} ${v}m-1.4 0a1.4 2.2 -30 1 0 2.8 0a1.4 2.2 -30 1 0 -2.8 0`;
  out += onFace(ctx, "top", c.x, c.y, z, `<path d="${d}" ${ctx.paint({ fill: "charcoal-top", opacity: 0.6 })}/>`);
  return out;
}

function macieProp(ctx, c) {
  // Documents in a row; the sensitive one has a red band and a red flag: finding sensitive data.
  const z = c.z;
  const docs = [[c.x - 26, c.y - 20, "paperwhite", false], [c.x - 16, c.y - 8, "paperwhite", true], [c.x - 6, c.y + 4, "paperwhite", false]];
  let out = "";
  for (const [x, y, m, hot] of docs) {
    out += foot(ctx, { x: x + 2, y: y + 0.8, w: 16, z });
    out += panel(ctx, {
      x, y, z: z + 3, w: 20, h: 24, t: 1.4, material: m,
      draw: (W, H) => {
        let f = textLines(ctx, 3, 5, W - 6, 4, 4);
        if (hot) f += `<rect x="2.5" y="${f2(H - 8)}" width="${W - 5}" height="4.5" rx="0.6" ${ctx.paint({ fill: "red-top", stroke: "ink", sw: 0.5, opacity: 0.85 })}/>`;
        return f;
      },
    });
    if (hot) {
      out += line3(ctx, [x + 17, y + 1, z + 27], [x + 17, y + 1, z + 40], { sw: 1.4 });
      out += slab(ctx, { y: y + 0.6, t: 1, material: "red", pts: [[x + 17, z + 40], [x + 27, z + 36.5], [x + 17, z + 33]] });
    }
  }
  return out;
}

function securityHubProp(ctx, c) {
  // A shield on a round pedestal, three sensors around it reporting by dashed links: one place for findings.
  const z = c.z, top = [c.x, c.y - 4, z + 22];
  const sensors = [[c.x - 22, c.y + 12, "teal"], [c.x + 20, c.y - 16, "orange"], [c.x + 14, c.y + 18, "purple"]];
  let out = cylinder(ctx, { cx: c.x, cy: c.y - 4, z, r: 12, h: 4, material: "charcoal" });
  for (const [sx, sy] of sensors) out += link(ctx, top, [sx, sy, z + 12]);
  out += shield(ctx, { ox: c.x, y: c.y - 6, oz: z + 4, s: 1.4, draw: (W, H) => tick(ctx, W / 2, H * 0.42, 1.4, "green-left", 2.4) });
  for (const [sx, sy, m] of sensors.slice().sort((a, b) => a[0] + a[1] - b[0] - b[1])) {
    out += cylinder(ctx, { cx: sx, cy: sy, z, r: 4, h: 3, material: "charcoal" });
    out += cylinder(ctx, { cx: sx, cy: sy, z: z + 3, r: 1.2, h: 6, material: "metal" });
    out += sphere(ctx, { cx: sx, cy: sy, cz: z + 11, r: 3, fill: `${m}-top` });
  }
  return out;
}

function hubCspmProp(ctx, c) {
  // A gauge, red to green with its needle in the green, in front of a cloud: how safe the cloud setup is.
  const z = c.z;
  let out = roundedBox(ctx, { x: c.x + 12, y: c.y - 20, z, w: 4, d: 4, h: 12, r: 1, material: "metal" });
  out += cloud(ctx, { ox: c.x + 12, y: c.y - 22, oz: z + 12, s: 0.9, material: "blue" });
  const gx = c.x - 8, gy = c.y + 8, R = 16, gz = z + 4;
  out += roundedBox(ctx, { x: gx - 12, y: gy - 3, z, w: 24, d: 8, h: 4, r: 1.2, material: "charcoal" });
  const half = ring(gx, gz, R, 0, 180, 18);
  out += slab(ctx, { y: gy, t: 3, material: "paperwhite", pts: half });
  const arc = (a0, a1, col) => {
    const p = ring(R, R, R - 4, 180 - a0, 180 - a1, 8).map(([u, v]) => `${f2(u)} ${f2(2 * R - v)}`);
    return `<path d="M${p.join("L")}" ${ctx.paint({ stroke: col, sw: 4 })}/>`;
  };
  const na = 150 * DEG;
  out += onFace(ctx, "left", gx - R, gy + 3, gz + R,
    arc(0, 60, "red-top") + arc(60, 120, "yellow-top") + arc(120, 180, "green-top") +
    `<path d="M${R} ${R}L${f2(R - (R - 5) * Math.cos(na))} ${f2(R - (R - 5) * Math.sin(na))}" ${ctx.paint({ stroke: "ink", sw: 1.6 })}/>` +
    `<circle cx="${R}" cy="${R}" r="1.8" ${ctx.paint({ fill: "charcoal-top" })}/>`);
  return out;
}

function securityLakeProp(ctx, c) {
  // A lake ringed by stones with a shield standing on its shore: security data kept in one lake.
  const z = c.z;
  let out = cylinder(ctx, { cx: c.x, cy: c.y + 2, z, r: 25, h: 3, material: "stone" });
  out += onFace(ctx, "top", c.x, c.y + 2, z + 3,
    `<ellipse rx="20" ry="20" ${ctx.paint({ fill: "blue-top", stroke: "ink", sw: 0.7 })}/>` +
    `<path d="M-8 8q4 -3 8 0t8 0M-2 14q4 -3 8 0t8 0" ${ctx.paint({ stroke: "paperwhite-top", sw: 1, opacity: 0.8 })}/>`);
  for (const [dx, dy, m] of [[-12, 4, "orange"], [6, 10, "teal"]]) {
    out += roundedBox(ctx, { x: c.x + dx - 3, y: c.y + dy - 3, z: z + 3, w: 6, d: 6, h: 4, r: 1, material: m });
  }
  out += shield(ctx, { ox: c.x + 2, y: c.y - 12, oz: z + 3, s: 1.3, draw: (W, H) => `<path d="M${W * 0.25} ${H * 0.45}q${W * 0.125} -3 ${W * 0.25} 0t${W * 0.25} 0" ${ctx.paint({ stroke: "blue-left", sw: 1.6 })}/>` });
  return out;
}

function incidentResponseProp(ctx, c) {
  // A flashing red siren and a first-aid kit ready: responding to a security incident.
  const z = c.z, sx = c.x - 8, sy = c.y - 10;
  let out = cylinder(ctx, { cx: sx, cy: sy, z, r: 9, h: 4, material: "charcoal" });
  out += cylinder(ctx, { cx: sx, cy: sy, z: z + 4, r: 7, h: 9, material: "red" });
  out += sphere(ctx, { cx: sx, cy: sy, cz: z + 15, r: 6, fill: "red-top" });
  const [px, py] = ctx.P(sx, sy, z + 15);
  for (const a of [200, 235, 270, 305, 340]) {
    const ca = Math.cos(a * DEG), sa = Math.sin(a * DEG);
    out += `<path d="M${f2(px + ca * 11)} ${f2(py + sa * 11)}L${f2(px + ca * 17)} ${f2(py + sa * 17)}" ${ctx.paint({ stroke: `${SEC}-left`, sw: 2 })}/>`;
  }
  // The kit: a white case with a red cross and a handle.
  const kx = c.x + 2, ky = c.y + 8, kw = 22, kd = 12, kh = 14;
  out += rod(ctx, [kx + 6, ky + kd / 2, z + kh], [kx + 6, ky + kd / 2, z + kh + 4], "charcoal-top", 1.6);
  out += rod(ctx, [kx + kw - 6, ky + kd / 2, z + kh], [kx + kw - 6, ky + kd / 2, z + kh + 4], "charcoal-top", 1.6);
  out += rod(ctx, [kx + 6, ky + kd / 2, z + kh + 4], [kx + kw - 6, ky + kd / 2, z + kh + 4], "charcoal-top", 1.6);
  out += roundedBox(ctx, { x: kx, y: ky, z, w: kw, d: kd, h: kh, r: 2, material: "paperwhite" });
  out += onFace(ctx, "left", kx, ky + kd, z + kh,
    `<path d="M${kw / 2 - 1.8} 3h3.6v3.2h3.2v3.6h-3.2v3.2h-3.6v-3.2h-3.2v-3.6h3.2Z" ${ctx.paint({ fill: "red-top", stroke: "ink", sw: 0.5 })}/>`);
  return out;
}

function firewallManagerProp(ctx, c) {
  // A console sets the rules for three small brick walls at once: firewalls managed in one place.
  const z = c.z;
  let out = foot(ctx, { x: c.x - 26, y: c.y - 17, w: 20, z });
  out += panel(ctx, {
    x: c.x - 28, y: c.y - 18, z: z + 3, w: 24, h: 18, t: 2, material: "charcoal",
    draw: (W, H) => `<rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="1" ${ctx.paint({ fill: "teal-top", stroke: "ink", sw: 0.6 })}/>` +
      [0, 1, 2].map((r) => `<rect x="4" y="${4.5 + r * 4}" width="3" height="2.4" ${ctx.paint({ fill: "red-top", stroke: "ink", sw: 0.4 })}/><path d="M9 ${f2(5.7 + r * 4)}h${W - 14}" ${ctx.paint({ stroke: "paperwhite-top", sw: 0.9 })}/>`).join(""),
  });
  const from = [c.x - 16, c.y - 16, z + 21];
  const walls = [[c.x + 4, c.y - 22], [c.x + 8, c.y - 2], [c.x - 14, c.y + 16]];
  for (const [wx, wy] of walls) out += link(ctx, from, [wx + 8, wy + 2, z + 10]);
  for (const [wx, wy] of walls) out += brickWall(ctx, { x: wx, y: wy, z, w: 18, d: 4, h: 10 });
  return out;
}

function networkFirewallProp(ctx, c) {
  // A long brick wall with a flame on top across the network: a green packet passed, a red one stopped.
  const z = c.z;
  let out = roundedBox(ctx, { x: c.x + 2, y: c.y - 20, z, w: 7, d: 7, h: 7, r: 1.2, material: "green" });
  out += groundLine(ctx, c.x, c.y, z, "M-6 24V-24", { color: "metal-left", sw: 3, dash: "4 3" });
  out += brickWall(ctx, { x: c.x - 26, y: c.y - 3, z, w: 52, d: 6, h: 18 });
  out += flame(ctx, { ox: c.x - 4, y: c.y, oz: z + 18, s: 1.1 });
  out += threat(ctx, c.x - 10, c.y + 12, z, 7);
  return out;
}

function networkSecurityManagerProp(ctx, c) {
  // A rule sheet behind three linked network nodes, each with a small shield: one security policy for the network.
  const z = c.z;
  let out = foot(ctx, { x: c.x - 24, y: c.y - 21, w: 22, z });
  out += panel(ctx, {
    x: c.x - 26, y: c.y - 22, z: z + 3, w: 26, h: 30, t: 1.6, material: "paperwhite",
    draw: (W) => {
      let f = `<rect x="${W / 2 - 5}" y="-1.5" width="10" height="4" rx="1" ${ctx.paint({ fill: "charcoal-top" })}/>`;
      for (let r = 0; r < 4; r++) f += tick(ctx, 5, 8 + r * 5.5, 0.45, "green-left", 1.1) + `<path d="M9 ${f2(8 + r * 5.5)}h${W - 13 - (r % 2) * 4}" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.45 })}/>`;
      return f;
    },
  });
  const nodes = [[c.x + 16, c.y - 14], [c.x - 16, c.y + 16], [c.x + 14, c.y + 14]];
  out += groundLine(ctx, c.x, c.y, z, "M16 -14L-16 16L14 14Z", { sw: 1.6, color: "metal-left" });
  for (const [nx, ny] of nodes) {
    out += server(ctx, { x: nx - 6, y: ny - 6, z, w: 12, d: 12, h: 14, bays: 1 });
    out += shield(ctx, { ox: nx, y: ny + 6, oz: z + 14, s: 0.45, t: 1.4 });
  }
  return out;
}

function wafProp(ctx, c) {
  // A web page behind a low brick wall that stops a red request: a firewall for web apps.
  const z = c.z;
  let out = foot(ctx, { x: c.x - 20, y: c.y - 15, w: 32, z });
  out += panel(ctx, {
    x: c.x - 22, y: c.y - 16, z: z + 3, w: 36, h: 30, t: 2, material: "paperwhite",
    draw: (W, H) => {
      let f = `<rect x="0.6" y="0.6" width="${W - 1.2}" height="5" ${ctx.paint({ fill: "blue-top" })}/>`;
      for (const [u, m] of [[3, "red-top"], [6.5, "yellow-top"], [10, "green-top"]]) f += `<circle cx="${u}" cy="3.1" r="1.2" ${ctx.paint({ fill: m, stroke: "ink", sw: 0.4 })}/>`;
      f += `<rect x="3" y="8.5" width="${f2(W * 0.4)}" height="10" rx="0.6" ${ctx.paint({ fill: `${SEC}-left`, stroke: "ink", sw: 0.5 })}/>`;
      f += textLines(ctx, W * 0.4 + 6, 10, W * 0.6 - 9, 3, 3.6);
      f += textLines(ctx, 3, 22, W - 6, 2, 3.6);
      return f;
    },
  });
  out += brickWall(ctx, { x: c.x - 26, y: c.y + 4, z, w: 44, d: 5, h: 9 });
  out += threat(ctx, c.x - 8, c.y + 16, z, 7);
  out += groundLine(ctx, c.x, c.y, z, "M-12 28L-6 22", { color: "red-left", sw: 1.4, dash: "2 1.6" });
  return out;
}

function shieldProp(ctx, c) {
  // A large shield turns back a flood of red cubes: protection from DDoS.
  const z = c.z;
  let out = roundedBox(ctx, { x: c.x - 4, y: c.y - 14, z, w: 26, d: 10, h: 3, r: 1.5, material: "charcoal" });
  out += shield(ctx, { ox: c.x + 9, y: c.y - 11, oz: z + 3, s: 1.6 });
  for (const [dx, dy, s] of [[-26, 6, 6], [-18, 14, 6], [-26, 18, 5], [-12, 22, 6], [-6, 6, 5]]) out += threat(ctx, c.x + dx, c.y + dy, z, s);
  return out;
}

function shieldAdvancedProp(ctx, c) {
  // Two shields, one behind the other, the front one with a star: stronger DDoS protection.
  const z = c.z;
  let out = roundedBox(ctx, { x: c.x - 14, y: c.y - 20, z, w: 30, d: 22, h: 3, r: 1.5, material: "charcoal" });
  out += shield(ctx, { ox: c.x + 6, y: c.y - 18, oz: z + 3, s: 1.65, material: "orange" });
  const star = (W, H) => {
    const p = [];
    for (let k = 0; k < 10; k++) { const a = (-90 + k * 36) * DEG, r = k % 2 ? 2.6 : 6; p.push(`${f2(W / 2 + r * Math.cos(a))} ${f2(H * 0.42 + r * Math.sin(a))}`); }
    return `<path d="M${p.join("L")}Z" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.7 })}/>`;
  };
  out += shield(ctx, { ox: c.x - 2, y: c.y - 6, oz: z + 3, s: 1.3, draw: star });
  for (const [dx, dy] of [[-26, 14], [-18, 22], [-8, 20]]) out += threat(ctx, c.x + dx, c.y + dy, z, 6);
  return out;
}

function signerProp(ctx, c) {
  // A sheet of code with a red wax seal and a pen: code signed so it can be trusted.
  const z = c.z;
  let out = foot(ctx, { x: c.x - 22, y: c.y - 11, w: 28, z });
  out += panel(ctx, {
    x: c.x - 24, y: c.y - 12, z: z + 3, w: 32, h: 34, t: 1.6, material: "paperwhite",
    draw: (W, H) => {
      let f = `<path d="M5 4L2.5 6.5L5 9M${W - 5} 4L${W - 2.5} 6.5L${W - 5} 9" ${ctx.paint({ stroke: "blue-left", sw: 1.1 })}/>`;
      [[4, 16], [8, 12], [8, 15], [4, 10], [8, 13]].forEach(([u, w], r) => {
        f += `<path d="M${u} ${12 + r * 3.6}h${w}" ${ctx.paint({ stroke: r % 2 ? "teal-left" : "ink", sw: 0.9, opacity: 0.6 })}/>`;
      });
      f += `<path d="M4 ${H - 5}c3 -5 5 2 8 -2s4 3 7 -1" ${ctx.paint({ stroke: "ink", sw: 0.9 })}/>`;
      return f;
    },
  });
  // The seal on the lower right corner of the sheet.
  out += slab(ctx, { y: c.y - 10.4, t: 1.8, material: "red", smooth: true, pts: circle(c.x + 3, z + 10, 6, 20) });
  out += onFace(ctx, "left", c.x - 3, c.y - 8.6, z + 16, `<circle cx="6" cy="6" r="3.4" ${ctx.paint({ stroke: "red-left", sw: 0.9 })}/>` + tick(ctx, 6, 6, 0.5, "paperwhite-top", 1));
  // The pen lying on the ground in front.
  out += rod(ctx, [c.x - 6, c.y + 20, z + 2], [c.x + 20, c.y + 6, z + 2], "charcoal-top", 3);
  out += rod(ctx, [c.x + 20, c.y + 6, z + 2], [c.x + 24, c.y + 4, z + 2], `${SEC}-top`, 2);
  return out;
}

function securityAgentProp(ctx, c) {
  // A robot stands guard with a shield in front of it: an AI agent for security.
  const z = c.z;
  let out = robot(ctx, { x: c.x - 22, y: c.y - 14, z, s: 1.25 });
  out += shield(ctx, { ox: c.x + 14, y: c.y - 6, oz: z, s: 1.2, draw: (W, H) => tick(ctx, W / 2, H * 0.45, 1.1, "green-left", 2.2) });
  return out;
}

function continuumProp(ctx, c) {
  // A shield inside a ring of arrows that never stops, a magnifier at its side: find and fix risks all the time.
  const z = c.z;
  let out = loopArrows(ctx, c.x, c.y, z, 25, "teal-left");
  out += shield(ctx, { ox: c.x - 4, y: c.y - 6, oz: z, s: 1.3, material: "teal", draw: (W, H) => `<path d="M${f2(W / 2)} ${f2(H * 0.2)}V${f2(H * 0.52)}" ${ctx.paint({ stroke: "paperwhite-top", sw: 2.2 })}/>` + `<circle cx="${f2(W / 2)}" cy="${f2(H * 0.64)}" r="1.4" ${ctx.paint({ fill: "paperwhite-top" })}/>` });
  // A wrench lying on the ground in front.
  out += rod(ctx, [c.x + 2, c.y + 16, z + 1.5], [c.x + 16, c.y + 6, z + 1.5], "metal-top", 3);
  out += onFace(ctx, "top", c.x + 18, c.y + 4.6, z + 1.5,
    `<path d="M-3 -3A4 4 0 1 1 3 3L1 1L-1 -1Z" ${ctx.paint({ fill: "metal-top", stroke: "ink", sw: 0.8 })}/>`);
  return out;
}

function abuseSignalProp(ctx, c) {
  // A warning sign beside a server whose light turned red, a report sheet sent off: reporting abuse.
  const z = c.z;
  let out = server(ctx, { x: c.x + 4, y: c.y - 24, z, w: 16, d: 16, h: 24, bays: 2, light: "red-top" });
  // The sign: a red-rimmed triangle on a post.
  const sx = c.x - 12, sy = c.y + 2;
  out += cylinder(ctx, { cx: sx, cy: sy, z, r: 4, h: 2, material: "charcoal" });
  out += roundedBox(ctx, { x: sx - 1, y: sy - 1, z: z + 2, w: 2, d: 2, h: 16, r: 0.6, material: "metal" });
  out += slab(ctx, { y: sy + 1, t: 2, material: "red", pts: [[sx - 12, z + 16], [sx + 12, z + 16], [sx, z + 37]] });
  out += onFace(ctx, "left", sx - 12, sy + 3, z + 37,
    `<path d="M12 5L20 18.6H4Z" ${ctx.paint({ fill: `${SEC}-top`, stroke: "ink", sw: 0.5 })}/>` +
    `<path d="M12 9.5V14.5" ${ctx.paint({ stroke: "ink", sw: 1.6 })}/><circle cx="12" cy="16.6" r="0.9" ${ctx.paint({ fill: "ink" })}/>`);
  // The report: a small sheet in front, a dashed line toward the right.
  out += link(ctx, [c.x + 14, c.y + 12, z + 6], [c.x + 26, c.y - 4, z + 6]);
  out += panel(ctx, { x: c.x + 6, y: c.y + 10, z, w: 10, h: 13, t: 1.2, draw: (W) => `<rect x="1.5" y="1.5" width="${W - 3}" height="2.4" ${ctx.paint({ fill: "red-top" })}/>` + textLines(ctx, 1.8, 6.5, W - 3.6, 2, 2.6) });
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, prop, propH) => service({ id, group, name, desc, prop, propH });

export const awsIam = svc("iam", "AWS IAM", "Quản lý danh tính và quyền truy cập", iamProp, 27);
export const awsIamIdentityCenter = svc("iam-identity-center", "AWS IAM Identity Center", "Single Sign-On", identityCenterProp, 22);
export const awsIamAccessAnalyzer = svc("iam-access-analyzer", "AWS IAM Access Analyzer", "Phân tích quyền truy cập", accessAnalyzerProp, 31);
export const awsIamRolesAnywhere = svc("iam-roles-anywhere", "AWS IAM Roles Anywhere", "Danh tính cho workload ngoài AWS", rolesAnywhereProp, 33);
export const awsSts = svc("sts", "AWS Security Token Service (STS)", "Thông tin xác thực tạm thời", stsProp, 25);
export const awsCognito = svc("cognito", "Amazon Cognito", "Xác thực người dùng ứng dụng", cognitoProp, 37);
export const awsDirectoryService = svc("directory-service", "AWS Directory Service", "Dịch vụ Active Directory", directoryServiceProp, 32);
export const awsCloudDirectory = svc("cloud-directory", "Amazon Cloud Directory", "Quản lý dữ liệu phân cấp", cloudDirectoryProp, 38);
export const awsResourceAccessManager = svc("resource-access-manager", "AWS Resource Access Manager", "Chia sẻ tài nguyên giữa tài khoản", ramProp, 16);
export const awsVerifiedPermissions = svc("verified-permissions", "Amazon Verified Permissions", "Quản lý quyền cấp ứng dụng", verifiedPermissionsProp, 35);
export const awsSecretsManager = svc("secrets-manager", "AWS Secrets Manager", "Quản lý thông tin bí mật", secretsManagerProp, 29);
export const awsGuardDuty = svc("guardduty", "Amazon GuardDuty", "Phát hiện mối đe dọa", guardDutyProp, 36);
export const awsInspector = svc("inspector", "Amazon Inspector", "Quét lỗ hổng bảo mật", inspectorProp, 32);
export const awsDetective = svc("detective", "Amazon Detective", "Điều tra sự cố bảo mật", detectiveProp, 36);
export const awsMacie = svc("macie", "Amazon Macie", "Phát hiện dữ liệu nhạy cảm", macieProp, 40);
export const awsSecurityHub = svc("security-hub", "AWS Security Hub", "Quản lý bảo mật tập trung", securityHubProp, 35);
export const awsSecurityHubCspm = svc("security-hub-cspm", "AWS Security Hub CSPM", "Quản lý tư thế bảo mật cloud", hubCspmProp, 28);
export const awsSecurityLake = svc("security-lake", "Amazon Security Lake", "Data lake bảo mật", securityLakeProp, 32);
export const awsSecurityIncidentResponse = svc("security-incident-response", "AWS Security Incident Response", "Ứng phó sự cố bảo mật", incidentResponseProp, 21);
export const awsFirewallManager = svc("firewall-manager", "AWS Firewall Manager", "Quản trị firewall tập trung", firewallManagerProp, 21);
export const awsNetworkFirewall = svc("network-firewall", "AWS Network Firewall", "Firewall mạng", networkFirewallProp, 38);
export const awsNetworkSecurityManager = svc("network-security-manager", "AWS Network Security Manager", "Quản lý chính sách bảo mật mạng", networkSecurityManagerProp, 33);
export const awsWaf = svc("waf", "AWS WAF", "Web Application Firewall", wafProp, 33);
export const awsShield = svc("shield", "AWS Shield", "Bảo vệ chống DDoS", shieldProp, 38);
export const awsShieldAdvanced = svc("shield-advanced", "AWS Shield Advanced", "Bảo vệ DDoS nâng cao", shieldAdvancedProp, 40);
export const awsSigner = svc("signer", "AWS Signer", "Ký mã kỹ thuật số", signerProp, 37);
export const awsSecurityAgent = svc("security-agent", "AWS Security Agent", "AI agent bảo mật", securityAgentProp, 36);
export const awsContinuum = svc("continuum", "AWS Continuum", "Phát hiện và xử lý rủi ro bảo mật", continuumProp, 29);
export const awsAbuseSignalApi = svc("abuse-signal-api", "AWS Abuse Signal API", "Báo cáo hành vi lạm dụng tài nguyên", abuseSignalProp, 37);

/** Group 10, catalog order. */
export const SECURITY_SERVICES = Object.freeze([
  awsIam, awsIamIdentityCenter, awsIamAccessAnalyzer, awsIamRolesAnywhere, awsSts, awsCognito,
  awsDirectoryService, awsCloudDirectory, awsResourceAccessManager, awsVerifiedPermissions, awsSecretsManager,
  awsGuardDuty, awsInspector, awsDetective, awsMacie, awsSecurityHub, awsSecurityHubCspm, awsSecurityLake,
  awsSecurityIncidentResponse, awsFirewallManager, awsNetworkFirewall, awsNetworkSecurityManager, awsWaf,
  awsShield, awsShieldAdvanced, awsSigner, awsSecurityAgent, awsContinuum, awsAbuseSignalApi,
]);
