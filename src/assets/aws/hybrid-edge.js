/**
 * Group 23 · Hybrid Cloud, Multicloud & Edge Computing (8 items).
 *
 * Built after the Compute template (`compute.js`):
 *   1. one `service()` per new catalog item, each with its own prop drawing
 *   2. `reference()` for a service drawn in an earlier group: ECS Anywhere and
 *      EKS Anywhere (group 2), Storage Gateway (group 3), IoT Greengrass
 *      (group 18)
 *   3. the group list `HYBRID_EDGE_SERVICES`, in catalog order
 * Motifs: a server in the group colour is AWS infrastructure outside a Region;
 * a white cloud on it is the AWS cloud; a red gable is the customer's own
 * building; a mast with panel antennas is the mobile network.
 * Props draw around c = the centre of the footprint; keep them inside ±28.
 */

import { roundedBox, cylinder, onFace, sphere } from "../../core/shapes.js";
import { service, reference } from "./service.js";
import { slab, server } from "./props.js";
import { awsEcsAnywhere, awsEksAnywhere } from "./containers.js";
import { awsStorageGateway } from "./storage.js";
import { awsIotGreengrass } from "./iot.js";

const group = "hybrid-edge";
const f2 = (n) => n.toFixed(2);
/** The group colour: AWS servers outside a Region, signal arcs, new parts. */
const HE = "aws-hybrid-edge";

/* ---------- shared pieces ---------- */

/** A path through world points, drawn in screen space. */
function path3(ctx, pts, { color = "ink", sw = 1.4, dash } = {}) {
  const d = pts.map((p) => ctx.P(...p).map(f2).join(" ")).join("L");
  return `<path d="M${d}" ${ctx.paint({ stroke: color, sw, dash })} stroke-linecap="round" stroke-linejoin="round"/>`;
}

/** A bar or cable through world points: dark outline, coloured core. */
const cable = (ctx, pts, core, w) => path3(ctx, pts, { sw: w + 1.8 }) + path3(ctx, pts, { color: core, sw: w });

/** A rectangle on a face. */
const box2 = (ctx, u, v, w, h, fill, { rx = 0.6, sw = 0.5 } = {}) =>
  `<rect x="${f2(u)}" y="${f2(v)}" width="${f2(w)}" height="${f2(h)}" rx="${rx}" ${ctx.paint({ fill, stroke: "ink", sw })}/>`;

/** A circle on a face. */
const dot = (ctx, u, v, r, fill, sw = 0.5) =>
  `<circle cx="${f2(u)}" cy="${f2(v)}" r="${f2(r)}" ${ctx.paint({ fill, stroke: "ink", sw })}/>`;

/** A stroked path on a face. */
const line2 = (ctx, d, color = "ink", sw = 0.8, opacity) =>
  `<path d="${d}" ${ctx.paint({ stroke: color, sw, opacity })} stroke-linecap="round" stroke-linejoin="round"/>`;

/** A small cloud of balls centred on (x, y, z), s its size: the AWS cloud. */
function cloud(ctx, x, y, z, s = 1) {
  const balls = [[-6, 0, 0, 4.2], [6, 0, 0, 4.2], [-2, 0, 2.8, 5.4], [3, 0, 3.6, 4.6], [0, 2, -0.5, 4.8]];
  return balls.map(([dx, dy, dz, r]) => sphere(ctx, { cx: x + dx * s, cy: y + dy * s, cz: z + dz * s, r: r * s, fill: "paperwhite-top", shine: false })).join("");
}

/** Signal arcs above a world point. */
function waves(ctx, at, { n = 3, r0 = 5, step = 4 } = {}) {
  const [px, py] = ctx.P(...at);
  let out = "";
  for (let k = 0; k < n; k++) {
    const r = r0 + k * step, a = r * Math.SQRT1_2;
    const d = `M${f2(px - a)} ${f2(py - a)}A${f2(r)} ${f2(r)} 0 0 1 ${f2(px + a)} ${f2(py - a)}`;
    out += line2(ctx, d, "ink", 3.2) + line2(ctx, d, `${HE}-top`, 1.8);
  }
  return out;
}

/** A person: a body and a head, 22·s tall. */
const person = (ctx, { cx, cy, z, s = 1, shirt }) =>
  cylinder(ctx, { cx, cy, z, r: 5 * s, h: 13 * s, material: shirt }) +
  sphere(ctx, { cx, cy, cz: z + 17.5 * s, r: 4.5 * s, fill: "skin-top" });

/** A city block: a plain box with rows of windows on its two visible sides. */
function tower(ctx, { x, y, z, w, d, h, material }) {
  const rows = Math.floor((h - 3) / 6);
  const side = (len) => {
    const n = Math.floor((len - 2) / 4), g = (len - 2) / n;
    let f = "";
    for (let r = 0; r < rows; r++) for (let q = 0; q < n; q++) f += box2(ctx, 1 + g * q + g / 2 - 1.2, 3 + r * 6, 2.4, 3.4, (r * 2 + q) % 5 === 1 ? "yellow-top" : "paperwhite-top", { rx: 0.3 });
    return f;
  };
  return roundedBox(ctx, { x, y, z, w, d, h, r: 0.8, material }) +
    onFace(ctx, "left", x, y + d, z + h, side(w)) + onFace(ctx, "right", x + w, y + d, z + h, side(d));
}

/** One steel lattice section of a mast: four posts and cross braces. */
function lattice(ctx, { x, y, z, s, h, color = "metal-top" }) {
  const X = x + s, Y = y + s, Z = z + h;
  const bar = (pts, w = 1.4) => cable(ctx, pts, color, w);
  return bar([[x, y, z], [x, y, Z]]) + bar([[x, y, Z], [X, y, Z]]) + bar([[x, y, Z], [x, Y, Z]]) +
    bar([[x, Y, z], [X, Y, Z]], 0.8) + bar([[X, Y, z], [x, Y, Z]], 0.8) +
    bar([[X, Y, z], [X, y, Z]], 0.8) + bar([[X, y, z], [X, Y, Z]], 0.8) +
    bar([[x, Y, z], [X, Y, z], [X, y, z]]) +
    bar([[x, Y, z], [x, Y, Z]]) + bar([[X, y, z], [X, y, Z]]) + bar([[X, Y, z], [X, Y, Z]]) +
    bar([[x, Y, Z], [X, Y, Z], [X, y, Z]]);
}

/* ---------- props ---------- */

function outpostsProp(ctx, c) {
  // The customer's own building, cut open: an AWS rack with a cloud on it stands beside their old server.
  const z = c.z + 2.4, x = c.x - 26, y = c.y - 21, W = 52, D = 42, H = 28;
  let out = roundedBox(ctx, { x, y, z: c.z, w: W, d: D, h: 2.4, r: 1, material: "stone" });
  // The back wall carries the gable; the roof edge follows it.
  const mid = x + W / 2, peak = z + H + 15;
  out += slab(ctx, { y, t: 3, material: "stone", pts: [[x, z], [x + W, z], [x + W, z + H], [mid, peak], [x, z + H]] });
  out += roundedBox(ctx, { x, y: y + 3, z, w: 3, d: D - 3, h: H, r: 0.6, material: "stone" });
  out += slab(ctx, { y: y - 1, t: 6, material: "red", pts: [[x - 2, z + H - 1], [mid, peak], [x + W + 2, z + H - 1], [x + W + 2, z + H + 3], [mid, peak + 4], [x - 2, z + H + 3]] });
  out += onFace(ctx, "left", x, y + 3, z + H, box2(ctx, 38, 5, 9, 9, "blue-top", { sw: 0.9 }) + line2(ctx, "M42.5 5v9M38 9.5h9", "ink", 0.8));
  out += onFace(ctx, "right", x + 3, y + D, z + H, box2(ctx, 5, 6, 11, 10, "blue-right", { sw: 0.9 }) + line2(ctx, "M10.5 6v10M5 11h11", "ink", 0.8));
  // The old server of the customer, wired to the rack along the floor.
  out += server(ctx, { x: c.x + 10, y: c.y - 12, z, w: 13, d: 13, h: 17, bays: 2 });
  const rx = c.x - 15, ry = c.y - 6, rh = 30;
  out += cable(ctx, [[c.x + 16, c.y + 1, z], [c.x + 16, c.y + 9, z], [rx + 18, c.y + 9, z]], `${HE}-top`, 1.6);
  out += server(ctx, { x: rx, y: ry, z, w: 20, d: 18, h: rh, bays: 4, material: HE });
  return out + cloud(ctx, rx + 10, ry + 9, z + rh + 5, 0.95);
}

function localZonesProp(ctx, c) {
  // A city on a round zone: the AWS server stands between the buildings and the people who use it.
  const z = c.z + 2.4;
  let out = cylinder(ctx, { cx: c.x, cy: c.y, z: c.z, r: 28, h: 2.4, material: "stone" });
  out += onFace(ctx, "top", c.x, c.y, z, `<circle r="25.4" ${ctx.paint({ fill: `${HE}-top`, stroke: "ink", sw: 1.1, dash: "4 3" })}/>`);
  out += tower(ctx, { x: c.x - 11, y: c.y - 22, z, w: 11, d: 10, h: 36, material: "blue" });
  out += tower(ctx, { x: c.x + 3, y: c.y - 21, z, w: 11, d: 10, h: 24, material: "purple" });
  out += tower(ctx, { x: c.x - 22, y: c.y - 8, z, w: 10, d: 12, h: 27, material: "orange" });
  out += server(ctx, { x: c.x - 5, y: c.y - 4, z, w: 16, d: 16, h: 18, bays: 2, material: HE });
  out += cloud(ctx, c.x + 3, c.y + 4, z + 22.5, 0.8);
  out += person(ctx, { cx: c.x + 19, cy: c.y - 6, z, s: 0.75, shirt: "teal" });
  return out + person(ctx, { cx: c.x - 7, cy: c.y + 18, z, s: 0.75, shirt: "red" });
}

function wavelengthProp(ctx, c) {
  // A 5G mast with the AWS server wired to its foot: the phone in front gets its answer without leaving the carrier's network.
  const z = c.z, mx = c.x - 4, my = c.y - 12, top = 50;
  let out = roundedBox(ctx, { x: mx - 7, y: my - 7, z, w: 14, d: 14, h: 4, r: 1.5, material: "stone" });
  out += cylinder(ctx, { cx: mx, cy: my, z: z + 4, r: 2.2, h: top - 4, material: "metal" });
  // Three panel antennas around the top, the back one first.
  const panel = (dx, dy) => roundedBox(ctx, { x: mx + dx - 2.4, y: my + dy - 2.4, z: z + top - 17, w: 4.8, d: 4.8, h: 16, r: 1, material: "paperwhite" });
  const arm = (dx, dy) => cable(ctx, [[mx, my, z + top - 9], [mx + dx, my + dy, z + top - 9]], "metal-top", 1.6);
  out += arm(8, -4) + panel(8, -4) + arm(-4, 8) + panel(-4, 8) + arm(6, 6) + panel(6, 6);
  out += sphere(ctx, { cx: mx, cy: my, cz: z + top + 1, r: 2, fill: "red-top" });
  out += waves(ctx, [mx, my, z + top + 2]);
  // The server beside the mast.
  out += cable(ctx, [[mx + 7, my + 2, z + 1], [c.x + 12, my + 2, z + 1]], "charcoal-top", 1.6);
  out += server(ctx, { x: c.x + 9, y: c.y - 14, z, w: 17, d: 17, h: 24, bays: 3, material: HE });
  // The phone, with a signal of its own.
  const px = c.x - 18, py = c.y + 14, w = 15, h = 27;
  out += roundedBox(ctx, { x: px, y: py, z, w, d: 3, h, r: 1.4, material: "charcoal" });
  return out + onFace(ctx, "left", px, py + 3, z + h, box2(ctx, 1.5, 2.4, w - 3, h - 6, "blue-top", { rx: 1 }) + dot(ctx, w / 2, h - 1.8, 0.8, "metal-top", 0.4) +
    [0, 1, 2, 3].map((k) => box2(ctx, 3 + k * 2.4, 15.5 - k * 2.6, 1.7, 2.6 + k * 2.6, `${HE}-top`, { rx: 0.2, sw: 0.6 })).join(""));
}

function telcoBuilderProp(ctx, c) {
  // A tower crane lowers the top section, antennas on it, onto a half-built mast; the network plan lies in front.
  const z = c.z, s = 14, tx = c.x - 23, ty = c.y - 13, jib = z + 51;
  let out = roundedBox(ctx, { x: tx - 3, y: ty - 3, z, w: s + 6, d: s + 6, h: 3, r: 1.5, material: "stone" });
  out += lattice(ctx, { x: tx, y: ty, z: z + 3, s, h: 10 }) + lattice(ctx, { x: tx, y: ty, z: z + 13, s, h: 10 });
  // The hanging section with two panel antennas, in the group colour.
  const hz = z + 28, hx = tx + s / 2, hy = ty + s / 2;
  for (const [px, py] of [[tx, ty + s], [tx + s, ty + s], [tx + s, ty]]) out += path3(ctx, [[px, py, z + 24], [px, py, hz]], { sw: 1, dash: "2 2.5" });
  out += roundedBox(ctx, { x: tx, y: ty, z: hz, w: s, d: s, h: 12, r: 1, material: HE });
  out += onFace(ctx, "left", tx, ty + s, hz + 12, box2(ctx, 4, 1, 6, 10, "paperwhite-top", { rx: 1, sw: 0.9 }) + line2(ctx, "M5.6 8.6h2.8", "ink", 0.8));
  out += onFace(ctx, "right", tx + s, ty + s, hz + 12, box2(ctx, 4, 1, 6, 10, "paperwhite-right", { rx: 1, sw: 0.9 }) + line2(ctx, "M5.6 8.6h2.8", "ink", 0.8));
  for (const [px, py] of [[tx, ty], [tx + s, ty], [tx, ty + s], [tx + s, ty + s]]) out += path3(ctx, [[px, py, hz + 12], [hx, hy, hz + 18]], { sw: 1 });
  out += path3(ctx, [[hx, hy, hz + 18], [hx, hy, jib]], { sw: 1.4 });
  // The crane: foot, mast, cab, jib and counterweight.
  const kx = c.x + 17, ky = hy;
  out += roundedBox(ctx, { x: kx - 8, y: ky - 8, z, w: 16, d: 16, h: 4, r: 1.5, material: "charcoal" });
  out += roundedBox(ctx, { x: kx - 3, y: ky - 3, z: z + 4, w: 6, d: 6, h: jib - z - 4, r: 0.6, material: "orange" });
  let zig = "M0.6 1";
  for (let k = 1; k <= 7; k++) zig += `L${k % 2 ? 5.4 : 0.6} ${1 + k * 6}`;
  for (const [face, x, y] of [["left", kx - 3, ky + 3], ["right", kx + 3, ky + 3]]) out += onFace(ctx, face, x, y, jib, line2(ctx, zig, "ink", 0.8, 0.7));
  out += roundedBox(ctx, { x: tx + 1, y: ky - 2, z: jib, w: c.x + 28 - tx - 1, d: 4, h: 4, r: 0.6, material: "orange" });
  let web = "M1 3.4";
  for (let k = 1; k <= 12; k++) web += `L${1 + k * 4} ${k % 2 ? 0.6 : 3.4}`;
  out += onFace(ctx, "left", tx + 1, ky + 2, jib + 4, line2(ctx, web, "ink", 0.8, 0.7));
  out += roundedBox(ctx, { x: c.x + 22, y: ky - 3.5, z: jib - 6, w: 6, d: 7, h: 8, r: 0.8, material: "charcoal" });
  out += roundedBox(ctx, { x: kx - 4, y: ky + 2, z: jib - 9, w: 8, d: 6, h: 9, r: 0.8, material: "blue" });
  // The plan: antennas joined to a core.
  const bx = c.x - 14, by = c.y + 9, w = 34, d = 17;
  out += roundedBox(ctx, { x: bx, y: by, z, w, d, h: 1.2, r: 1, material: "blue" });
  return out + onFace(ctx, "top", bx, by, z + 1.2, line2(ctx, "M2 2h30v13h-30Z", "paperwhite-top", 0.8) + line2(ctx, "M7 5.2L17 8.5L27 5.2M7 12L17 8.5L27 12", "ink", 1.1) +
    [[7, 5.2], [27, 5.2], [7, 12], [27, 12]].map(([u, v]) => dot(ctx, u, v, 1.8, "paperwhite-top", 0.9)).join("") + dot(ctx, 17, 8.5, 3, `${HE}-top`, 1));
}

/* ---------- services ---------- */

const svc = (id, name, desc, prop, propH) => service({ id, group, name, desc, prop, propH });

export const awsOutposts = svc("outposts", "AWS Outposts", "Hạ tầng AWS tại doanh nghiệp", outpostsProp, 48);
export const awsLocalZones = svc("local-zones", "AWS Local Zones", "Hạ tầng cloud gần khu vực người dùng", localZonesProp, 40);
export const awsWavelength = svc("wavelength", "AWS Wavelength", "Edge computing trên mạng viễn thông", wavelengthProp, 56);
export const awsTelcoNetworkBuilder = svc("telco-network-builder", "AWS Telco Network Builder", "Triển khai hạ tầng viễn thông", telcoBuilderProp, 57);

/** The 8 Hybrid & Edge items, in catalog order. References keep the id of the first drawing. */
export const HYBRID_EDGE_SERVICES = Object.freeze([
  awsOutposts, awsLocalZones, awsWavelength, awsTelcoNetworkBuilder,
  reference(awsIotGreengrass, { group, name: "AWS IoT Greengrass", desc: "Điện toán biên" }),
  reference(awsEcsAnywhere, { group, desc: "Container trên hạ tầng riêng" }),
  reference(awsEksAnywhere, { group, desc: "Kubernetes ngoài AWS" }),
  reference(awsStorageGateway, { group, desc: "Hybrid storage" }),
]);
