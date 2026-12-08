/**
 * Group 1 · Compute – Điện toán đám mây (23 items).
 *
 * Template for every AWS group file:
 *   1. one `service()` per service, with an original prop drawing
 *   2. one `variant()` per ⚪ item (a badge on an existing prop)
 *   3. `reference()` for a service drawn in an earlier group (none here:
 *      Compute is group 1)
 *   4. the group list `<GROUP>_SERVICES`, in catalog order
 * Props draw around c = the centre of the base top; keep them inside ±28.
 */

import { roundedBox, cylinder, onFace } from "../../core/shapes.js";
import { service, variant } from "./service.js";
import { server, slab, crate, container, chip, ghostBox, faceIcon } from "./props.js";

const group = "compute";

/* ---------- props ---------- */

const ec2Prop = (ctx, c) => server(ctx, { x: c.x - 17, y: c.y - 15, z: c.z, w: 34, d: 30, h: 40, bays: 3 });

const ec2AutoScalingProp = (ctx, c) =>
  [18, 28, 38].map((h, i) => server(ctx, { x: c.x - 27 + i * 19, y: c.y - 9, z: c.z, w: 16, d: 18, h, bays: Math.round(h / 10) })).join("");

function imageBuilderProp(ctx, c) {
  const z = c.z;
  let out = roundedBox(ctx, { x: c.x - 22, y: c.y - 20, z, w: 44, d: 40, h: 6, r: 3, material: "metal" });
  // The image being pressed: a disc.
  out += cylinder(ctx, { cx: c.x, cy: c.y, z: z + 6, r: 13, h: 3, material: "purple" });
  out += onFace(ctx, "top", c.x, c.y, z + 9, `<circle r="4" ${ctx.paint({ fill: "purple-left", stroke: "ink", sw: 0.8 })}/>`);
  // The stamp above it, with a handle.
  out += roundedBox(ctx, { x: c.x - 12, y: c.y - 12, z: z + 16, w: 24, d: 24, h: 9, r: 2, material: "yellow" });
  out += cylinder(ctx, { cx: c.x, cy: c.y, z: z + 25, r: 3.2, h: 10, material: "charcoal" });
  out += cylinder(ctx, { cx: c.x, cy: c.y, z: z + 35, r: 6, h: 3, material: "charcoal" });
  return out;
}

function instanceConnectProp(ctx, c) {
  const z = c.z;
  let out = server(ctx, { x: c.x - 24, y: c.y - 26, z, w: 24, d: 22, h: 34, bays: 3 });
  // Terminal in front: stand, then screen with a prompt and a lock.
  out += cylinder(ctx, { cx: c.x + 6, cy: c.y + 14, z, r: 2, h: 6, material: "charcoal" });
  out += roundedBox(ctx, { x: c.x - 10, y: c.y + 10, z: z + 6, w: 32, d: 5, h: 22, r: 1.5, material: "charcoal" });
  out += onFace(ctx, "left", c.x - 10, c.y + 15, z + 28,
    `<rect x="2.5" y="2.5" width="27" height="17" rx="1.5" ${ctx.paint({ fill: "panel-top", stroke: "ink", sw: 0.7 })}/>` +
    `<text x="5" y="12.5" font-size="7.5" font-weight="700" ${ctx.paint({ fill: "green-top" })}>&gt;_</text>`);
  out += faceIcon(ctx, "left", [c.x - 10, c.y + 15, z + 28], "lock", 23, 11, 8);
  return out;
}

function lightsailProp(ctx, c) {
  const z = c.z;
  let out = server(ctx, { x: c.x - 15, y: c.y - 15, z, w: 30, d: 30, h: 20, bays: 2 });
  out += cylinder(ctx, { cx: c.x, cy: c.y - 6, z: z + 20, r: 1.4, h: 30, material: "charcoal" });
  // A small sail on the mast.
  out += slab(ctx, { y: c.y - 6, t: 1.5, material: "paperwhite", pts: [[c.x + 1.5, z + 48], [c.x + 1.5, z + 23], [c.x + 20, z + 23]] });
  out += slab(ctx, { y: c.y - 6, t: 1.5, material: "red", pts: [[c.x - 1.5, z + 44], [c.x - 1.5, z + 26], [c.x - 13, z + 26]] });
  return out;
}

function lambdaProp(ctx, c) {
  const z = c.z;
  let out = roundedBox(ctx, { x: c.x - 13, y: c.y - 13, z, w: 26, d: 26, h: 9, r: 3, material: "charcoal" });
  // A lightning bolt standing on the block.
  const b = (u, v) => [c.x + u * 1.35, z + 9 + v * 1.1];
  out += slab(ctx, { y: c.y - 3, t: 6, material: "yellow", pts: [b(2, 40), b(-10, 17), b(-1, 17), b(-6, 0), b(10, 24), b(1, 24), b(8, 40)] });
  return out;
}

function batchProp(ctx, c) {
  const z = c.z;
  let out = roundedBox(ctx, { x: c.x - 22, y: c.y - 21, z, w: 44, d: 42, h: 4, r: 1.5, material: "stone" });
  const s = 17;
  const spots = [[-20, -19], [1, -19], [-20, 2], [1, 2]];
  for (const [u, v] of spots) out += crate(ctx, { x: c.x + u, y: c.y + v, z: z + 4, s });
  out += crate(ctx, { x: c.x - 9, y: c.y - 8, z: z + 4 + s, s, material: "orange" });
  return out;
}

function beanstalkProp(ctx, c) {
  const z = c.z;
  let out = cylinder(ctx, { cx: c.x, cy: c.y, z, r: 13, h: 11, material: "red" });
  out += cylinder(ctx, { cx: c.x, cy: c.y, z: z + 11, r: 2, h: 26, material: "green" });
  const leaf = (sx, zz) => {
    const pts = [];
    for (let k = 0; k <= 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      pts.push([c.x + sx * (9 + 9 * Math.cos(a)), zz + 4.6 * Math.sin(a) + 0.45 * (9 + 9 * Math.cos(a))]);
    }
    return slab(ctx, { y: c.y - 0.6, t: 1.2, material: "green", pts });
  };
  out += leaf(-1, z + 22) + leaf(1, z + 29);
  // The app it carries up.
  out += server(ctx, { x: c.x - 8, y: c.y - 8, z: z + 37, w: 16, d: 16, h: 13, bays: 1 });
  return out;
}

function appRunnerProp(ctx, c) {
  const z = c.z;
  let out = roundedBox(ctx, { x: c.x - 26, y: c.y - 11, z, w: 52, d: 22, h: 7, r: 3, material: "charcoal" });
  let belt = "";
  for (let i = 1; i < 10; i++) belt += `<path d="M${i * 5.2} 3V19" ${ctx.paint({ stroke: "metal-top", sw: 0.8, opacity: 0.5 })}/>`;
  belt += `<path d="M36 7l5 4-5 4M42 7l5 4-5 4" ${ctx.paint({ stroke: "yellow-top", sw: 1.4 })}/>`;
  out += onFace(ctx, "top", c.x - 26, c.y - 11, z + 7, belt);
  out += container(ctx, { x: c.x - 20, y: c.y - 8, z: z + 7, w: 22, d: 16, h: 15, material: "blue" });
  return out;
}

/** Fargate layout, relative to the base centre: a container hovering over its ring. */
export const FARGATE_LAYOUT = Object.freeze({
  box: Object.freeze({ x: -16, y: -13, w: 32, d: 26, h: 20 }),
  ring: Object.freeze({ rx: 24, ry: 21 }),
  hover: 6,
});

function fargateProp(ctx, c) {
  const z = c.z, L = FARGATE_LAYOUT, b = L.box;
  // Hover ring around the footprint: nothing underneath to manage.
  let out = onFace(ctx, "top", c.x, c.y, z,
    `<ellipse rx="${L.ring.rx}" ry="${L.ring.ry}" ${ctx.paint({ stroke: "ink", sw: 1, dash: "3 3", opacity: 0.6 })}/>` +
    // Contact shadow straight under the container.
    `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.d}" rx="3" ${ctx.paint({ fill: "shadow", opacity: 0.18 })}/>`);
  out += container(ctx, { x: c.x + b.x, y: c.y + b.y, z: z + L.hover, w: b.w, d: b.d, h: b.h, material: "blue" });
  return out;
}

function autoScalingProp(ctx, c) {
  const z = c.z;
  let out = roundedBox(ctx, { x: c.x - 24, y: c.y - 14, z, w: 48, d: 28, h: 5, r: 2.5, material: "panel" });
  // Three faders set to different levels.
  [[-14, 15], [0, 6], [14, 20]].forEach(([u, lvl]) => {
    out += cylinder(ctx, { cx: c.x + u, cy: c.y, z: z + 5, r: 1.3, h: 26, material: "metal" });
    out += roundedBox(ctx, { x: c.x + u - 4.5, y: c.y - 4.5, z: z + 5 + lvl, w: 9, d: 9, h: 5, r: 1.5, material: "teal" });
  });
  return out;
}

function appAutoScalingProp(ctx, c) {
  const z = c.z, s = 26;
  const x = c.x - s / 2, y = c.y - s / 2;
  let out = roundedBox(ctx, { x, y, z, w: s, d: s, h: 13, r: 2.5, material: "green" });
  out += roundedBox(ctx, { x, y, z: z + 13, w: s, d: s, h: 13, r: 2.5, material: "green" });
  out += ghostBox(ctx, { x, y, z: z + 27, w: s, d: s, h: 13, material: "green" });
  out += onFace(ctx, "left", x, y + s, z + 40, `<path d="M${s / 2 - 4} 6.5h8M${s / 2} 2.5v8" ${ctx.paint({ stroke: "ink", sw: 1.4 })}/>`);
  return out;
}

function pcsProp(ctx, c) {
  const z = c.z, s = 15;
  let out = "";
  for (const [u, v] of [[-19, -19], [4, -19], [-19, 4], [4, 4]]) {
    out += server(ctx, { x: c.x + u, y: c.y + v, z, w: s, d: s, h: 38, bays: 4, light: "blue-top" });
  }
  return out;
}

function serverlessRepoProp(ctx, c) {
  const z = c.z;
  const x0 = c.x - 22, x1 = c.x + 22, y0 = c.y - 10, D = 20, H = 42, t = 2.5;
  const m = "stone";
  let out = roundedBox(ctx, { x: x0, y: y0, z, w: x1 - x0, d: t, h: H, r: 0.5, material: m });
  out += roundedBox(ctx, { x: x0, y: y0, z, w: t, d: D, h: H, r: 0.5, material: m });
  const levels = [0, 14, 28];
  const goods = [["teal", "yellow", "purple"], ["red", "blue"], ["green", "yellow", "blue"]];
  levels.forEach((lz, i) => {
    out += roundedBox(ctx, { x: x0 + t, y: y0 + t, z: z + lz, w: x1 - x0 - 2 * t, d: D - t, h: 2, r: 0.5, material: m });
    goods[i].forEach((g, k) => {
      out += roundedBox(ctx, { x: x0 + 5 + k * 12.5, y: y0 + 5, z: z + lz + 2, w: 9, d: 9, h: 9, r: 1.5, material: g });
    });
  });
  out += roundedBox(ctx, { x: x1 - t, y: y0, z, w: t, d: D, h: H, r: 0.5, material: m });
  out += roundedBox(ctx, { x: x0, y: y0, z: z + H, w: x1 - x0, d: D, h: 2.5, r: 1, material: m });
  return out;
}

const chipProp = (mark, die) => (ctx, c) => chip(ctx, { x: c.x - 24, y: c.y - 24, z: c.z, s: 48, mark, die });

/* ---------- services ---------- */

export const awsEc2 = service({ id: "ec2", group, name: "Amazon EC2", label: "EC2", desc: "Máy chủ ảo", prop: ec2Prop, propH: 40 });
export const awsEc2AutoScaling = service({ id: "ec2-auto-scaling", group, name: "Amazon EC2 Auto Scaling", label: "EC2 Auto Scaling", desc: "Tự động mở rộng máy chủ", prop: ec2AutoScalingProp, propH: 38 });
export const awsEc2ImageBuilder = service({ id: "ec2-image-builder", group, name: "Amazon EC2 Image Builder", label: "EC2 Image Builder", desc: "Tự động xây dựng image máy chủ", prop: imageBuilderProp, propH: 38 });
export const awsEc2InstanceConnect = service({ id: "ec2-instance-connect", group, name: "Amazon EC2 Instance Connect", label: "EC2 Instance Connect", desc: "Kết nối an toàn tới EC2", prop: instanceConnectProp, propH: 34 });
export const awsEc2SpotInstances = variant(awsEc2, { id: "ec2-spot-instances", name: "Amazon EC2 Spot Instances", label: "EC2 Spot", desc: "Máy chủ sử dụng công suất dư thừa", badge: "spot" });
export const awsLightsail = service({ id: "lightsail", group, name: "Amazon Lightsail", label: "Lightsail", desc: "Máy chủ VPS đơn giản", prop: lightsailProp, propH: 50 });
export const awsLambda = service({ id: "lambda", group, name: "AWS Lambda", label: "Lambda", desc: "Điện toán serverless", prop: lambdaProp, propH: 54 });
export const awsBatch = service({ id: "batch", group, name: "AWS Batch", label: "Batch", desc: "Xử lý tác vụ hàng loạt", prop: batchProp, propH: 38 });
export const awsElasticBeanstalk = service({ id: "elastic-beanstalk", group, name: "AWS Elastic Beanstalk", label: "Elastic Beanstalk", desc: "Triển khai ứng dụng tự động", prop: beanstalkProp, propH: 50 });
export const awsAppRunner = service({ id: "app-runner", group, name: "AWS App Runner", label: "App Runner", desc: "Triển khai ứng dụng web từ code hoặc container", status: "maintenance", prop: appRunnerProp, propH: 22 });
export const awsFargate = service({ id: "fargate", group, name: "AWS Fargate", label: "Fargate", desc: "Serverless compute cho container", prop: fargateProp, propH: 26 });
export const awsAutoScaling = service({ id: "auto-scaling", group, name: "AWS Auto Scaling", label: "Auto Scaling", desc: "Tự động điều chỉnh tài nguyên", prop: autoScalingProp, propH: 31 });
export const awsApplicationAutoScaling = service({ id: "application-auto-scaling", group, name: "AWS Application Auto Scaling", label: "Application Auto Scaling", desc: "Mở rộng tài nguyên ứng dụng", prop: appAutoScalingProp, propH: 40 });
export const awsParallelComputingService = service({ id: "parallel-computing-service", group, name: "AWS Parallel Computing Service (PCS)", label: "Parallel Computing (PCS)", desc: "Điện toán hiệu năng cao", prop: pcsProp, propH: 38 });
export const awsParallelCluster = variant(awsParallelComputingService, { id: "parallelcluster", name: "AWS ParallelCluster", label: "ParallelCluster", desc: "Quản lý cụm HPC", badge: "cluster" });
export const awsServerlessApplicationRepository = service({ id: "serverless-application-repository", group, name: "AWS Serverless Application Repository", label: "Serverless App Repository", desc: "Kho ứng dụng serverless", prop: serverlessRepoProp, propH: 45 });
export const awsAmazonLinux = variant(awsEc2, { id: "amazon-linux", name: "Amazon Linux", label: "Amazon Linux", desc: "Hệ điều hành Linux của AWS", badge: "os",
  detail: (ctx, c) => onFace(ctx, "right", c.x + 17, c.y + 15, c.z + 40, `<text x="15" y="20" font-size="9" font-weight="700" text-anchor="middle" ${ctx.paint({ fill: "ink" })}>&gt;_</text>`) });
export const awsNitroSystem = variant(awsEc2, { id: "nitro-system", name: "AWS Nitro System", label: "Nitro System", desc: "Nền tảng ảo hóa và bảo mật EC2", badge: "nitro",
  detail: (ctx, c) => onFace(ctx, "right", c.x + 17, c.y + 15, c.z + 40, `<rect x="7" y="8" width="16" height="12" rx="1.5" ${ctx.paint({ fill: "green-right", stroke: "ink", sw: 0.8 })}/><path d="M10 11h10M10 14h7M10 17h9" ${ctx.paint({ stroke: "ink", sw: 0.6, opacity: 0.6 })}/>`) });
export const awsNitroEnclaves = variant(awsEc2, { id: "nitro-enclaves", name: "AWS Nitro Enclaves", label: "Nitro Enclaves", desc: "Môi trường xử lý dữ liệu biệt lập", badge: "enclave",
  detail: (ctx, c) => faceIcon(ctx, "right", [c.x + 17, c.y + 15, c.z + 40], "lock", 15, 15, 13) });
export const awsNitroSandboxes = variant(awsEc2, { id: "nitro-sandboxes", name: "AWS Nitro Sandboxes", label: "Nitro Sandboxes", desc: "Môi trường thực thi cô lập", badge: "sandbox",
  prop: (ctx, c) => onFace(ctx, "top", c.x - 25, c.y - 24, c.z, `<rect width="50" height="48" rx="4" ${ctx.paint({ stroke: "ink", sw: 1.1, dash: "4 3" })}/>`) + ec2Prop(ctx, c) });
export const awsGraviton = variant(awsEc2, { id: "graviton", name: "AWS Graviton", label: "Graviton", desc: "Bộ xử lý ARM", badge: "arm cpu", prop: chipProp("ARM"), propH: 9 });
export const awsInferentia = variant(awsEc2, { id: "inferentia", name: "AWS Inferentia", label: "Inferentia", desc: "Chip AI inference", badge: "inference", prop: chipProp("INF", "plum"), propH: 9 });
export const awsTrainium = variant(awsEc2, { id: "trainium", name: "AWS Trainium", label: "Trainium", desc: "Chip huấn luyện AI", badge: "training", prop: chipProp("TRN", "teal"), propH: 9 });

/** Group 1, catalog order. */
export const COMPUTE_SERVICES = Object.freeze([
  awsEc2, awsEc2AutoScaling, awsEc2ImageBuilder, awsEc2InstanceConnect, awsEc2SpotInstances,
  awsLightsail, awsLambda, awsBatch, awsElasticBeanstalk, awsAppRunner, awsFargate,
  awsAutoScaling, awsApplicationAutoScaling, awsParallelComputingService, awsParallelCluster,
  awsServerlessApplicationRepository, awsAmazonLinux, awsNitroSystem, awsNitroEnclaves,
  awsNitroSandboxes, awsGraviton, awsInferentia, awsTrainium,
]);
