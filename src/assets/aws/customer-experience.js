/**
 * Group 21 · Customer Experience – Trải nghiệm khách hàng (7 items).
 *
 * Built after the Compute template (`compute.js`):
 *   1. one `service()` per catalog item, each with its own prop drawing
 *   2. `reference()` for a service drawn in an earlier group (none here: no
 *      item of this group is listed in groups 1–20)
 *   3. the group list `CUSTOMER_EXPERIENCE_SERVICES`, in catalog order
 * Motifs: a person with a headset is a contact-centre agent; an envelope with
 * "@" is email; a speech bubble in the group colour is a message to a
 * customer; a phone is the customer's phone; a bell is a push notification; a
 * heart is social media; a telephone handset is voice.
 * Props draw around c = the centre of the footprint; keep them inside ±28.
 */

import { roundedBox, cylinder, onFace, sphere } from "../../core/shapes.js";
import { service } from "./service.js";
import { slab } from "./props.js";

const group = "customer-experience";
const DEG = Math.PI / 180;
const f2 = (n) => n.toFixed(2);
/** The group colour: bubbles, arrows, shirts, the telephone. */
const CX = "aws-customer-experience";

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

/** A path through world points, drawn in screen space. */
function path3(ctx, pts, { color = "ink", sw = 1.4, dash } = {}) {
  const d = pts.map((p) => ctx.P(...p).map(f2).join(" ")).join("L");
  return `<path d="M${d}" ${ctx.paint({ stroke: color, sw, dash })} stroke-linecap="round" stroke-linejoin="round"/>`;
}

/** A tube through world points: dark outline, coloured core. */
const tube = (ctx, pts, core, w) => path3(ctx, pts, { sw: w + 1.8 }) + path3(ctx, pts, { color: core, sw: w });

/** A rectangle on a face. */
const box2 = (ctx, x, y, w, h, fill, { rx = 0.6, sw = 0.5 } = {}) =>
  `<rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}" rx="${rx}" ${ctx.paint({ fill, stroke: "ink", sw })}/>`;

/** A circle on a face. */
const dot = (ctx, u, v, r, fill, sw = 0.5) =>
  `<circle cx="${f2(u)}" cy="${f2(v)}" r="${f2(r)}" ${ctx.paint({ fill, stroke: "ink", sw })}/>`;

/** n text lines on a face, starting at (u, v). */
function lines(ctx, u, v, w, n, { gap = 2.6, sw = 0.8 } = {}) {
  let d = "";
  for (let k = 0; k < n; k++) d += `M${f2(u)} ${f2(v + k * gap)}h${f2(k === n - 1 && n > 1 ? w * 0.6 : w)}`;
  return `<path d="${d}" ${ctx.paint({ stroke: "ink", sw, opacity: 0.55 })} stroke-linecap="round"/>`;
}

/** Three "typing" dots on a face, centred at (u, v). */
const typing = (ctx, u, v, gap = 5, r = 1.5, fill = "paperwhite-top") =>
  [-1, 0, 1].map((k) => dot(ctx, u + k * gap, v, r, fill)).join("");

/** An "@" sign on a face, centred at (u, v), r its outer radius. */
function atSign(ctx, u, v, r, color) {
  const i = r * 0.42, end = [u + r * Math.cos(50 * DEG), v + r * Math.sin(50 * DEG)];
  return `<circle cx="${f2(u)}" cy="${f2(v)}" r="${f2(i)}" ${ctx.paint({ stroke: color, sw: 1.3 })}/>` +
    `<path d="M${f2(u + i)} ${f2(v - i)}V${f2(v + i * 0.5)}A${f2((r - i) / 2)} ${f2((r - i) / 2)} 0 0 0 ${f2(u + r)} ${f2(v + i * 0.3)}V${f2(v)}` +
    `A${f2(r)} ${f2(r)} 0 1 0 ${f2(end[0])} ${f2(end[1])}" ${ctx.paint({ stroke: color, sw: 1.3 })} stroke-linecap="round"/>`;
}

/** A heart on a face, centred at (u, v), s its half width. */
const heart = (ctx, u, v, s, fill = "red-top") =>
  `<path d="M${f2(u)} ${f2(v + s)}C${f2(u - s * 1.7)} ${f2(v - s * 0.1)} ${f2(u - s * 0.9)} ${f2(v - s * 1.5)} ${f2(u)} ${f2(v - s * 0.45)}` +
  `C${f2(u + s * 0.9)} ${f2(v - s * 1.5)} ${f2(u + s * 1.7)} ${f2(v - s * 0.1)} ${f2(u)} ${f2(v + s)}Z" ${ctx.paint({ fill, stroke: "ink", sw: 0.7 })}/>`;

/** A bell on a face, centred at (u, v), s its half width. */
const bellFace = (ctx, u, v, s, fill) =>
  dot(ctx, u, v + s * 0.95, s * 0.3, fill, 0.7) +
  `<path d="M${f2(u - s)} ${f2(v + s * 0.75)}C${f2(u - s * 0.6)} ${f2(v + s * 0.3)} ${f2(u - s * 0.9)} ${f2(v - s)} ${f2(u)} ${f2(v - s)}` +
  `C${f2(u + s * 0.9)} ${f2(v - s)} ${f2(u + s * 0.6)} ${f2(v + s * 0.3)} ${f2(u + s)} ${f2(v + s * 0.75)}Z" ${ctx.paint({ fill, stroke: "ink", sw: 0.7 })}/>`;

/** A telephone handset on a face, ear pieces down, centred at (u, v), s its half length. */
function handsetFace(ctx, u, v, s, fill) {
  const pts = [[-0.7, -0.6], [0.7, -0.6], [1, -0.3], [1, 0.55], [0.4, 0.55], [0.4, 0.05], [-0.4, 0.05], [-0.4, 0.55], [-1, 0.55], [-1, -0.3]];
  return `<path transform="translate(${f2(u)} ${f2(v)})" d="M${pts.map(([a, b]) => `${f2(a * s)} ${f2(b * s)}`).join("L")}Z" ${ctx.paint({ fill, stroke: "ink", sw: 0.7 })} stroke-linejoin="round"/>`;
}

/**
 * An upright speech bubble in the x–z plane: a rounded body with a tail at
 * its lower left (or lower right when `flip`). (x, z) is the lower-left
 * corner of the body; `draw(w, h)` fills its front.
 */
function speech(ctx, { x, y, z, w, h, t = 3, material = CX, flip = false, draw }) {
  const r = Math.min(4, h / 3), k = Math.min(1, h / 20);
  const pts = [
    ...ring(x + w - r, z + h - r, r, 0, 90, 4),
    ...ring(x + r, z + h - r, r, 90, 180, 4),
    ...(flip ? ring(x + r, z + r, r, 180, 270, 4) : ring(x + r, z + r, r, 180, 230, 2)),
    ...(flip ? [[x + w - r - 5 * k, z], [x + w + k, z - 6 * k]] : [[x - k, z - 6 * k], [x + r + 5 * k, z]]),
    ...(flip ? ring(x + w - r, z + r, r, 310, 360, 2) : ring(x + w - r, z + r, r, 270, 360, 4)),
  ];
  return slab(ctx, { y, t, material, pts }) + (draw ? onFace(ctx, "left", x, y + t, z + h, draw(w, h)) : "");
}

/** A phone standing upright, its screen toward the viewer's left. */
function phone(ctx, { x, y, z, w = 18, h = 34, t = 3, screen }) {
  const sw = w - 3.2, sh = h - 7;
  return roundedBox(ctx, { x, y, z, w, d: t, h, r: 1.4, material: "charcoal" }) +
    onFace(ctx, "left", x, y + t, z + h, box2(ctx, 1.6, 3, sw, sh, "paperwhite-top", { rx: 1, sw: 0.6 }) +
      dot(ctx, w / 2, h - 2, 0.9, "metal-top", 0.4) + `<g transform="translate(1.6 3)">${screen(sw, sh)}</g>`);
}

/** A person: a body and a head, 22·s tall. */
function person(ctx, { cx, cy, z, s = 1, shirt = CX }) {
  return cylinder(ctx, { cx, cy, z, r: 5 * s, h: 13 * s, material: shirt }) +
    sphere(ctx, { cx, cy, cz: z + 13 * s + 4.5 * s, r: 4.5 * s, fill: "skin-top" });
}

/** A block arrow in the x–z plane pointing up (dir 1) or down (dir -1), centred on ox, from z to z + h. */
function arrow(ctx, { ox, y, z, h, w = 10, dir = 1, material = CX }) {
  const s = w * 0.2, head = w * 0.6, m = z + h / 2, Z = (v) => m + dir * (v - h / 2);
  return slab(ctx, { y, t: 3, material, pts: [[ox - s, Z(0)], [ox + s, Z(0)], [ox + s, Z(h - head)], [ox + w / 2, Z(h - head)], [ox, Z(h)], [ox - w / 2, Z(h - head)], [ox - s, Z(h - head)]] });
}

/* ---------- props ---------- */

function connectCustomerProp(ctx, c) {
  // An agent with a headset sits behind a desk; a customer's message floats beside them.
  const z = c.z, hx = c.x - 6, hy = c.y - 10, hz = z + 31, R = 7;
  let out = speech(ctx, { x: c.x + 6, y: c.y - 24, z: z + 30, w: 21, h: 14, draw: (w, h) => typing(ctx, w / 2, h / 2, 5, 1.6) });
  out += cylinder(ctx, { cx: hx, cy: hy, z, r: 8, h: 25, material: CX });
  // The headband runs over the head from ear to ear; its far end is behind the head.
  const band = ring(0, 0, R + 1, 180, 0, 20).map(([a, b]) => [hx + a, hy, hz + b]);
  out += tube(ctx, band, "charcoal-top", 2);
  out += sphere(ctx, { cx: hx, cy: hy, cz: hz, r: R, fill: "skin-top" });
  out += tube(ctx, band.slice(5), "charcoal-top", 2);
  // The ear cup on the near side and the microphone boom to the mouth.
  out += tube(ctx, [[hx + R, hy + 1, hz - 2], [hx + R, hy + 5, hz - 5], [hx + 3, hy + R + 1, hz - 5]], "charcoal-top", 1.2);
  out += onFace(ctx, "right", hx + R + 1, hy, hz, dot(ctx, 0, 0, 3.6, "charcoal-right", 1) + dot(ctx, 0, 0, 1.6, `${CX}-top`, 0.5));
  out += sphere(ctx, { cx: hx + 3, cy: hy + R + 1, cz: hz - 5, r: 1.3, fill: "charcoal-top", shine: false });
  // The desk, with the back of a screen on it.
  out += roundedBox(ctx, { x: c.x - 26, y: c.y + 3, z, w: 52, d: 18, h: 13, r: 2, material: "stone" });
  out += onFace(ctx, "left", c.x - 26, c.y + 21, z + 13, `<rect x="2" y="3" width="48" height="2.6" ${ctx.paint({ fill: `${CX}-left` })}/>`);
  out += roundedBox(ctx, { x: c.x + 10, y: c.y + 9, z: z + 13, w: 6, d: 5, h: 2.4, r: 0.8, material: "metal" });
  out += roundedBox(ctx, { x: c.x + 4, y: c.y + 10, z: z + 15.4, w: 18, d: 2.4, h: 12, r: 1, material: "charcoal" });
  out += onFace(ctx, "left", c.x + 4, c.y + 12.4, z + 27.4, dot(ctx, 9, 6, 2, `${CX}-top`));
  return out;
}

function sesProp(ctx, c) {
  // An open envelope with a letter marked "@"; one arrow goes out, one comes in.
  const z = c.z, x = c.x - 18, w = 36, y = c.y, h = 22;
  let out = arrow(ctx, { ox: c.x + 23, y: y - 18, z: z + 8, h: 24, w: 12, dir: 1 });
  // Back of the envelope with its flap open.
  out += slab(ctx, { y: y - 4, t: 1, material: CX, pts: [[x, z], [x + w, z], [x + w, z + h], [c.x, z + h + 15], [x, z + h]] });
  // The letter.
  out += slab(ctx, { y: y - 2, t: 1, material: "paperwhite", pts: [[x + 4, z + 6], [x + w - 4, z + 6], [x + w - 4, z + h + 17], [x + 4, z + h + 17]] });
  out += onFace(ctx, "left", x + 4, y - 1, z + h + 17, atSign(ctx, (w - 8) / 2, 11, 7, `${CX}-right`));
  // The front pocket: a V cut at the top.
  out += slab(ctx, { y, t: 1.6, material: "paperwhite", pts: [[x, z], [x + w, z], [x + w, z + h], [c.x, z + h * 0.42], [x, z + h]] });
  out += onFace(ctx, "left", x, y + 1.6, z + h, `<path d="M0 ${h}L${w * 0.38} ${h * 0.45}M${w} ${h}L${w * 0.62} ${h * 0.45}" ${ctx.paint({ stroke: "ink", sw: 0.8 })}/>`);
  out += arrow(ctx, { ox: c.x - 22, y: y + 13, z: z + 8, h: 24, w: 12, dir: -1, material: "green" });
  return out;
}

function endUserMessagingProp(ctx, c) {
  // One big bubble at the back feeds four channel cubes: SMS, push, social and voice.
  const z = c.z, s = 11.5, gap = 3, y = c.y + 8, x0 = c.x - (4 * s + 3 * gap) / 2;
  const glyphs = [
    ["blue", (m) => box2(ctx, m - 3.6, m - 2.8, 7.2, 5, "paperwhite-top", { rx: 1.2, sw: 0.7 }) + lines(ctx, m - 2, m - 1.2, 4, 2, { gap: 1.8, sw: 0.7 })],
    ["yellow", (m) => bellFace(ctx, m, m - 0.4, 3.2, "paperwhite-top")],
    ["red", (m) => heart(ctx, m, m + 0.4, 3.2, "paperwhite-top")],
    ["green", (m) => handsetFace(ctx, m, m, 3.8, "paperwhite-top")],
  ];
  // A rail behind the cubes, and a stem from it up to the bubble.
  const ry = c.y - 2, rz = z + 3;
  let out = tube(ctx, [[c.x + 3, c.y - 20, z + 24], [c.x + 3, c.y - 20, rz], [c.x + 3, ry, rz]], `${CX}-left`, 2);
  out += tube(ctx, [[x0 + s / 2, ry, rz], [x0 + 3 * (s + gap) + s / 2, ry, rz]], `${CX}-left`, 2);
  out += speech(ctx, { x: c.x - 16, y: c.y - 22, z: z + 22, w: 38, h: 22, t: 4, draw: (w, h) => typing(ctx, w / 2, h / 2, 8, 2.4) });
  glyphs.forEach(([material, draw], k) => {
    const x = x0 + k * (s + gap);
    out += tube(ctx, [[x + s / 2, ry, rz], [x + s / 2, y, rz]], `${CX}-left`, 2);
    out += roundedBox(ctx, { x, y, z, w: s, d: s, h: s, r: 1.8, material });
    out += onFace(ctx, "left", x, y + s, z + s, draw(s / 2));
  });
  return out;
}

function smsProp(ctx, c) {
  // A phone showing a text conversation; a SIM card stands in front of it.
  const z = c.z;
  let out = phone(ctx, { x: c.x + 1, y: c.y - 9, z, w: 22, h: 40, screen: (W, H) => {
    const b = (x, y, w, h, fill, n) => box2(ctx, x, y, w, h, fill, { rx: 1.8, sw: 0.6 }) + lines(ctx, x + 1.8, y + 2.2, w - 3.6, n, { gap: 2, sw: 0.7 });
    return box2(ctx, 0, 0, W, 4, `${CX}-left`, { rx: 1 }) + b(1.4, 6, 11, 6, "stone-top", 2) + b(W - 12.4, 14, 11, 6, `${CX}-top`, 2) +
      b(1.4, 22, 8.5, 4.4, "stone-top", 1) + box2(ctx, 1.4, H - 4.4, W - 2.8, 3, "paperwhite-left", { rx: 1.4 });
  } });
  // The SIM card: a cut corner and a gold contact plate.
  const x = c.x - 20, y = c.y + 14, w = 17, h = 22;
  out += slab(ctx, { y, t: 2, material: CX, pts: [[x, z], [x + w, z], [x + w, z + h - 6], [x + w - 6, z + h], [x, z + h]] });
  out += onFace(ctx, "left", x, y + 2, z + h, box2(ctx, 3, 8, 11, 10, "yellow-top", { rx: 1.6, sw: 0.7 }) +
    `<path d="M3 11.3h3.6v3.4H3M14 11.3h-3.6v3.4H14M6.6 8v10M10.4 8v10" ${ctx.paint({ stroke: "ink", sw: 0.6 })}/>`);
  return out;
}

function pushProp(ctx, c) {
  // A phone whose notification card pops out of the screen, with a bell and its red dot on the card.
  const z = c.z, x = c.x - 4, y = c.y - 10, w = 24, h = 42;
  let out = phone(ctx, { x, y, z, w, h, screen: (W, H) => {
    // The lock screen behind: a few app icons.
    let s = box2(ctx, 0, 0, W, H, `${CX}-left`, { rx: 1 });
    for (let r = 0; r < 2; r++) for (let q = 0; q < 3; q++) s += box2(ctx, 2.6 + q * 5.8, H - 14 + r * 6, 4, 4, ["paperwhite-top", "yellow-top", "green-top"][(q + r) % 3], { rx: 1 });
    return s;
  } });
  // The card floats in front of the screen.
  const cy = y + 16, cx = x - 8, cw = 36, ch = 14, cz = z + 24;
  out += slab(ctx, { y: cy, t: 2.4, material: "paperwhite", pts: [...ring(cx + cw - 3, cz + ch - 3, 3, 0, 90, 4), ...ring(cx + 3, cz + ch - 3, 3, 90, 180, 4), ...ring(cx + 3, cz + 3, 3, 180, 270, 4), ...ring(cx + cw - 3, cz + 3, 3, 270, 360, 4)] });
  out += onFace(ctx, "left", cx, cy + 2.4, cz + ch, bellFace(ctx, 8, 6.6, 4.6, "yellow-top") + lines(ctx, 16, 5, 12, 2, { gap: 4, sw: 1.2 }));
  out += onFace(ctx, "left", cx + cw - 2, cy + 2.6, cz + ch - 1, dot(ctx, 0, 0, 3.4, "red-top", 1));
  return out;
}

function socialProp(ctx, c) {
  // Two people talk: a bubble with a heart on one side, a reply with typing dots on the other.
  const z = c.z;
  let out = speech(ctx, { x: c.x - 1, y: c.y - 19, z: z + 32, w: 24, h: 15, flip: true, material: "paperwhite", draw: (w, h) => typing(ctx, w / 2, h / 2, 5.4, 1.7, `${CX}-top`) });
  out += person(ctx, { cx: c.x + 15, cy: c.y - 11, z, s: 1.2, shirt: "blue" });
  out += speech(ctx, { x: c.x - 19, y: c.y + 1, z: z + 34, w: 24, h: 17, draw: (w, h) => heart(ctx, w / 2, h / 2 + 0.6, 4.8) });
  out += person(ctx, { cx: c.x - 11, cy: c.y + 11, z, s: 1.2 });
  return out;
}

function voiceProp(ctx, c) {
  // A desk telephone in the group colour, its handset across the cradle; a bubble with a sound wave above it.
  const z = c.z, x = c.x - 20, y = c.y - 14, w = 40, d = 34;
  let out = speech(ctx, { x: c.x - 2, y: c.y - 25, z: z + 32, w: 28, h: 16, material: "paperwhite", draw: (W, H) => {
    let p = "";
    [2, 5, 3, 6, 4, 2].forEach((a, k) => { p += `M${f2(4.5 + k * 3.8)} ${f2(H / 2 - a)}v${f2(2 * a)}`; });
    return `<path d="${p}" ${ctx.paint({ stroke: `${CX}-right`, sw: 1.8 })} stroke-linecap="round"/>`;
  } });
  out += roundedBox(ctx, { x, y, z, w, d, h: 9, r: 4, material: CX });
  // The keypad.
  let keys = "";
  for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) keys += box2(ctx, 11 + q * 6.6, 15 + r * 5.6, 4.8, 3.8, "paperwhite-top", { rx: 1, sw: 0.6 });
  out += onFace(ctx, "top", x, y, z + 9, keys);
  // The cradle and the handset: a bar with an ear piece at each end.
  const hy = y + 3;
  for (const u of [8, w - 14]) out += roundedBox(ctx, { x: x + u, y: hy + 1, z: z + 9, w: 6, d: 6, h: 4, r: 1, material: "metal" });
  const X = x - 4, W = w + 8, Z = z + 11;
  out += slab(ctx, { y: hy, t: 8, material: "charcoal", pts: [[X, Z], [X + 11, Z], [X + 13, Z + 5], [X + W - 13, Z + 5], [X + W - 11, Z], [X + W, Z], [X + W, Z + 8], [X + W - 4, Z + 11], [X + 4, Z + 11], [X, Z + 8]] });
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, prop, propH) => service({ id, group, name, desc, prop, propH });

export const amazonConnectCustomer = svc("connect-customer", "Amazon Connect Customer", "Contact Center trên cloud", connectCustomerProp, 44);
export const amazonSes = svc("ses", "Amazon Simple Email Service (SES)", "Gửi và nhận email", sesProp, 39);
export const awsEndUserMessaging = svc("end-user-messaging", "AWS End User Messaging", "Nhắn tin đa kênh", endUserMessagingProp, 44);
export const awsEndUserMessagingSms = svc("end-user-messaging-sms", "AWS End User Messaging SMS", "Gửi SMS", smsProp, 40);
export const awsEndUserMessagingPush = svc("end-user-messaging-push", "AWS End User Messaging Push", "Push notification", pushProp, 42);
export const awsEndUserMessagingSocial = svc("end-user-messaging-social", "AWS End User Messaging Social", "Nhắn tin qua nền tảng xã hội", socialProp, 51);
export const awsEndUserMessagingVoice = svc("end-user-messaging-voice", "AWS End User Messaging Voice", "Giao tiếp bằng giọng nói", voiceProp, 48);

/** Group 21, catalog order. */
export const CUSTOMER_EXPERIENCE_SERVICES = Object.freeze([
  amazonConnectCustomer, amazonSes, awsEndUserMessaging, awsEndUserMessagingSms,
  awsEndUserMessagingPush, awsEndUserMessagingSocial, awsEndUserMessagingVoice,
]);
