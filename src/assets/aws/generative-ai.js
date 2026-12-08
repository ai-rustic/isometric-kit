/**
 * Group 6 · Artificial Intelligence & Generative AI – Trí tuệ nhân tạo tạo sinh (23 items).
 *
 * Built after the Compute template (`compute.js`):
 *   1. one `service()` per catalog item, each with its own prop drawing
 *   2. `reference()` for a service drawn in an earlier group (none here: no
 *      item of this group is listed in groups 1–5)
 *   3. the group list `GENERATIVE_AI_SERVICES`, in catalog order
 * Motifs: layered rock is Bedrock (the base the models stand on), a robot is
 * an AI agent, a lab flask is SageMaker, a four-point star is a Nova model,
 * a speech bubble is an AI assistant, a sparkle is generated content.
 * Props draw around c = the centre of the footprint; keep them inside ±28.
 */

import { polyPath, openPath } from "../../core/context.js";
import { roundedBox, cylinder, sphere, onFace } from "../../core/shapes.js";
import { service } from "./service.js";
import { server, slab, building } from "./props.js";

const group = "generative-ai";
const DEG = Math.PI / 180;
const f2 = (n) => n.toFixed(2);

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

/** A line on the ground, in world points relative to (cx, cy). */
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

/**
 * Bedrock: layers of rock, each a little smaller than the one below.
 * Returns the drawing and the height of its top.
 */
function strata(ctx, { cx, cy, z, w, d, layers = ["stone", "yellow", "orange"], h = 5, step = 4 }) {
  let out = "";
  layers.forEach((m, i) => {
    const W = w - 2 * step * i, D = d - 2 * step * i;
    out += roundedBox(ctx, { x: cx - W / 2, y: cy - D / 2, z: z + i * h, w: W, d: D, h, r: 2, material: m });
    // A crack line on the front of each layer, so it reads as rock.
    out += onFace(ctx, "left", cx - W / 2, cy + D / 2, z + (i + 1) * h,
      `<path d="M${W * 0.18} ${h * 0.55}l3 -1.4 4 1.2 3 -0.8" ${ctx.paint({ stroke: "ink", sw: 0.7, opacity: 0.45 })}/>`);
  });
  return { out, top: z + layers.length * h };
}

/** A four-point star standing in the x–z plane, centred on (ox, oz). */
function star(ctx, { ox, y, oz, r, t = 2.5, material = "yellow" }) {
  const k = r * 0.3;
  const P = [[0, r], [k, k], [r, 0], [k, -k], [0, -r], [-k, -k], [-r, 0], [-k, k]];
  return slab(ctx, { y, t, material, pts: P.map(([u, v]) => [ox + u, oz + v]) });
}

/** A star with many rays (a sunburst) standing in the x–z plane. */
function burst(ctx, { ox, y, oz, r, rays = 8, t = 3, material = "orange" }) {
  const P = [];
  for (let i = 0; i < rays * 2; i++) {
    const a = (90 + (i * 180) / rays) * DEG, R = i % 2 ? r * 0.38 : r;
    P.push([ox + R * Math.cos(a), oz + R * Math.sin(a)]);
  }
  return slab(ctx, { y, t, material, pts: P });
}

/**
 * A speech bubble standing in the x–z plane: (x, z) is the tip of its tail,
 * the body rises from z + 5 to z + h. Returns the corner for face content.
 */
function bubble(ctx, { x, y, z, w, h, t = 2.5, material = "paperwhite", R = 4 }) {
  const b = z + 5, T = z + h;
  const pts = ring(x + w - R, b + R, R, -90, 0, 5)
    .concat(ring(x + w - R, T - R, R, 0, 90, 5))
    .concat(ring(x + R, T - R, R, 90, 180, 5))
    .concat(ring(x + R, b + R, R, 180, 270, 5))
    .concat([[x + 7, b], [x + 3, z], [x + 13, b]]);
  return { out: slab(ctx, { y, t, material, pts, smooth: true }), face: [x, y + t, T] };
}

/**
 * A robot: the shape of an AI agent. (x, y, z) is the back corner of its
 * head's footprint; the face looks toward +y.
 */
function robot(ctx, { x, y, z, s = 1, body = "metal", head = "blue", eyes = "teal-top", square = false, light = "orange-top" }) {
  const hw = 14 * s, hd = 11 * s, hh = 11 * s, bw = 10 * s, bd = 8 * s, bh = 9 * s;
  let out = roundedBox(ctx, { x: x + (hw - bw) / 2, y: y + (hd - bd) / 2, z, w: bw, d: bd, h: bh, r: 2 * s, material: body });
  out += onFace(ctx, "left", x + (hw - bw) / 2, y + (hd + bd) / 2, z + bh,
    `<rect x="${f2(bw * 0.3)}" y="${f2(bh * 0.25)}" width="${f2(bw * 0.4)}" height="${f2(bh * 0.3)}" rx="0.8" ${ctx.paint({ fill: "yellow-top", stroke: "ink", sw: 0.6 })}/>`);
  const Z = z + bh;
  out += roundedBox(ctx, { x, y, z: Z, w: hw, d: hd, h: hh, r: square ? 0.8 : 3 * s, material: head });
  const eye = (u) => square
    ? `<rect x="${f2(u - 1.8 * s)}" y="${f2(hh * 0.3)}" width="${f2(3.6 * s)}" height="${f2(3.2 * s)}" ${ctx.paint({ fill: eyes, stroke: "ink", sw: 0.7 })}/>`
    : `<circle cx="${f2(u)}" cy="${f2(hh * 0.42)}" r="${f2(1.9 * s)}" ${ctx.paint({ fill: eyes, stroke: "ink", sw: 0.7 })}/>`;
  out += onFace(ctx, "left", x, y + hd, Z + hh,
    eye(hw * 0.3) + eye(hw * 0.7) +
    `<path d="M${f2(hw * 0.36)} ${f2(hh * 0.74)}h${f2(hw * 0.28)}" ${ctx.paint({ stroke: "ink", sw: 1 })}/>`);
  const top = [x + hw / 2, y + hd / 2, Z + hh];
  out += line3(ctx, top, [top[0], top[1], top[2] + 5 * s], { sw: 1.2 });
  out += sphere(ctx, { cx: top[0], cy: top[1], cz: top[2] + 5 * s + 1.4 * s, r: 1.6 * s, fill: light });
  return out;
}

/** Height of a robot of scale s, antenna ball included. */
const robotH = (s = 1) => s * (9 + 11 + 5 + 3);

/** A cone frustum standing on the ground, (cx, cy) its axis. */
function frustum(ctx, { cx, cy, z, r0, r1, h, material = "blue" }) {
  const run = (r, a0, a1, Z) => ring(cx, cy, r, a0, a1, 18).map(([u, v]) => ctx.P(u, v, Z));
  const wall = (a0, a1) => polyPath(run(r0, a0, a1, z).concat(run(r1, a0, a1, z + h).reverse()));
  const back = ring(cx, cy, r0, 135, -45, 36).map(([u, v]) => ctx.P(u, v, z));
  const a = ctx.P(cx + r1 * Math.cos(135 * DEG), cy + r1 * Math.sin(135 * DEG), z + h);
  const b = ctx.P(cx + r1 * Math.cos(-45 * DEG), cy + r1 * Math.sin(-45 * DEG), z + h);
  return (
    `<path d="${wall(-45, 45)}" ${ctx.paint({ fill: `${material}-right`, stroke: `${material}-right`, sw: 0.6 })}/>` +
    `<path d="${wall(45, 135)}" ${ctx.paint({ fill: `${material}-left`, stroke: `${material}-left`, sw: 0.6 })}/>` +
    `<path d="${openPath([a, ...back, b])}" ${ctx.paint({ stroke: "ink" })}/>` +
    onFace(ctx, "top", cx, cy, z + h, `<circle r="${r1}" ${ctx.paint({ fill: `${material}-top`, stroke: "ink" })}/>`)
  );
}

/** A lab flask: a cone of liquid under glass, a neck and a lip. */
function flask(ctx, { cx, cy, z, s = 1, liquid = "teal" }) {
  let out = frustum(ctx, { cx, cy, z, r0: 12 * s, r1: 8 * s, h: 8 * s, material: liquid });
  out += frustum(ctx, { cx, cy, z: z + 8 * s, r0: 8 * s, r1: 3.6 * s, h: 9 * s, material: "blue" });
  out += cylinder(ctx, { cx, cy, z: z + 17 * s, r: 3.6 * s, h: 8 * s, material: "blue" });
  out += cylinder(ctx, { cx, cy, z: z + 25 * s, r: 4.6 * s, h: 1.6 * s, material: "metal" });
  // A shine on the glass.
  const p = ctx.P(cx - 4 * s, cy + 6 * s, z + 12 * s), q = ctx.P(cx - 2 * s, cy + 3 * s, z + 20 * s);
  out += `<path d="M${f2(p[0])} ${f2(p[1])}L${f2(q[0])} ${f2(q[1])}" ${ctx.paint({ stroke: "#ffffff", sw: 1.4, opacity: 0.6 })}/>`;
  return out;
}

/** Height of a flask of scale s. */
const flaskH = (s = 1) => 26.6 * s;

/** A cog standing in the x–z plane, centred on (ox, oz). */
function gear(ctx, { ox, y, oz, r, t = 3, teeth = 8, material = "metal" }) {
  const P = [];
  const n = teeth * 4;
  for (let i = 0; i < n; i++) {
    const a = (i * 360) / n * DEG, R = (i % 4 < 2) ? r : r * 0.78;
    P.push([ox + R * Math.cos(a), oz + R * Math.sin(a)]);
  }
  let out = slab(ctx, { y, t, material, pts: P });
  out += onFace(ctx, "left", ox - r, y + t, oz + r,
    `<circle cx="${r}" cy="${r}" r="${f2(r * 0.3)}" ${ctx.paint({ fill: "charcoal-left", stroke: "ink", sw: 0.8 })}/>`);
  return out;
}

/** An upright screen on a stand. `draw(w, h)` fills its face (local units). */
function monitor(ctx, { x, y, z, w, h, foot = 8, frame = "charcoal", draw }) {
  const cx = x + w / 2;
  let out = roundedBox(ctx, { x: cx - 9, y: y - 6, z, w: 18, d: 12, h: 2.5, r: 1.5, material: frame });
  out += roundedBox(ctx, { x: cx - 2, y: y - 2, z: z + 2.5, w: 4, d: 3, h: foot, r: 0.8, material: frame });
  out += slab(ctx, { y: y + 1, t: 2.5, material: frame, pts: [[x, z + foot], [x + w, z + foot], [x + w, z + foot + h], [x, z + foot + h]] });
  out += onFace(ctx, "left", x, y + 3.5, z + foot + h,
    `<rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="1.2" ${ctx.paint({ fill: "panel-left" })}/>` + draw(w, h));
  return out;
}

/** A sheet of paper standing in the x–z plane with text lines on it. */
function sheet(ctx, { x, y, z, w = 12, h = 15, material = "paperwhite", mark = "blue-left" }) {
  let out = slab(ctx, { y, t: 1.2, material, pts: [[x, z], [x + w, z], [x + w, z + h], [x, z + h]] });
  let f = `<rect x="2" y="2" width="${w - 4}" height="3" rx="0.6" ${ctx.paint({ fill: mark })}/>`;
  for (let k = 0; k < 3; k++) f += `<path d="M2 ${7.5 + k * 2.6}h${w - 4 - (k % 2) * 3}" ${ctx.paint({ stroke: "ink", sw: 0.7, opacity: 0.45 })}/>`;
  out += onFace(ctx, "left", x, y + 1.2, z + h, f);
  return out;
}

/** Three dots: the assistant is typing. */
const dots = (ctx, w, v, color = "ink") =>
  [0.3, 0.5, 0.7].map((k) => `<circle cx="${f2(w * k)}" cy="${f2(v)}" r="1.6" ${ctx.paint({ fill: color })}/>`).join("");

/* ---------- props ---------- */

function bedrockProp(ctx, c) {
  // Layered rock with models on top: the base for building with generative AI.
  const S = strata(ctx, { cx: c.x, cy: c.y, z: c.z, w: 52, d: 52 });
  let out = S.out;
  out += sphere(ctx, { cx: c.x - 9, cy: c.y - 9, cz: S.top + 4, r: 4, fill: "purple-top" });
  out += star(ctx, { ox: c.x + 1, y: c.y - 1, oz: S.top + 13, r: 13 });
  out += sphere(ctx, { cx: c.x + 10, cy: c.y + 10, cz: S.top + 3.5, r: 3.5, fill: "teal-top" });
  return out;
}

function agentCoreProp(ctx, c) {
  // An agent at work on the Bedrock: a robot with a cog that keeps it running.
  const S = strata(ctx, { cx: c.x, cy: c.y, z: c.z, w: 52, d: 52, layers: ["stone", "orange"] });
  let out = S.out;
  out += gear(ctx, { ox: c.x + 8, y: c.y - 14, oz: S.top + 12, r: 11, material: "teal" });
  out += robot(ctx, { x: c.x - 14, y: c.y - 2, z: S.top, s: 1.15 });
  return out;
}

function agentsClassicProp(ctx, c) {
  // The first kind of agent: an older, boxy robot on the Bedrock.
  const S = strata(ctx, { cx: c.x, cy: c.y, z: c.z, w: 44, d: 44, layers: ["stone", "metal"] });
  return S.out + robot(ctx, { x: c.x - 9, y: c.y - 7, z: S.top, s: 1.3, body: "charcoal", head: "stone", eyes: "yellow-top", square: true, light: "red-top" });
}

function knowledgeBasesProp(ctx, c) {
  // Books on the Bedrock feed a sparkle: answers grounded in your own documents (RAG).
  const S = strata(ctx, { cx: c.x, cy: c.y, z: c.z, w: 52, d: 52, layers: ["stone"] });
  let out = S.out;
  const books = [["blue", 0], ["red", 2], ["green", -1], ["purple", 1]];
  books.forEach(([m, dx], i) => {
    const x = c.x - 26 + dx, y = c.y - 20, z = S.top + i * 5, w = 22, d = 15;
    out += roundedBox(ctx, { x, y, z, w, d, h: 5, r: 1, material: m });
    out += onFace(ctx, "right", x + w, y + d, z + 5, `<rect x="1.2" y="1.2" width="${d - 2.4}" height="2.6" ${ctx.paint({ fill: "paperwhite-top" })}/>`);
  });
  out += groundLine(ctx, c.x, c.y, S.top, "M-4 -6C4 -6 8 -6 10 -2", { color: "teal-left", sw: 1.6, dash: "3 2" });
  out += star(ctx, { ox: c.x + 14, y: c.y + 2, oz: S.top + 12, r: 12 });
  return out;
}

function guardrailsProp(ctx, c) {
  // A railing all around a sparkle: AI output stays inside safe bounds.
  const S = strata(ctx, { cx: c.x, cy: c.y, z: c.z, w: 54, d: 54, layers: ["stone"] });
  let out = S.out;
  const z = S.top, A = 22, H = 14;
  const post = (u, v) => roundedBox(ctx, { x: c.x + u - 1.6, y: c.y + v - 1.6, z, w: 3.2, d: 3.2, h: H, r: 0.6, material: "charcoal" });
  const rails = (a, b) => [7, 13].map((h) => rod(ctx, [c.x + a[0], c.y + a[1], z + h], [c.x + b[0], c.y + b[1], z + h], "yellow-top", 1.8)).join("");
  const nw = [-A, -A], ne = [A, -A], sw = [-A, A], se = [A, A];
  // Back sides first.
  out += post(...nw) + post(0, -A) + post(-A, 0) + post(...ne) + post(...sw);
  out += rails(nw, ne) + rails(nw, sw);
  out += star(ctx, { ox: c.x, y: c.y, oz: z + 14, r: 13 });
  out += post(A, 0) + post(0, A) + post(...se);
  out += rails(ne, se) + rails(sw, se);
  return out;
}

function bedrockGatewayProp(ctx, c) {
  // Models wait on the Bedrock behind a barrier that decides who may pass.
  const S = strata(ctx, { cx: c.x - 8, cy: c.y - 8, z: c.z, w: 36, d: 36, layers: ["stone", "orange"] });
  let out = S.out;
  out += sphere(ctx, { cx: c.x - 16, cy: c.y - 12, cz: S.top + 5, r: 5, fill: "purple-top" });
  out += sphere(ctx, { cx: c.x - 4, cy: c.y - 16, cz: S.top + 5, r: 5, fill: "teal-top" });
  out += sphere(ctx, { cx: c.x - 6, cy: c.y - 2, cz: S.top + 5, r: 5, fill: "yellow-top" });
  // The barrier: a post and a striped arm along x, in front.
  const px = c.x + 18, py = c.y + 18, z = c.z;
  out += roundedBox(ctx, { x: px - 4, y: py - 4, z, w: 8, d: 8, h: 14, r: 1.5, material: "charcoal" });
  const a = [px - 4, py, z + 11], b = [c.x - 18, py, z + 11];
  out += line3(ctx, a, b, { sw: 5.2 }) + line3(ctx, a, b, { color: "paperwhite-top", sw: 3.6 }) + line3(ctx, a, b, { color: "red-top", sw: 3.6, dash: "4 4" });
  out += sphere(ctx, { cx: px, cy: py, cz: z + 16, r: 2.4, fill: "red-top" });
  return out;
}

function sageMakerProp(ctx, c) {
  // One table for data and AI: a database and a flask side by side.
  const z = c.z;
  let out = cylinder(ctx, { cx: c.x, cy: c.y, z, r: 27, h: 4, material: "teal" });
  const Z = z + 4;
  for (let i = 0; i < 3; i++) {
    out += cylinder(ctx, { cx: c.x - 14, cy: c.y + 6, z: Z + i * 8, r: 10, h: 6, material: "blue" });
  }
  out += groundLine(ctx, c.x, c.y, Z, "M-6 4C-2 4 0 0 2 -2", { color: "purple-left", sw: 1.6, dash: "3 2" });
  out += flask(ctx, { cx: c.x + 10, cy: c.y - 6, z: Z, s: 1 });
  return out;
}

function sageMakerAiProp(ctx, c) {
  // A big flask with a small network bubbling up: models are trained, then go to a server.
  const z = c.z, fx = c.x - 8, fy = c.y - 8, s = 1.15;
  let out = server(ctx, { x: c.x + 12, y: c.y - 28, z, w: 14, d: 12, h: 18, bays: 2 });
  out += cylinder(ctx, { cx: fx, cy: fy, z, r: 16, h: 3, material: "charcoal" });
  out += flask(ctx, { cx: fx, cy: fy, z: z + 3, s, liquid: "purple" });
  // The network: three nodes joined above the neck.
  const top = z + 3 + flaskH(s);
  const N = [[fx - 6, fy, top + 10], [fx + 6, fy, top + 6], [fx, fy, top + 18]];
  for (const [i, j] of [[0, 1], [1, 2], [0, 2]]) out += line3(ctx, N[i], N[j], { color: "purple-left", sw: 1.4 });
  for (const p of N) out += sphere(ctx, { cx: p[0], cy: p[1], cz: p[2], r: 2.6, fill: "purple-top" });
  out += groundLine(ctx, c.x, c.y, z, "M6 -2L20 -2L20 -12", { color: "green-left", sw: 2 });
  return out;
}

function novaProp(ctx, c) {
  // A family of stars of different sizes: Amazon's own models.
  const z = c.z;
  let out = roundedBox(ctx, { x: c.x - 26, y: c.y - 6, z, w: 52, d: 12, h: 4, r: 2, material: "charcoal" });
  out += star(ctx, { ox: c.x - 16, y: c.y - 1, oz: z + 4 + 9, r: 9, material: "teal" });
  out += star(ctx, { ox: c.x + 2, y: c.y - 1, oz: z + 4 + 17, r: 17, material: "yellow" });
  out += star(ctx, { ox: c.x + 20, y: c.y - 1, oz: z + 4 + 6, r: 6, material: "orange" });
  return out;
}

function ergoProp(ctx, c) {
  // A star between two code brackets: a model that writes code and runs agents.
  const z = c.z, y = c.y - 2, H = 30;
  let out = roundedBox(ctx, { x: c.x - 27, y: c.y - 8, z, w: 54, d: 16, h: 3, r: 2, material: "stone" });
  const Z = z + 3;
  const left = [[-12, 0], [-27, H / 2], [-12, H], [-7, H], [-21, H / 2], [-7, 0]];
  const right = left.map(([u, v]) => [-u, v]).reverse();
  out += slab(ctx, { y, t: 4, material: "purple", pts: left.map(([u, v]) => [c.x + u, Z + v]) });
  out += star(ctx, { ox: c.x, y, oz: Z + H / 2, r: 10, t: 3, material: "yellow" });
  out += slab(ctx, { y, t: 4, material: "purple", pts: right.map(([u, v]) => [c.x + u, Z + v]) });
  return out;
}

function novaActProp(ctx, c) {
  // A browser window with a pointer that clicks by itself; a small star is the model behind it.
  const z = c.z, x = c.x - 26, y = c.y - 6, w = 46, h = 32;
  let out = roundedBox(ctx, { x: x + 2, y: y - 2, z, w: w - 4, d: 6, h: 2, r: 1, material: "charcoal" });
  out += slab(ctx, { y, t: 2.5, material: "paperwhite", pts: [[x, z + 2], [x + w, z + 2], [x + w, z + 2 + h], [x, z + 2 + h]] });
  let f = `<rect x="0" y="0" width="${w}" height="6" ${ctx.paint({ fill: "blue-top", stroke: "ink", sw: 0.8 })}/>`;
  f += ["red-top", "yellow-top", "green-top"].map((m, i) => `<circle cx="${3.5 + i * 4}" cy="3" r="1.3" ${ctx.paint({ fill: m, stroke: "ink", sw: 0.4 })}/>`).join("");
  f += `<rect x="4" y="10" width="18" height="12" rx="1" ${ctx.paint({ fill: "metal-left" })}/>`;
  f += `<path d="M26 11h14M26 15h10M26 19h12" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.45 })}/>`;
  f += `<rect x="26" y="23" width="12" height="5" rx="1.5" ${ctx.paint({ fill: "orange-top", stroke: "ink", sw: 0.7 })}/>`;
  out += onFace(ctx, "left", x, y + 2.5, z + 2 + h, f);
  // The pointer, standing in front of the button.
  const P = [[0, 14], [0, 0], [4, 3.6], [6.5, -1.5], [9, -0.4], [6.6, 4.6], [11, 5]];
  out += slab(ctx, { y: y + 9, t: 2.5, material: "charcoal", pts: P.map(([u, v]) => [c.x + 6 + u, z + 2 + v]) });
  out += star(ctx, { ox: c.x + 18, y: y + 4, oz: z + 2 + h, r: 7, material: "yellow" });
  return out;
}

function quickProp(ctx, c) {
  // A speech bubble with a lightning bolt, and a small chart: fast answers for the business.
  const z = c.z;
  const B = bubble(ctx, { x: c.x - 26, y: c.y - 12, z, w: 34, h: 32, material: "teal" });
  let out = B.out;
  out += onFace(ctx, "left", ...B.face,
    `<path d="M19 3L10 15H16L13 24L23 11H17L20 3Z" ${ctx.paint({ fill: "yellow-top", stroke: "ink", sw: 0.8 })}/>`);
  const bars = [[8, 9, "blue"], [14, 15, "green"], [20, 21, "orange"]];
  for (const [u, h, m] of bars) out += roundedBox(ctx, { x: c.x + u - 3, y: c.y + 10, z, w: 6, d: 6, h, r: 1, material: m });
  return out;
}

function qBusinessProp(ctx, c) {
  // An office building and a speech bubble: an assistant that knows the company's data.
  const z = c.z;
  let out = building(ctx, { x: c.x - 28, y: c.y - 28, z, w: 24, d: 22, h: 22, roof: "blue" });
  const B = bubble(ctx, { x: c.x - 6, y: c.y + 8, z, w: 32, h: 26, material: "purple" });
  out += B.out + onFace(ctx, "left", ...B.face, dots(ctx, 32, 10));
  return out;
}

function qDeveloperProp(ctx, c) {
  // A laptop with code and a speech bubble: an assistant that helps write code.
  const z = c.z;
  const B = bubble(ctx, { x: c.x - 2, y: c.y - 20, z, w: 28, h: 26, material: "purple" });
  let out = B.out + onFace(ctx, "left", ...B.face,
    `<path d="M9 6L5 10.5L9 15M19 6L23 10.5L19 15M15.5 5L12.5 16" ${ctx.paint({ stroke: "ink", sw: 1.3 })}/>`);
  const lx = c.x - 28, ly = c.y + 6, lw = 26, ld = 18;
  out += roundedBox(ctx, { x: lx, y: ly, z, w: lw, d: ld, h: 2, r: 1.5, material: "metal" });
  out += slab(ctx, { y: ly, t: 1.6, material: "charcoal", pts: [[lx, z + 2], [lx + lw, z + 2], [lx + lw, z + 19], [lx, z + 19]] });
  let f = `<rect x="1.5" y="1.5" width="${lw - 3}" height="14" rx="0.8" ${ctx.paint({ fill: "panel-left" })}/>`;
  for (const [u, v, l, m] of [[3, 4, 10, "teal-top"], [6, 7, 12, "orange-top"], [6, 10, 8, "purple-top"], [3, 13, 6, "teal-top"]]) {
    f += `<path d="M${u} ${v}h${l}" ${ctx.paint({ stroke: m, sw: 1.2 })}/>`;
  }
  out += onFace(ctx, "left", lx, ly + 1.6, z + 19, f);
  out += onFace(ctx, "top", lx, ly, z + 2, `<rect x="2" y="3" width="${lw - 4}" height="${ld - 7}" rx="0.6" ${ctx.paint({ fill: "metal-left", opacity: 0.7 })}/>`);
  return out;
}

function kiroProp(ctx, c) {
  // An editor with a file tree and a checked task list, tasks lined up in front.
  const z = c.z;
  let out = monitor(ctx, {
    x: c.x - 26, y: c.y - 8, z, w: 52, h: 32, frame: "purple",
    draw: (w, h) => {
      let f = `<rect x="2" y="2" width="12" height="${h - 4}" ${ctx.paint({ fill: "plum-left" })}/>`;
      for (let k = 0; k < 4; k++) f += `<path d="M${4 + (k % 2) * 2} ${6 + k * 5}h6" ${ctx.paint({ stroke: "paperwhite-top", sw: 1, opacity: 0.7 })}/>`;
      for (let k = 0; k < 4; k++) {
        const v = 6 + k * 6, done = k < 3;
        f += `<rect x="18" y="${v - 2}" width="4" height="4" rx="0.6" ${ctx.paint({ fill: done ? "green-top" : "panel-left", stroke: "paperwhite-top", sw: 0.7 })}/>`;
        if (done) f += `<path d="M18.8 ${v}l1.2 1.2 1.8 -2.4" ${ctx.paint({ stroke: "ink", sw: 0.8 })}/>`;
        f += `<path d="M25 ${v}h${18 - (k % 2) * 6}" ${ctx.paint({ stroke: "paperwhite-top", sw: 1, opacity: 0.8 })}/>`;
      }
      return f;
    },
  });
  for (const [u, m] of [[-20, "green"], [-8, "green"], [4, "green"], [16, "stone"]]) {
    out += roundedBox(ctx, { x: c.x + u, y: c.y + 14, z, w: 7, d: 7, h: 7, r: 1.2, material: m });
  }
  return out;
}

function greenlightProp(ctx, c) {
  // A traffic light shows green before the agent may act.
  const z = c.z;
  let out = robot(ctx, { x: c.x - 26, y: c.y - 6, z, s: 1.1 });
  const px = c.x + 14, py = c.y + 6;
  out += cylinder(ctx, { cx: px, cy: py, z, r: 6, h: 2.5, material: "stone" });
  out += cylinder(ctx, { cx: px, cy: py, z: z + 2.5, r: 1.6, h: 18, material: "charcoal" });
  const bx = px - 6, by = py - 4, bz = z + 20, bw = 12, bd = 8, bh = 26;
  out += roundedBox(ctx, { x: bx, y: by, z: bz, w: bw, d: bd, h: bh, r: 2, material: "charcoal" });
  out += onFace(ctx, "left", bx, by + bd, bz + bh,
    [["red-left", 0.35], ["yellow-left", 0.35], ["green-top", 1]].map(([m, o], i) =>
      `<circle cx="${bw / 2}" cy="${5 + i * 8}" r="3" ${ctx.paint({ fill: m, stroke: "ink", sw: 0.6, opacity: o })}/>`).join("") +
    `<circle cx="${bw / 2 - 1}" cy="20" r="1" ${ctx.paint({ fill: "#ffffff", opacity: 0.7 })}/>`);
  return out;
}

function agentRegistryProp(ctx, c) {
  // A board of registered agents, each with a tick: one list of every agent.
  const z = c.z, x = c.x - 26, y = c.y - 6, w = 52, h = 36;
  let out = roundedBox(ctx, { x, y: y - 4, z, w, d: 10, h: 3, r: 1.5, material: "stone" });
  out += slab(ctx, { y, t: 3, material: "yellow", pts: [[x + 1, z + 3], [x + w - 1, z + 3], [x + w - 1, z + 3 + h], [x + 1, z + 3 + h]] });
  let f = "";
  const heads = ["blue-top", "teal-top", "purple-top", "orange-top", "green-top", "metal-top"];
  heads.forEach((m, i) => {
    const u = 4 + (i % 3) * 16, v = 4 + Math.floor(i / 3) * 16;
    f += `<rect x="${u}" y="${v}" width="14" height="13" rx="1.5" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.7 })}/>`;
    f += `<rect x="${u + 2}" y="${v + 2}" width="8" height="6.5" rx="1.5" ${ctx.paint({ fill: m, stroke: "ink", sw: 0.6 })}/>`;
    f += `<circle cx="${u + 4.4}" cy="${v + 5}" r="0.9" ${ctx.paint({ fill: "ink" })}/><circle cx="${u + 7.6}" cy="${v + 5}" r="0.9" ${ctx.paint({ fill: "ink" })}/>`;
    f += `<path d="M${u + 2} ${v + 10.8}h7" ${ctx.paint({ stroke: "ink", sw: 0.7, opacity: 0.5 })}/>`;
    f += `<path d="M${u + 10.4} ${v + 6}l1.1 1.2 1.6 -2.4" ${ctx.paint({ stroke: "green-left", sw: 1.1 })}/>`;
  });
  out += onFace(ctx, "left", x + 1, y + 3, z + 3 + h, f);
  return out;
}

function contextProp(ctx, c) {
  // Business documents tied by threads to one bright core: the context an AI works from.
  const z = c.z, cx = c.x, cy = c.y;
  let out = "";
  const cards = [[-26, -12, "blue-left"], [8, -26, "orange-left"], [-26, 10, "green-left"], [10, 10, "purple-left"]];
  for (const [u, v] of cards) out += groundLine(ctx, cx, cy, z, `M0 0L${u + 6} ${v}`, { color: "teal-left", sw: 1.4, dash: "3 2" });
  for (const [u, v, m] of cards.slice(0, 2)) out += sheet(ctx, { x: cx + u, y: cy + v, z, w: 14, h: 18, mark: m });
  out += cylinder(ctx, { cx, cy, z, r: 7, h: 4, material: "charcoal" });
  out += sphere(ctx, { cx, cy, cz: z + 13, r: 8, fill: "teal-top" });
  for (const [u, v, m] of cards.slice(2)) out += sheet(ctx, { x: cx + u, y: cy + v, z, w: 14, h: 18, mark: m });
  return out;
}

function mcpServerProp(ctx, c) {
  // An agent plugged into a server by one cable: one standard way to call AWS.
  const z = c.z;
  let out = groundLine(ctx, c.x, c.y, z, "M-14 0C-6 0 -2 -4 4 -4", { sw: 4 }) + groundLine(ctx, c.x, c.y, z, "M-14 0C-6 0 -2 -4 4 -4", { color: "orange-top", sw: 2.4 });
  out += robot(ctx, { x: c.x - 28, y: c.y - 6, z, s: 1 });
  // The plug, about to enter the server's socket.
  out += roundedBox(ctx, { x: c.x + 3, y: c.y - 7.5, z, w: 7, d: 7, h: 6, r: 1, material: "charcoal" });
  for (const v of [-6, -3]) out += roundedBox(ctx, { x: c.x + 10, y: c.y + v, z: z + 2.4, w: 3, d: 1.2, h: 1.2, r: 0.3, material: "yellow" });
  out += server(ctx, { x: c.x + 13, y: c.y - 14, z, w: 15, d: 20, h: 30, bays: 4 });
  return out;
}

function agentToolkitProp(ctx, c) {
  // An open toolbox with a robot face on its side and tools sticking out.
  const z = c.z, x = c.x - 24, y = c.y - 14, w = 48, d = 28, h = 20;
  // The lid stands open along the back edge.
  let out = slab(ctx, { y: y - 2.5, t: 2.5, material: "orange", pts: [[x, z + h - 2], [x + w, z + h - 2], [x + w, z + h + 12], [x, z + h + 12]] });
  out += roundedBox(ctx, { x, y, z, w, d, h, r: 2, material: "orange" });
  // Tools inside: a wrench and a screwdriver.
  out += rod(ctx, [c.x - 10, c.y - 2, z + h - 4], [c.x - 4, c.y - 2, z + h + 16], "metal-top", 2.4);
  out += sphere(ctx, { cx: c.x - 4, cy: c.y - 2, cz: z + h + 18, r: 3, fill: "metal-top", shine: false });
  out += rod(ctx, [c.x + 8, c.y - 4, z + h - 4], [c.x + 6, c.y - 4, z + h + 10], "metal-top", 1.2);
  out += roundedBox(ctx, { x: c.x + 3.5, y: c.y - 6.5, z: z + h + 8, w: 5, d: 5, h: 8, r: 1.5, material: "red" });
  out += onFace(ctx, "left", x, y + d, z + h,
    `<rect x="${w / 2 - 9}" y="4" width="18" height="12" rx="3" ${ctx.paint({ fill: "blue-top", stroke: "ink", sw: 0.8 })}/>` +
    `<circle cx="${w / 2 - 4}" cy="9" r="1.8" ${ctx.paint({ fill: "teal-top", stroke: "ink", sw: 0.6 })}/><circle cx="${w / 2 + 4}" cy="9" r="1.8" ${ctx.paint({ fill: "teal-top", stroke: "ink", sw: 0.6 })}/>` +
    `<path d="M${w / 2 - 3} 13h6" ${ctx.paint({ stroke: "ink", sw: 0.9 })}/>` +
    `<path d="M2 3H${w - 2}" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.5 })}/>`);
  return out;
}

/** Strands of a braid winding up around an axis, split into back and front runs. */
function braid(ctx, { cx, cy, z, h, r, turns, colors }) {
  const n = 60, runs = [];
  colors.forEach((m, k) => {
    let cur = null;
    for (let i = 0; i <= n; i++) {
      const a = (k * 360) / colors.length + (i / n) * turns * 360;
      const ca = Math.cos(a * DEG), sa = Math.sin(a * DEG);
      const front = ca + sa > 0;
      const p = [cx + r * ca, cy + r * sa, z + (i / n) * h];
      if (!cur || cur.front !== front) {
        if (cur) cur.pts.push(p);
        cur = { front, m, pts: cur ? [cur.pts[cur.pts.length - 1], p] : [p] };
        runs.push(cur);
      } else cur.pts.push(p);
    }
  });
  const draw = (run) => {
    const d = openPath(run.pts.map((p) => ctx.P(...p)));
    return `<path d="${d}" ${ctx.paint({ stroke: "ink", sw: 4.4 })}/><path d="${d}" ${ctx.paint({ stroke: run.m, sw: 2.8 })}/>`;
  };
  return { back: runs.filter((q) => !q.front).map(draw).join(""), front: runs.filter((q) => q.front).map(draw).join("") };
}

function strandsProp(ctx, c) {
  // Three strands braided into one rope that rises to a sparkle: an agent built from a model and its tools.
  const z = c.z;
  let out = cylinder(ctx, { cx: c.x, cy: c.y, z, r: 14, h: 4, material: "charcoal" });
  const B = braid(ctx, { cx: c.x, cy: c.y, z: z + 4, h: 30, r: 5, turns: 1.5, colors: ["teal-top", "orange-top", "purple-top"] });
  out += B.back + B.front;
  out += star(ctx, { ox: c.x, y: c.y - 1, oz: z + 44, r: 9 });
  return out;
}

function claudePlatformProp(ctx, c) {
  // An orange sunburst in front of a cloud: a model family offered through the cloud.
  const z = c.z;
  let out = "";
  // The cloud, standing at the back.
  const C = [[-16, 0], [16, 0]]
    .concat(ring(16, 7, 7, -90, 90, 8).slice(1))
    .concat(ring(5, 13, 9, 10, 150, 10))
    .concat(ring(-9, 10, 8, 40, 200, 10))
    .concat(ring(-16, 6, 6, 140, 270, 6));
  out += slab(ctx, { y: c.y - 18, t: 3, material: "blue", pts: C.map(([u, v]) => [c.x + 6 + u * 0.95, z + 10 + v * 0.95]), smooth: true });
  out += roundedBox(ctx, { x: c.x - 8, y: c.y - 20, z, w: 4, d: 4, h: 10, r: 1, material: "metal" });
  out += roundedBox(ctx, { x: c.x + 16, y: c.y - 20, z, w: 4, d: 4, h: 10, r: 1, material: "metal" });
  out += cylinder(ctx, { cx: c.x - 12, cy: c.y + 10, z, r: 11, h: 4, material: "stone" });
  out += burst(ctx, { ox: c.x - 12, y: c.y + 8, oz: z + 4 + 15, r: 15, rays: 6 });
  return out;
}

function awsAssistantProp(ctx, c) {
  // A speech bubble with a cog in front of servers: an assistant that looks after your resources.
  const z = c.z;
  let out = server(ctx, { x: c.x - 26, y: c.y - 28, z, w: 16, d: 14, h: 30, bays: 4 });
  out += server(ctx, { x: c.x - 6, y: c.y - 28, z, w: 16, d: 14, h: 22, bays: 3 });
  const B = bubble(ctx, { x: c.x - 8, y: c.y + 4, z, w: 32, h: 28, material: "orange" });
  out += B.out;
  let g = "";
  const n = 8, R = 7, r = 5.2, cx = 16, cy = 11.5;
  const P = [];
  for (let i = 0; i < n * 4; i++) {
    const a = ((i * 360) / (n * 4)) * DEG, q = i % 4 < 2 ? R : r;
    P.push(`${f2(cx + q * Math.cos(a))} ${f2(cy + q * Math.sin(a))}`);
  }
  g += `<path d="M${P.join("L")}Z" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.8 })}/>`;
  g += `<circle cx="${cx}" cy="${cy}" r="2.2" ${ctx.paint({ fill: "orange-left", stroke: "ink", sw: 0.7 })}/>`;
  out += onFace(ctx, "left", ...B.face, g);
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, prop, propH) => service({ id, group, name, desc, prop, propH });

export const awsBedrock = svc("bedrock", "Amazon Bedrock", "Nền tảng foundation model và Generative AI", bedrockProp, 41);
export const awsBedrockAgentCore = svc("bedrock-agentcore", "Amazon Bedrock AgentCore", "Xây dựng và vận hành AI agent", agentCoreProp, 10 + robotH(1.15));
export const awsBedrockAgentsClassic = svc("bedrock-agents-classic", "Amazon Bedrock Agents Classic", "AI agent thế hệ trước", agentsClassicProp, 10 + robotH(1.3));
export const awsBedrockKnowledgeBases = svc("bedrock-knowledge-bases", "Amazon Bedrock Knowledge Bases", "Xây dựng hệ thống RAG", knowledgeBasesProp, 29);
export const awsBedrockGuardrails = svc("bedrock-guardrails", "Amazon Bedrock Guardrails", "Kiểm soát an toàn AI", guardrailsProp, 32);
export const awsBedrockGateway = svc("bedrock-gateway", "Amazon Bedrock Gateway", "Quản trị truy cập mô hình AI", bedrockGatewayProp, 20);
export const awsSageMaker = svc("sagemaker", "Amazon SageMaker", "Nền tảng hợp nhất dữ liệu và AI", sageMakerProp, 4 + flaskH(1));
export const awsSageMakerAi = svc("sagemaker-ai", "Amazon SageMaker AI", "Huấn luyện và triển khai ML", sageMakerAiProp, 3 + flaskH(1.15) + 22);
export const awsNova = svc("nova", "Amazon Nova", "Họ foundation model của Amazon", novaProp, 38);
export const awsErgo = svc("ergo", "Amazon Ergo", "Mô hình AI cho lập trình và agent", ergoProp, 33);
export const awsNovaAct = svc("nova-act", "Amazon Nova Act", "AI agent tự động hóa giao diện", novaActProp, 41);
export const awsQuick = svc("quick", "AWS Quick", "Trợ lý AI dành cho doanh nghiệp", quickProp, 32);
export const awsQBusiness = svc("q-business", "Amazon Q Business", "Trợ lý AI sử dụng dữ liệu doanh nghiệp", qBusinessProp, 33);
export const awsQDeveloper = svc("q-developer", "Amazon Q Developer", "Trợ lý AI lập trình", qDeveloperProp, 26);
export const awsKiro = svc("kiro", "Kiro", "Môi trường phát triển agentic AI", kiroProp, 40);
export const awsGreenlight = svc("greenlight", "AWS Greenlight", "Kiểm soát hành vi AI agent", greenlightProp, 46);
export const awsAgentRegistry = svc("agent-registry", "AWS Agent Registry", "Đăng ký và quản trị AI agent", agentRegistryProp, 39);
export const awsContext = svc("context", "AWS Context", "Nền tảng ngữ cảnh nghiệp vụ cho AI", contextProp, 26);
export const awsMcpServer = svc("mcp-server", "AWS MCP Server", "Kết nối AI agent với AWS API", mcpServerProp, robotH(1));
export const awsAgentToolkit = svc("agent-toolkit", "Agent Toolkit for AWS", "Bộ công cụ phát triển AI agent", agentToolkitProp, 42);
export const awsStrandsAgents = svc("strands-agents-sdk", "Strands Agents SDK", "Framework phát triển AI agent", strandsProp, 53);
export const awsClaudePlatform = svc("claude-platform", "Claude Platform on AWS", "Nền tảng Claude tích hợp AWS", claudePlatformProp, 42);
export const awsAssistant = svc("aws-assistant", "AWS Assistant", "Trợ lý quản lý tài nguyên AWS", awsAssistantProp, 30);

/** Group 6, catalog order. */
export const GENERATIVE_AI_SERVICES = Object.freeze([
  awsBedrock, awsBedrockAgentCore, awsBedrockAgentsClassic, awsBedrockKnowledgeBases, awsBedrockGuardrails,
  awsBedrockGateway, awsSageMaker, awsSageMakerAi, awsNova, awsErgo, awsNovaAct, awsQuick, awsQBusiness,
  awsQDeveloper, awsKiro, awsGreenlight, awsAgentRegistry, awsContext, awsMcpServer, awsAgentToolkit,
  awsStrandsAgents, awsClaudePlatform, awsAssistant,
]);
