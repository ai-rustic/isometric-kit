/**
 * Icon set · Group 2 · Containers – Container và Kubernetes (7 items with
 * their own icon, COMP-940).
 *
 * The ECS and EKS icons share one frame: a broken hexagon around a symbol.
 * Here that frame is an open cradle (`shell`) with the symbol inside: a
 * cube for ECS, a globe for ECS Anywhere, a K block for EKS.
 * Props draw around c = the centre of the footprint; keep them inside ±28.
 */

import { roundedBox, sphere, onFace, slab, gear, arcPts, kPts, shell, cube } from "./parts.js";
import { iconService } from "./define.js";

const group = "containers";
const M = "aws-containers";

/* ---------- shared pieces ---------- */

/** The K block of the EKS icons, standing inside a shell. */
const kBlock = (ctx, cx, cy, z, w, h) => slab(ctx, { y: cy - 4, t: 8, material: "paperwhite", pts: kPts(cx, z, w, h) });

/** A globe: a ball with meridians and parallels. */
function globe(ctx, cx, cy, cz, r) {
  let out = sphere(ctx, { cx, cy, cz, r, fill: "blue-top", shine: false });
  const [sx, sy] = ctx.P(cx, cy, cz), R = r * Math.sqrt(1.5);
  const line = ctx.paint({ stroke: "ink", sw: 0.9 });
  out += `<ellipse cx="${sx}" cy="${sy}" rx="${R * 0.42}" ry="${R}" ${line}/>`;
  out += `<path d="M${sx} ${sy - R}V${sy + R}M${sx - R} ${sy}H${sx + R}" ${line}/>`;
  for (const k of [-0.55, 0.55]) {
    const yy = sy + k * R, half = R * Math.sqrt(1 - k * k);
    out += `<path d="M${sx - half} ${yy}H${sx + half}" ${line}/>`;
  }
  return out;
}

/** A small building with a grid of windows on both visible faces. */
function office(ctx, { x, y, w, d, h }) {
  let out = roundedBox(ctx, { x, y, z: 0, w, d, h, r: 1.5, material: "paperwhite" });
  const grid = (cols, span) => {
    let g = "";
    const ww = 4.5, gap = (span - cols * ww) / (cols + 1);
    for (let r = 0; r < 3; r++) for (let k = 0; k < cols; k++) {
      g += `<rect x="${gap + k * (ww + gap)}" y="${4 + r * 6.5}" width="${ww}" height="4.2" rx="0.6" ${ctx.paint({ fill: M + "-right", stroke: "ink", sw: 0.7 })}/>`;
    }
    return g;
  };
  out += onFace(ctx, "left", x, y + d, h, grid(2, w));
  out += onFace(ctx, "right", x + w, y + d, h, grid(2, d));
  return out;
}

/* ---------- props ---------- */

const ecsProp = (ctx, c) =>
  shell(ctx, { x: c.x - 25, y: c.y - 25, s: 50, h: 32, material: M, inner: (cx, cy, z) => cube(ctx, { cx, cy, z, s: 23, material: "paperwhite" }) });

const ecsAnywhereProp = (ctx, c) =>
  shell(ctx, { x: c.x - 25, y: c.y - 25, s: 50, h: 32, material: M, inner: (cx, cy, z) => globe(ctx, cx, cy, z + 14, 14) });

const eksProp = (ctx, c) =>
  shell(ctx, { x: c.x - 25, y: c.y - 25, s: 50, h: 32, material: M, inner: (cx, cy, z) => kBlock(ctx, cx, cy, z, 23, 30) });

function eksAnywhereProp(ctx, c) {
  let out = shell(ctx, { x: c.x - 28, y: c.y - 28, s: 35, h: 24, t: 3, material: M, inner: (cx, cy, z) => kBlock(ctx, cx, cy, z, 17, 22) });
  out += office(ctx, { x: c.x + 9, y: c.y + 6, w: 19, d: 20, h: 26 });
  return out;
}

function eksDistroProp(ctx, c) {
  let out = shell(ctx, { x: c.x - 28, y: c.y - 28, s: 35, h: 24, t: 3, material: M, inner: (cx, cy, z) => kBlock(ctx, cx, cy, z, 17, 22) });
  out += gear(ctx, { cx: c.x + 15, y: c.y + 10, cz: 13, r: 13, t: 4.5, teeth: 8, material: "paperwhite" });
  return out;
}

/** ECR: one cube split along a stepped seam into three pieces (left half, lower right, upper right). */
function ecrProp(ctx, c) {
  const s = 40, x = c.x - s / 2, y = c.y - s / 2, h = 40, g = 1.8, m = 18;
  let out = roundedBox(ctx, { x, y, z: 0, w: s / 2 - g, d: s, h, r: 2, material: M });
  out += roundedBox(ctx, { x: c.x + g, y, z: 0, w: s / 2 - g, d: s, h: m, r: 2, material: M });
  out += roundedBox(ctx, { x: c.x + g, y, z: m + 2 * g, w: s / 2 - g, d: s, h: h - m - 2 * g, r: 2, material: M });
  return out;
}

/** ROSA: a thick ring broken in two, a paperwhite clip bridging each break. */
function rosaProp(ctx, c) {
  const cz = 26, Ro = 25, Ri = 16.5, y = c.y - 3, t = 7;
  const arc = (a0, a1) => slab(ctx, { y, t, material: M, smooth: true, pts: [...arcPts(c.x, cz, Ro, a0, a1, 24), ...arcPts(c.x, cz, Ri, a1, a0, 24)] });
  let out = arc(57, 213) + arc(237, 393);
  // Each clip is a short bar across the ring, tilted along the break.
  for (const a of [45, 225]) {
    const r = (Ro + Ri) / 2, k = (a * Math.PI) / 180, ux = Math.cos(k), uz = Math.sin(k);
    const pu = c.x + r * ux, pz = cz + r * uz, L = 8, W = 3.4;
    const tu = -uz, tz = ux; // tangent direction
    const pts = [[pu - ux * L - tu * W, pz - uz * L - tz * W], [pu + ux * L - tu * W, pz + uz * L - tz * W],
      [pu + ux * L + tu * W, pz + uz * L + tz * W], [pu - ux * L + tu * W, pz - uz * L + tz * W]];
    out += slab(ctx, { y: y - 1.5, t: t + 3, material: "paperwhite", pts });
  }
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconEcs = svc("ecs", "Amazon ECS", "Quản lý container", "Amazon-Elastic-Container-Service", ecsProp, 35);
export const awsIconEcsAnywhere = svc("ecs-anywhere", "Amazon ECS Anywhere", "ECS trên hạ tầng bên ngoài AWS", "Amazon-ECS-Anywhere", ecsAnywhereProp, 35);
export const awsIconEks = svc("eks", "Amazon EKS", "Kubernetes được quản lý", "Amazon-Elastic-Kubernetes-Service", eksProp, 35);
export const awsIconEksAnywhere = svc("eks-anywhere", "Amazon EKS Anywhere", "Kubernetes trên hạ tầng riêng", "Amazon-EKS-Anywhere", eksAnywhereProp, 27);
export const awsIconEksDistro = svc("eks-distro", "Amazon EKS Distro", "Bản phân phối Kubernetes", "Amazon-EKS-Distro", eksDistroProp, 27);
export const awsIconEcr = svc("ecr", "Amazon ECR", "Kho container image", "Amazon-Elastic-Container-Registry", ecrProp, 40);
export const awsIconRosa = svc("rosa", "Red Hat OpenShift Service on AWS (ROSA)", "OpenShift được quản lý", "Red-Hat-OpenShift-Service-on-AWS", rosaProp, 51);

/** Group 2 in the icon set, catalog order. */
export const ICON_CONTAINERS_SERVICES = Object.freeze([
  awsIconEcs, awsIconEcsAnywhere, awsIconEks, awsIconEksAnywhere, awsIconEksDistro, awsIconEcr, awsIconRosa,
]);
