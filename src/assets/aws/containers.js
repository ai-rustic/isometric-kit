/**
 * Group 2 · Containers – Container và Kubernetes (10 items).
 *
 * Built after the Compute template (`compute.js`):
 *   1. one `service()` per catalog item, each with its own prop drawing
 *   2. `reference()` for a service drawn in an earlier group (none here: no
 *      Containers item is listed in Compute)
 *   3. the group list `CONTAINERS_SERVICES`, in catalog order
 * Motifs: a shipping container is ECS, a ship's wheel is Kubernetes, a small
 * building with a gable roof is "your own infrastructure" (Anywhere).
 * Props draw around c = the centre of the footprint; keep them inside ±28.
 */

import { roundedBox, cylinder, sphere, onFace, polyhedron } from "../../core/shapes.js";
import { service } from "./service.js";
import { server, slab, container } from "./props.js";

const group = "containers";

/* ---------- shared pieces ---------- */

/** A small building with windows, a door and a gable roof: on-premises. */
function building(ctx, { x, y, z, w, d, h, wall = "stone", roof = "red" }) {
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 1, material: wall });
  // Windows and a door on the front (left) face.
  let front = "";
  for (const u of [3, w - 9]) front += `<rect x="${u}" y="5" width="6" height="6" rx="0.8" ${ctx.paint({ fill: "blue-top", stroke: "ink", sw: 0.8 })}/>`;
  front += `<rect x="${w / 2 - 3.5}" y="${h - 12}" width="7" height="12" rx="1" ${ctx.paint({ fill: "charcoal-left", stroke: "ink", sw: 0.8 })}/>`;
  out += onFace(ctx, "left", x, y + d, z + h, front);
  let side = "";
  for (const u of [4, d - 10]) side += `<rect x="${u}" y="5" width="6" height="6" rx="0.8" ${ctx.paint({ fill: "blue-right", stroke: "ink", sw: 0.8 })}/>`;
  out += onFace(ctx, "right", x + w, y + d, z + h, side);
  // Gable roof, ridge along x.
  const x0 = x - 1.5, x1 = x + w + 1.5, y0 = y - 2, y1 = y + d + 2, Z = z + h, R = Z + d * 0.45, ym = y + d / 2;
  out += polyhedron(ctx, {
    material: roof,
    faces: [
      { pts: [[x0, y0, Z], [x1, y0, Z], [x1, ym, R], [x0, ym, R]] },
      { pts: [[x0, y1, Z], [x1, y1, Z], [x1, ym, R], [x0, ym, R]] },
      { pts: [[x0, y0, Z], [x0, y1, Z], [x0, ym, R]] },
      { pts: [[x1, y0, Z], [x1, y1, Z], [x1, ym, R]] },
      { pts: [[x0, y0, Z], [x1, y0, Z], [x1, y1, Z], [x0, y1, Z]] },
    ],
  });
  return out;
}

/** Spokes and hub of a ship's wheel, in local face coordinates around (0, 0). */
function wheelMarks(ctx, r, spokes = 7, rot = -Math.PI / 2) {
  let out = `<circle r="${r * 0.72}" ${ctx.paint({ stroke: "ink", sw: 0.9 })}/>`;
  for (let k = 0; k < spokes; k++) {
    const a = rot + (k / spokes) * Math.PI * 2;
    out += `<path d="M${(r * 0.22 * Math.cos(a)).toFixed(2)} ${(r * 0.22 * Math.sin(a)).toFixed(2)}L${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}" ${ctx.paint({ stroke: "ink", sw: 1 })}/>`;
  }
  out += `<circle r="${r * 0.22}" ${ctx.paint({ fill: "yellow-top", stroke: "ink", sw: 0.9 })}/>`;
  return out;
}

/** A ship's wheel lying flat, its handles as short pegs around the rim. */
function flatWheel(ctx, { cx, cy, z, r, material = "blue" }) {
  const n = 7, pegs = [];
  for (let k = 0; k < n; k++) {
    const a = -Math.PI / 2 + (k / n) * Math.PI * 2;
    pegs.push([cx + (r + 3) * Math.cos(a), cy + (r + 3) * Math.sin(a)]);
  }
  const peg = ([px, py]) => cylinder(ctx, { cx: px, cy: py, z, r: 1.8, h: 3, material: "yellow" });
  const behind = pegs.filter(([px, py]) => px + py < cx + cy), front = pegs.filter(([px, py]) => px + py >= cx + cy);
  let out = behind.map(peg).join("");
  out += cylinder(ctx, { cx, cy, z, r, h: 3, material });
  out += onFace(ctx, "top", cx, cy, z + 3, wheelMarks(ctx, r - 1));
  out += front.map(peg).join("");
  return out;
}

/** A gear outline in the x–z plane: n teeth between radii ri and ro. */
function gearPts(cx, cz, ri, ro, n) {
  const pts = [];
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2, s = Math.PI / n;
    for (const [da, r] of [[-s * 0.5, ri], [-s * 0.25, ro], [s * 0.25, ro], [s * 0.5, ri]]) {
      pts.push([cx + r * Math.cos(a + da), cz + r * Math.sin(a + da)]);
    }
  }
  return pts;
}

/* ---------- props ---------- */

function ecsProp(ctx, c) {
  const z = c.z;
  // A container stack: two on the ground, one on top.
  let out = container(ctx, { x: c.x - 22, y: c.y - 17, z, w: 36, d: 15, h: 13, material: "orange" });
  out += container(ctx, { x: c.x - 22, y: c.y + 1, z, w: 36, d: 15, h: 13, material: "blue" });
  out += container(ctx, { x: c.x - 18, y: c.y - 8, z: z + 13, w: 36, d: 15, h: 13, material: "green" });
  return out;
}

function ecsAnywhereProp(ctx, c) {
  const z = c.z;
  // Your own building, and a container docked in front of it.
  let out = building(ctx, { x: c.x - 26, y: c.y - 26, z, w: 26, d: 22, h: 24 });
  out += onFace(ctx, "top", c.x, c.y, z, `<path d="M-6 -4L2 4" ${ctx.paint({ stroke: "ink", sw: 1.2, dash: "3 2", opacity: 0.7 })}/>`);
  out += container(ctx, { x: c.x - 2, y: c.y + 4, z, w: 28, d: 16, h: 14, material: "orange" });
  return out;
}

function eksProp(ctx, c) {
  const z = c.z, R = 18, zc = z + 32, yw = c.y - 2, t = 3;
  // A ship's wheel on a stand: Kubernetes steers the containers.
  let out = cylinder(ctx, { cx: c.x, cy: c.y - 4, z, r: 12, h: 5, material: "charcoal" });
  out += roundedBox(ctx, { x: c.x - 3, y: c.y - 8, z: z + 5, w: 6, d: 6, h: zc - z - 5, r: 1.5, material: "charcoal" });
  const n = 7, pts = [];
  for (let k = 0; k < n; k++) {
    const a = -Math.PI / 2 + (k / n) * Math.PI * 2, s = (2 * Math.PI) / n, h = 0.11;
    for (const [da, r] of [[-h, R], [-h, R + 6], [h, R + 6], [h, R]]) pts.push([c.x + r * Math.cos(a + da), zc - r * Math.sin(a + da)]);
    for (let j = 1; j < 4; j++) {
      const b = a + h + ((s - 2 * h) * j) / 4;
      pts.push([c.x + R * Math.cos(b), zc - R * Math.sin(b)]);
    }
  }
  out += slab(ctx, { y: yw, t, material: "blue", pts, smooth: true });
  out += onFace(ctx, "left", c.x, yw + t, zc, wheelMarks(ctx, R - 1.5));
  return out;
}

function eksAnywhereProp(ctx, c) {
  const z = c.z;
  // Your own building, and a ship's wheel on a pedestal in front of it.
  let out = building(ctx, { x: c.x - 26, y: c.y - 26, z, w: 26, d: 22, h: 24, roof: "blue" });
  out += cylinder(ctx, { cx: c.x + 12, cy: c.y + 12, z, r: 6, h: 9, material: "charcoal" });
  out += flatWheel(ctx, { cx: c.x + 12, cy: c.y + 12, z: z + 9, r: 11 });
  return out;
}

function eksDistroProp(ctx, c) {
  const z = c.z;
  // Parcels ready to ship, a wheel printed on the big one.
  const x = c.x - 18, y = c.y - 16, w = 36, d = 32, h = 24;
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 1.2, material: "orange" });
  out += onFace(ctx, "left", x, y + d, z + h, `<g transform="translate(${w / 2} ${h / 2})">${wheelMarks(ctx, 8)}</g>`);
  out += onFace(ctx, "right", x + w, y + d, z + h, `<path d="M${d / 2 - 3} 0V${h}M${d / 2 + 3} 0V${h}" ${ctx.paint({ stroke: "yellow-top", sw: 1.6 })}/>`);
  out += onFace(ctx, "top", x, y, z + h, `<rect x="0" y="${d / 2 - 3}" width="${w}" height="6" ${ctx.paint({ fill: "yellow-top", stroke: "ink", sw: 0.6, opacity: 0.9 })}/>`);
  // A smaller parcel on top.
  const s = 16;
  out += roundedBox(ctx, { x: c.x - 10, y: c.y - 10, z: z + h, w: s, d: s, h: 12, r: 1, material: "yellow" });
  out += onFace(ctx, "top", c.x - 10, c.y - 10, z + h + 12, `<path d="M${s / 2} 0V${s}" ${ctx.paint({ stroke: "orange-left", sw: 2.4 })}/>`);
  return out;
}

function eksAutoModeProp(ctx, c) {
  const z = c.z, yg = c.y - 2, t = 4;
  // Two gears turning on their own on a low base.
  let out = roundedBox(ctx, { x: c.x - 26, y: c.y - 9, z, w: 52, d: 18, h: 6, r: 2.5, material: "charcoal" });
  const big = [c.x - 9, z + 6 + 17], small = [c.x + 13.5, z + 6 + 11];
  out += slab(ctx, { y: yg, t, material: "teal", pts: gearPts(big[0], big[1], 13, 17, 10) });
  out += slab(ctx, { y: yg + 0.5, t, material: "yellow", pts: gearPts(small[0], small[1], 8, 11.5, 7) });
  for (const [[gx, gz], r] of [[big, 5], [small, 3.5]]) {
    out += onFace(ctx, "left", gx, yg + t + (gx === small[0] ? 0.5 : 0), gz, `<circle r="${r}" ${ctx.paint({ fill: "charcoal-top", stroke: "ink", sw: 0.9 })}/><circle r="${r * 0.4}" ${ctx.paint({ fill: "metal-top", stroke: "ink", sw: 0.6 })}/>`);
  }
  return out;
}

function ecrProp(ctx, c) {
  const z = c.z;
  // A filing cabinet of images, one container kept on top.
  const x = c.x - 15, y = c.y - 15, w = 30, d = 30, h = 36;
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 2, material: "metal" });
  let front = "";
  for (let i = 0; i < 3; i++) {
    const dy = 3 + i * 11;
    front += `<rect x="3" y="${dy}" width="${w - 6}" height="9.5" rx="1" ${ctx.paint({ fill: "metal-right", stroke: "ink", sw: 0.8 })}/>`;
    front += `<rect x="${w / 2 - 4}" y="${dy + 2}" width="8" height="2.6" rx="0.5" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.5 })}/>`;
    front += `<path d="M${w / 2 - 3} ${dy + 6.6}h6" ${ctx.paint({ stroke: "ink", sw: 1.6 })}/>`;
  }
  out += onFace(ctx, "left", x, y + d, z + h, front);
  out += container(ctx, { x: c.x - 11, y: c.y - 7, z: z + h, w: 22, d: 14, h: 10, material: "green" });
  return out;
}

function ecrPublicProp(ctx, c) {
  const z = c.z, H = 36;
  // A market stall: containers on the counter, open to everyone.
  const post = (u, v) => cylinder(ctx, { cx: c.x + u, cy: c.y + v, z, r: 1.4, h: H, material: "charcoal" });
  let out = post(-23, -14) + post(23, -14) + post(-23, 14);
  out += roundedBox(ctx, { x: c.x - 21, y: c.y - 4, z, w: 42, d: 14, h: 14, r: 1.5, material: "paperwhite" });
  out += onFace(ctx, "left", c.x - 21, c.y + 10, z + 14, `<path d="M0 3h42" ${ctx.paint({ stroke: "green-left", sw: 2.4 })}/>`);
  for (const [u, m] of [[-18, "blue"], [-5, "orange"], [8, "green"]]) {
    out += container(ctx, { x: c.x + u, y: c.y - 1, z: z + 14, w: 11, d: 8, h: 7, material: m });
  }
  out += post(23, 14);
  // Striped awning.
  const ax = c.x - 26, ay = c.y - 17, aw = 52, ad = 34;
  out += roundedBox(ctx, { x: ax, y: ay, z: z + H, w: aw, d: ad, h: 3, r: 1.5, material: "red" });
  let stripes = "";
  for (let i = 1; i < 8; i += 2) stripes += `<rect x="${(i * aw) / 8}" y="0" width="${aw / 8}" height="${ad}" ${ctx.paint({ fill: "paperwhite-top" })}/>`;
  out += onFace(ctx, "top", ax, ay, z + H + 3, stripes + `<rect width="${aw}" height="${ad}" rx="1.5" ${ctx.paint({ stroke: "ink" })}/>`);
  let valance = "";
  for (let i = 1; i < 8; i += 2) valance += `<rect x="${(i * aw) / 8}" y="0" width="${aw / 8}" height="3" ${ctx.paint({ fill: "paperwhite-left" })}/>`;
  out += onFace(ctx, "left", ax, ay + ad, z + H + 3, valance);
  return out;
}

function rosaProp(ctx, c) {
  const z = c.z;
  // A gear shift on its console: OpenShift, run for you.
  const x = c.x - 20, y = c.y - 18, w = 40, d = 36, h = 10;
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 3, material: "charcoal" });
  // The H pattern of the gate.
  out += onFace(ctx, "top", x, y, z + h,
    `<path d="M10 9V27M20 9V27M30 9V27M10 18H30" ${ctx.paint({ stroke: "panel-left", sw: 3.4 })}/>` +
    `<path d="M10 9V27M20 9V27M30 9V27M10 18H30" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.6 })}/>`);
  const lx = x + 30, ly = y + 9;
  out += cylinder(ctx, { cx: lx, cy: ly, z: z + h, r: 4.5, h: 3, material: "panel" });
  out += cylinder(ctx, { cx: lx, cy: ly, z: z + h + 3, r: 1.6, h: 24, material: "metal" });
  out += sphere(ctx, { cx: lx, cy: ly, cz: z + h + 27 + 5, r: 6, fill: "red-top" });
  return out;
}

function app2ContainerProp(ctx, c) {
  const z = c.z;
  // An existing app on its server, moved into a container.
  let out = server(ctx, { x: c.x - 27, y: c.y - 22, z, w: 18, d: 18, h: 28, bays: 3 });
  out += onFace(ctx, "top", c.x, c.y, z,
    `<path d="M-7 -6H3" ${ctx.paint({ stroke: "ink", sw: 1.6, dash: "3 2" })}/><path d="M1 -9.5L5 -6 1 -2.5" ${ctx.paint({ stroke: "ink", sw: 1.6 })}/>`);
  out += container(ctx, { x: c.x + 1, y: c.y - 4, z, w: 26, d: 16, h: 14, material: "green" });
  out += onFace(ctx, "top", c.x + 1, c.y - 4, z + 14, `<rect x="8" y="4" width="10" height="8" rx="1" ${ctx.paint({ fill: "metal-top", stroke: "ink", sw: 0.7 })}/>`);
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, prop, propH) => service({ id, group, name, desc, prop, propH });

export const awsEcs = svc("ecs", "Amazon ECS", "Quản lý container", ecsProp, 26);
export const awsEcsAnywhere = svc("ecs-anywhere", "Amazon ECS Anywhere", "ECS trên hạ tầng bên ngoài AWS", ecsAnywhereProp, 34);
export const awsEks = svc("eks", "Amazon EKS", "Kubernetes được quản lý", eksProp, 56);
export const awsEksAnywhere = svc("eks-anywhere", "Amazon EKS Anywhere", "Kubernetes trên hạ tầng riêng", eksAnywhereProp, 34);
export const awsEksDistro = svc("eks-distro", "Amazon EKS Distro", "Bản phân phối Kubernetes", eksDistroProp, 36);
export const awsEksAutoMode = svc("eks-auto-mode", "Amazon EKS Auto Mode", "Tự động quản lý hạ tầng Kubernetes", eksAutoModeProp, 40);
export const awsEcr = svc("ecr", "Amazon ECR", "Kho container image", ecrProp, 46);
export const awsEcrPublic = svc("ecr-public", "Amazon ECR Public", "Kho container image công khai", ecrPublicProp, 39);
export const awsRosa = svc("rosa", "Red Hat OpenShift Service on AWS (ROSA)", "OpenShift được quản lý", rosaProp, 43);
export const awsApp2Container = svc("app2container", "AWS App2Container", "Container hóa ứng dụng hiện có", app2ContainerProp, 28);

/** Group 2, catalog order. */
export const CONTAINERS_SERVICES = Object.freeze([
  awsEcs, awsEcsAnywhere, awsEks, awsEksAnywhere, awsEksDistro,
  awsEksAutoMode, awsEcr, awsEcrPublic, awsRosa, awsApp2Container,
]);
