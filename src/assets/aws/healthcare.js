/**
 * Group 24 · Healthcare & Life Sciences – Y tế và khoa học sự sống (7 items).
 *
 * Built after the Compute template (`compute.js`):
 *   1. one `service()` per new catalog item, each with its own prop drawing
 *   2. `reference()` for a service drawn in an earlier group: Comprehend
 *      Medical and Transcribe Medical (both group 7)
 *   3. the group list `HEALTHCARE_SERVICES`, in catalog order
 * Motifs: a red cross is medicine (as in group 7); a heartbeat line is
 * patient data; a double helix is genes; a person in a white coat with a
 * stethoscope is a doctor; a robot is an AI agent; a four-point star is AI.
 * Props draw around c = the centre of the footprint; keep them inside ±28.
 */

import { roundedBox, cylinder, onFace, sphere } from "../../core/shapes.js";
import { service, reference } from "./service.js";
import { slab } from "./props.js";
import { awsComprehendMedical, awsTranscribeMedical } from "./machine-learning.js";

const group = "healthcare";
const DEG = Math.PI / 180;
const f2 = (n) => n.toFixed(2);
/** The group colour: water, blanket, robot, bubbles, one strand of the helix. */
const HC = "aws-healthcare";

/* ---------- shared pieces ---------- */

/** Points of an arc in a plane, angles in degrees. */
function ring(cx, cy, r, a0, a1, n = 16) {
  const out = [];
  for (let k = 0; k <= n; k++) {
    const a = (a0 + ((a1 - a0) * k) / n) * DEG;
    out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return out;
}

/** A path through world points, drawn in screen space. */
function path3(ctx, pts, { color = "ink", sw = 1.4, cap = "round" } = {}) {
  const d = pts.map((p) => ctx.P(...p).map(f2).join(" ")).join("L");
  return `<path d="M${d}" ${ctx.paint({ stroke: color, sw })} stroke-linecap="${cap}" stroke-linejoin="round"/>`;
}

/** A tube through world points: dark outline, coloured core. */
const tube = (ctx, pts, core, w) => path3(ctx, pts, { sw: w + 1.8 }) + path3(ctx, pts, { color: core, sw: w });

/** A rectangle on a face. */
const box2 = (ctx, u, v, w, h, fill, { rx = 0.6, sw = 0.5 } = {}) =>
  `<rect x="${f2(u)}" y="${f2(v)}" width="${f2(w)}" height="${f2(h)}" rx="${rx}" ${ctx.paint({ fill, stroke: "ink", sw })}/>`;

/** A circle on a face. */
const dot = (ctx, u, v, r, fill, sw = 0.5) =>
  `<circle cx="${f2(u)}" cy="${f2(v)}" r="${f2(r)}" ${ctx.paint({ fill, stroke: "ink", sw })}/>`;

/** A stroked path on a face. */
const line2 = (ctx, d, color = "ink", sw = 0.8, opacity) =>
  `<path d="${d}" ${ctx.paint({ stroke: color, sw, opacity })} stroke-linecap="round" stroke-linejoin="round"/>`;

/** n text lines on a face, starting at (u, v). */
function lines(ctx, u, v, w, n, gap = 2.8) {
  let d = "";
  for (let k = 0; k < n; k++) d += `M${f2(u)} ${f2(v + k * gap)}h${f2(k === n - 1 && n > 1 ? w * 0.6 : w)}`;
  return line2(ctx, d, "ink", 0.9, 0.55);
}

/** Outline of a medical cross centred at (u, v): s its full size, a its arm width. */
function crossPts(u, v, s, a = s * 0.36) {
  const R = s / 2, q = a / 2;
  return [[-q, -R], [q, -R], [q, -q], [R, -q], [R, q], [q, q], [q, R], [-q, R], [-q, q], [-R, q], [-R, -q], [-q, -q]].map(([x, y]) => [u + x, v + y]);
}

/** A medical cross on a face. */
const cross = (ctx, u, v, s, fill = "red-top") =>
  `<path d="M${crossPts(u, v, s).map((p) => p.map(f2).join(" ")).join("L")}Z" ${ctx.paint({ fill, stroke: "ink", sw: 0.7 })} stroke-linejoin="round"/>`;

/** A heartbeat line on a face: from (u, v), w wide, h the height of its peak. */
const heartbeat = (ctx, u, v, w, h, color = "red-top", sw = 1.4) =>
  line2(ctx, `M${f2(u)} ${f2(v)}` + [[0.3, 0], [0.38, -0.35], [0.46, 0.2], [0.54, -1], [0.64, 0.6], [0.7, 0], [1, 0]]
    .map(([a, b]) => `L${f2(u + a * w)} ${f2(v + b * h)}`).join(""), color, sw);

/** A four-point star standing in the x–z plane: AI. */
function star4(ctx, { ox, y, oz, R }) {
  const pts = [];
  for (let k = 0; k < 8; k++) {
    const a = (90 + k * 45) * DEG, r = k % 2 === 0 ? R : R * 0.32;
    pts.push([ox + r * Math.cos(a), oz + r * Math.sin(a)]);
  }
  return slab(ctx, { y, t: 1.6, material: "yellow", pts });
}

/** A flat sheet or panel standing upright; `draw(w, h)` fills its front. */
const sheet = (ctx, { x, y, z, w, h, t = 1.6, material = "paperwhite", draw }) =>
  roundedBox(ctx, { x, y, z, w, d: t, h, r: 0.7, material }) + onFace(ctx, "left", x, y + t, z + h, draw(w, h));

/** An upright speech bubble, its tail at the lower left (or lower right when `flip`). */
function speech(ctx, { x, y, z, w, h, t = 2.5, material = HC, flip = false, draw }) {
  const r = Math.min(4, h / 3), k = Math.min(1, h / 16);
  const pts = [
    ...ring(x + w - r, z + h - r, r, 0, 90, 4),
    ...ring(x + r, z + h - r, r, 90, 180, 4),
    ...(flip ? ring(x + r, z + r, r, 180, 270, 4) : ring(x + r, z + r, r, 180, 230, 2)),
    ...(flip ? [[x + w - r - 4 * k, z], [x + w, z - 5 * k]] : [[x, z - 5 * k], [x + r + 4 * k, z]]),
    ...(flip ? ring(x + w - r, z + r, r, 310, 360, 2) : ring(x + w - r, z + r, r, 270, 360, 4)),
  ];
  return slab(ctx, { y, t, material, pts }) + onFace(ctx, "left", x, y + t, z + h, draw(w, h));
}

/* ---------- props ---------- */

function healthLakeProp(ctx, c) {
  // A lake with a medical cross rising from it; patient records stand in the water, a heartbeat runs over its surface.
  const z = c.z, Z = z + 4;
  let out = cylinder(ctx, { cx: c.x, cy: c.y, z, r: 28, h: 4, material: "stone" });
  out += onFace(ctx, "top", c.x, c.y, Z, `<circle r="23.6" ${ctx.paint({ fill: `${HC}-top`, stroke: "ink", sw: 1 })}/>`);
  out += slab(ctx, { y: c.y - 14, t: 7, material: "red", pts: crossPts(c.x - 7, Z + 15, 30, 10.5) });
  const record = (x, y) => sheet(ctx, { x, y, z: Z, w: 13, h: 16, draw: (w) => cross(ctx, 4, 4.2, 4.6) + lines(ctx, 7.6, 3.4, 3.4, 2, 2.4) + lines(ctx, 2.2, 8.6, w - 4.4, 3, 2.4) });
  out += record(c.x + 8, c.y - 7) + record(c.x - 18, c.y + 8);
  // The heartbeat runs from screen left to screen right, across the open water in front.
  const beat = [[0, 0], [9, 0], [11.5, 3], [14, -2], [17, 9], [20.5, -6], [23, 0], [32, 0]].map(([u, v]) => {
    const a = (u - 16) * Math.SQRT1_2, b = -v * Math.SQRT1_2;
    return [c.x + 8.5 + a + b, c.y + 8.5 - a + b, Z];
  });
  return out + tube(ctx, beat, "paperwhite-top", 1.5);
}

function healthImagingProp(ctx, c) {
  // A scanner with a patient on its bed, and the slices it took standing in a row: medical images.
  const z = c.z, gx = c.x - 28, gy = c.y - 24, W = 36, D = 14, H = 38, gf = gy + D;
  let out = roundedBox(ctx, { x: gx, y: gy, z, w: W, d: D, h: H, r: 4, material: "paperwhite" });
  out += onFace(ctx, "left", gx, gf, z + H, dot(ctx, W / 2, 19, 14.6, `${HC}-left`, 1) + dot(ctx, W / 2, 19, 10.8, "panel-right", 1));
  // The bed slides out of the bore, the patient's head first out of it.
  const bx = gx + W / 2 - 6, bl = 32;
  out += roundedBox(ctx, { x: bx + 2.5, y: gf + 10, z, w: 7, d: 14, h: 9, r: 1, material: "metal" });
  out += roundedBox(ctx, { x: bx, y: gf, z: z + 9, w: 12, d: bl, h: 3, r: 1, material: "metal" });
  out += roundedBox(ctx, { x: bx + 1.5, y: gf, z: z + 12, w: 9, d: 19, h: 5, r: 1.6, material: "blue" });
  out += roundedBox(ctx, { x: bx + 1.5, y: gf + 20.5, z: z + 12, w: 9, d: 9.5, h: 1.8, r: 1, material: "paperwhite" });
  out += sphere(ctx, { cx: bx + 6, cy: gf + 24, cz: z + 16.6, r: 3.8, fill: "skin-top" });
  // Three slices, the front one shows a chest.
  const sx = c.x + 11, w = 17, h = 24;
  for (const y of [c.y - 22, c.y - 13, c.y - 4]) {
    out += roundedBox(ctx, { x: sx + 2, y: y - 1.5, z, w: w - 4, d: 5, h: 2, r: 0.8, material: "metal" });
    out += sheet(ctx, { x: sx, y, z: z + 2, w, h, t: 2, material: "charcoal", draw: () => {
      let ribs = "";
      for (let k = 0; k < 4; k++) {
        const v = 6.2 + k * 3.6, b = 4.2 + k * 0.5;
        ribs += `M${f2(w / 2 - 1)} ${v}q${f2(-b)} -1.6 ${f2(-b)} 2.6M${f2(w / 2 + 1)} ${v}q${f2(b)} -1.6 ${f2(b)} 2.6`;
      }
      return box2(ctx, 1.6, 1.6, w - 3.2, h - 3.2, "panel-right", { rx: 0.8 }) +
        line2(ctx, `M${w / 2} 3.4V${h - 3.6}`, "paperwhite-top", 1.8) + line2(ctx, ribs, "paperwhite-top", 1.2);
    } });
  }
  return out;
}

/** The helix: its axis, radius, height and twist. */
const HELIX = { r: 12.5, h: 50, turns: 1.25, rungs: 10, flat: 0.3 };

function healthOmicsProp(ctx, c) {
  // A double helix on a lab stand; the screen behind it lines up the letters read from it.
  const z = c.z, sx = c.x + 2, sy = c.y - 20, sw = 26, sh = 28;
  let out = roundedBox(ctx, { x: sx + 7, y: sy - 3, z, w: 12, d: 9, h: 2, r: 1.2, material: "metal" });
  out += roundedBox(ctx, { x: sx + 11, y: sy, z: z + 2, w: 4, d: 2, h: 8, r: 0.6, material: "metal" });
  const BASES = ["red", "yellow", "blue", "green"];
  out += sheet(ctx, { x: sx, y: sy, z: z + 10, w: sw, h: sh, t: 2.6, material: "charcoal", draw: (w, h) => {
    let f = box2(ctx, 1.6, 1.6, w - 3.2, h - 3.2, "paperwhite-top", { rx: 0.8 });
    // Reads stacked under the reference: the same letters, shifted; one differs.
    const seq = [0, 2, 1, 3, 0, 1, 2];
    for (let r = 0; r < 6; r++) for (let k = 0; k < 7; k++) {
      if (r > 0 && (k < (r * 2) % 3 || k > 6 - (r % 3))) continue;
      const b = r === 3 && k === 3 ? 0 : seq[k];
      f += box2(ctx, 2.9 + k * 2.95, 3.2 + r * 3.7, 2.5, 2.6, `${BASES[b]}-top`, { rx: 0.4 });
    }
    return f;
  } });
  // The helix. At angle a, a strand sits cos(a) to the right of the axis and sin(a) toward the viewer (a little less, so the rungs stay apart).
  const { r, h, turns, rungs, flat } = HELIX, ax = c.x - 8, ay = c.y + 8, z0 = z + 6;
  out += cylinder(ctx, { cx: ax, cy: ay, z, r: 12.5, h: 3, material: "metal" });
  const at = (t, phase) => {
    const a = (t * turns * 360 + phase) * DEG, u = r * Math.cos(a) * Math.SQRT1_2, k = r * flat * Math.sin(a) * Math.SQRT1_2;
    return [ax + u + k, ay - u + k, z0 + t * h];
  };
  /** The runs of one strand that lie in front of the axis, or behind it. */
  const runs = (phase, front) => {
    const list = [];
    let cur = null;
    for (let i = 0; i <= 120; i++) {
      const t = i / 120, isFront = Math.sin((t * turns * 360 + phase) * DEG) > -1e-9;
      if (isFront === front) (cur ??= []).push(at(t, phase));
      else { if (cur) list.push(cur); cur = null; }
    }
    if (cur) list.push(cur);
    return list.filter((p) => p.length > 1);
  };
  const A = 0, B = 180, W = 4.6;
  for (const [ph, m] of [[A, `${HC}-left`], [B, "purple-left"]]) for (const p of runs(ph, false)) out += tube(ctx, p, m, W);
  for (let i = 0; i < rungs; i++) {
    const t = (i + 0.5) / rungs, p = at(t, A), q = at(t, B), mid = p.map((v, k) => (v + q[k]) / 2), b = (i * 3 + (i >> 1)) % 4;
    out += path3(ctx, [p, q], { sw: 4.6 }) + path3(ctx, [p, mid], { color: `${BASES[b]}-top`, sw: 2.8, cap: "butt" }) + path3(ctx, [mid, q], { color: `${BASES[b ^ 2]}-top`, sw: 2.8, cap: "butt" });
  }
  for (const [ph, m] of [[A, `${HC}-top`], [B, "purple-top"]]) for (const p of runs(ph, true)) out += tube(ctx, p, m, W);
  return out;
}

function connectHealthProp(ctx, c) {
  // A robot with a headset and a red cross talks with a patient and books the visit on the calendar.
  const z = c.z, x = c.x - 27, y = c.y - 2, hw = 25, hd = 19, hh = 19, bh = 17, Z = z + bh;
  let out = speech(ctx, { x: c.x + 2, y: c.y - 22, z: z + 33, w: 24, h: 15, material: "paperwhite", draw: (w, h) => heartbeat(ctx, 3, h / 2 + 1.6, w - 6, 5.4, "red-top", 1.6) });
  // The calendar: a header with two rings, days, and the booked one ticked.
  const kx = c.x + 4, ky = c.y - 14, kw = 23, kh = 25;
  out += roundedBox(ctx, { x: kx + 2, y: ky - 2, z, w: kw - 4, d: 7, h: 2, r: 1, material: "charcoal" });
  out += sheet(ctx, { x: kx, y: ky, z: z + 2, w: kw, h: kh, t: 2.4, draw: (w) => {
    let f = box2(ctx, 0, 0, w, 6, "red-top", { rx: 0.7, sw: 0.9 }) + dot(ctx, 6, 3, 1.1, "paperwhite-top", 0.6) + dot(ctx, w - 6, 3, 1.1, "paperwhite-top", 0.6);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) if (!(r === 1 && (k === 1 || k === 2)) && !(r === 2 && (k === 1 || k === 2))) f += box2(ctx, 2.4 + k * 4.8, 8.2 + r * 5.3, 3.8, 3.8, "stone-top", { rx: 0.4 });
    return f + box2(ctx, 7.2, 13.5, 8.6, 9.1, `${HC}-top`, { rx: 0.8, sw: 0.9 }) + line2(ctx, "M9 18.2l2 2.2l3.2 -4.8", "ink", 1.6);
  } });
  // The robot: body, head, headset.
  out += roundedBox(ctx, { x: x + 4, y: y + 3, z, w: hw - 8, d: hd - 6, h: bh, r: 3, material: "paperwhite" });
  out += onFace(ctx, "left", x + 4, y + hd - 3, Z, cross(ctx, (hw - 8) / 2, 10.6, 8.6));
  out += roundedBox(ctx, { x, y, z: Z, w: hw, d: hd, h: hh, r: 5, material: HC });
  out += onFace(ctx, "left", x, y + hd, Z + hh, box2(ctx, 4, 4.4, hw - 8, 10.4, "panel-left", { rx: 3, sw: 0.9 }) +
    dot(ctx, hw * 0.34, 8.6, 1.9, `${HC}-top`, 0.4) + dot(ctx, hw * 0.66, 8.6, 1.9, `${HC}-top`, 0.4) + line2(ctx, `M${hw * 0.42} 12q${hw * 0.08} 1.4 ${hw * 0.16} 0`, "paperwhite-top", 1));
  const my = y + hd / 2, top = Z + hh;
  out += tube(ctx, [[x, my, top - 1], [x, my, top + 2], [x + 3, my, top + 3.4], [x + hw - 3, my, top + 3.4], [x + hw, my, top + 2], [x + hw, my, top - 6]], "charcoal-top", 2);
  out += roundedBox(ctx, { x: x + hw, y: my - 4, z: Z + 5, w: 3, d: 8, h: 9, r: 1.2, material: "charcoal" });
  return out + tube(ctx, [[x + hw + 2, my + 3, Z + 6], [x + hw + 2, y + hd + 2, Z + 4], [x + hw - 5, y + hd + 2, Z + 4]], "charcoal-top", 1.2) +
    sphere(ctx, { cx: x + hw - 5, cy: y + hd + 2, cz: Z + 4, r: 1.5, fill: "charcoal-top", shine: false });
}

function healthScribeProp(ctx, c) {
  // A doctor and a patient talk; AI writes the visit down as a clinical note in front of them.
  const z = c.z;
  let out = speech(ctx, { x: c.x - 22, y: c.y + 3, z: z + 37, w: 19, h: 12, draw: (w) => lines(ctx, 3.4, 4.4, w - 6.8, 2, 3.4) });
  out += speech(ctx, { x: c.x - 1, y: c.y - 20, z: z + 34, w: 17, h: 11, material: "yellow", flip: true, draw: (w) => lines(ctx, 3.2, 4, w - 6.4, 2, 3.2) });
  const person = (cx, cy, shirt) => cylinder(ctx, { cx, cy, z, r: 7.4, h: 20, material: shirt });
  const head = (cx, cy) => sphere(ctx, { cx, cy, cz: z + 25.5, r: 6.2, fill: "skin-top" });
  // The patient, on the right.
  out += person(c.x + 18, c.y - 16, "blue") + head(c.x + 18, c.y - 16);
  // The doctor, on the left: a white coat and a stethoscope round the neck.
  const dx = c.x - 18, dy = c.y + 12;
  out += person(dx, dy, "paperwhite");
  const on = (a, h) => [dx + 7.6 * Math.cos(a * DEG), dy + 7.6 * Math.sin(a * DEG), z + h];
  out += path3(ctx, [on(45, 20), on(45, 0)], { sw: 1 });
  out += tube(ctx, [on(100, 20), on(88, 15), on(66, 11), on(45, 10), on(24, 11), on(2, 15), on(-10, 20)], `${HC}-top`, 1.4);
  out += tube(ctx, [on(45, 10), on(45, 6)], `${HC}-top`, 1.4);
  const [px, py] = ctx.P(...on(45, 5));
  out += dot(ctx, px, py, 2.4, "metal-top", 1) + head(dx, dy);
  // The note: sections with their own heading colours, and the AI star.
  out += sheet(ctx, { x: c.x - 2, y: c.y + 12, z, w: 26, h: 27, t: 2, draw: (w) =>
    box2(ctx, 0, 0, w, 5, `${HC}-top`, { rx: 0.7, sw: 0.9 }) + cross(ctx, 5.4, 10, 6) + lines(ctx, 10.4, 8.8, w - 14, 2, 2.8) +
    ["red", "blue"].map((m, k) => box2(ctx, 2.6, 15 + k * 6, 6.4, 2.6, `${m}-top`, { rx: 0.8 }) + lines(ctx, 11, 16.2 + k * 6, w - 14, 2, 2.6)).join("") });
  return out + star4(ctx, { ox: c.x + 24, y: c.y + 13, oz: z + 28, R: 7 });
}

/* ---------- services ---------- */

const svc = (id, name, desc, prop, propH) => service({ id, group, name, desc, prop, propH });

export const awsHealthLake = svc("healthlake", "AWS HealthLake", "Lưu trữ và phân tích dữ liệu y tế", healthLakeProp, 36);
export const awsHealthImaging = svc("healthimaging", "AWS HealthImaging", "Quản lý hình ảnh y khoa", healthImagingProp, 38);
export const awsHealthOmics = svc("healthomics", "AWS HealthOmics", "Phân tích dữ liệu sinh học và gene", healthOmicsProp, 58);
export const awsConnectHealth = svc("connect-health", "Amazon Connect Health", "AI agent hỗ trợ quy trình y tế", connectHealthProp, 48);
export const awsHealthScribe = svc("healthscribe", "AWS HealthScribe", "Tạo ghi chú lâm sàng bằng AI", healthScribeProp, 49);

/** The 7 Healthcare & Life Sciences items, in catalog order. References keep the id of the first drawing. */
export const HEALTHCARE_SERVICES = Object.freeze([
  awsHealthLake, awsHealthImaging, awsHealthOmics, awsConnectHealth,
  reference(awsComprehendMedical, { group, desc: "Phân tích văn bản lâm sàng" }),
  reference(awsTranscribeMedical, { group, desc: "Chuyển lời nói y tế thành văn bản" }),
  awsHealthScribe,
]);
