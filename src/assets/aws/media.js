/**
 * Group 19 · Media Services – Truyền thông và video (12 items).
 *
 * Built after the Compute template (`compute.js`):
 *   1. one `service()` per catalog item, each with its own prop drawing
 *   2. `reference()` for a service drawn in an earlier group (none here: no
 *      item of this group is listed in groups 1–18)
 *   3. the group list `MEDIA_SERVICES`, in catalog order
 * Motifs: a dark screen with a play triangle in the group colour is video;
 * a film strip with holes along its edges is a video file; a red light is
 * live; a gable-roof house is own infrastructure; a four-point star is AI.
 * Props draw around c = the centre of the footprint; keep them inside ±28.
 */

import { roundedBox, cylinder, onFace, sphere } from "../../core/shapes.js";
import { service } from "./service.js";
import { slab, server, chip, building } from "./props.js";

const group = "media";
const DEG = Math.PI / 180;
const f2 = (n) => n.toFixed(2);
/** The group colour: play triangles, frames, progress. */
const MD = "aws-media";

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

/** A play triangle on a face, centred at (u, v), s its height. */
const play = (ctx, u, v, s, color = `${MD}-top`) =>
  `<path d="M${f2(u - s * 0.36)} ${f2(v - s / 2)}L${f2(u + s * 0.5)} ${f2(v)}L${f2(u - s * 0.36)} ${f2(v + s / 2)}Z" ${ctx.paint({ fill: color, stroke: "ink", sw: 0.7 })} stroke-linejoin="round"/>`;

/**
 * A screen standing on a small foot, its front toward the viewer's left
 * (the face at y + d). `draw(w, h)` paints the picture; default a play triangle.
 */
function screen(ctx, { x, y, z, w = 26, d = 3, h = 18, lift = 5, frame = "charcoal", draw }) {
  let out = roundedBox(ctx, { x: x + w / 2 - 3, y: y - 1, z, w: 6, d: d + 2, h: 1.6, r: 0.8, material: "metal" });
  out += roundedBox(ctx, { x: x + w / 2 - 1.2, y: y + 0.5, z: z + 1.6, w: 2.4, d: 2, h: lift, r: 0.6, material: "metal" });
  const Z = z + 1.6 + lift;
  out += roundedBox(ctx, { x, y, z: Z, w, d, h, r: 1, material: frame });
  const pic = draw ? draw(w - 4, h - 4) : `<rect width="${w - 4}" height="${h - 4}" rx="0.8" ${ctx.paint({ fill: "panel-left" })}/>` + play(ctx, (w - 4) / 2, (h - 4) / 2, Math.min(w, h) * 0.45);
  out += onFace(ctx, "left", x, y + d, Z + h, `<g transform="translate(2 2)">${pic}</g>`);
  return out;
}

/** A film strip standing upright along x: frames between rows of holes. */
function filmStrip(ctx, { x, y, z, w, h = 14, d = 1.6, frames = 3, tint = (k) => "blue-top" }) {
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 0.6, material: "charcoal" });
  let face = "";
  const holes = Math.floor((w - 2) / 4);
  for (let k = 0; k < holes; k++) {
    for (const v of [1.2, h - 2.8]) face += `<rect x="${f2(1.6 + k * 4)}" y="${f2(v)}" width="2" height="1.6" rx="0.4" ${ctx.paint({ fill: "paperwhite-top" })}/>`;
  }
  const fw = (w - 2 * (frames + 1)) / frames;
  for (let k = 0; k < frames; k++) {
    face += `<rect x="${f2(2 + k * (fw + 2))}" y="3.6" width="${f2(fw)}" height="${f2(h - 7.2)}" rx="0.6" ${ctx.paint({ fill: tint(k), stroke: "ink", sw: 0.5 })}/>`;
  }
  out += onFace(ctx, "left", x, y + d, z + h, face);
  return out;
}

/** A red live light: a small dome on a face top, glowing. */
const liveLight = (ctx, x, y, z, r = 2.4) =>
  sphere(ctx, { cx: x, cy: y, cz: z + r * 0.6, r, fill: "red-top" });

/** A video camera on a tripod, its lens toward the viewer's left. */
function camera(ctx, { x, y, z, s = 1, body = "charcoal", legs = 12 }) {
  const w = 18 * s, d = 11 * s, h = 11 * s, bz = z + legs;
  const cx = x + w / 2, cy = y + d / 2;
  let out = "";
  // Tripod: all three legs first, so the body hides their tops; then the head.
  for (const [dx, dy] of [[4, -6], [-6, 5], [5, 6]]) out += rod(ctx, [cx + dx * s, cy + dy * s, z], [cx, cy, bz], "metal-top", 1.1);
  out += roundedBox(ctx, { x: cx - 2, y: cy - 2, z: bz - 2, w: 4, d: 4, h: 2, r: 0.8, material: "metal" });
  out += roundedBox(ctx, { x, y, z: bz, w, d, h, r: 1.6, material: body });
  // A viewfinder on top at the back, the live light in front of it.
  out += roundedBox(ctx, { x: x + w * 0.55, y: y + 1.5, z: bz + h, w: w * 0.35, d: d * 0.45, h: 3 * s, r: 0.8, material: MD });
  out += liveLight(ctx, x + w * 0.25, y + d * 0.4, bz + h, 2 * s);
  // The lens: a round barrel sticking out of the front face.
  const lr = 4 * s, lx = x + w * 0.4, lz = bz + h / 2;
  out += slab(ctx, { y: y + d, t: 4 * s, material: body, pts: ring(lx, lz, lr, 0, 360, 24).slice(0, -1), smooth: true });
  out += onFace(ctx, "left", lx - lr, y + d + 4 * s, lz + lr,
    `<circle cx="${f2(lr)}" cy="${f2(lr)}" r="${f2(lr * 0.72)}" ${ctx.paint({ fill: "blue-top", stroke: "ink", sw: 0.6 })}/>` +
    `<circle cx="${f2(lr * 0.8)}" cy="${f2(lr * 0.8)}" r="${f2(lr * 0.22)}" ${ctx.paint({ fill: "paperwhite-top" })}/>`);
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

/** A small cloud of balls centred on (x, y, z), s its size. Back balls first. */
function cloud(ctx, x, y, z, s = 1, fill = "paperwhite-top") {
  const balls = [[-6, 0, 0, 4.2], [6, 0, 0, 4.2], [-2, 0, 2.8, 5.4], [3, 0, 3.6, 4.6], [0, 2, -0.5, 4.8]];
  return balls.map(([dx, dy, dz, r]) => sphere(ctx, { cx: x + dx * s, cy: y + dy * s, cz: z + dz * s, r: r * s, fill, shine: false })).join("");
}

/** A heart in screen space at a world point. */
function heart(ctx, at, s = 1, color = "red-top") {
  const [px, py] = ctx.P(...at);
  const d = `M${f2(px)} ${f2(py + 3 * s)}C${f2(px - 5 * s)} ${f2(py - 0.5 * s)} ${f2(px - 3 * s)} ${f2(py - 4.5 * s)} ${f2(px)} ${f2(py - 2 * s)}` +
    `C${f2(px + 3 * s)} ${f2(py - 4.5 * s)} ${f2(px + 5 * s)} ${f2(py - 0.5 * s)} ${f2(px)} ${f2(py + 3 * s)}Z`;
  return `<path d="${d}" ${ctx.paint({ fill: color, stroke: "ink", sw: 0.8 })} stroke-linejoin="round"/>`;
}

/** A speech bubble in screen space at a world point, two text lines inside. */
function bubble(ctx, at, s = 1, fill = "paperwhite-top") {
  const [px, py] = ctx.P(...at);
  const w = 12 * s, h = 7 * s, x0 = px - w / 2, y0 = py - h;
  return `<path d="M${f2(x0 + 1.6)} ${f2(y0)}h${f2(w - 3.2)}q1.6 0 1.6 1.6v${f2(h - 3.2)}q0 1.6 -1.6 1.6H${f2(x0 + 4)}l-2.4 2.6v-2.6H${f2(x0 + 1.6)}q-1.6 0 -1.6 -1.6v${f2(-(h - 3.2))}q0 -1.6 1.6 -1.6Z" ${ctx.paint({ fill, stroke: "ink", sw: 0.8 })}/>` +
    `<path d="M${f2(x0 + 2.6)} ${f2(y0 + 2.4)}h${f2(w - 5.2)}M${f2(x0 + 2.6)} ${f2(y0 + 4.6)}h${f2(w * 0.45)}" ${ctx.paint({ stroke: "ink", sw: 0.7, opacity: 0.5 })}/>`;
}

/* ---------- props ---------- */

function mediaConnectProp(ctx, c) {
  // A camera box on the left sends video through a pipe to a receiver on the right; play dots ride the pipe.
  const z = c.z;
  // Receiver on the right (back): a box with a screen on its front.
  const rx = c.x + 8, ry = c.y - 26;
  let out = screen(ctx, { x: rx, y: ry, z, w: 20, h: 14, lift: 4 });
  // The pipe from the source to the receiver, at mid height.
  const a = [c.x - 14, c.y + 12, z + 10], b = [rx + 10, ry + 2, z + 10];
  out += rod(ctx, a, b, `${MD}-left`, 3);
  for (const t of [0.3, 0.62]) {
    out += sphere(ctx, { cx: a[0] + (b[0] - a[0]) * t, cy: a[1] + (b[1] - a[1]) * t, cz: a[2] + (b[2] - a[2]) * t, r: 2.4, fill: `${MD}-top` });
  }
  // The source on the left: a broadcast box with a live light.
  const sx = c.x - 26, sy = c.y + 6;
  out += roundedBox(ctx, { x: sx, y: sy, z, w: 18, d: 14, h: 14, r: 1.6, material: "charcoal" });
  out += onFace(ctx, "left", sx, sy + 14, z + 14,
    `<rect x="3" y="3" width="12" height="8" rx="0.8" ${ctx.paint({ fill: "panel-left", stroke: "ink", sw: 0.5 })}/>` + play(ctx, 9, 7, 5.4));
  out += liveLight(ctx, sx + 13, sy + 5, z + 14, 2.2);
  return out;
}

function mediaConvertProp(ctx, c) {
  // A film strip goes into a converter box with a gear; a phone-shaped tall screen comes out on the right.
  const z = c.z;
  // Output on the right (back): a tall, narrow screen.
  let out = screen(ctx, { x: c.x + 12, y: c.y - 26, z, w: 12, h: 20, lift: 3 });
  // The converter box in the middle.
  const bx = c.x - 8, by = c.y - 10, w = 20, d = 18, h = 14;
  out += roundedBox(ctx, { x: bx, y: by, z, w, d, h, r: 2, material: MD });
  const R = 5, cx = w / 2, cy = h / 2;
  let g = "";
  for (let k = 0; k < 16; k++) {
    const a0 = ((k - 0.5) * 180) / 8, a1 = ((k + 0.5) * 180) / 8, rr = k % 2 === 0 ? R : R * 0.74;
    for (const a of [a0, a1]) g += `${g ? "L" : "M"}${f2(cx + rr * Math.cos(a * DEG))} ${f2(cy + rr * Math.sin(a * DEG))}`;
  }
  out += onFace(ctx, "left", bx, by + d, z + h, `<path d="${g}Z" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.6 })}/>` +
    `<circle cx="${cx}" cy="${cy}" r="1.6" ${ctx.paint({ fill: "charcoal-top" })}/>`);
  // Input on the left: a wide film strip.
  out += filmStrip(ctx, { x: c.x - 30, y: c.y + 14, z, w: 26, h: 15, frames: 3 });
  return out;
}

function mediaLiveProp(ctx, c) {
  // A video camera on a tripod with a red live light; its lens faces the viewer.
  return camera(ctx, { x: c.x - 14, y: c.y - 8, z: c.z, s: 1.4, legs: 14 });
}

function mediaLiveAnywhereProp(ctx, c) {
  // A house of one's own on the right, a live camera on the left: live encoding on your own hardware.
  const z = c.z;
  let out = building(ctx, { x: c.x + 6, y: c.y - 28, z, w: 20, d: 16, h: 14, wall: "stone", roof: MD });
  out += camera(ctx, { x: c.x - 28, y: c.y + 4, z, s: 1, legs: 10 });
  return out;
}

function mediaPackageProp(ctx, c) {
  // A parcel box in the group colour with a play triangle on its side and tape over its top.
  const z = c.z, x = c.x - 18, y = c.y - 16, w = 34, d = 30, h = 22;
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 1.4, material: MD });
  out += onFace(ctx, "left", x, y + d, z + h,
    `<rect x="${f2(w / 2 - 2.5)}" y="0" width="5" height="5" ${ctx.paint({ fill: "yellow-top", stroke: "ink", sw: 0.5 })}/>` +
    `<circle cx="${f2(w / 2)}" cy="${f2(h * 0.6)}" r="6.4" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.7 })}/>` + play(ctx, w / 2 + 0.6, h * 0.6, 6.4));
  out += onFace(ctx, "top", x, y, z + h, `<rect x="${f2(w / 2 - 2.5)}" y="0" width="5" height="${d}" ${ctx.paint({ fill: "yellow-top", stroke: "ink", sw: 0.5 })}/>`);
  out += onFace(ctx, "right", x + w, y + d, z + h,
    `<rect x="${f2(d / 2 - 2.5)}" y="0" width="5" height="5" ${ctx.paint({ fill: "yellow-top", stroke: "ink", sw: 0.5 })}/>` +
    `<path d="M5 ${f2(h - 5)}h8M5 ${f2(h - 8)}h12" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.45 })}/>`);
  return out;
}

function mediaTailorProp(ctx, c) {
  // A film strip with a gap; a yellow ad frame drops into the gap from above: ads put into the video.
  const z = c.z, x = c.x - 28, y = c.y - 2, w = 54, h = 17;
  const gap = [20, 32];
  let out = filmStrip(ctx, { x, y, z, w: gap[0], h, frames: 2 });
  out += filmStrip(ctx, { x: x + gap[1], y, z, w: w - gap[1], h, frames: 2 });
  // The ad frame floating above the gap, a down arrow under it.
  const ax = x + gap[0] + 0.5, az = z + h + 8;
  out += roundedBox(ctx, { x: ax, y, z: az, w: gap[1] - gap[0] - 1, d: 1.6, h: h, r: 0.6, material: "yellow" });
  out += onFace(ctx, "left", ax, y + 1.6, az + h,
    `<rect x="2" y="3.6" width="7" height="6.8" rx="0.6" ${ctx.paint({ fill: "orange-top", stroke: "ink", sw: 0.5 })}/>` +
    `<path d="M5.5 5.4l1 2 2.2 0.2-1.7 1.4 0.6 2.1-2.1-1.2-2.1 1.2 0.6-2.1-1.7-1.4 2.2-0.2Z" ${ctx.paint({ fill: "paperwhite-top" })}/>`);
  const p = ctx.P(ax + 5.5, y + 1.6, az - 1), q = ctx.P(ax + 5.5, y + 1.6, z + h + 1.5);
  out += `<path d="M${f2(p[0])} ${f2(p[1])}L${f2(q[0])} ${f2(q[1])}M${f2(q[0] - 2.6)} ${f2(q[1] - 2.8)}L${f2(q[0])} ${f2(q[1])}L${f2(q[0] + 2.6)} ${f2(q[1] - 2.8)}" ${ctx.paint({ stroke: `${MD}-left`, sw: 1.6 })} stroke-linecap="round" stroke-linejoin="round"/>`;
  // A person card stands behind the strip: the video fits each viewer.
  const px = c.x + 16, py = c.y - 22;
  out = roundedBox(ctx, { x: px, y: py, z, w: 12, d: 2, h: 16, r: 0.8, material: "paperwhite" }) +
    onFace(ctx, "left", px, py + 2, z + 16,
      `<circle cx="6" cy="5.6" r="2.8" ${ctx.paint({ fill: "skin-top", stroke: "ink", sw: 0.6 })}/>` +
      `<path d="M1.6 14q0 -5 4.4 -5q4.4 0 4.4 5Z" ${ctx.paint({ fill: `${MD}-left`, stroke: "ink", sw: 0.6 })}/>`) + out;
  return out;
}

function inferenceProp(ctx, c) {
  // A video screen with a yellow four-point star beside it: AI applied to the video.
  const z = c.z;
  let out = star4(ctx, { ox: c.x + 14, y: c.y - 20, oz: z + 30, R: 10 });
  out += star4(ctx, { ox: c.x + 22, y: c.y - 20, oz: z + 16, R: 5 });
  out += screen(ctx, { x: c.x - 24, y: c.y + 2, z, w: 32, h: 22, lift: 4, draw: (w, h) =>
    `<rect width="${w}" height="${h}" rx="0.8" ${ctx.paint({ fill: "panel-left" })}/>` +
    `<rect x="${f2(w * 0.18)}" y="${f2(h * 0.18)}" width="${f2(w * 0.36)}" height="${f2(h * 0.56)}" ${ctx.paint({ stroke: "yellow-top", sw: 1, dash: "2 1.4" })}/>` +
    play(ctx, w * 0.7, h / 2, h * 0.42) });
  return out;
}

function elementalOnPremProp(ctx, c) {
  // A house on the left and a stack of video appliances in the group colour on the right: video processed on site.
  const z = c.z;
  const sx = c.x + 8, sy = c.y - 26;
  let out = "";
  for (let k = 0; k < 3; k++) {
    out += roundedBox(ctx, { x: sx, y: sy, z: z + k * 7, w: 20, d: 18, h: 7, r: 1.2, material: k === 2 ? MD : "charcoal" });
    out += onFace(ctx, "left", sx, sy + 18, z + k * 7 + 7,
      `<rect x="2.4" y="1.8" width="9" height="3.4" rx="0.6" ${ctx.paint({ fill: "panel-left", stroke: "ink", sw: 0.4 })}/>` + play(ctx, 6.9, 3.5, 2.6) +
      `<circle cx="16" cy="3.5" r="1.1" ${ctx.paint({ fill: "green-top", stroke: "ink", sw: 0.4 })}/>`);
  }
  out += building(ctx, { x: c.x - 28, y: c.y + 4, z, w: 20, d: 16, h: 14, wall: "stone", roof: "red" });
  return out;
}

function ivsProp(ctx, c) {
  // A phone showing a live video, hearts and chat bubbles floating up beside it: interactive live streaming.
  const z = c.z, x = c.x - 12, y = c.y - 4, w = 20, d = 3, h = 34;
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 1.4, material: "charcoal" });
  out += onFace(ctx, "left", x, y + d, z + h,
    `<rect x="1.8" y="2.6" width="${w - 3.6}" height="${h - 5.2}" rx="1.4" ${ctx.paint({ fill: "panel-left" })}/>` +
    play(ctx, w / 2, h / 2, 9) +
    `<rect x="3.4" y="4.2" width="5.4" height="3" rx="1" ${ctx.paint({ fill: "red-top", stroke: "ink", sw: 0.4 })}/>` +
    `<rect x="3.4" y="${h - 8.4}" width="${w - 6.8}" height="2.6" rx="1.3" ${ctx.paint({ fill: "paperwhite-top", opacity: 0.7 })}/>`);
  out += heart(ctx, [x + w + 4, y + 2, z + 30], 1.2);
  out += heart(ctx, [x + w + 9, y - 2, z + 40], 0.9, `${MD}-top`);
  out += bubble(ctx, [x + w + 8, y + 8, z + 18], 1.1, `${MD}-top`);
  out += bubble(ctx, [x - 4, y + 12, z + 30], 0.9);
  return out;
}

function deadlineCloudProp(ctx, c) {
  // A cloud above a screen that fills with rendered tiles: rendering done in the cloud.
  const z = c.z;
  let out = screen(ctx, { x: c.x - 20, y: c.y - 6, z, w: 34, h: 24, lift: 3, draw: (w, h) => {
    let s = `<rect width="${w}" height="${h}" rx="0.8" ${ctx.paint({ fill: "panel-left" })}/>`;
    const cols = 5, rows = 4, tw = w / cols, th = h / rows;
    for (let r = 0; r < rows; r++) {
      for (let q = 0; q < cols; q++) {
        const done = r * cols + q < 13;
        s += `<rect x="${f2(q * tw + 0.6)}" y="${f2(r * th + 0.6)}" width="${f2(tw - 1.2)}" height="${f2(th - 1.2)}" rx="0.5" ${ctx.paint(done ? { fill: (r + q) % 2 ? `${MD}-top` : `${MD}-left` } : { stroke: "paperwhite-top", sw: 0.5, opacity: 0.4 })}/>`;
      }
    }
    return s;
  } });
  out += cloud(ctx, c.x + 12, c.y - 18, z + 38, 1.15);
  return out;
}

function deadline10Prop(ctx, c) {
  // Three render servers in a row, each with a progress bar in the group colour on top: a render farm managed.
  const z = c.z;
  let out = "";
  const fill = [0.85, 0.5, 0.25];
  [[16, -26], [0, -10], [-16, 6]].forEach(([dx, dy], k) => {
    const x = c.x + dx - 6, y = c.y + dy, w = 12, d = 16, h = 22;
    out += server(ctx, { x, y, z, w, d, h, bays: 3, material: "charcoal", light: `${MD}-top` });
    out += onFace(ctx, "top", x, y, z + h,
      `<rect x="2.6" y="2.4" width="${w - 5.2}" height="${d - 4.8}" rx="1" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.5 })}/>` +
      `<rect x="2.6" y="2.4" width="${w - 5.2}" height="${f2((d - 4.8) * fill[k])}" rx="1" ${ctx.paint({ fill: `${MD}-left`, stroke: "ink", sw: 0.5 })}/>`);
  });
  return out;
}

function cdiSdkProp(ctx, c) {
  // A chip with a play triangle on it, a thick striped cable to a screen on the right: an SDK for uncompressed, high-quality video.
  const z = c.z;
  let out = screen(ctx, { x: c.x + 6, y: c.y - 26, z, w: 22, h: 15, lift: 4 });
  // The thick cable: three parallel cores from the chip to the screen foot.
  for (const [k, col] of [[-2, "red-top"], [0, `${MD}-left`], [2, "blue-top"]]) {
    out += rod(ctx, [c.x - 8, c.y + 4 + k, z + 3], [c.x + 17 + k, c.y - 24, z + 3], col, 1.6);
  }
  out += chip(ctx, { x: c.x - 28, y: c.y - 2, z, s: 24, board: MD, die: "charcoal" });
  const ds = 24 * 0.56, dx = c.x - 28 + (24 - ds) / 2, dy = c.y - 2 + (24 - ds) / 2;
  out += onFace(ctx, "top", dx, dy, z + 9, play(ctx, ds / 2, ds / 2, 7));
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, prop, propH) => service({ id, group, name, desc, prop, propH });

export const awsElementalMediaConnect = svc("mediaconnect", "AWS Elemental MediaConnect", "Truyền tín hiệu video trực tiếp", mediaConnectProp, 24);
export const awsElementalMediaConvert = svc("mediaconvert", "AWS Elemental MediaConvert", "Chuyển đổi định dạng video", mediaConvertProp, 26);
export const awsElementalMediaLive = svc("medialive", "AWS Elemental MediaLive", "Mã hóa video trực tiếp", mediaLiveProp, 36);
export const awsElementalMediaLiveAnywhere = svc("medialive-anywhere", "AWS Elemental MediaLive Anywhere", "Xử lý video trên hạ tầng riêng", mediaLiveAnywhereProp, 24);
export const awsElementalMediaPackage = svc("mediapackage", "AWS Elemental MediaPackage", "Đóng gói nội dung video", mediaPackageProp, 22);
export const awsElementalMediaTailor = svc("mediatailor", "AWS Elemental MediaTailor", "Chèn quảng cáo và cá nhân hóa video", mediaTailorProp, 36);
export const awsElementalInference = svc("inference", "AWS Elemental Inference", "Áp dụng AI vào video", inferenceProp, 40);
export const awsElementalOnPremises = svc("on-premises", "AWS Elemental On-Premises", "Xử lý video tại chỗ", elementalOnPremProp, 21);
export const awsIvs = svc("ivs", "Amazon Interactive Video Service (IVS)", "Livestream tương tác", ivsProp, 44);
export const awsDeadlineCloud = svc("deadline-cloud", "AWS Deadline Cloud", "Render đồ họa trên cloud", deadlineCloudProp, 46);
export const awsThinkboxDeadline10 = svc("thinkbox-deadline-10", "AWS Thinkbox Deadline 10", "Quản lý render farm", deadline10Prop, 22);
export const awsCdiSdk = svc("cdi-sdk", "AWS Cloud Digital Interface SDK", "SDK truyền video chất lượng cao", cdiSdkProp, 24);

/** Group 19, catalog order. */
export const MEDIA_SERVICES = Object.freeze([
  awsElementalMediaConnect, awsElementalMediaConvert, awsElementalMediaLive, awsElementalMediaLiveAnywhere,
  awsElementalMediaPackage, awsElementalMediaTailor, awsElementalInference, awsElementalOnPremises,
  awsIvs, awsDeadlineCloud, awsThinkboxDeadline10, awsCdiSdk,
]);
