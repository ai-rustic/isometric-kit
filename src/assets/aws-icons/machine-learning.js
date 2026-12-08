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

import { roundedBox, cylinder, sphere, onFace, slab, plate, arrowPts, rod, ball, gear, gearPts, arcPts, cube } from "./parts.js";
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
    f += `<path d="M${u} ${v + k * gap}h${len.toFixed(1)}" ${ctx.paint({ stroke: "ink", sw: 1.2, opacity: 0.6 })}/>`;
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
function waveBars(ctx, u, v, heights, gap = 2.8) {
  const u0 = u - ((heights.length - 1) * gap) / 2;
  const d = heights.map((h, k) => `M${(u0 + k * gap).toFixed(1)} ${(v - h / 2).toFixed(1)}v${h}`).join("");
  return `<path d="${d}" ${ctx.paint({ stroke: "ink", sw: 1.6 })}/>`;
}

/**
 * A magnifying glass standing in the x–z plane: lens centre (cu, cv), the
 * handle runs down to the right. `draw(r)` adds marks in the lens (local
 * units, lens centre at (r, r)).
 */
function magnifier(ctx, { cu, y, cv, r, L, t = 3.5, material = M, handle = "charcoal", draw }) {
  const a = Math.SQRT1_2;
  let out = rod(ctx, [cu, y + t / 2, cv], [cu + (r + L) * a, y + t / 2, cv - (r + L) * a], { material: handle, w: 4.5 });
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

/* ---------- props ---------- */

/** Comprehend: a document with text lines and a light bulb in front. */
function comprehendProp(ctx, c) {
  let out = doc(ctx, { x: c.x - 24, y: c.y - 10, w: 32, h: 46, material: M, lines: 6 });
  out += cylinder(ctx, { cx: c.x + 14, cy: c.y + 10, z: 0, r: 4.5, h: 8, material: "metal" });
  out += sphere(ctx, { cx: c.x + 14, cy: c.y + 10, cz: 16, r: 8.5, fill: "yellow-top" });
  return out;
}

/** Comprehend Medical: two stacked documents and a medical cross. */
function comprehendMedicalProp(ctx, c) {
  let out = doc(ctx, { x: c.x - 26, y: c.y - 14, z: 6, w: 28, h: 42, material: "paperwhite" });
  out += doc(ctx, { x: c.x - 20, y: c.y - 8, w: 30, h: 42, material: M, lines: 5 });
  const u = c.x + 14, v = 12, a = 9, b = 3.5;
  const cross = [[u - b, v - a], [u + b, v - a], [u + b, v - b], [u + a, v - b], [u + a, v + b], [u + b, v + b], [u + b, v + a], [u - b, v + a], [u - b, v + b], [u - a, v + b], [u - a, v - b], [u - b, v - b]];
  out += slab(ctx, { y: c.y + 6, t: 5, material: "red", pts: cross });
  return out;
}

/** Rekognition: a magnifying glass with focus brackets in its lens. */
function rekognitionProp(ctx, c) {
  return magnifier(ctx, {
    cu: c.x - 6, y: c.y - 2, cv: 25, r: 17, L: 18, t: 4.5,
    draw: (r) => {
      const k = r * 0.38, s = r * 0.2, P = (sx, sy) => `M${r + sx * k} ${r + sy * (k - s)}V${r + sy * k}H${r + sx * (k - s)}`;
      return `<path d="${P(-1, -1)}${P(1, -1)}${P(1, 1)}${P(-1, 1)}" ${ctx.paint({ stroke: "ink", sw: 1.8 })}/>`;
    },
  });
}

/** Textract: a stack of documents and a round lens with a T and target ticks. */
function textractProp(ctx, c) {
  let out = doc(ctx, { x: c.x - 2, y: c.y - 14, z: 6, w: 26, h: 40, material: "paperwhite" });
  out += doc(ctx, { x: c.x - 6, y: c.y - 9, w: 26, h: 40, material: M, lines: 6 });
  const cu = c.x - 10, cv = 20, r = 11, y = c.y;
  out += rod(ctx, [cu - r - 9, y + 2, cv], [cu - r, y + 2, cv], { material: "charcoal", w: 2.6 });
  out += slab(ctx, { y, t: 4, material: "paperwhite", smooth: true, pts: circlePts(cu, cv, r) });
  const T = `M${r - 6} ${r - 6}H${r + 6}V${r - 2.5}H${r + 1.8}V${r + 7}H${r - 1.8}V${r - 2.5}H${r - 6}Z`;
  out += onFace(ctx, "left", cu - r, y + 4, cv + r,
    `<circle cx="${r}" cy="${r}" r="${r - 2.5}" ${ctx.paint({ stroke: "ink", sw: 1, dash: "3 2" })}/>` +
    `<path d="${T}" ${ctx.paint({ fill: M + "-right", stroke: "ink", sw: 1 })}/>`);
  return out;
}

/** Transcribe: a speech bubble with a sound wave in front of a document. */
function transcribeProp(ctx, c) {
  let out = doc(ctx, { x: c.x - 2, y: c.y - 12, z: 18, w: 26, h: 32, material: "paperwhite", lines: 4 });
  out += bubble(ctx, {
    x: c.x - 26, y: c.y - 3, z: 6, w: 34, h: 26, r: 12, tail: "left",
    draw: (w, h) => waveBars(ctx, w / 2, h / 2, [5, 9, 14, 8, 16, 11, 6, 10, 4]),
  });
  return out;
}

/** Polly: a document on the left, a speech bubble with a sound wave on the right. */
function pollyProp(ctx, c) {
  let out = doc(ctx, { x: c.x - 26, y: c.y - 12, z: 14, w: 26, h: 34, material: M, lines: 4 });
  out += bubble(ctx, {
    x: c.x - 6, y: c.y - 2, z: 6, w: 32, h: 24, r: 11, tail: "right", material: "paperwhite",
    draw: (w, h) => waveBars(ctx, w / 2 + 3, h / 2, [4, 8, 13, 7, 12, 5]),
  });
  return out;
}

/** Translate: two documents, one with an A and one with a 文, and two arrows. */
function translateProp(ctx, c) {
  let out = doc(ctx, {
    x: c.x - 26, y: c.y - 12, z: 18, w: 24, h: 30, material: M,
    draw: () => `<path d="M6 25L12 9L18 25M8.6 19H15.4" ${ctx.paint({ stroke: "ink", sw: 2.2 })}/>`,
  });
  out += slab(ctx, { y: c.y - 8, t: 3, material: "teal", pts: arrowPts([c.x + 6, 46], [c.x + 6, 32], 3.5, 9, 6) });
  out += slab(ctx, { y: c.y - 8, t: 3, material: "teal", pts: arrowPts([c.x - 15, 1], [c.x - 15, 15], 3.5, 9, 6) });
  out += doc(ctx, {
    x: c.x - 4, y: c.y - 2, w: 26, h: 32, material: "paperwhite",
    draw: () => `<path d="M12 10V13M5 13H19M8 13Q11 22 19 27M16 13Q13 22 5 27" ${ctx.paint({ stroke: "ink", sw: 2 })}/>`,
  });
  return out;
}

/** Lex: two chat bubbles, the back one with text, the front one with a gear. */
function lexProp(ctx, c) {
  let out = bubble(ctx, {
    x: c.x - 26, y: c.y - 12, z: 22, w: 32, h: 22, r: 3, tail: "left",
    draw: (w) => textLines(ctx, 5, 6, w - 10, 3, 5),
  });
  const x = c.x - 6, z = 4, w = 32, h = 22, y = c.y - 2;
  out += bubble(ctx, { x, y, z, w, h, r: 3, tail: "right", material: "paperwhite" });
  out += slab(ctx, { y: y + 3.5, t: 2.5, material: M, pts: gearPts(x + w / 2, z + h / 2, 5, 7.5, 8) });
  out += onFace(ctx, "left", x + w / 2, y + 6, z + h / 2, `<circle r="2.3" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 1 })}/>`);
  return out;
}

/** Personalize: a person on a round badge, four curved arrows circling it. */
function personalizeProp(ctx, c) {
  const A = (mid) => plate(ctx, { z: 0, h: 2.5, material: M, pts: arcArrowPts(c.x, c.y, 21, mid - 32, mid + 26) });
  let out = A(225) + A(135) + A(315);
  out += cylinder(ctx, { cx: c.x, cy: c.y, z: 0, r: 11, h: 3, material: "paperwhite" });
  out += person(ctx, { cx: c.x, cy: c.y, z: 3, s: 1.2 });
  out += A(45);
  return out;
}

/** Kendra: a browser window with text and a magnifying glass in front. */
function kendraProp(ctx, c) {
  const x = c.x - 26, y = c.y - 10, w = 42, h = 38, z = 10;
  let out = slab(ctx, { y, t: 3, material: M, pts: roundRectPts(x, z, w, h, 2) });
  out += onFace(ctx, "left", x, y + 3, z + h,
    `<path d="M0 7H${w}" ${ctx.paint({ stroke: "ink", sw: 1.2 })}/>` +
    [4, 8, 12].map((u) => `<circle cx="${u}" cy="3.5" r="1.3" ${ctx.paint({ fill: "ink" })}/>`).join("") +
    textLines(ctx, 5, 14, 22, 4, 5));
  out += magnifier(ctx, { cu: c.x + 10, y: c.y + 2, cv: 19, r: 10, L: 9, material: "paperwhite" });
  return out;
}

/** Forecast: a framed bar chart, three rising bars and an arrow climbing over them. */
function forecastProp(ctx, c) {
  const x = c.x - 26, w = 50, h = 44;
  let out = slab(ctx, { y: c.y - 12, t: 2.5, material: "paperwhite", pts: [[x, 0], [x + w, 0], [x + w, h], [x, h]] });
  out += onFace(ctx, "left", x, c.y - 9.5, h, `<rect x="3" y="3" width="${w - 6}" height="${h - 6}" ${ctx.paint({ stroke: "ink", sw: 1, opacity: 0.5 })}/>`);
  [[-20, 12], [-6, 21], [8, 30]].forEach(([u, bh]) => {
    out += roundedBox(ctx, { x: c.x + u, y: c.y - 8, z: 0, w: 10, d: 9, h: bh, r: 1.2, material: M });
  });
  out += slab(ctx, { y: c.y + 3, t: 3, material: "teal", pts: arrowPts([c.x - 24, 20], [c.x + 22, 52], 3.5, 10, 8) });
  return out;
}

/** Fraud Detector: a node network on the left, a magnifier with a warning mark. */
function fraudDetectorProp(ctx, c) {
  const u = c.x, nodes = [[u - 24, 42], [u - 24, 8], [u - 13, 25], [u - 2, 44], [u - 2, 6], [u + 4, 30]];
  let out = network(ctx, { y: c.y - 8, nodes, edges: [[0, 2], [1, 2], [0, 3], [1, 4], [2, 3], [2, 4], [2, 5], [3, 5]], r: 3.6 });
  out += magnifier(ctx, {
    cu: c.x + 8, y: c.y + 2, cv: 21, r: 11, L: 9, material: "paperwhite",
    draw: (r) => `<path d="M${r} ${r - 5}V${r + 1.5}" ${ctx.paint({ stroke: "red-right", sw: 2.6 })}/><circle cx="${r}" cy="${r + 5}" r="1.4" ${ctx.paint({ fill: "red-right" })}/>`,
  });
  return out;
}

/** Augmented AI: a gear with circuit traces and a person in front of it. */
function a2iProp(ctx, c) {
  const cu = c.x - 4, cz = 27, r = 21, y = c.y - 10;
  let out = gear(ctx, { cx: cu, y, cz, r, t: 5, teeth: 10, material: M });
  out += onFace(ctx, "left", cu, y + 5, cz,
    `<path d="M-15 -2H-9L-6 -6M-14 6H-8L-5 10M-4 -16V-10L-8 -8" ${ctx.paint({ stroke: "ink", sw: 1.2 })}/>` +
    [[-6, -6], [-5, 10], [-8, -8]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.4" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.8 })}/>`).join(""));
  out += cylinder(ctx, { cx: c.x + 12, cy: c.y + 10, z: 0, r: 9, h: 2.5, material: "paperwhite" });
  out += person(ctx, { cx: c.x + 12, cy: c.y + 10, z: 2.5, s: 1.25 });
  return out;
}

/** Monitron: a large gear with a round gauge showing a pulse line. */
function monitronProp(ctx, c) {
  const cu = c.x, cz = 26, y = c.y - 6;
  let out = gear(ctx, { cx: cu, y, cz, r: 25, t: 5, teeth: 10, material: M });
  const r = 14;
  out += slab(ctx, { y: y + 5, t: 3, material: "paperwhite", smooth: true, pts: circlePts(cu, cz, r) });
  out += onFace(ctx, "left", cu - r, y + 8, cz + r,
    `<path d="M2 ${r}H8L10 ${r - 3}L12.5 ${r + 7}L15.5 ${r - 9}L18 ${r + 3}L20 ${r}H${2 * r - 2}" ${ctx.paint({ stroke: "teal-right", sw: 2 })}/>`);
  return out;
}

/** Deep Learning AMIs: a node network wired into a gear on the right. */
function dlAmisProp(ctx, c) {
  const u = c.x, y = c.y - 8;
  const nodes = [[u - 24, 26], [u - 12, 44], [u - 12, 8], [u - 2, 26], [u + 6, 46], [u + 6, 4]];
  let out = network(ctx, { y, nodes, edges: [[0, 1], [0, 2], [0, 3], [1, 3], [2, 3], [1, 4], [2, 5]], r: 3.6, material: "paperwhite" });
  out += rod(ctx, [u - 2, y, 26], [u + 12, c.y + 4, 20], { material: "stone", w: 2.4 });
  out += gear(ctx, { cx: c.x + 13, y: c.y + 4, cz: 18, r: 13, t: 5, teeth: 8, material: M });
  return out;
}

/** Deep Learning Containers: a whale-like bowl carrying a pile of blocks. */
function dlContainersProp(ctx, c) {
  const u = c.x - 4, rim = 22;
  const body = [
    [u - 20, rim], ...arcPts(u, rim, 20, 180, 340, 16),
    [u + 26, rim + 9], [u + 29, rim + 4], [u + 21, rim],
  ];
  let out = slab(ctx, { y: c.y - 9, t: 18, material: M, pts: body });
  const C = (dx, dy, z, s, m = "paperwhite") => cube(ctx, { cx: c.x + dx, cy: c.y + dy, z, s, r: 1.5, material: m });
  out += C(-14, -3, rim, 9) + C(-4, -4, rim, 9, "teal") + C(6, -3, rim, 9);
  out += C(-14, 5, rim, 8, "teal") + C(-4, 5, rim, 8) + C(5, 5, rim, 8, "teal");
  out += C(-9, 0, rim + 9, 8) + C(1, 1, rim + 8.5, 8);
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconComprehend = svc("comprehend", "Amazon Comprehend", "Xử lý ngôn ngữ tự nhiên", "Amazon-Comprehend", comprehendProp, 46);
export const awsIconComprehendMedical = svc("comprehend-medical", "Amazon Comprehend Medical", "Phân tích văn bản y tế", "Amazon-Comprehend-Medical", comprehendMedicalProp, 48);
export const awsIconRekognition = svc("rekognition", "Amazon Rekognition", "Nhận diện hình ảnh và video", "Amazon-Rekognition", rekognitionProp, 42);
export const awsIconTextract = svc("textract", "Amazon Textract", "OCR và trích xuất tài liệu", "Amazon-Textract", textractProp, 46);
export const awsIconTranscribe = svc("transcribe", "Amazon Transcribe", "Chuyển giọng nói thành văn bản", "Amazon-Transcribe", transcribeProp, 50);
export const awsIconPolly = svc("polly", "Amazon Polly", "Chuyển văn bản thành giọng nói", "Amazon-Polly", pollyProp, 48);
export const awsIconTranslate = svc("translate", "Amazon Translate", "Dịch ngôn ngữ tự động", "Amazon-Translate", translateProp, 48);
export const awsIconLex = svc("lex", "Amazon Lex", "Xây dựng chatbot", "Amazon-Lex", lexProp, 44);
export const awsIconPersonalize = svc("personalize", "Amazon Personalize", "Hệ thống đề xuất cá nhân hóa", "Amazon-Personalize", personalizeProp, 26);
export const awsIconKendra = svc("kendra", "Amazon Kendra", "Tìm kiếm thông minh doanh nghiệp", "Amazon-Kendra", kendraProp, 48);
export const awsIconForecast = svc("forecast", "Amazon Forecast", "Dự báo bằng ML", "Amazon-Forecast", forecastProp, 56);
export const awsIconFraudDetector = svc("fraud-detector", "Amazon Fraud Detector", "Phát hiện gian lận", "Amazon-Fraud-Detector", fraudDetectorProp, 48);
export const awsIconAugmentedAi = svc("augmented-ai", "Amazon Augmented AI (A2I)", "Con người kiểm duyệt kết quả AI", "Amazon-Augmented-AI-A2I", a2iProp, 48);
export const awsIconMonitron = svc("monitron", "Amazon Monitron", "Giám sát máy móc bằng ML", "Amazon-Monitron", monitronProp, 51);
export const awsIconDeepLearningAmis = svc("deep-learning-amis", "AWS Deep Learning AMIs", "Image máy chủ chuyên dụng cho AI", "AWS-Deep-Learning-AMIs", dlAmisProp, 50);
export const awsIconDeepLearningContainers = svc("deep-learning-containers", "AWS Deep Learning Containers", "Container cho deep learning", "AWS-Deep-Learning-Containers", dlContainersProp, 39);

/** Group 7 in the icon set, catalog order. */
export const ICON_MACHINE_LEARNING_SERVICES = Object.freeze([
  awsIconComprehend, awsIconComprehendMedical, awsIconRekognition, awsIconTextract, awsIconTranscribe, awsIconPolly,
  awsIconTranslate, awsIconLex, awsIconPersonalize, awsIconKendra, awsIconForecast, awsIconFraudDetector,
  awsIconAugmentedAi, awsIconMonitron, awsIconDeepLearningAmis, awsIconDeepLearningContainers,
]);
