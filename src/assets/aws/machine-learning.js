/**
 * Group 7 · Machine Learning & Cognitive Services – Học máy và AI chuyên biệt (18 items).
 *
 * Built after the Compute template (`compute.js`):
 *   1. one `service()` per catalog item, each with its own prop drawing
 *   2. `reference()` for a service drawn in an earlier group (none here: no
 *      item of this group is listed in groups 1–6)
 *   3. the group list `MACHINE_LEARNING_SERVICES`, in catalog order
 * Motifs: a magnifier reads or searches text, a microphone is speech in, a
 * speaker is speech out, a red cross marks the medical variant, a small
 * neural network (balls joined by threads) is deep learning, a person is a
 * human in the loop.
 * Props draw around c = the centre of the footprint; keep them inside ±28.
 */

import { roundedBox, cylinder, sphere, onFace } from "../../core/shapes.js";
import { service } from "./service.js";
import { server, slab, container } from "./props.js";

const group = "machine-learning";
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

/** An upright panel in the x–z plane; `draw(w, h)` fills its front face. */
function panel(ctx, { x, y, z, w, h, t = 1.6, material = "paperwhite", draw }) {
  let out = slab(ctx, { y, t, material, pts: [[x, z], [x + w, z], [x + w, z + h], [x, z + h]] });
  if (draw) out += onFace(ctx, "left", x, y + t, z + h, draw(w, h));
  return out;
}

/** Text lines on a face, starting at local (u, v). */
function textLines(ctx, u, v, w, n, gap = 4) {
  let f = "";
  for (let k = 0; k < n; k++) f += `<path d="M${u} ${f2(v + k * gap)}h${f2(w - (k % 3) * 3)}" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.45 })}/>`;
  return f;
}

/** A red cross centred on local (u, v): the medical mark. */
function redCross(ctx, u, v, s = 8) {
  const a = s / 2, b = s / 6;
  return `<path d="M${f2(u - b)} ${f2(v - a)}h${f2(2 * b)}v${f2(a - b)}h${f2(a - b)}v${f2(2 * b)}h${f2(b - a)}v${f2(a - b)}h${f2(-2 * b)}v${f2(b - a)}h${f2(b - a)}v${f2(-2 * b)}h${f2(a - b)}Z" ${ctx.paint({ fill: "red-top", stroke: "ink", sw: 0.6 })}/>`;
}

/** A clipboard: a board, a sheet of paper and a clip. `draw(w, h)` fills the paper. */
function clipboard(ctx, { x, y, z, w, h, draw }) {
  let out = panel(ctx, {
    x, y, z, w, h, t: 2, material: "yellow",
    draw: (W, H) => `<rect x="2" y="5" width="${W - 4}" height="${H - 7}" rx="0.8" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.6 })}/>` + draw(W, H),
  });
  out += roundedBox(ctx, { x: x + w / 2 - 5, y: y - 0.5, z: z + h - 3, w: 10, d: 3, h: 5, r: 1, material: "metal" });
  return out;
}

/**
 * A magnifying glass standing in the x–z plane: (ox, oz) is the centre of
 * the lens, the handle runs down to the right by L. `draw(r)` adds marks
 * inside the lens (local units, lens centre at (r, r)).
 */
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

/** A person: a body and a head, 22·s tall. */
function person(ctx, { cx, cy, z, s = 1, shirt = "purple" }) {
  return cylinder(ctx, { cx, cy, z, r: 5 * s, h: 13 * s, material: shirt }) +
    sphere(ctx, { cx, cy, cz: z + 13 * s + 4.5 * s, r: 4.5 * s, fill: "skin-top" });
}

/** A microphone on a round foot. Returns the drawing; height is 28. */
function microphone(ctx, { cx, cy, z, head = "metal", foot = "charcoal" }) {
  let out = cylinder(ctx, { cx, cy, z, r: 8, h: 2.5, material: foot });
  out += cylinder(ctx, { cx, cy, z: z + 2.5, r: 1.4, h: 12, material: foot });
  out += cylinder(ctx, { cx, cy, z: z + 14.5, r: 5, h: 8, material: head });
  out += cylinder(ctx, { cx, cy, z: z + 17.5, r: 5.3, h: 1.6, material: foot });
  out += sphere(ctx, { cx, cy, cz: z + 22.5, r: 5, fill: `${head}-top` });
  return out;
}

/** Bars of a sound wave, side by side across the screen. */
function waveBars(ctx, { x, y, z, heights, material = "teal" }) {
  return heights.map((h, k) => roundedBox(ctx, { x: x + k * 3.5, y: y - k * 3.5, z, w: 2.4, d: 2.4, h, r: 0.8, material })).join("");
}

/** A four-point star standing in the x–z plane, centred on (ox, oz). */
function star(ctx, { ox, y, oz, r, t = 2.5, material = "yellow" }) {
  const k = r * 0.3;
  const P = [[0, r], [k, k], [r, 0], [k, -k], [0, -r], [-k, -k], [-r, 0], [-k, k]];
  return slab(ctx, { y, t, material, pts: P.map(([u, v]) => [ox + u, oz + v]) });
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

/** A heart standing in the x–z plane, centred on (ox, oz). */
function heart(ctx, { ox, y, oz, s, material = "red" }) {
  const pts = [];
  for (let i = 0; i < 32; i++) {
    const t = (i / 32) * 2 * Math.PI;
    const u = 16 * Math.sin(t) ** 3, v = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    pts.push([ox + u * s, oz + v * s]);
  }
  return slab(ctx, { y, t: 2.5, material, pts, smooth: true });
}

/**
 * A small neural network standing in the x–z plane: layers of balls joined
 * by threads. `layers` holds the ball count per layer.
 */
function network(ctx, { cx, y, z, layers = [2, 3, 2], dx = 8, dz = 7, r = 2.2, colors = ["purple-top", "teal-top", "orange-top"] }) {
  const most = Math.max(...layers);
  const nodes = layers.map((n, i) => Array.from({ length: n }, (_, j) => [cx + (i - (layers.length - 1) / 2) * dx, y, z + (j + (most - n) / 2) * dz]));
  let out = "";
  for (let i = 0; i + 1 < nodes.length; i++) {
    for (const a of nodes[i]) for (const b of nodes[i + 1]) out += line3(ctx, a, b, { color: "ink", sw: 0.9, opacity: 0.6 });
  }
  nodes.forEach((col, i) => { for (const p of col) out += sphere(ctx, { cx: p[0], cy: p[1], cz: p[2], r, fill: colors[i % colors.length] }); });
  return out;
}
const networkH = (layers, dz = 7, r = 2.2) => (Math.max(...layers) - 1) * dz + r * 1.3;

/* ---------- props ---------- */

function comprehendProp(ctx, c) {
  // A page with words picked out in colour, read through a magnifier: understanding text.
  const z = c.z;
  let out = panel(ctx, {
    x: c.x - 26, y: c.y - 6, z, w: 28, h: 36,
    draw: () => {
      let f = "";
      for (const [u, v, w, m] of [[3, 4, 9, "blue-top"], [12, 12.8, 10, "orange-top"], [5, 21.6, 8, "green-top"]]) {
        f += `<rect x="${u}" y="${v}" width="${w}" height="4" rx="1" ${ctx.paint({ fill: m, opacity: 0.85 })}/>`;
      }
      return f + textLines(ctx, 3, 6, 22, 7, 4.4);
    },
  });
  out += magnifier(ctx, { ox: c.x + 8, y: c.y + 8, oz: z + 22, r: 10, L: 12 });
  return out;
}

function comprehendMedicalProp(ctx, c) {
  // A medical chart on a clipboard, read through a magnifier: understanding medical text.
  const z = c.z;
  let out = clipboard(ctx, {
    x: c.x - 26, y: c.y - 6, z, w: 28, h: 34,
    draw: () => redCross(ctx, 8, 12, 7) +
      `<rect x="14" y="15" width="9" height="3.6" rx="1" ${ctx.paint({ fill: "red-top", opacity: 0.6 })}/>` +
      `<rect x="4" y="23.8" width="10" height="3.6" rx="1" ${ctx.paint({ fill: "blue-top", opacity: 0.85 })}/>` +
      textLines(ctx, 13, 10, 11, 2, 4.4) + textLines(ctx, 4, 21, 20, 3, 4.4),
  });
  out += magnifier(ctx, { ox: c.x + 8, y: c.y + 8, oz: z + 22, r: 10, L: 12, rim: "teal" });
  return out;
}

function rekognitionProp(ctx, c) {
  // A camera and a photo with a box drawn round what it found: seeing images and video.
  const z = c.z;
  // The photo on its stand, on the right of the screen.
  let out = roundedBox(ctx, { x: c.x + 1, y: c.y - 26, z, w: 26, d: 7, h: 2, r: 1, material: "charcoal" });
  out += panel(ctx, {
    x: c.x + 1, y: c.y - 24, z: z + 2, w: 26, h: 22, t: 2, material: "paperwhite",
    draw: () =>
      `<rect x="2" y="2" width="22" height="18" ${ctx.paint({ fill: "blue-top" })}/>` +
      `<circle cx="19.5" cy="6.5" r="2.5" ${ctx.paint({ fill: "yellow-top", stroke: "ink", sw: 0.5 })}/>` +
      `<path d="M2 20L9 10L13 14L17 8L24 20Z" ${ctx.paint({ fill: "green-left", stroke: "ink", sw: 0.6 })}/>` +
      `<rect x="5.5" y="6.5" width="9.5" height="11" ${ctx.paint({ stroke: "orange-left", sw: 1.4, dash: "2.4 1.6" })}/>`,
  });
  // The camera on the left, its lens toward the viewer.
  const bx = c.x - 27, by = c.y - 2, bw = 24, bd = 16, bh = 18;
  out += roundedBox(ctx, { x: bx, y: by, z, w: bw, d: bd, h: bh, r: 2.5, material: "charcoal" });
  out += roundedBox(ctx, { x: bx + 5, y: by + 4, z: z + bh, w: 9, d: 8, h: 4, r: 1.2, material: "charcoal" });
  out += cylinder(ctx, { cx: bx + 19, cy: by + 6, z: z + bh, r: 2, h: 1.5, material: "red" });
  out += onFace(ctx, "left", bx, by + bd, z + bh,
    `<circle cx="12" cy="9.5" r="7.5" ${ctx.paint({ fill: "metal-left", stroke: "ink", sw: 0.9 })}/>` +
    `<circle cx="12" cy="9.5" r="5.2" ${ctx.paint({ fill: "panel-left", stroke: "ink", sw: 0.7 })}/>` +
    `<circle cx="12" cy="9.5" r="3" ${ctx.paint({ fill: "blue-top", stroke: "ink", sw: 0.6 })}/>` +
    `<circle cx="10.8" cy="8.3" r="1" ${ctx.paint({ fill: "#ffffff", opacity: 0.8 })}/>`);
  return out;
}

function textractProp(ctx, c) {
  // A scanner reads a page; a table of its data comes out beside it.
  const z = c.z;
  const sx = c.x - 26, sy = c.y - 16, sw = 30, sd = 26, sh = 9;
  let out = roundedBox(ctx, { x: sx, y: sy, z, w: sw, d: sd, h: sh, r: 2, material: "metal" });
  out += onFace(ctx, "top", sx, sy, z + sh,
    `<rect x="3" y="3" width="${sw - 6}" height="${sd - 6}" rx="1" ${ctx.paint({ fill: "blue-left", stroke: "ink", sw: 0.7 })}/>` +
    `<rect x="7" y="5" width="15" height="${sd - 10}" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.5 })}/>` +
    [8, 11, 14, 17, 20].map((v) => `<path d="M9 ${v}h${v % 2 ? 10 : 8}" ${ctx.paint({ stroke: "ink", sw: 0.6, opacity: 0.45 })}/>`).join("") +
    `<path d="M3 13h${sw - 6}" ${ctx.paint({ stroke: "green-top", sw: 2 })}/>`);
  out += onFace(ctx, "left", sx, sy + sd, z + sh,
    `<circle cx="${sw - 5}" cy="4.5" r="1.4" ${ctx.paint({ fill: "green-top", stroke: "ink", sw: 0.5 })}/>`);
  out += groundLine(ctx, c.x, c.y, z, "M6 -4L10 -10", { color: "teal-left", sw: 1.6, dash: "3 2" });
  // The extracted table.
  out += roundedBox(ctx, { x: c.x + 7, y: c.y - 21, z, w: 20, d: 6, h: 2, r: 1, material: "charcoal" });
  out += panel(ctx, {
    x: c.x + 8, y: c.y - 19, z: z + 2, w: 18, h: 26,
    draw: () => {
      let f = "";
      for (let r = 0; r < 5; r++) for (let k = 0; k < 3; k++) {
        const fill = r === 0 ? "orange-top" : (r + k) % 4 === 1 ? "blue-top" : "paperwhite-top";
        f += `<rect x="${2 + k * 4.8}" y="${2 + r * 4.6}" width="4.8" height="4.6" ${ctx.paint({ fill, stroke: "ink", sw: 0.6 })}/>`;
      }
      return f;
    },
  });
  return out;
}

function transcribeProp(ctx, c) {
  // A microphone, a sound wave, and the words written down: speech to text.
  const z = c.z;
  let out = microphone(ctx, { cx: c.x - 16, cy: c.y + 12, z });
  out += waveBars(ctx, { x: c.x - 6, y: c.y + 5, z, heights: [6, 12, 18, 10, 5] });
  out += panel(ctx, { x: c.x + 4, y: c.y - 16, z, w: 22, h: 30, draw: (w) => textLines(ctx, 3, 5, w - 6, 6, 4) });
  return out;
}

function transcribeMedicalProp(ctx, c) {
  // A microphone speaks into a medical chart: speech to text for doctors.
  const z = c.z;
  let out = microphone(ctx, { cx: c.x - 16, cy: c.y + 12, z, head: "teal" });
  out += waveBars(ctx, { x: c.x - 6, y: c.y + 5, z, heights: [5, 10, 16, 9, 4], material: "red" });
  out += clipboard(ctx, {
    x: c.x + 4, y: c.y - 16, z, w: 22, h: 30,
    draw: (w) => redCross(ctx, 7, 11, 6) + textLines(ctx, 12, 9, w - 16, 2, 4) + textLines(ctx, 4, 17, w - 8, 3, 3.6),
  });
  return out;
}

function pollyProp(ctx, c) {
  // A page of text behind a loudspeaker that sends sound waves out: text to speech.
  const z = c.z;
  let out = panel(ctx, { x: c.x + 12, y: c.y - 26, z, w: 14, h: 20, draw: (w) => textLines(ctx, 2.5, 4, w - 5, 4, 3.6) });
  const x = c.x - 14, y = c.y - 16, w = 20, d = 16, h = 30;
  out += roundedBox(ctx, { x, y, z, w, d, h, r: 2.5, material: "charcoal" });
  const cone = (u, v, R) =>
    `<circle cx="${u}" cy="${v}" r="${R}" ${ctx.paint({ fill: "panel-left", stroke: "ink", sw: 0.8 })}/>` +
    `<circle cx="${u}" cy="${v}" r="${f2(R * 0.62)}" ${ctx.paint({ fill: "metal-left", stroke: "ink", sw: 0.6 })}/>` +
    `<circle cx="${u}" cy="${v}" r="${f2(R * 0.25)}" ${ctx.paint({ fill: "charcoal-top", stroke: "ink", sw: 0.5 })}/>`;
  out += onFace(ctx, "left", x, y + d, z + h, cone(w / 2, 7, 3.8) + cone(w / 2, 20, 7));
  for (const [R, o] of [[6, 1], [10.5, 0.75], [15, 0.5]]) {
    const a = R * Math.SQRT1_2;
    out += groundLine(ctx, c.x - 4, c.y, z + 18, `M${f2(-a)} ${f2(a)}A${R} ${R} 0 0 0 ${f2(a)} ${f2(a)}`, { color: "teal-left", sw: 1.8, opacity: o });
  }
  return out;
}

function translateProp(ctx, c) {
  // Two speech bubbles in two scripts, joined by an arrow: one language into another.
  const z = c.z;
  const A = bubble(ctx, { x: c.x - 28, y: c.y + 6, z, w: 26, h: 28, material: "blue" });
  let out = A.out + onFace(ctx, "left", ...A.face, `<path d="M8 19L13 5.5L18 19M10 14h6" ${ctx.paint({ stroke: "ink", sw: 1.7 })}/>`);
  out += groundLine(ctx, c.x, c.y, z, "M-6 -2L8 -12M8 -12l-4.4 0.6M8 -12l-1.6 4", { color: "purple-left", sw: 1.8 });
  const B = bubble(ctx, { x: c.x + 2, y: c.y - 18, z, w: 26, h: 28, material: "orange" });
  out += B.out + onFace(ctx, "left", ...B.face, `<path d="M7 7h12M13 4v15M8 12h10M8 19.5l5 -4 5 4" ${ctx.paint({ stroke: "ink", sw: 1.5 })}/>`);
  return out;
}

function lexProp(ctx, c) {
  // A phone with a chat on its screen and a bubble that is typing: a chatbot.
  const z = c.z;
  const T = bubble(ctx, { x: c.x + 8, y: c.y - 22, z, w: 20, h: 22, material: "teal" });
  let out = T.out;
  out += onFace(ctx, "left", ...T.face, [0.3, 0.5, 0.7].map((k) => `<circle cx="${f2(20 * k)}" cy="8.5" r="1.6" ${ctx.paint({ fill: "ink" })}/>`).join(""));
  out += roundedBox(ctx, { x: c.x - 20, y: c.y - 6, z, w: 26, d: 10, h: 2.5, r: 1.5, material: "charcoal" });
  const x = c.x - 18, w = 22, h = 38, Z = z + 2.5, R = 4;
  const pts = ring(x + w - R, Z + R, R, -90, 0, 4)
    .concat(ring(x + w - R, Z + h - R, R, 0, 90, 4))
    .concat(ring(x + R, Z + h - R, R, 90, 180, 4))
    .concat(ring(x + R, Z + R, R, 180, 270, 4));
  out += slab(ctx, { y: c.y - 2, t: 3, material: "charcoal", pts, smooth: true });
  let f = `<rect x="2" y="4" width="${w - 4}" height="29" rx="1.2" ${ctx.paint({ fill: "paperwhite-top" })}/>`;
  for (const [u, v, bw, m] of [[4, 7, 11, "metal-left"], [7, 14, 11, "blue-top"], [4, 21, 13, "metal-left"], [9, 28, 9, "blue-top"]]) {
    f += `<rect x="${u}" y="${v}" width="${bw}" height="5" rx="2" ${ctx.paint({ fill: m, stroke: "ink", sw: 0.5 })}/>`;
  }
  f += `<circle cx="${w / 2}" cy="35.6" r="1.2" ${ctx.paint({ fill: "metal-top", stroke: "ink", sw: 0.4 })}/>`;
  out += onFace(ctx, "left", x, c.y + 1, Z + h, f);
  return out;
}

function personalizeProp(ctx, c) {
  // A shop shelf where one product gets a heart, chosen for the person in front: recommendations.
  const z = c.z;
  let out = roundedBox(ctx, { x: c.x - 10, y: c.y - 26, z, w: 36, d: 14, h: 4, r: 1.5, material: "stone" });
  out += roundedBox(ctx, { x: c.x - 8, y: c.y - 23, z: z + 4, w: 8, d: 8, h: 10, r: 1, material: "blue" });
  out += roundedBox(ctx, { x: c.x + 3, y: c.y - 23.5, z: z + 4, w: 9, d: 9, h: 14, r: 1, material: "orange" });
  out += roundedBox(ctx, { x: c.x + 15, y: c.y - 23, z: z + 4, w: 8, d: 8, h: 9, r: 1, material: "green" });
  out += heart(ctx, { ox: c.x + 7.5, y: c.y - 20, oz: z + 28, s: 0.45 });
  out += groundLine(ctx, c.x, c.y, z, "M-10 6L2 -9", { color: "red-left", sw: 1.4, dash: "3 2" });
  out += person(ctx, { cx: c.x - 14, cy: c.y + 12, z });
  return out;
}

function kendraProp(ctx, c) {
  // A filing cabinet searched with a big magnifier: finding answers in company documents.
  const z = c.z;
  const x = c.x - 26, y = c.y - 26, w = 22, d = 18, h = 34;
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 2, material: "metal" });
  let f = "";
  for (let i = 0; i < 3; i++) {
    const v = 2 + i * 10.5;
    f += `<rect x="2" y="${v}" width="${w - 4}" height="9.5" rx="1" ${ctx.paint({ fill: "metal-left", stroke: "ink", sw: 0.8 })}/>`;
    f += `<rect x="${w / 2 - 3}" y="${v + 5}" width="6" height="1.8" rx="0.8" ${ctx.paint({ fill: "charcoal-left", stroke: "ink", sw: 0.5 })}/>`;
    f += `<rect x="${w / 2 - 2.5}" y="${v + 1.6}" width="5" height="2.4" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.4 })}/>`;
  }
  out += onFace(ctx, "left", x, y + d, z + h, f);
  out += magnifier(ctx, {
    ox: c.x + 6, y: c.y + 6, oz: z + 24, r: 11, L: 12, rim: "orange",
    draw: (r) => `<rect x="${f2(r - 3.5)}" y="${f2(r - 4.5)}" width="7" height="9" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.6 })}/>` +
      textLines(ctx, f2(r - 2.2), r - 2.2, 4.4, 3, 2.2),
  });
  return out;
}

function forecastProp(ctx, c) {
  // A chart whose line runs past "now" into a dashed, widening future, and a crystal ball.
  const z = c.z;
  let out = roundedBox(ctx, { x: c.x - 26, y: c.y - 12, z, w: 42, d: 10, h: 3, r: 1.5, material: "charcoal" });
  out += panel(ctx, {
    x: c.x - 25, y: c.y - 8, z: z + 3, w: 40, h: 30, t: 2.5,
    draw: () => {
      let f = `<path d="M4 4V26H37" ${ctx.paint({ stroke: "ink", sw: 0.9 })}/>`;
      [6, 9, 8, 12].forEach((h, k) => { f += `<rect x="${6 + k * 5}" y="${26 - h}" width="3.4" height="${h}" ${ctx.paint({ fill: "blue-top", stroke: "ink", sw: 0.5 })}/>`; });
      f += `<path d="M7.7 18L12.7 15L17.7 16L22.7 11" ${ctx.paint({ stroke: "blue-left", sw: 1.6 })}/>`;
      f += `<path d="M25 4V26" ${ctx.paint({ stroke: "ink", sw: 0.8, dash: "2 2", opacity: 0.5 })}/>`;
      f += `<path d="M24 10.4L36 4L36 13.6Z" ${ctx.paint({ fill: "orange-top", opacity: 0.5 })}/>`;
      f += `<path d="M22.7 11L36 8.6" ${ctx.paint({ stroke: "orange-left", sw: 1.6, dash: "3 2" })}/>`;
      return f;
    },
  });
  out += cylinder(ctx, { cx: c.x + 16, cy: c.y + 14, z, r: 7, h: 4, material: "plum" });
  out += sphere(ctx, { cx: c.x + 16, cy: c.y + 14, cz: z + 11, r: 7, fill: "purple-top" });
  return out;
}

function fraudDetectorProp(ctx, c) {
  // A payment card with a warning sign beside it: a suspicious payment is caught.
  const z = c.z;
  // The card lies on the right of the screen.
  const x = c.x - 4, y = c.y - 26, w = 32, d = 20;
  let out = roundedBox(ctx, { x, y, z, w, d, h: 2, r: 2, material: "blue" });
  out += onFace(ctx, "top", x, y, z + 2,
    `<rect x="0" y="3" width="${w}" height="4" ${ctx.paint({ fill: "charcoal-left" })}/>` +
    `<rect x="4" y="10" width="6" height="5" rx="1" ${ctx.paint({ fill: "yellow-top", stroke: "ink", sw: 0.5 })}/>` +
    `<path d="M14 15h4M20 15h4M26 15h3" ${ctx.paint({ stroke: "ink", sw: 0.9, opacity: 0.55 })}/>`);
  // The warning sign stands on the left.
  const ox = c.x - 13, y0 = c.y + 12;
  out += roundedBox(ctx, { x: ox - 1.5, y: y0 - 1, z, w: 3, d: 3, h: 10, r: 0.6, material: "charcoal" });
  out += slab(ctx, { y: y0, t: 2.5, material: "yellow", pts: [[ox - 13, z + 8], [ox + 13, z + 8], [ox, z + 31]] });
  out += onFace(ctx, "left", ox - 13, y0 + 2.5, z + 31,
    `<path d="M13 3.5L23.6 21.5H2.4Z" ${ctx.paint({ stroke: "red-left", sw: 1.8 })}/>` +
    `<path d="M13 9.5V15.5" ${ctx.paint({ stroke: "ink", sw: 2.2 })}/>` +
    `<circle cx="13" cy="18.4" r="1.2" ${ctx.paint({ fill: "ink" })}/>`);
  return out;
}

function a2iProp(ctx, c) {
  // A person checks a page of AI results, ticking them one by one: human review.
  const z = c.z;
  let out = panel(ctx, {
    x: c.x - 6, y: c.y - 18, z, w: 30, h: 34,
    draw: () => {
      let f = "";
      for (let k = 0; k < 4; k++) {
        const v = 8 + k * 7, bad = k === 2;
        f += `<rect x="4" y="${v - 2.5}" width="5" height="5" rx="0.8" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.7 })}/>`;
        f += bad
          ? `<path d="M4.8 ${v - 1.7}l3.4 3.4M8.2 ${v - 1.7}l-3.4 3.4" ${ctx.paint({ stroke: "red-left", sw: 1.2 })}/>`
          : `<path d="M4.8 ${v}l1.4 1.5 2.2 -3" ${ctx.paint({ stroke: "green-left", sw: 1.2 })}/>`;
        f += `<path d="M12 ${v}h${14 - (k % 2) * 4}" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.45 })}/>`;
      }
      return f;
    },
  });
  out += star(ctx, { ox: c.x + 20, y: c.y - 17, oz: z + 34, r: 7 });
  out += person(ctx, { cx: c.x - 16, cy: c.y + 12, z, s: 1.15, shirt: "green" });
  return out;
}

function monitronProp(ctx, c) {
  // A motor with a sensor that feels its shaking and radios a small gateway: machine health.
  const z = c.z;
  const x = c.x - 26, y = c.y - 8, w = 28, d = 22, h = 18;
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 2.5, material: "metal" });
  let fins = "";
  for (let u = 4; u <= w - 4; u += 3) fins += `<path d="M${u} 3V${h - 3}" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.45 })}/>`;
  out += onFace(ctx, "left", x, y + d, z + h, fins);
  out += cylinder(ctx, { cx: c.x - 18, cy: c.y + 2, z: z + h, r: 5, h: 4, material: "charcoal" });
  const sx = c.x - 6, sy = c.y + 6;
  out += cylinder(ctx, { cx: sx, cy: sy, z: z + h, r: 4, h: 3, material: "orange" });
  const [px, py] = ctx.P(sx, sy, z + h + 4);
  [4, 7, 10].forEach((R, i) => {
    out += `<path d="M${f2(px - R)} ${f2(py - R * 0.3)}A${R} ${f2(R * 0.6)} 0 0 1 ${f2(px + R)} ${f2(py - R * 0.3)}" ${ctx.paint({ stroke: "orange-left", sw: 1.4, opacity: 1 - i * 0.25 })}/>`;
  });
  // The gateway with its antenna, at the back right.
  out += roundedBox(ctx, { x: c.x + 10, y: c.y - 26, z, w: 14, d: 12, h: 12, r: 2, material: "teal" });
  out += rod(ctx, [c.x + 17, c.y - 20, z + 12], [c.x + 17, c.y - 20, z + 24], "charcoal-top", 1.2);
  out += sphere(ctx, { cx: c.x + 17, cy: c.y - 20, cz: z + 25.5, r: 1.8, fill: "red-top" });
  out += line3(ctx, [sx + 3, sy - 3, z + h + 6], [c.x + 15, c.y - 18, z + 22], { color: "teal-left", sw: 1.2, dash: "2.5 2" });
  return out;
}

function machineLearningProp(ctx, c) {
  // An old boxy monitor with a plotted trend line, a keyboard and a floppy disk: ML of the first generation.
  const z = c.z;
  const x = c.x - 22, y = c.y - 22, w = 30, d = 24, h = 26;
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 3, material: "stone" });
  let f = `<rect x="4" y="3" width="22" height="16" rx="3" ${ctx.paint({ fill: "panel-left", stroke: "ink", sw: 0.9 })}/>`;
  for (const [u, v] of [[8, 15], [10, 13.5], [12, 14], [14, 11], [16, 11.5], [18, 9], [20, 8.5], [22, 6.5]]) {
    f += `<circle cx="${u}" cy="${v}" r="0.9" ${ctx.paint({ fill: "green-top" })}/>`;
  }
  f += `<path d="M7 16L23.5 6" ${ctx.paint({ stroke: "orange-top", sw: 1.2 })}/>`;
  f += `<rect x="4" y="21.5" width="10" height="1.6" rx="0.6" ${ctx.paint({ fill: "charcoal-left" })}/>`;
  f += `<circle cx="25" cy="22.3" r="1.4" ${ctx.paint({ fill: "metal-left", stroke: "ink", sw: 0.5 })}/>`;
  out += onFace(ctx, "left", x, y + d, z + h, f);
  // The keyboard in front.
  const kx = c.x - 22, ky = c.y + 7, kw = 28, kd = 10;
  out += roundedBox(ctx, { x: kx, y: ky, z, w: kw, d: kd, h: 2.5, r: 1, material: "stone" });
  let keys = "";
  for (let r = 0; r < 3; r++) for (let k = 0; k < 8; k++) keys += `<rect x="${2 + k * 3.1}" y="${1.6 + r * 2.4}" width="2.4" height="1.8" rx="0.3" ${ctx.paint({ fill: "metal-left", stroke: "ink", sw: 0.3 })}/>`;
  out += onFace(ctx, "top", kx, ky, z + 2.5, keys);
  // A floppy disk to the right.
  const fx = c.x + 12, fy = c.y + 2;
  out += roundedBox(ctx, { x: fx, y: fy, z, w: 12, d: 12, h: 1.4, r: 0.8, material: "blue" });
  out += onFace(ctx, "top", fx, fy, z + 1.4,
    `<rect x="3" y="0.4" width="6" height="4.4" ${ctx.paint({ fill: "metal-top", stroke: "ink", sw: 0.4 })}/>` +
    `<rect x="2" y="7" width="8" height="4.4" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.4 })}/>`);
  return out;
}

function dlAmiProp(ctx, c) {
  // A server with a disc image on top and a small neural network above it: a machine image ready for AI.
  const z = c.z;
  let out = server(ctx, { x: c.x - 16, y: c.y - 16, z, w: 30, d: 30, h: 20, bays: 3 });
  const dz = z + 20;
  out += cylinder(ctx, { cx: c.x - 1, cy: c.y - 1, z: dz, r: 13, h: 1.5, material: "metal" });
  out += onFace(ctx, "top", c.x - 1, c.y - 1, dz + 1.5,
    `<circle r="10.5" ${ctx.paint({ stroke: "purple-top", sw: 1.6, opacity: 0.8 })}/>` +
    `<circle r="7.5" ${ctx.paint({ stroke: "teal-top", sw: 1.6, opacity: 0.8 })}/>` +
    `<circle r="3.4" ${ctx.paint({ fill: "charcoal-left", stroke: "ink", sw: 0.7 })}/>`);
  out += network(ctx, { cx: c.x - 1, y: c.y - 1, z: dz + 6 });
  return out;
}

function dlContainersProp(ctx, c) {
  // A shipping container carrying a neural network: a container ready for deep learning.
  const z = c.z;
  let out = container(ctx, { x: c.x - 22, y: c.y - 8, z, w: 40, d: 18, h: 16, material: "purple" });
  out += network(ctx, { cx: c.x - 2, y: c.y + 1, z: z + 21, layers: [3, 4, 3], dx: 12, dz: 6, colors: ["orange-top", "teal-top", "yellow-top"] });
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, prop, propH) => service({ id, group, name, desc, prop, propH });

export const awsComprehend = svc("comprehend", "Amazon Comprehend", "Xử lý ngôn ngữ tự nhiên", comprehendProp, 36);
export const awsComprehendMedical = svc("comprehend-medical", "Amazon Comprehend Medical", "Phân tích văn bản y tế", comprehendMedicalProp, 36);
export const awsRekognition = svc("rekognition", "Amazon Rekognition", "Nhận diện hình ảnh và video", rekognitionProp, 24);
export const awsTextract = svc("textract", "Amazon Textract", "OCR và trích xuất tài liệu", textractProp, 28);
export const awsTranscribe = svc("transcribe", "Amazon Transcribe", "Chuyển giọng nói thành văn bản", transcribeProp, 30);
export const awsTranscribeMedical = svc("transcribe-medical", "Amazon Transcribe Medical", "Nhận dạng giọng nói y tế", transcribeMedicalProp, 32);
export const awsPolly = svc("polly", "Amazon Polly", "Chuyển văn bản thành giọng nói", pollyProp, 30);
export const awsTranslate = svc("translate", "Amazon Translate", "Dịch ngôn ngữ tự động", translateProp, 28);
export const awsLex = svc("lex", "Amazon Lex", "Xây dựng chatbot", lexProp, 41);
export const awsPersonalize = svc("personalize", "Amazon Personalize", "Hệ thống đề xuất cá nhân hóa", personalizeProp, 34);
export const awsKendra = svc("kendra", "Amazon Kendra", "Tìm kiếm thông minh doanh nghiệp", kendraProp, 35);
export const awsForecast = svc("forecast", "Amazon Forecast", "Dự báo bằng ML", forecastProp, 33);
export const awsFraudDetector = svc("fraud-detector", "Amazon Fraud Detector", "Phát hiện gian lận", fraudDetectorProp, 31);
export const awsAugmentedAi = svc("augmented-ai", "Amazon Augmented AI (A2I)", "Con người kiểm duyệt kết quả AI", a2iProp, 41);
export const awsMonitron = svc("monitron", "Amazon Monitron", "Giám sát máy móc bằng ML", monitronProp, 34);
export const awsMachineLearning = svc("machine-learning", "Amazon Machine Learning", "Nền tảng ML thế hệ cũ", machineLearningProp, 26);
export const awsDeepLearningAmis = svc("deep-learning-amis", "AWS Deep Learning AMIs", "Image máy chủ chuyên dụng cho AI", dlAmiProp, 26 + 14 + networkH([2, 3, 2]));
export const awsDeepLearningContainers = svc("deep-learning-containers", "AWS Deep Learning Containers", "Container cho deep learning", dlContainersProp, 21 + networkH([3, 4, 3], 6));

/** Group 7, catalog order. */
export const MACHINE_LEARNING_SERVICES = Object.freeze([
  awsComprehend, awsComprehendMedical, awsRekognition, awsTextract, awsTranscribe, awsTranscribeMedical,
  awsPolly, awsTranslate, awsLex, awsPersonalize, awsKendra, awsForecast, awsFraudDetector, awsAugmentedAi,
  awsMonitron, awsMachineLearning, awsDeepLearningAmis, awsDeepLearningContainers,
]);
