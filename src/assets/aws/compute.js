/**
 * Group 1 · Compute – Điện toán đám mây (23 items).
 *
 * Template for every AWS group file:
 *   1. one `service()` per catalog item, each with its own prop drawing
 *      (⚪ items too: catalog marks are information only)
 *   2. `reference()` for a service drawn in an earlier group (none here:
 *      Compute is group 1)
 *   3. the group list `<GROUP>_SERVICES`, in catalog order
 * Props draw around c = the centre of the footprint on the ground; keep
 * them inside ±28 so every service has the same footprint.
 */

import { roundedBox, cylinder, sphere, onFace } from "../../core/shapes.js";
import { service } from "./service.js";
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

function spotProp(ctx, c) {
  const z = c.z;
  let out = "";
  // Coin stacks: spare capacity bought at a discount.
  for (const [u, v, n] of [[-12, -14, 5], [6, -12, 3], [-16, 4, 2]]) {
    for (let k = 0; k < n; k++) out += cylinder(ctx, { cx: c.x + u, cy: c.y + v, z: z + k * 3.5, r: 8, h: 3.5, material: "yellow" });
  }
  // A price tag standing in front, with a percent sign.
  const tx = c.x - 4, ty = c.y + 12, t = 2;
  out += slab(ctx, { y: ty, t, material: "paperwhite", pts: [[tx, z], [tx + 24, z], [tx + 24, z + 18], [tx + 12, z + 26], [tx, z + 18]] });
  out += onFace(ctx, "left", tx, ty + t, z + 26,
    `<circle cx="12" cy="5.5" r="2" ${ctx.paint({ fill: "paper", stroke: "ink", sw: 0.8 })}/>` +
    `<text x="12" y="20" font-size="10" font-weight="700" text-anchor="middle" ${ctx.paint({ fill: "red-top" })}>%</text>`);
  return out;
}

function parallelClusterProp(ctx, c) {
  const z = c.z;
  const nodes = [[-26, -26], [14, -26], [-26, 14], [14, 14]];
  // Cables on the floor from the head node to each compute node.
  let cables = "";
  for (const [u, v] of nodes) cables += `<path d="M0 0L${u + 6} ${v + 6}" ${ctx.paint({ stroke: "ink", sw: 1.2, dash: "3 2", opacity: 0.7 })}/>`;
  let out = onFace(ctx, "top", c.x, c.y, z, cables);
  const node = ([u, v]) => server(ctx, { x: c.x + u, y: c.y + v, z, w: 12, d: 12, h: 16, bays: 2, light: "blue-top" });
  out += node(nodes[0]) + node(nodes[1]) + node(nodes[2]);
  // Head node in the middle.
  out += cylinder(ctx, { cx: c.x, cy: c.y, z, r: 9, h: 16, material: "teal" });
  out += onFace(ctx, "top", c.x, c.y, z + 16, `<circle r="4" ${ctx.paint({ fill: "teal-left", stroke: "ink", sw: 0.8 })}/>`);
  out += node(nodes[3]);
  return out;
}

function linuxProp(ctx, c) {
  const z = c.z, w = 44, d = 40, x = c.x - w / 2, y = c.y - d / 2, gap = 7, ph = 5;
  const layers = ["charcoal", "blue", "green"];
  let out = "";
  layers.forEach((m, i) => {
    const lz = z + i * (ph + gap);
    out += roundedBox(ctx, { x, y, z: lz, w, d, h: ph, r: 3, material: m });
    if (i < layers.length - 1) {
      for (const [u, v] of [[5, 5], [w - 5, 5], [5, d - 5], [w - 5, d - 5]]) out += cylinder(ctx, { cx: x + u, cy: y + v, z: lz + ph, r: 1.6, h: gap, material: "metal" });
    }
  });
  // A shell prompt on the top layer.
  out += onFace(ctx, "top", x, y, z + 2 * (ph + gap) + ph,
    `<text x="${w / 2}" y="${d / 2 + 4}" font-size="12" font-weight="700" text-anchor="middle" ${ctx.paint({ fill: "ink" })}>&gt;_</text>`);
  return out;
}

function nitroSystemProp(ctx, c) {
  const z = c.z;
  // A slot on the ground and an expansion card standing in it.
  let out = roundedBox(ctx, { x: c.x - 26, y: c.y - 6, z, w: 52, d: 12, h: 6, r: 2, material: "charcoal" });
  const x = c.x - 23, y = c.y - 2, w = 46, h = 30;
  out += roundedBox(ctx, { x, y, z: z + 6, w, d: 3, h, r: 1, material: "green" });
  let face = "";
  for (let i = 0; i < 9; i++) face += `<rect x="${4 + i * 4.4}" y="${h - 5}" width="2.6" height="4" ${ctx.paint({ fill: "yellow-top", stroke: "ink", sw: 0.4 })}/>`;
  face += `<rect x="5" y="5" width="15" height="13" rx="1.5" ${ctx.paint({ fill: "charcoal-top", stroke: "ink", sw: 0.8 })}/>`;
  face += `<rect x="24" y="6" width="8" height="6" rx="1" ${ctx.paint({ fill: "charcoal-top", stroke: "ink", sw: 0.7 })}/>`;
  face += `<circle cx="38" cy="12" r="5.5" ${ctx.paint({ fill: "metal-left", stroke: "ink", sw: 0.8 })}/><path d="M38 6.5v11M32.5 12h11" ${ctx.paint({ stroke: "ink", sw: 0.6, opacity: 0.6 })}/>`;
  out += onFace(ctx, "left", x, y + 3, z + 6 + h, face);
  return out;
}

function enclavesProp(ctx, c) {
  const z = c.z, w = 36, d = 32, h = 34, x = c.x - w / 2, y = c.y - d / 2;
  let out = "";
  for (const [u, v] of [[4, 4], [w - 4, 4], [4, d - 4], [w - 4, d - 4]]) out += cylinder(ctx, { cx: x + u, cy: y + v, z, r: 2, h: 3, material: "charcoal" });
  out += roundedBox(ctx, { x, y, z: z + 3, w, d, h, r: 3, material: "metal" });
  // A vault door with a dial and a handle on the front.
  out += onFace(ctx, "left", x, y + d, z + 3 + h,
    `<rect x="4" y="4" width="${w - 8}" height="${h - 8}" rx="2" ${ctx.paint({ fill: "metal-right", stroke: "ink", sw: 1 })}/>` +
    `<circle cx="${w / 2 - 3}" cy="${h / 2}" r="7" ${ctx.paint({ fill: "panel-left", stroke: "ink", sw: 1 })}/>` +
    `<path d="M${w / 2 - 3} ${h / 2 - 7}v3M${w / 2 - 3} ${h / 2 + 4}v3M${w / 2 - 10} ${h / 2}h3M${w / 2 + 1} ${h / 2}h3" ${ctx.paint({ stroke: "metal-top", sw: 0.9 })}/>` +
    `<path d="M${w - 9} ${h / 2 - 6}v12" ${ctx.paint({ stroke: "ink", sw: 2.2 })}/>`);
  return out;
}

function sandboxesProp(ctx, c) {
  const z = c.z, w = 50, d = 46, x = c.x - w / 2, y = c.y - d / 2;
  // A tray of sand: what runs inside stays inside.
  let out = roundedBox(ctx, { x, y, z, w, d, h: 8, r: 3, material: "red" });
  out += onFace(ctx, "top", x, y, z + 8,
    `<rect x="4" y="4" width="${w - 8}" height="${d - 8}" rx="2" ${ctx.paint({ fill: "yellow-top", stroke: "ink", sw: 0.8 })}/>` +
    `<path d="M10 12q4 -2 8 0M28 30q4 -2 8 0M14 34q3 -2 6 0" ${ctx.paint({ stroke: "yellow-right", sw: 1 })}/>`);
  out += roundedBox(ctx, { x: c.x - 12, y: c.y - 10, z: z + 8, w: 14, d: 14, h: 14, r: 2, material: "teal" });
  out += cylinder(ctx, { cx: c.x + 12, cy: c.y + 10, z: z + 8, r: 5, h: 9, material: "blue" });
  return out;
}

const gravitonProp = (ctx, c) => chip(ctx, { x: c.x - 24, y: c.y - 24, z: c.z, s: 48, mark: "ARM" });

function inferentiaProp(ctx, c) {
  const z = c.z;
  // A crystal ball on a stand: a model answering questions.
  let out = cylinder(ctx, { cx: c.x, cy: c.y, z, r: 15, h: 6, material: "charcoal" });
  out += cylinder(ctx, { cx: c.x, cy: c.y, z: z + 6, r: 8, h: 4, material: "plum" });
  out += sphere(ctx, { cx: c.x, cy: c.y, cz: z + 23, r: 13, fill: "purple-top" });
  const [sx, sy] = ctx.P(c.x, c.y, z + 23);
  out += `<path d="M${sx - 7} ${sy + 3}l4 -4 4 3 5 -6" ${ctx.paint({ stroke: "plum-top", sw: 1.4 })}/>` +
    [[-7, 3], [-3, -1], [1, 2], [6, -4]].map(([u, v]) => `<circle cx="${sx + u}" cy="${sy + v}" r="1.5" ${ctx.paint({ fill: "plum-top" })}/>`).join("");
  return out;
}

function trainiumProp(ctx, c) {
  const z = c.z, R = 13, zc = z + R;
  // A dumbbell lying along y: training.
  const disc = (yy) => {
    const pts = [];
    for (let k = 0; k < 48; k++) {
      const a = (k / 48) * Math.PI * 2;
      pts.push([c.x + R * Math.cos(a), zc + R * Math.sin(a)]);
    }
    return slab(ctx, { y: yy, t: 6, material: "charcoal", pts, smooth: true });
  };
  let out = disc(c.y - 22);
  out += roundedBox(ctx, { x: c.x - 2.5, y: c.y - 16, z: zc - 2.5, w: 5, d: 32, h: 5, r: 2, material: "metal" });
  out += disc(c.y + 16);
  out += onFace(ctx, "left", c.x - R, c.y + 22, zc + R, `<circle cx="${R}" cy="${R}" r="4" ${ctx.paint({ fill: "teal-top", stroke: "ink", sw: 0.9 })}/>`);
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, prop, propH) => service({ id, group, name, desc, prop, propH });

export const awsEc2 = svc("ec2", "Amazon EC2", "Máy chủ ảo", ec2Prop, 40);
export const awsEc2AutoScaling = svc("ec2-auto-scaling", "Amazon EC2 Auto Scaling", "Tự động mở rộng máy chủ", ec2AutoScalingProp, 38);
export const awsEc2ImageBuilder = svc("ec2-image-builder", "Amazon EC2 Image Builder", "Tự động xây dựng image máy chủ", imageBuilderProp, 38);
export const awsEc2InstanceConnect = svc("ec2-instance-connect", "Amazon EC2 Instance Connect", "Kết nối an toàn tới EC2", instanceConnectProp, 34);
export const awsEc2SpotInstances = svc("ec2-spot-instances", "Amazon EC2 Spot Instances", "Máy chủ sử dụng công suất dư thừa", spotProp, 26);
export const awsLightsail = svc("lightsail", "Amazon Lightsail", "Máy chủ VPS đơn giản", lightsailProp, 50);
export const awsLambda = svc("lambda", "AWS Lambda", "Điện toán serverless", lambdaProp, 54);
export const awsBatch = svc("batch", "AWS Batch", "Xử lý tác vụ hàng loạt", batchProp, 38);
export const awsElasticBeanstalk = svc("elastic-beanstalk", "AWS Elastic Beanstalk", "Triển khai ứng dụng tự động", beanstalkProp, 50);
export const awsAppRunner = svc("app-runner", "AWS App Runner", "Triển khai ứng dụng web từ code hoặc container", appRunnerProp, 22);
export const awsFargate = svc("fargate", "AWS Fargate", "Serverless compute cho container", fargateProp, 26);
export const awsAutoScaling = svc("auto-scaling", "AWS Auto Scaling", "Tự động điều chỉnh tài nguyên", autoScalingProp, 31);
export const awsApplicationAutoScaling = svc("application-auto-scaling", "AWS Application Auto Scaling", "Mở rộng tài nguyên ứng dụng", appAutoScalingProp, 40);
export const awsParallelComputingService = svc("parallel-computing-service", "AWS Parallel Computing Service (PCS)", "Điện toán hiệu năng cao", pcsProp, 38);
export const awsParallelCluster = svc("parallelcluster", "AWS ParallelCluster", "Quản lý cụm HPC", parallelClusterProp, 16);
export const awsServerlessApplicationRepository = svc("serverless-application-repository", "AWS Serverless Application Repository", "Kho ứng dụng serverless", serverlessRepoProp, 45);
export const awsAmazonLinux = svc("amazon-linux", "Amazon Linux", "Hệ điều hành Linux của AWS", linuxProp, 29);
export const awsNitroSystem = svc("nitro-system", "AWS Nitro System", "Nền tảng ảo hóa và bảo mật EC2", nitroSystemProp, 36);
export const awsNitroEnclaves = svc("nitro-enclaves", "AWS Nitro Enclaves", "Môi trường xử lý dữ liệu biệt lập", enclavesProp, 37);
export const awsNitroSandboxes = svc("nitro-sandboxes", "AWS Nitro Sandboxes", "Môi trường thực thi cô lập", sandboxesProp, 22);
export const awsGraviton = svc("graviton", "AWS Graviton", "Bộ xử lý ARM", gravitonProp, 9);
export const awsInferentia = svc("inferentia", "AWS Inferentia", "Chip AI inference", inferentiaProp, 39);
export const awsTrainium = svc("trainium", "AWS Trainium", "Chip huấn luyện AI", trainiumProp, 26);

/** Group 1, catalog order. */
export const COMPUTE_SERVICES = Object.freeze([
  awsEc2, awsEc2AutoScaling, awsEc2ImageBuilder, awsEc2InstanceConnect, awsEc2SpotInstances,
  awsLightsail, awsLambda, awsBatch, awsElasticBeanstalk, awsAppRunner, awsFargate,
  awsAutoScaling, awsApplicationAutoScaling, awsParallelComputingService, awsParallelCluster,
  awsServerlessApplicationRepository, awsAmazonLinux, awsNitroSystem, awsNitroEnclaves,
  awsNitroSandboxes, awsGraviton, awsInferentia, awsTrainium,
]);
