/**
 * Icon set · Group 1 · Compute – Điện toán đám mây (15 items with their own
 * icon, COMP-940).
 *
 * Each prop redraws the main shape of the official service icon as solids
 * (COMP-939 option A). Props draw around c = the centre of the footprint on
 * the ground; keep them inside ±28.
 */

import { roundedBox, cylinder, onFace, slab, plate, arrowPts, rod, ball, gear, cloudPts, arcPts, cube, flatChip, scalingArrows } from "./parts.js";
import { iconService } from "./define.js";

const group = "compute";
const M = "aws-compute";

/* ---------- props ---------- */

/** EC2: a chip resting on a second chip's outline, offset to the back right. */
function ec2Prop(ctx, c) {
  const x = c.x - 6, y = c.y - 27, s = 33, b = 4, h = 3;
  let out = plate(ctx, { z: 0, h, material: M, pts: [[x, y], [x + s, y], [x + s, y + s], [x, y + s]] });
  out += onFace(ctx, "top", x + b, y + b, h, `<rect width="${s - 2 * b}" height="${s - 2 * b}" rx="1" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink" })}/>`);
  out += flatChip(ctx, { cx: c.x - 6, cy: c.y + 6, z: h, s: 28, material: M });
  return out;
}

/** EC2 Auto Scaling: a small chip with arrows in from the sides and out to the ends. */
function ec2AutoScalingProp(ctx, c) {
  const [back, front] = scalingArrows(ctx, { cx: c.x, cy: c.y, material: M });
  return back + flatChip(ctx, { cx: c.x, cy: c.y, s: 18, material: M }) + front;
}

/** Image Builder: a gear behind a panel that carries the bracket mark. */
function imageBuilderProp(ctx, c) {
  let out = gear(ctx, { cx: c.x + 6, y: c.y - 8, cz: 23, r: 21, t: 5, teeth: 9, material: M });
  const x = c.x - 25, y = c.y - 2, w = 25, d = 5, h = 46;
  out += roundedBox(ctx, { x, y, z: 0, w, d, h, r: 1.5, material: "paperwhite" });
  out += onFace(ctx, "left", x, y + d, h,
    `<path d="M${w - 3} 9A14 14 0 0 0 ${w - 3} 37" ${ctx.paint({ stroke: M + "-right", sw: 2.2 })}/>` +
    `<path d="M${w - 6} 17L${w - 13} 23L${w - 6} 29" ${ctx.paint({ stroke: "ink", sw: 2 })}/>`);
  return out;
}

/** Lightsail: a round deck with a crescent sail, two sparkles and a dashed path in. */
function lightsailProp(ctx, c) {
  const h = 5, cx = c.x + 2;
  let out = cylinder(ctx, { cx, cy: c.y, z: 0, r: 24, h, material: M });
  // Dashes on the deck, coming in from the left (−x).
  out += onFace(ctx, "top", cx, c.y, h, `<path d="M-22 0H-12" ${ctx.paint({ stroke: "paperwhite-top", sw: 2.2, dash: "3 3" })}/>`);
  // The crescent sail, standing on the deck and bulging to the right: the
  // outer circle minus a smaller circle shifted left.
  const R = 19, d = 10, r = 17, u0 = cx - 4, cz = h + 18;
  const ix = (R * R - r * r + d * d) / (2 * d), iz = Math.sqrt(R * R - ix * ix);
  const ao = (Math.atan2(iz, ix) * 180) / Math.PI, ai = (Math.atan2(iz, ix + d) * 180) / Math.PI;
  const crescent = [...arcPts(u0, cz, R, -ao, ao, 16), ...arcPts(u0 - d, cz, r, ai, -ai, 12).slice(1, -1)];
  out += slab(ctx, { y: c.y - 2, t: 4, material: "paperwhite", pts: crescent });
  // Two four-point sparkles inside the curve.
  const star = (u, v, r) => [[u, v + r], [u + r * 0.3, v + r * 0.3], [u + r, v], [u + r * 0.3, v - r * 0.3], [u, v - r], [u - r * 0.3, v - r * 0.3], [u - r, v], [u - r * 0.3, v + r * 0.3]];
  out += slab(ctx, { y: c.y + 1, t: 2, material: "yellow", pts: star(u0 - 6, cz + 8, 4.5) });
  out += slab(ctx, { y: c.y + 1, t: 2, material: "yellow", pts: star(u0 - 5, cz - 8, 3.8) });
  return out;
}

/** Lambda: the lambda letter, thick and standing. */
function lambdaProp(ctx, c) {
  const pts = [[-15, 48], [0, 48], [16, 4], [22, 4], [22, 0], [9, 0], [1, 22], [-9, 0], [-19, 0], [-3, 34], [-6, 42], [-15, 42]];
  return slab(ctx, { y: c.y - 4, t: 8, material: M, pts: pts.map(([u, v]) => [c.x + u - 1.5, v]) });
}

/** Batch: one node branching to three, a ball-and-rod tree standing upright. */
function batchProp(ctx, c) {
  const y = c.y, P = (u, z) => [c.x + u, y, z];
  let out = rod(ctx, P(0, 47), P(0, 33), { material: "stone" });
  out += rod(ctx, P(-17, 33), P(17, 33), { material: "stone" });
  for (const u of [-17, 0, 17]) out += rod(ctx, P(u, 33), P(u, 8), { material: "stone" });
  for (const u of [-17, 0, 17]) out += ball(ctx, P(u, 33), 3.2, "paperwhite");
  out += ball(ctx, P(0, 48), 6, M);
  for (const u of [-17, 0, 17]) out += ball(ctx, P(u, 7), 6, M);
  return out;
}

/** Elastic Beanstalk: a cloud with a two-leaf sprout growing in front of it. */
function beanstalkProp(ctx, c) {
  let out = slab(ctx, { y: c.y - 8, t: 6, material: M, smooth: true, pts: cloudPts(c.x, 14, 1.05) });
  const y = c.y + 4, P = (u, z) => [c.x + u, y, z];
  out += rod(ctx, P(0, 0), P(0, 24), { material: "green", w: 3 });
  out += rod(ctx, P(0, 24), P(-7, 32), { material: "green", w: 3 });
  out += rod(ctx, P(0, 15), P(8, 22), { material: "green", w: 3 });
  out += ball(ctx, P(-7, 33), 4.5, "green") + ball(ctx, P(8, 23), 4.5, "green");
  return out;
}

/** App Runner: a 2 × 2 grid, two blocks, one arrow leaving upward and one outward. */
function appRunnerProp(ctx, c) {
  const s = 18;
  let out = cube(ctx, { cx: c.x - 11, cy: c.y - 11, z: 0, s, material: M });
  // Right cell: an outline tile and an arrow rising up and to the right.
  out += plate(ctx, { z: 0, h: 2, material: "paperwhite", pts: [[c.x + 2, c.y - 20], [c.x + 20, c.y - 20], [c.x + 20, c.y - 2], [c.x + 2, c.y - 2]] });
  out += slab(ctx, { y: c.y - 13, t: 4, material: M, pts: arrowPts([c.x + 4, 4], [c.x + 26, 30], 5, 13, 9) });
  // Left cell: an arrow lying flat, pointing out toward the viewer's left.
  out += plate(ctx, { z: 0, h: 3, material: M, pts: arrowPts([c.x - 11, c.y + 2], [c.x - 11, c.y + 28], 5, 13, 9) });
  out += cube(ctx, { cx: c.x + 11, cy: c.y + 11, z: 0, s, material: M });
  return out;
}

/** Fargate: a cube hovering inside a ring, three small cubes underneath. */
function fargateProp(ctx, c) {
  const zr = 17, R = 23, w = 3.5, s = 20, zc = 11;
  const ring = (a0, a1) => plate(ctx, { z: zr, h: 1.6, material: "paperwhite",
    pts: [...arcPts(c.x, c.y, R, a0, a1, 18), ...arcPts(c.x, c.y, R - w, a1, a0, 18)] });
  let out = onFace(ctx, "top", c.x, c.y, 0, `<rect x="${-s / 2}" y="${-s / 2}" width="${s}" height="${s}" rx="3" ${ctx.paint({ fill: "shadow", opacity: 0.18 })}/>`);
  out += ring(135, 315);
  out += cube(ctx, { cx: c.x, cy: c.y, z: zc, s, material: M });
  for (const [u, v] of [[-3, 16], [16, -3], [10, 10]]) out += cube(ctx, { cx: c.x + u, cy: c.y + v, z: 0, s: 8, r: 1.2, material: M });
  out += ring(-45, 135);
  return out;
}

/** AWS Auto Scaling: a cube with arrows in from the sides and out to the ends. */
function autoScalingProp(ctx, c) {
  const [back, front] = scalingArrows(ctx, { cx: c.x, cy: c.y, material: M });
  return back + cube(ctx, { cx: c.x, cy: c.y, z: 0, s: 16, material: M }) + front;
}

/** Application Auto Scaling: a puzzle piece with the same four arrows. */
function appAutoScalingProp(ctx, c) {
  const [back, front] = scalingArrows(ctx, { cx: c.x, cy: c.y, material: M, near: 13 });
  const k = 1.45, u0 = c.x - 2, P = (pts) => pts.map(([u, v]) => [u0 + u * k, v * k]);
  // A square piece: a round tab on top, a round notch cut into its right side.
  const piece = P([
    [-8, 0], [8, 0], [8, 4], ...arcPts(8, 8, 4, -90, -270, 10).slice(1, -1), [8, 12], [8, 16], [4, 16],
    ...arcPts(0, 19, 5, -37, 217, 14), [-4, 16], [-8, 16],
  ]);
  return back + slab(ctx, { y: c.y - 2.5, t: 5, material: M, pts: piece }) + front;
}

/** Parallel Computing Service: two nodes, each wired to three below. */
function pcsProp(ctx, c) {
  const y = c.y, P = (u, z) => [c.x + u, y, z];
  const top = [P(-11, 44), P(11, 44)], bottom = [P(-19, 7), P(0, 7), P(19, 7)];
  let out = "";
  for (const a of top) for (const b of bottom) out += rod(ctx, a, b, { material: "stone", w: 2.6 });
  for (const p of top) out += ball(ctx, p, 6.5, M);
  for (const p of bottom) out += ball(ctx, p, 6, "paperwhite");
  return out;
}

/** ParallelCluster: an open infinity loop lying on the ground, a block at each end. */
function parallelClusterProp(ctx, c) {
  const a = 25, z = 3;
  // Long axis along screen horizontal (x − y), short axis along x + y.
  const at = (t) => {
    const d = 1 + Math.sin(t) ** 2, e = (a * Math.cos(t)) / d, f = (a * Math.sin(t) * Math.cos(t)) / d;
    return [c.x + (e + f) / Math.SQRT2, c.y + (f - e) / Math.SQRT2];
  };
  const pts = [];
  for (let k = 0; k <= 64; k++) {
    const t = 2.45 + (k / 64) * (Math.PI * 2 - 0.5);
    pts.push(at(t));
  }
  const d = "M" + pts.map(([x, y]) => ctx.P(x, y, z).map((v) => v.toFixed(2)).join(" ")).join("L");
  let out = onFace(ctx, "top", c.x, c.y, 0, `<ellipse rx="${a * 0.9}" ry="${a * 0.9}" transform="rotate(-45)" ${ctx.paint({ fill: "shadow", opacity: 0.1 })}/>`);
  out += cube(ctx, { cx: c.x - 20, cy: c.y - 8, z: 0, s: 11, r: 1.5, material: "paperwhite" });
  out += `<path d="${d}" ${ctx.paint({ stroke: "ink", sw: 8 })}/>` + `<path d="${d}" ${ctx.paint({ stroke: M + "-top", sw: 5.6 })}/>`;
  out += cube(ctx, { cx: c.x + 13, cy: c.y + 9, z: 0, s: 11, r: 1.5, material: "paperwhite" });
  return out;
}

/** Serverless Application Repository: a cloud cut into puzzle pieces. */
function serverlessRepoProp(ctx, c) {
  const y = c.y - 4, t = 7;
  let out = slab(ctx, { y, t, material: M, smooth: true, pts: cloudPts(c.x, 6, 1.1) });
  // Seams on the front face: local u = x − c.x, local v = −z.
  const seam = `M2 -6V-17A3.5 3.5 0 0 1 2 -24V-44` + `M2 -22H9A3.5 3.5 0 0 0 16 -22H26`;
  out += onFace(ctx, "left", c.x, y + t, 0, `<path d="${seam}" ${ctx.paint({ stroke: "paperwhite-top", sw: 2.2 })}/>`);
  return out;
}

/** Nitro Enclaves: a tower with battlements and a lightning bolt on its face. */
function enclavesProp(ctx, c) {
  const w = 30, d = 26, h = 34, x = c.x - w / 2, y = c.y - d / 2, m = 5.5;
  let out = roundedBox(ctx, { x, y, z: 0, w, d, h, r: 2, material: M });
  const spots = [[0, 0], [w / 2 - m / 2, 0], [w - m, 0], [0, d / 2 - m / 2], [w - m, d / 2 - m / 2], [0, d - m], [w / 2 - m / 2, d - m], [w - m, d - m]];
  for (const [u, v] of spots) out += roundedBox(ctx, { x: x + u, y: y + v, z: h, w: m, d: m, h: 6, r: 1, material: M });
  const b = (u, v) => [c.x + u * 0.95, 5 + v * 0.62];
  out += slab(ctx, { y: y + d, t: 1.6, material: "yellow", pts: [b(2, 40), b(-10, 17), b(-1, 17), b(-6, 0), b(10, 24), b(1, 24), b(8, 40)] });
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconEc2 = svc("ec2", "Amazon EC2", "Máy chủ ảo", "Amazon-EC2", ec2Prop, 34);
export const awsIconEc2AutoScaling = svc("ec2-auto-scaling", "Amazon EC2 Auto Scaling", "Tự động mở rộng máy chủ", "Amazon-EC2-Auto-Scaling", ec2AutoScalingProp, 9);
export const awsIconEc2ImageBuilder = svc("ec2-image-builder", "Amazon EC2 Image Builder", "Tự động xây dựng image máy chủ", "Amazon-EC2-Image-Builder", imageBuilderProp, 46);
export const awsIconLightsail = svc("lightsail", "Amazon Lightsail", "Máy chủ VPS đơn giản", "Amazon-Lightsail", lightsailProp, 46);
export const awsIconLambda = svc("lambda", "AWS Lambda", "Điện toán serverless", "AWS-Lambda", lambdaProp, 48);
export const awsIconBatch = svc("batch", "AWS Batch", "Xử lý tác vụ hàng loạt", "AWS-Batch", batchProp, 54);
export const awsIconElasticBeanstalk = svc("elastic-beanstalk", "AWS Elastic Beanstalk", "Triển khai ứng dụng tự động", "AWS-Elastic-Beanstalk", beanstalkProp, 47);
export const awsIconAppRunner = svc("app-runner", "AWS App Runner", "Triển khai ứng dụng web từ code hoặc container", "AWS-App-Runner", appRunnerProp, 30);
export const awsIconFargate = svc("fargate", "AWS Fargate", "Serverless compute cho container", "AWS-Fargate", fargateProp, 31);
export const awsIconAutoScaling = svc("auto-scaling", "AWS Auto Scaling", "Tự động điều chỉnh tài nguyên", "AWS-Auto-Scaling", autoScalingProp, 16);
export const awsIconApplicationAutoScaling = svc("application-auto-scaling", "AWS Application Auto Scaling", "Mở rộng tài nguyên ứng dụng", "AWS-Application-Auto-Scaling", appAutoScalingProp, 29);
export const awsIconParallelComputingService = svc("parallel-computing-service", "AWS Parallel Computing Service (PCS)", "Điện toán hiệu năng cao", "AWS-Parallel-Computing-Service", pcsProp, 51);
export const awsIconParallelCluster = svc("parallelcluster", "AWS ParallelCluster", "Quản lý cụm HPC", "AWS-Parallel-Cluster", parallelClusterProp, 11);
export const awsIconServerlessApplicationRepository = svc("serverless-application-repository", "AWS Serverless Application Repository", "Kho ứng dụng serverless", "AWS-Serverless-Application-Repository", serverlessRepoProp, 44);
export const awsIconNitroEnclaves = svc("nitro-enclaves", "AWS Nitro Enclaves", "Môi trường xử lý dữ liệu biệt lập", "AWS-Nitro-Enclaves", enclavesProp, 40);

/** Group 1 in the icon set, catalog order. */
export const ICON_COMPUTE_SERVICES = Object.freeze([
  awsIconEc2, awsIconEc2AutoScaling, awsIconEc2ImageBuilder, awsIconLightsail, awsIconLambda, awsIconBatch,
  awsIconElasticBeanstalk, awsIconAppRunner, awsIconFargate, awsIconAutoScaling, awsIconApplicationAutoScaling,
  awsIconParallelComputingService, awsIconParallelCluster, awsIconServerlessApplicationRepository, awsIconNitroEnclaves,
]);
