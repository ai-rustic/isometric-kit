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

import { onFace, slab, arcPts } from "./parts.js";
import { iconService } from "./define.js";

const group = "generative-ai";
const M = "aws-generative-ai";

/* ---------- shared pieces ---------- */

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

/** A ring-shaped circuit node standing in the x–z plane: group-colour rim, paperwhite eye. */
function node(ctx, u, y, v, r = 4.6, t = 5) {
  const pts = arcPts(u, v, r, 0, 360, 16).slice(0, -1);
  return slab(ctx, { y, t, material: M, smooth: true, pts }) +
    onFace(ctx, "left", u, y + t, v, `<circle r="${(r * 0.5).toFixed(2)}" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 1 })}/>`);
}

/** Fold lines of the half brain, drawn thick in paperwhite on its front face. */
const folds = (ctx, mu, y) => onFace(ctx, "left", mu, y, 0, `<path d="${FOLDS}" ${ctx.paint({ stroke: "paperwhite-top", sw: 2.8 })}/>`);

/** Bedrock: the left half of a brain with four circuit wires ending in ring nodes. */
function bedrockProp(ctx, c) {
  const mu = c.x - 1, y = c.y - 4, t = 8;
  let out = slab(ctx, { y, t, material: M, smooth: true, pts: brainPts(mu, 0) });
  out += folds(ctx, mu, y + t);
  // Wires as flat bars in the brain's plane, from its flat side to the nodes (icon layout).
  const W = (pts) => slab(ctx, { y: y + 2.5, t: 3, material: M, smooth: true, pts: strokePts(pts.map(([u, v]) => [mu + u, v]), 3.4) });
  out += W([[-1, 33.5], [10, 33.5], [10, 38]]);
  out += W([[-1, 27], [16, 27]]);
  out += W([[-1, 20.5], [11.5, 20.5], [14.5, 17.5]]);
  out += W([[-1, 14], [6.5, 14], [6.5, 10.5]]);
  for (const [u, v] of [[6.5, 6.5], [16, 14], [10, 42], [20.5, 27]]) out += node(ctx, mu + u, y + 1.5, v, 4.8, 5);
  return out;
}

/** Bedrock AgentCore: the same half brain with a large and a small four-point sparkle. */
function agentCoreProp(ctx, c) {
  const mu = c.x - 3, y = c.y - 4, t = 8;
  let out = slab(ctx, { y, t, material: M, smooth: true, pts: brainPts(mu, 0) });
  out += folds(ctx, mu, y + t);
  out += slab(ctx, { y: y + 1, t: 6, material: "yellow", smooth: true, pts: sparkle(mu + 22, 39.5, 6.5, 6.5, 0.3) });
  out += slab(ctx, { y: y + 1, t: 6, material: "yellow", smooth: true, pts: sparkle(mu + 12.5, 22, 13, 16, 0.26) });
  return out;
}

/** SageMaker: an angular brain split down the middle, a small hexagon node on the seam. */
function sageMakerProp(ctx, c) {
  const y = c.y - 4, t = 8, g = 1, v0 = 0;
  const half = [[0, 41], [-7.6, 45.4], [-15.2, 41], [-15.2, 34.4], [-22.8, 30.6], [-22.8, 15.4], [-15.2, 11.6], [-15.2, 5], [-7.6, 0], [0, 4.4]];
  const L = half.map(([u, v]) => [c.x - g + u, v0 + v]);
  const R = half.map(([u, v]) => [c.x + g - u, v0 + v]).reverse();
  let out = slab(ctx, { y, t, material: M, smooth: true, pts: L });
  out += slab(ctx, { y, t, material: M, smooth: true, pts: R });
  const cz = v0 + 23, hex = arcPts(c.x, cz, 5.2, 90, 450, 6).slice(0, 6);
  out += slab(ctx, { y: y + 2, t: t - 0.5, material: "paperwhite", pts: hex });
  return out;
}

/** SageMaker AI: a whole angular brain, folds on the left, circuits with round nodes on the right. */
function sageMakerAiProp(ctx, c) {
  const mu = c.x, y = c.y - 4, t = 8;
  let out = slab(ctx, { y, t, material: M, smooth: true, pts: brainPts(mu, 0, true) });
  const circuits = "M0 -45V-3M0.9 -33L6 -30M11.4 -37H17M14.9 -22.8L22 -19.8M0.9 -11.4H8";
  const nodes = [[11.4, -37], [7.9, -28.2], [14.9, -22.8], [7.9, -11.4]];
  out += onFace(ctx, "left", mu, y + t, 0,
    `<path d="${FOLDS}${circuits}" ${ctx.paint({ stroke: "paperwhite-top", sw: 2.8 })}/>` +
    nodes.map(([u, v]) => `<circle cx="${u}" cy="${v}" r="3.4" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 1 })}/>`).join(""));
  return out;
}

/**
 * Nova: a slim four-point star (tips up, down, left, right) with a diagonal
 * ray from each of its inner corners out toward the corners, the pinwheel
 * layout of the official icon.
 */
function novaProp(ctx, c) {
  const cz = 26, y = c.y - 4, t = 6, R = 25, k = 9.5;
  let out = "";
  // Rays first (they sit slightly behind the star), back to front.
  for (const [du, dv] of [[-1, 1], [-1, -1], [1, 1], [1, -1]]) {
    out += slab(ctx, { y: y + 1, t: t - 2, material: M, pts: strokePts([[c.x + du * k * 0.6, cz + dv * k * 0.6], [c.x + du * 18, cz + dv * 18]], 4.2) });
  }
  const star = [];
  for (let i = 0; i < 8; i++) {
    const a = (i * 45 * Math.PI) / 180, r = i % 2 ? k : R;
    star.push([c.x + r * Math.cos(a), cz + r * Math.sin(a)]);
  }
  out += slab(ctx, { y, t, material: M, smooth: true, pts: star });
  // Paperwhite seams cut the star into four pieces, as the icon's broken outline does.
  out += onFace(ctx, "left", c.x, y + t, cz,
    `<path d="M0 0L${-k} ${-k}M0 0L${k} ${-k}M0 0L${k} ${k}M0 0L${-k} ${k}" ${ctx.paint({ stroke: "paperwhite-top", sw: 2.6 })}/>`);
  return out;
}

/** Rounds the corners of a polygon by replacing each corner with a short arc of points. */
function roundPts(pts, r, n = 4) {
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length];
    const da = Math.hypot(a[0] - p[0], a[1] - p[1]), db = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const ra = Math.min(r, da / 2.2), rb = Math.min(r, db / 2.2);
    const s = [p[0] + ((a[0] - p[0]) * ra) / da, p[1] + ((a[1] - p[1]) * ra) / da];
    const e = [p[0] + ((b[0] - p[0]) * rb) / db, p[1] + ((b[1] - p[1]) * rb) / db];
    for (let j = 0; j <= n; j++) {
      const q = j / n, w0 = (1 - q) * (1 - q), w1 = 2 * q * (1 - q), w2 = q * q;
      out.push([w0 * s[0] + w1 * p[0] + w2 * e[0], w0 * s[1] + w1 * p[1] + w2 * e[1]]);
    }
  }
  return out;
}

/**
 * Quick: a rounded hexagon split in two solid halves by a stepped zigzag;
 * a raised paperwhite zigzag band runs along the gap so the line reads in
 * both themes.
 */
function quickProp(ctx, c) {
  const y = c.y - 4, t = 8, s = 0.95;
  const P = (pts) => pts.map(([x, yy]) => [c.x + (x - 40) * s, (66 - yy) * s]);
  const top = roundPts(P([[16, 45.4], [16, 29], [40, 13.4], [64, 29], [64, 30.4], [42, 42.4], [42, 31.4]]), 2.2);
  const bottom = roundPts(P([[16, 50.6], [38, 38.4], [38, 49.4], [64, 35.4], [64, 50], [40, 65.7], [16, 50]]), 2.2);
  const zig = P([[16.5, 48], [40, 35], [40, 46], [63.5, 33]]);
  let out = slab(ctx, { y, t, material: M, smooth: true, pts: bottom }) + slab(ctx, { y, t, material: M, smooth: true, pts: top });
  out += slab(ctx, { y: y + 2, t: t + 0.5, material: "paperwhite", pts: strokePts(zig, 3.6) });
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconBedrock = svc("bedrock", "Amazon Bedrock", "Nền tảng foundation model và Generative AI", "Amazon-Bedrock", bedrockProp, 49);
export const awsIconBedrockAgentCore = svc("bedrock-agentcore", "Amazon Bedrock AgentCore", "Xây dựng và vận hành AI agent", "Amazon-Bedrock-AgentCore", agentCoreProp, 49);
export const awsIconSageMaker = svc("sagemaker", "Amazon SageMaker", "Nền tảng hợp nhất dữ liệu và AI", "Amazon-SageMaker", sageMakerProp, 46);
export const awsIconSageMakerAi = svc("sagemaker-ai", "Amazon SageMaker AI", "Huấn luyện và triển khai ML", "Amazon-SageMaker-AI", sageMakerAiProp, 49);
export const awsIconNova = svc("nova", "Amazon Nova", "Họ foundation model của Amazon", "Amazon-Nova", novaProp, 51);
export const awsIconQuick = svc("quick", "AWS Quick", "Trợ lý AI dành cho doanh nghiệp", "Amazon-Quick", quickProp, 50);

/** Group 6 in the icon set, catalog order. */
export const ICON_GENERATIVE_AI_SERVICES = Object.freeze([
  awsIconBedrock, awsIconBedrockAgentCore, awsIconSageMaker, awsIconSageMakerAi, awsIconNova, awsIconQuick,
]);
