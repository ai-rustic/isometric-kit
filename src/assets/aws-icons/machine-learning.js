/**
 * Icon set · Group 7 · Machine Learning & Cognitive Services – Học máy và AI
 * chuyên biệt (16 items with their own icon, COMP-939).
 *
 * Each prop redraws the main shape of the official service icon as solids
 * (COMP-939 option A). Most icons here are made of a few shared glyphs:
 * documents with a folded corner, speech bubbles, magnifying glasses, gears
 * and node networks. Props draw around c = the centre of the footprint on
 * the ground; keep them inside ±28.
 */

import { polyPath } from "../../core/context.js";
import { roundedBox, cylinder, sphere, onFace, slab, arrowPts, rod, ball, gear, gearPts, arcPts, cube } from "./parts.js";
import { iconService } from "./define.js";

const group = "machine-learning";
const M = "aws-machine-learning";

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

/**
 * Speech bubble outline in the x–z plane: a rounded box from v0 to v0 + h
 * with a tail 6 below v0, on the left or right end.
 */
function bubblePts(u0, v0, w, h, r, tail = "left") {
  const pts = [
    ...arcPts(u0 + w - r, v0 + r, r, -90, 0, 6),
    ...arcPts(u0 + w - r, v0 + h - r, r, 0, 90, 6),
    ...arcPts(u0 + r, v0 + h - r, r, 90, 180, 6),
    ...arcPts(u0 + r, v0 + r, r, 180, 270, 6),
  ];
  const k = Math.min(r, 8);
  return tail === "left"
    ? [...pts, [u0 + k, v0], [u0 + 2, v0 - 6], [u0 + k + 7, v0]]
    : [...pts, [u0 + w - k - 7, v0], [u0 + w - 2, v0 - 6], [u0 + w - k, v0]];
}

/** Faint text lines on a face, local units. */
function textLines(ctx, u, v, w, n, gap = 5) {
  let f = "";
  for (let k = 0; k < n; k++) {
    const len = k % 3 === 1 ? w * 0.6 : k % 3 === 2 ? w * 0.8 : w;
    f += `<path d="M${u} ${v + k * gap}h${len.toFixed(1)}" ${ctx.paint({ stroke: "ink", sw: 1.8, opacity: 0.7 })}/>`;
  }
  return f;
}

/**
 * A document standing in the x–z plane with its top right corner folded.
 * `draw(w, h)` adds marks on its front face (local u right, v down).
 */
function doc(ctx, { x, y, z = 0, w, h, t = 3, f = 7, material = "paperwhite", lines = 0, draw }) {
  const pts = [[x, z], [x + w, z], [x + w, z + h - f], [x + w - f, z + h], [x, z + h]];
  let out = slab(ctx, { y, t, material, pts });
  let face = `<path d="M${w - f} 0V${f}H${w}Z" ${ctx.paint({ fill: `${material}-right`, stroke: "ink", sw: 0.9 })}/>`;
  if (lines) face += textLines(ctx, 4, f + 5, w - f - 6, lines);
  if (draw) face += draw(w, h);
  return out + onFace(ctx, "left", x, y + t, z + h, face);
}

/**
 * A speech bubble standing in the x–z plane; `draw(w, h)` adds marks on its
 * front face (local origin at the top-left of the box part).
 */
function bubble(ctx, { x, y, z, w, h, r = 5, t = 3.5, tail = "left", material = M, draw }) {
  let out = slab(ctx, { y, t, material, smooth: true, pts: bubblePts(x, z, w, h, r, tail) });
  if (draw) out += onFace(ctx, "left", x, y + t, z + h, draw(w, h));
  return out;
}

/** Sound wave bars on a face, centred on local (u, v). */
function waveBars(ctx, u, v, heights, gap = 3.4) {
  const u0 = u - ((heights.length - 1) * gap) / 2;
  const d = heights.map((h, k) => `M${(u0 + k * gap).toFixed(1)} ${(v - h / 2).toFixed(1)}v${h}`).join("");
  return `<path d="${d}" ${ctx.paint({ stroke: "ink", sw: 2.2 })}/>`;
}

/**
 * A magnifying glass standing in the x–z plane: lens centre (cu, cv), the
 * handle runs down to the right. `draw(r)` adds marks in the lens (local
 * units, lens centre at (r, r)).
 */
function magnifier(ctx, { cu, y, cv, r, L, t = 3.5, material = M, handle = "charcoal", hw = 6, draw }) {
  const a = Math.SQRT1_2;
  let out = rod(ctx, [cu, y + t / 2, cv], [cu + (r + L) * a, y + t / 2, cv - (r + L) * a], { material: handle, w: hw });
  out += slab(ctx, { y, t, material, smooth: true, pts: circlePts(cu, cv, r) });
  let f = `<circle cx="${r}" cy="${r}" r="${(r * 0.74).toFixed(2)}" ${ctx.paint({ fill: "blue-top", stroke: "ink", sw: 1 })}/>`;
  if (draw) f += draw(r);
  f += `<path d="M${(r * 0.5).toFixed(2)} ${(r * 0.8).toFixed(2)}A${(r * 0.5).toFixed(2)} ${(r * 0.5).toFixed(2)} 0 0 1 ${(r * 0.85).toFixed(2)} ${(r * 0.45).toFixed(2)}" ${ctx.paint({ stroke: "#ffffff", sw: 1.3, opacity: 0.7 })}/>`;
  return out + onFace(ctx, "left", cu - r, y + t, cv + r, f);
}

/** A person: a round body with a head on top, standing at (cx, cy, z). */
const person = (ctx, { cx, cy, z = 0, s = 1, body = "teal", head = "paperwhite" }) =>
  cylinder(ctx, { cx, cy, z, r: 5 * s, h: 10 * s, material: body }) +
  sphere(ctx, { cx, cy, cz: z + 10 * s + 4.6 * s, r: 4.4 * s, fill: `${head}-top` });

/** Balls joined by rods in the x–z plane at y; `edges` index into `nodes`. */
function network(ctx, { y, nodes, edges, r = 4, material = M, link = "stone" }) {
  let out = "";
  for (const [i, j] of edges) out += rod(ctx, [nodes[i][0], y, nodes[i][1]], [nodes[j][0], y, nodes[j][1]], { material: link, w: 2.4 });
  for (const [u, v] of nodes) out += ball(ctx, [u, y, v], r, material);
  return out;
}

/** A curved arrow lying in a 2D plane along a circle of radius R. */
function arcArrowPts(cu, cv, R, a0, a1, w = 4, hw = 10) {
  const toward = Math.sign(a1 - a0), tip = a1 + toward * ((hw * 0.8) / R) * (180 / Math.PI);
  const at = (r, a) => [cu + r * Math.cos((a * Math.PI) / 180), cv + r * Math.sin((a * Math.PI) / 180)];
  return [
    ...arcPts(cu, cv, R + w / 2, a0, a1, 10),
    at(R + hw / 2, a1), at(R, tip), at(R - hw / 2, a1),
    ...arcPts(cu, cv, R - w / 2, a1, a0, 10),
  ];
}

/**
 * Like `plate`, but the side walls carry no ink seams, so curved outlines
 * (arcs, arrows) read as one smooth band instead of a ribbed edge.
 */
function smoothPlate(ctx, { pts, z = 0, h = 3, material = M }) {
  let area = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length];
    area += p[0] * q[1] - q[0] * p[1];
  }
  const sign = area >= 0 ? 1 : -1, walls = [];
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length];
    const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1;
    const nx = (sign * dy) / L, ny = (-sign * dx) / L;
    if (nx + ny <= 1e-9) continue;
    walls.push({ quad: [[p[0], p[1], z], [q[0], q[1], z], [q[0], q[1], z + h], [p[0], p[1], z + h]], shade: nx > ny ? "right" : "left", depth: p[0] + q[0] + p[1] + q[1] });
  }
  walls.sort((m, n) => m.depth - n.depth);
  let out = `<path d="${polyPath(pts.map((p) => ctx.P(p[0], p[1], z)))}" ${ctx.paint({ fill: `${material}-right`, stroke: "ink" })}/>`;
  for (const w of walls) {
    const fill = `${material}-${w.shade}`;
    out += `<path d="${polyPath(w.quad.map((p) => ctx.P(...p)))}" ${ctx.paint({ fill, stroke: fill, sw: 0.6 })}/>`;
  }
  return out + `<path d="${polyPath(pts.map((p) => ctx.P(p[0], p[1], z + h)))}" ${ctx.paint({ fill: `${material}-top`, stroke: "ink" })}/>`;
}

/** A light bulb standing on the ground: screw base and a round glass. */
const bulb = (ctx, { cx, cy, r = 9 }) =>
  cylinder(ctx, { cx, cy, z: 0, r: r * 0.5, h: r * 0.9, material: "metal" }) +
  sphere(ctx, { cx, cy, cz: r * 0.9 + r * 0.85, r, fill: "yellow-top" });

/** A medical cross outline in the x–z plane: arm half-length a, half-width b. */
const crossPts = (u, v, a, b) => [[u - b, v - a], [u + b, v - a], [u + b, v - b], [u + a, v - b], [u + a, v + b], [u + b, v + b], [u + b, v + a], [u - b, v + a], [u - b, v + b], [u - a, v + b], [u - a, v - b], [u - b, v - b]];

/* ---------- props ---------- */

/** Comprehend: a document with text lines and a light bulb in front of its lower right corner. */
function comprehendProp(ctx, c) {
  let out = doc(ctx, { x: c.x - 26, y: c.y - 10, w: 38, h: 48, t: 4, f: 9, material: M, lines: 7 });
  out += bulb(ctx, { cx: c.x + 13, cy: c.y + 10, r: 10 });
  return out;
}

/** Comprehend Medical: a document over a second one behind it, and a medical cross in front. */
function comprehendMedicalProp(ctx, c) {
  let out = doc(ctx, { x: c.x - 28, y: c.y - 15, z: 4, w: 34, h: 44, t: 3, material: "paperwhite" });
  out += doc(ctx, { x: c.x - 22, y: c.y - 9, w: 36, h: 46, t: 4, f: 9, material: M, lines: 6 });
  out += slab(ctx, { y: c.y + 4, t: 6, material: "red", pts: crossPts(c.x + 14, 12, 11, 4.2) });
  return out;
}

/** Rekognition: a large magnifying glass with focus brackets in its lens. */
function rekognitionProp(ctx, c) {
  return magnifier(ctx, {
    cu: c.x - 7, y: c.y - 3, cv: 28, r: 19, L: 17, t: 6, hw: 7.5,
    draw: (r) => {
      const k = r * 0.42, s = r * 0.22, P = (sx, sy) => `M${r + sx * k} ${r + sy * (k - s)}V${r + sy * k}H${r + sx * (k - s)}`;
      return `<path d="${P(-1, -1)}${P(1, -1)}${P(1, 1)}${P(-1, 1)}" ${ctx.paint({ stroke: "ink", sw: 2.6 })}/>`;
    },
  });
}

/** Textract: a document, and in front of it a round target with a T and an arrow leaving to the left. */
function textractProp(ctx, c) {
  let out = doc(ctx, { x: c.x - 3, y: c.y - 10, w: 31, h: 44, t: 4, f: 9, material: M, lines: 7 });
  const cu = c.x - 6, cv = 19, r = 12.5, y = c.y + 2;
  out += slab(ctx, { y: y + 0.5, t: 3, material: "paperwhite", pts: arrowPts([cu - r + 3, cv], [c.x - 28, cv], 4, 11, 8) });
  out += slab(ctx, { y, t: 4, material: "paperwhite", smooth: true, pts: circlePts(cu, cv, r) });
  const T = `M${r - 7} ${r - 7}H${r + 7}V${r - 2.8}H${r + 2.2}V${r + 8}H${r - 2.2}V${r - 2.8}H${r - 7}Z`;
  out += onFace(ctx, "left", cu - r, y + 4, cv + r,
    `<circle cx="${r}" cy="${r}" r="${r - 2.5}" ${ctx.paint({ stroke: "ink", sw: 1.4, dash: "4 2.5" })}/>` +
    `<path d="${T}" ${ctx.paint({ fill: M + "-right", stroke: "ink", sw: 1.2 })}/>`);
  return out;
}

/** Transcribe: a speech bubble with a sound wave, a document behind its upper right. */
function transcribeProp(ctx, c) {
  let out = doc(ctx, { x: c.x - 2, y: c.y - 12, z: 16, w: 28, h: 34, material: "paperwhite", lines: 4 });
  out += bubble(ctx, {
    x: c.x - 27, y: c.y - 3, z: 7, w: 38, h: 28, r: 13, t: 5, tail: "left",
    draw: (w, h) => waveBars(ctx, w / 2, h / 2, [5, 10, 15, 8, 18, 12, 6, 11, 4]),
  });
  return out;
}

/** Polly: a document at the upper left, a speech bubble with a sound wave at the lower right. */
function pollyProp(ctx, c) {
  let out = doc(ctx, { x: c.x - 27, y: c.y - 12, z: 16, w: 28, h: 34, t: 4, material: M, lines: 4 });
  out += bubble(ctx, {
    x: c.x - 9, y: c.y - 2, z: 7, w: 36, h: 27, r: 12, t: 5, tail: "right", material: "paperwhite",
    draw: (w, h) => waveBars(ctx, w / 2 + 2, h / 2, [5, 9, 15, 8, 13, 6]),
  });
  return out;
}

/** Translate: a document with an A and one with a 文, two arrows swapping between them. */
function translateProp(ctx, c) {
  let out = doc(ctx, {
    x: c.x - 27, y: c.y - 12, z: 18, w: 28, h: 34, t: 4, material: M,
    draw: () => `<path d="M6 28L14 9L22 28M9.4 21H18.6" ${ctx.paint({ stroke: "ink", sw: 3 })}/>`,
  });
  out += slab(ctx, { y: c.y - 8, t: 4, material: "teal", pts: arrowPts([c.x + 9, 50], [c.x + 9, 36], 4.5, 11, 7) });
  out += slab(ctx, { y: c.y - 8, t: 4, material: "teal", pts: arrowPts([c.x - 18, 2], [c.x - 18, 16], 4.5, 11, 7) });
  out += doc(ctx, {
    x: c.x - 4, y: c.y - 2, w: 30, h: 36, t: 4, material: "paperwhite",
    draw: () => `<path d="M14 9V13M6 13H22M9.5 13Q13 24 22 30M18.5 13Q15 24 6 30" ${ctx.paint({ stroke: "ink", sw: 2.8 })}/>`,
  });
  return out;
}

/** Lex: two chat bubbles, the back one with text lines, the front one with a gear. */
function lexProp(ctx, c) {
  let out = bubble(ctx, {
    x: c.x - 27, y: c.y - 12, z: 24, w: 36, h: 24, r: 3, t: 4, tail: "left",
    draw: (w) => textLines(ctx, 5, 6, w - 10, 3, 5.5),
  });
  const x = c.x - 9, z = 4, w = 36, h = 25, y = c.y - 2;
  out += bubble(ctx, { x, y, z, w, h, r: 3, t: 4, tail: "right", material: "paperwhite" });
  out += slab(ctx, { y: y + 4, t: 2.5, material: M, pts: gearPts(x + w / 2, z + h / 2, 6.5, 9.5, 8) });
  out += onFace(ctx, "left", x + w / 2, y + 6.5, z + h / 2, `<circle r="3" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 1 })}/>`);
  return out;
}

/** Personalize: a person on a round badge, four curved arrows circling it on the ground. */
function personalizeProp(ctx, c) {
  const A = (mid) => smoothPlate(ctx, { z: 0, h: 3, material: M, pts: arcArrowPts(c.x, c.y, 22, mid - 30, mid + 24, 5, 11) });
  let out = A(225) + A(135) + A(315);
  out += cylinder(ctx, { cx: c.x, cy: c.y, z: 0, r: 12, h: 3.5, material: "paperwhite" });
  out += person(ctx, { cx: c.x, cy: c.y, z: 3.5, s: 1.35 });
  out += A(45);
  return out;
}

/** Kendra: a browser window with text lines and a magnifying glass over its lower right. */
function kendraProp(ctx, c) {
  const x = c.x - 27, y = c.y - 10, w = 46, h = 40, z = 10;
  let out = slab(ctx, { y, t: 4, material: M, pts: roundRectPts(x, z, w, h, 2.5) });
  out += onFace(ctx, "left", x, y + 4, z + h,
    `<path d="M0 8H${w}" ${ctx.paint({ stroke: "ink", sw: 1.6 })}/>` +
    [5, 10, 15].map((u) => `<circle cx="${u}" cy="4" r="1.7" ${ctx.paint({ fill: "ink" })}/>`).join("") +
    textLines(ctx, 5, 15, 24, 4, 5.5));
  out += magnifier(ctx, { cu: c.x + 10, y: c.y + 2, cv: 20, r: 12, L: 9, t: 4, material: "paperwhite" });
  return out;
}

/** Forecast: a framed chart, three rising bars and an arrow climbing over them. */
function forecastProp(ctx, c) {
  const x = c.x - 27, w = 52, h = 46;
  let out = slab(ctx, { y: c.y - 13, t: 3, material: "paperwhite", pts: [[x, 0], [x + w, 0], [x + w, h], [x, h]] });
  out += onFace(ctx, "left", x, c.y - 10, h, `<rect x="3.5" y="3.5" width="${w - 7}" height="${h - 7}" ${ctx.paint({ stroke: "ink", sw: 1.4, opacity: 0.6 })}/>`);
  [[-21, 13], [-7, 22], [7, 31]].forEach(([u, bh]) => {
    out += roundedBox(ctx, { x: c.x + u, y: c.y - 9, z: 0, w: 11, d: 10, h: bh, r: 1.2, material: M });
  });
  out += slab(ctx, { y: c.y + 2, t: 4, material: "teal", pts: arrowPts([c.x - 25, 20], [c.x + 23, 50], 4.5, 12, 9) });
  return out;
}

/** Fraud Detector: a node network on the left, a magnifier with a warning mark on the right. */
function fraudDetectorProp(ctx, c) {
  const u = c.x, nodes = [[u - 25, 26], [u - 15, 47], [u - 15, 5], [u - 12, 26], [u - 1, 41], [u - 1, 11]];
  let out = network(ctx, { y: c.y - 8, nodes, edges: [[0, 1], [0, 2], [0, 3], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5]], r: 4.6 });
  out += magnifier(ctx, {
    cu: c.x + 10, y: c.y + 2, cv: 22, r: 13, L: 9, t: 4, material: "paperwhite",
    draw: (r) => `<path d="M${r} ${r - 6.5}V${r + 2}" ${ctx.paint({ stroke: "red-right", sw: 3.4 })}/><circle cx="${r}" cy="${r + 6}" r="1.9" ${ctx.paint({ fill: "red-right" })}/>`,
  });
  return out;
}

/** Augmented AI: a large gear with brain folds on its face and a person standing in front of it. */
function a2iProp(ctx, c) {
  const cu = c.x - 2, cz = 27, r = 24, y = c.y - 10;
  let out = gear(ctx, { cx: cu, y, cz, r, t: 6, teeth: 10, material: M });
  out += onFace(ctx, "left", cu, y + 6, cz,
    `<path d="M-4 -19V-11L-10 -7M-17 -7H-10M-18 4H-12L-9 8M-4 -5V1" ${ctx.paint({ stroke: "teal-right", sw: 2.8 })}/>`);
  out += cylinder(ctx, { cx: c.x + 11, cy: c.y + 9, z: 0, r: 10, h: 3, material: "paperwhite" });
  out += person(ctx, { cx: c.x + 11, cy: c.y + 9, z: 3, s: 1.4 });
  return out;
}

/** Monitron: a large gear with a round gauge showing a pulse line. */
function monitronProp(ctx, c) {
  const cu = c.x, cz = 27, y = c.y - 6;
  let out = gear(ctx, { cx: cu, y, cz, r: 26, t: 6, teeth: 10, material: M });
  const r = 15;
  out += slab(ctx, { y: y + 6, t: 3, material: "paperwhite", smooth: true, pts: circlePts(cu, cz, r) });
  out += onFace(ctx, "left", cu - r, y + 9, cz + r,
    `<path d="M2 ${r}H8.5L11 ${r - 3.5}L13.5 ${r + 7.5}L16.5 ${r - 10}L19.5 ${r + 3.5}L21.5 ${r}H${2 * r - 2}" ${ctx.paint({ stroke: "teal-right", sw: 2.8 })}/>`);
  return out;
}

/** Deep Learning AMIs: a fan-shaped node network wired into a gear on the right. */
function dlAmisProp(ctx, c) {
  const u = c.x, y = c.y - 6;
  let out = gear(ctx, { cx: u + 13, y: y - 2, cz: 26, r: 14, t: 5, teeth: 8, material: M });
  const nodes = [[u - 25, 26], [u - 13, 47], [u - 13, 5], [u - 6, 26], [u + 6, 48], [u + 6, 4]];
  out += network(ctx, { y, nodes, edges: [[0, 1], [0, 2], [0, 3], [1, 3], [2, 3], [1, 4], [2, 5], [4, 3], [5, 3]], r: 4.6 });
  return out;
}

/** Deep Learning Containers: a whale-like bowl carrying a pile of blocks, its tail raised. */
function dlContainersProp(ctx, c) {
  const u = c.x - 8, R = 19, rim = 20, y0 = c.y - 9, t = 18;
  const C = (dx, z, dy, s, m = "paperwhite") => cube(ctx, { cx: u + dx, cy: c.y + dy, z, s, r: 1.5, material: m });
  // Back row of blocks first (they stand inside the bowl, above the rim).
  let out = C(-10, rim - 2, -4, 9) + C(0, rim - 2, -4, 9) + C(10, rim - 2, -4, 9);
  out += C(-5, rim + 7, -4, 8, "teal");
  out += slab(ctx, { y: y0, t, material: M, smooth: true, pts: [[u - R, rim], ...arcPts(u, rim, R, 180, 360, 18).slice(1, -1), [u + R, rim]] });
  out += C(-10, rim, 5, 8) + C(0, rim, 5, 8, "teal") + C(10, rim, 5, 8);
  // Tail: a forked fin rising past the bowl's right end, drawn last as it is nearest.
  const tail = [[u + 14, rim - 10], [u + 26, rim - 1], [u + 35, rim + 9], [u + 29.5, rim + 6.5], [u + 25, rim + 12], [u + 24, rim + 3], [u + 12, rim - 5]];
  out += slab(ctx, { y: y0 + t - 7, t: 5, material: M, pts: tail });
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconComprehend = svc("comprehend", "Amazon Comprehend", "Xử lý ngôn ngữ tự nhiên", "Amazon-Comprehend", comprehendProp, 48);
export const awsIconComprehendMedical = svc("comprehend-medical", "Amazon Comprehend Medical", "Phân tích văn bản y tế", "Amazon-Comprehend-Medical", comprehendMedicalProp, 48);
export const awsIconRekognition = svc("rekognition", "Amazon Rekognition", "Nhận diện hình ảnh và video", "Amazon-Rekognition", rekognitionProp, 47);
export const awsIconTextract = svc("textract", "Amazon Textract", "OCR và trích xuất tài liệu", "Amazon-Textract", textractProp, 44);
export const awsIconTranscribe = svc("transcribe", "Amazon Transcribe", "Chuyển giọng nói thành văn bản", "Amazon-Transcribe", transcribeProp, 50);
export const awsIconPolly = svc("polly", "Amazon Polly", "Chuyển văn bản thành giọng nói", "Amazon-Polly", pollyProp, 50);
export const awsIconTranslate = svc("translate", "Amazon Translate", "Dịch ngôn ngữ tự động", "Amazon-Translate", translateProp, 52);
export const awsIconLex = svc("lex", "Amazon Lex", "Xây dựng chatbot", "Amazon-Lex", lexProp, 48);
export const awsIconPersonalize = svc("personalize", "Amazon Personalize", "Hệ thống đề xuất cá nhân hóa", "Amazon-Personalize", personalizeProp, 30);
export const awsIconKendra = svc("kendra", "Amazon Kendra", "Tìm kiếm thông minh doanh nghiệp", "Amazon-Kendra", kendraProp, 50);
export const awsIconForecast = svc("forecast", "Amazon Forecast", "Dự báo bằng ML", "Amazon-Forecast", forecastProp, 50);
export const awsIconFraudDetector = svc("fraud-detector", "Amazon Fraud Detector", "Phát hiện gian lận", "Amazon-Fraud-Detector", fraudDetectorProp, 52);
export const awsIconAugmentedAi = svc("augmented-ai", "Amazon Augmented AI (A2I)", "Con người kiểm duyệt kết quả AI", "Amazon-Augmented-AI-A2I", a2iProp, 51);
export const awsIconMonitron = svc("monitron", "Amazon Monitron", "Giám sát máy móc bằng ML", "Amazon-Monitron", monitronProp, 53);
export const awsIconDeepLearningAmis = svc("deep-learning-amis", "AWS Deep Learning AMIs", "Image máy chủ chuyên dụng cho AI", "AWS-Deep-Learning-AMIs", dlAmisProp, 53);
export const awsIconDeepLearningContainers = svc("deep-learning-containers", "AWS Deep Learning Containers", "Container cho deep learning", "AWS-Deep-Learning-Containers", dlContainersProp, 35);

/** Group 7 in the icon set, catalog order. */
export const ICON_MACHINE_LEARNING_SERVICES = Object.freeze([
  awsIconComprehend, awsIconComprehendMedical, awsIconRekognition, awsIconTextract, awsIconTranscribe, awsIconPolly,
  awsIconTranslate, awsIconLex, awsIconPersonalize, awsIconKendra, awsIconForecast, awsIconFraudDetector,
  awsIconAugmentedAi, awsIconMonitron, awsIconDeepLearningAmis, awsIconDeepLearningContainers,
]);
