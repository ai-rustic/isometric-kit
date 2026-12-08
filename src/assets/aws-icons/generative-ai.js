/**
 * Icon set · Group 6 · Artificial Intelligence & Generative AI – Trí tuệ nhân
 * tạo tạo sinh (6 items with their own icon, COMP-939).
 *
 * Each prop redraws the main shape of the official service icon as solids
 * (COMP-939 option A). Three icons share an angular brain: Bedrock is the
 * left half with circuit wires, AgentCore the left half with a sparkle,
 * SageMaker AI the whole brain with circuits on its face. SageMaker is the
 * brain split in two around a hexagon node.
 * Props draw around c = the centre of the footprint; keep them inside ±28.
 */

import { openPath } from "../../core/context.js";
import { onFace, slab, ball, arcPts } from "./parts.js";
import { iconService } from "./define.js";

const group = "generative-ai";
const M = "aws-generative-ai";

/* ---------- shared pieces ---------- */

/** A bent rod through several world points, drawn as one tube. */
function tube(ctx, pts, { material = "stone", w = 2.6 } = {}) {
  const d = openPath(pts.map((p) => ctx.P(...p)));
  return `<path d="${d}" ${ctx.paint({ stroke: "ink", sw: w + 2.2 })}/>` + `<path d="${d}" ${ctx.paint({ stroke: `${material}-left`, sw: w })}/>`;
}

/** Left half of the angular brain, in the x–z plane; the midline is at u = 0. */
const HALF_BRAIN = [[0, 47], [-8.4, 49], [-18, 43.5], [-18, 34], [-25, 31], [-25, 18], [-18, 14], [-18, 5.5], [-8.4, 0], [0, 3]];

/** Brain outline: the left half, or both halves when `whole`. */
function brainPts(cu, v0, whole = false) {
  const left = HALF_BRAIN.map(([u, v]) => [cu + u, v0 + v]);
  if (!whole) return left;
  const right = HALF_BRAIN.slice(1, -1).reverse().map(([u, v]) => [cu - u, v0 + v]);
  return [...left, ...right];
}

/** Folds of the left half, as strokes on the front face (local v = −z). */
const FOLDS = "M-9 -44V-36L-4 -32M-18 -34H-11L-11 -27M-25 -24H-17L-13 -20M-18 -13H-11L-6 -18M-9 -5L-3 -10V-22";

/** A four-point sparkle outline, `rx` wide and `ry` high from the centre. */
const sparkle = (u, v, rx, ry, k = 0.22) => [
  [u, v + ry], [u + rx * k, v + ry * k], [u + rx, v], [u + rx * k, v - ry * k],
  [u, v - ry], [u - rx * k, v - ry * k], [u - rx, v], [u - rx * k, v + ry * k],
];

/** Outline of a thick polyline (mitred joins), for `slab`. */
function strokePts(pts, w) {
  const h = w / 2, n = pts.length, left = [], right = [];
  const dir = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [dx / L, dy / L]; };
  for (let i = 0; i < n; i++) {
    const d0 = i > 0 ? dir(pts[i - 1], pts[i]) : dir(pts[i], pts[i + 1]);
    const d1 = i < n - 1 ? dir(pts[i], pts[i + 1]) : d0;
    let mx = -(d0[1] + d1[1]), my = d0[0] + d1[0];
    const ml = Math.hypot(mx, my) || 1;
    mx /= ml; my /= ml;
    const s = h / Math.max(0.35, mx * -d1[1] + my * d1[0]);
    left.push([pts[i][0] + mx * s, pts[i][1] + my * s]);
    right.push([pts[i][0] - mx * s, pts[i][1] - my * s]);
  }
  return [...left, ...right.reverse()];
}

/* ---------- props ---------- */

/** Bedrock: the left half of a brain with four circuit wires ending in nodes. */
function bedrockProp(ctx, c) {
  const mu = c.x - 3, y = c.y - 3, t = 6;
  let out = slab(ctx, { y, t, material: M, smooth: true, pts: brainPts(mu, 0) });
  out += onFace(ctx, "left", mu, y + t, 0, `<path d="${FOLDS}" ${ctx.paint({ stroke: "paperwhite-top", sw: 2 })}/>`);
  const P = (u, z) => [mu + u, c.y, z];
  const wires = [
    [[P(0, 36), P(11, 36), P(11, 42)], P(11, 44.5)],
    [[P(0, 28), P(20, 28)], P(22.5, 28)],
    [[P(0, 21), P(12, 21), P(16, 16.5)], P(17.5, 15)],
    [[P(0, 13), P(8, 13), P(8, 8)], P(8, 5.5)],
  ];
  for (const [path] of wires) out += tube(ctx, path);
  for (const [, end] of wires) out += ball(ctx, end, 3.4, "paperwhite");
  return out;
}

/** Bedrock AgentCore: the same half brain with a large and a small sparkle. */
function agentCoreProp(ctx, c) {
  const mu = c.x - 5, y = c.y - 3, t = 6;
  let out = slab(ctx, { y, t, material: M, smooth: true, pts: brainPts(mu, 0) });
  out += onFace(ctx, "left", mu, y + t, 0, `<path d="${FOLDS}" ${ctx.paint({ stroke: "paperwhite-top", sw: 2 })}/>`);
  out += slab(ctx, { y: c.y - 1, t: 3, material: "yellow", smooth: true, pts: sparkle(mu + 25, 42, 5, 5.5, 0.3) });
  out += slab(ctx, { y: c.y - 2, t: 4, material: "yellow", smooth: true, pts: sparkle(mu + 16, 22, 12, 17, 0.24) });
  return out;
}

/** SageMaker: an angular brain split in two halves, a hexagon node on the seam. */
function sageMakerProp(ctx, c) {
  const y = c.y - 3, t = 7, g = 1.6, v0 = 1;
  const half = [[0, 41], [-7, 46], [-14, 41.5], [-14, 34], [-23, 29.5], [-23, 15.5], [-14.5, 11], [-14, 4], [-7, 0], [0, 4]];
  const L = half.map(([u, v]) => [c.x - g + u, v0 + v]);
  const R = half.map(([u, v]) => [c.x + g - u, v0 + v]).reverse();
  let out = slab(ctx, { y, t, material: M, smooth: true, pts: L });
  out += slab(ctx, { y, t, material: M, smooth: true, pts: R });
  const cz = v0 + 22, hex = arcPts(c.x, cz, 6.5, 90, 450, 6).slice(0, 6);
  out += slab(ctx, { y: y + 1, t: t + 2.5, material: "paperwhite", pts: hex });
  return out;
}

/** SageMaker AI: a whole angular brain, folds on the left, circuits on the right. */
function sageMakerAiProp(ctx, c) {
  const mu = c.x, y = c.y - 3.5, t = 7;
  let out = slab(ctx, { y, t, material: M, smooth: true, pts: brainPts(mu, 0, true) });
  const circuits = "M3 -44V-36L8 -32H13M3 -31V-18L8 -14H14M3 -12H9V-6M14 -24H20";
  const nodes = [[16, -32], [17, -14], [9, -4], [22.5, -24]];
  out += onFace(ctx, "left", mu, y + t, 0,
    `<path d="${FOLDS}M0 -46V-4" ${ctx.paint({ stroke: "paperwhite-top", sw: 2 })}/>` +
    `<path d="${circuits}" ${ctx.paint({ stroke: "paperwhite-top", sw: 2 })}/>` +
    nodes.map(([u, v]) => `<circle cx="${u}" cy="${v}" r="2.6" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.8 })}/>`).join(""));
  return out;
}

/** Nova: an eight-spike starburst with a hollow heart. */
function novaProp(ctx, c) {
  const cz = 26, y = c.y - 3, t = 6;
  const pts = [];
  for (let k = 0; k < 16; k++) {
    const a = ((90 - k * 22.5) * Math.PI) / 180;
    const r = k % 2 ? 7.5 : k % 4 ? 18 : 25;
    pts.push([c.x + r * Math.cos(a) * (k % 4 === 2 ? 1.05 : 1), cz + r * Math.sin(a)]);
  }
  let out = slab(ctx, { y, t, material: M, smooth: true, pts });
  const core = [];
  for (let k = 0; k < 8; k++) {
    const a = ((90 - k * 45) * Math.PI) / 180, r = k % 2 ? 3 : 5.5;
    core.push([c.x + r * Math.cos(a), cz + r * Math.sin(a)]);
  }
  out += slab(ctx, { y: y + t, t: 1.2, material: "paperwhite", pts: core });
  return out;
}

/** Quick: a hexagon ring with a stepped bolt running across it. */
function quickProp(ctx, c) {
  const cz = 25, y = c.y - 3, t = 6, R = 24, r = 18.5;
  const ring = [...arcPts(c.x, cz, R, 90, 450, 6), ...arcPts(c.x, cz, r, 450, 90, 6)];
  let out = slab(ctx, { y, t, material: M, smooth: true, pts: ring });
  const bolt = [[-20, -8], [-2, 1], [2, -5], [20, 6]].map(([u, v]) => [c.x + u, cz + v]);
  out += slab(ctx, { y: y + 1, t: t + 1, material: "paperwhite", smooth: true, pts: strokePts(bolt, 4.5) });
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconBedrock = svc("bedrock", "Amazon Bedrock", "Nền tảng foundation model và Generative AI", "Amazon-Bedrock", bedrockProp, 49);
export const awsIconBedrockAgentCore = svc("bedrock-agentcore", "Amazon Bedrock AgentCore", "Xây dựng và vận hành AI agent", "Amazon-Bedrock-AgentCore", agentCoreProp, 49);
export const awsIconSageMaker = svc("sagemaker", "Amazon SageMaker", "Nền tảng hợp nhất dữ liệu và AI", "Amazon-SageMaker", sageMakerProp, 47);
export const awsIconSageMakerAi = svc("sagemaker-ai", "Amazon SageMaker AI", "Huấn luyện và triển khai ML", "Amazon-SageMaker-AI", sageMakerAiProp, 49);
export const awsIconNova = svc("nova", "Amazon Nova", "Họ foundation model của Amazon", "Amazon-Nova", novaProp, 51);
export const awsIconQuick = svc("quick", "AWS Quick", "Trợ lý AI dành cho doanh nghiệp", "Amazon-Quick", quickProp, 49);

/** Group 6 in the icon set, catalog order. */
export const ICON_GENERATIVE_AI_SERVICES = Object.freeze([
  awsIconBedrock, awsIconBedrockAgentCore, awsIconSageMaker, awsIconSageMakerAi, awsIconNova, awsIconQuick,
]);
