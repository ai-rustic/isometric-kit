/**
 * Group 5 · Networking & Content Delivery – Mạng và phân phối nội dung (28 items).
 *
 * Built after the Compute template (`compute.js`):
 *   1. one `service()` per catalog item, each with its own prop drawing
 *   2. `reference()` for a service drawn in an earlier group (none here: no
 *      Networking item is listed in Compute, Containers, Storage or Databases)
 *   3. the group list `NETWORKING_SERVICES`, in catalog order
 * Motifs: a walled yard is a VPC, a globe is the global network, a signpost
 * is DNS (Route 53), a round hub with lines fanning out to servers is a load
 * balancer, a padlock on a line is a VPN, a gate is an entry point.
 * Props draw around c = the centre of the footprint; keep them inside ±28.
 */

import { roundedBox, cylinder, sphere, sphereRadius, onFace, polyhedron } from "../../core/shapes.js";
import { service } from "./service.js";
import { server, slab, building, ghostBox } from "./props.js";

const group = "networking";
const DEG = Math.PI / 180;
const f2 = (n) => n.toFixed(2);

/* ---------- shared pieces ---------- */

/** Points of a circle (or arc) in a plane, angles in degrees. */
function ring(cx, cy, r, a0, a1, n = 16) {
  const out = [];
  for (let k = 0; k <= n; k++) {
    const a = (a0 + ((a1 - a0) * k) / n) * DEG;
    out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return out;
}

/** A line on the ground, in world points relative to (cx, cy). */
function groundLine(ctx, cx, cy, z, d, { color = "ink", sw = 1.4, dash, opacity } = {}) {
  return onFace(ctx, "top", cx, cy, z, `<path d="${d}" ${ctx.paint({ stroke: color, sw, dash, opacity })}/>`);
}

/** A cable on the ground: a dark outline with a coloured core. */
function cable(ctx, cx, cy, z, d, color = "orange-top", w = 1.8) {
  return groundLine(ctx, cx, cy, z, d, { sw: w + 1.6 }) + groundLine(ctx, cx, cy, z, d, { color, sw: w });
}

/** A straight line between two world points, drawn in screen space. */
function line3(ctx, a, b, { color = "ink", sw = 1.4, dash, opacity } = {}) {
  const p = ctx.P(...a), q = ctx.P(...b);
  return `<path d="M${f2(p[0])} ${f2(p[1])}L${f2(q[0])} ${f2(q[1])}" ${ctx.paint({ stroke: color, sw, dash, opacity })}/>`;
}

/** A rod between two world points: dark outline, light core. */
function rod(ctx, a, b, core = "metal-top", w = 1.4) {
  return line3(ctx, a, b, { sw: w + 1.4 }) + line3(ctx, a, b, { color: core, sw: w });
}

/**
 * A globe: a ball with its equator, a meridian and two parallels.
 * (cx, cy, cz) is its centre in world units.
 */
function globe(ctx, { cx, cy, cz, r, fill = "blue-top", lines = "teal-left" }) {
  const [sx, sy] = ctx.P(cx, cy, cz);
  const R = sphereRadius(r);
  let out = sphere(ctx, { cx, cy, cz, r, fill, shine: false });
  const p = (o) => ctx.paint({ stroke: lines, sw: 1.1, ...o });
  out += `<ellipse cx="${f2(sx)}" cy="${f2(sy)}" rx="${f2(R)}" ry="${f2(R * 0.34)}" ${p()}/>`;
  out += `<ellipse cx="${f2(sx)}" cy="${f2(sy)}" rx="${f2(R * 0.42)}" ry="${f2(R)}" ${p()}/>`;
  out += `<path d="M${f2(sx)} ${f2(sy - R)}V${f2(sy + R)}" ${p()}/>`;
  for (const k of [-0.6, 0.6]) {
    const half = R * Math.sqrt(1 - k * k);
    out += `<path d="M${f2(sx - half)} ${f2(sy + k * R)}H${f2(sx + half)}" ${p({ opacity: 0.8 })}/>`;
  }
  out += `<path d="M${f2(sx - R * 0.55)} ${f2(sy - R * 0.25)}A${f2(R * 0.62)} ${f2(R * 0.62)} 0 0 1 ${f2(sx - R * 0.1)} ${f2(sy - R * 0.62)}" ${ctx.paint({ stroke: "#ffffff", sw: 1.2, opacity: 0.55 })}/>`;
  return out;
}

/** A small walled yard: a low plate with a rim. A VPC. */
function yard(ctx, { x, y, z, w, d, rim = 4, material = "purple", floor = "stone" }) {
  let out = roundedBox(ctx, { x, y, z, w, d, h: 2, r: 1.5, material: floor });
  const t = 2.2, Z = z + 2;
  // Back walls first, front walls last.
  out += roundedBox(ctx, { x, y, z: Z, w, d: t, h: rim, r: 0.6, material });
  out += roundedBox(ctx, { x, y: y + t, z: Z, w: t, d: d - t, h: rim, r: 0.6, material });
  return { back: out, front: (inner = "") => inner +
    roundedBox(ctx, { x: x + w - t, y: y + t, z: Z, w: t, d: d - t, h: rim, r: 0.6, material }) +
    roundedBox(ctx, { x, y: y + d - t, z: Z, w: w - t, d: t, h: rim, r: 0.6, material }) };
}

/** A padlock standing in the x–z plane, (x, z) its lower left. */
function padlock(ctx, { x, y, z, s = 1, material = "yellow" }) {
  const w = 14 * s, h = 11 * s, R = 4.4 * s, b = 1.8 * s;
  const ox = x + w / 2, oz = z + h;
  const shackle = ring(ox, oz, R, 0, 180, 14).concat(ring(ox, oz, R - b, 180, 0, 14));
  let out = slab(ctx, { y: y + 1, t: 1.6, material: "metal", pts: shackle, smooth: true });
  out += roundedBox(ctx, { x, y, z, w, d: 4 * s, h, r: 1.2, material });
  out += onFace(ctx, "left", x, y + 4 * s, z + h,
    `<circle cx="${f2(w / 2)}" cy="${f2(h * 0.4)}" r="${f2(1.6 * s)}" ${ctx.paint({ fill: "charcoal-top" })}/>` +
    `<path d="M${f2(w / 2)} ${f2(h * 0.4)}V${f2(h * 0.72)}" ${ctx.paint({ stroke: "charcoal-top", sw: 1.4 })}/>`);
  return out;
}

/** An arrow lying on the ground along a path of [u, v] points; head at the end. */
function groundArrow(ctx, cx, cy, z, pts, { color = "green-left", sw = 2 } = {}) {
  const d = "M" + pts.map(([u, v]) => `${u} ${v}`).join("L");
  const [a, b] = pts.slice(-2);
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len, hw = 3.2, hl = 5;
  const head = `M${f2(b[0] - ux * hl - uy * hw)} ${f2(b[1] - uy * hl + ux * hw)}L${f2(b[0])} ${f2(b[1])}L${f2(b[0] - ux * hl + uy * hw)} ${f2(b[1] - uy * hl - ux * hw)}`;
  return groundLine(ctx, cx, cy, z, d + head, { sw: sw + 1.6 }) + groundLine(ctx, cx, cy, z, d + head, { color, sw });
}

/** The hub of a load balancer: a round puck with arrows fanning out on top. */
function hub(ctx, { cx, cy, z, r = 9, h = 9, material = "orange" }) {
  let out = cylinder(ctx, { cx, cy, z, r, h, material });
  const a = r * 0.55;
  out += onFace(ctx, "top", cx, cy, z + h,
    `<path d="M${-a} 0H${a * 0.5}M${a * 0.1} ${-a * 0.6}L${a} 0L${a * 0.1} ${a * 0.6}M${-a * 0.2} 0L${a * 0.5} ${-a}M${-a * 0.2} 0L${a * 0.5} ${a}" ${ctx.paint({ stroke: "ink", sw: 1.2 })}/>`);
  return out;
}

/** A sheet of paper standing in the x–z plane with text lines on it. */
function sheet(ctx, { x, y, z, w = 12, h = 15, material = "paperwhite", mark = "blue-left" }) {
  let out = slab(ctx, { y, t: 1.2, material, pts: [[x, z], [x + w, z], [x + w, z + h], [x, z + h]] });
  let f = `<rect x="2" y="2" width="${w - 4}" height="3" rx="0.6" ${ctx.paint({ fill: mark })}/>`;
  for (let k = 0; k < 3; k++) f += `<path d="M2 ${7.5 + k * 2.6}h${w - 4 - (k % 2) * 3}" ${ctx.paint({ stroke: "ink", sw: 0.7, opacity: 0.45 })}/>`;
  out += onFace(ctx, "left", x, y + 1.2, z + h, f);
  return out;
}

/** A small cube: a packet of data. */
const cube = (ctx, x, y, z, s, material) => roundedBox(ctx, { x, y, z, w: s, d: s, h: s, r: 1, material });

/** A cloud standing in the x–z plane, centred on ox, its base at z. */
function cloud(ctx, { ox, y, z, s = 1, material = "paperwhite", t = 3 }) {
  const P = [[-14, 0], [14, 0]]
    .concat(ring(14, 6, 6, -90, 90, 8).slice(1))
    .concat(ring(5, 11, 8, 10, 150, 10))
    .concat(ring(-8, 9, 7, 40, 200, 10))
    .concat(ring(-14, 5, 5, 140, 270, 6));
  const pts = P.map(([u, v]) => [ox + u * s, z + v * s]);
  return slab(ctx, { y, t, material, pts, smooth: true });
}

/** A thin pole with a ball on top. */
function pole(ctx, { x, y, z, h, w = 3, material = "metal", ball }) {
  let out = roundedBox(ctx, { x: x - w / 2, y: y - w / 2, z, w, d: w, h, r: 0.8, material });
  if (ball) out += sphere(ctx, { cx: x, cy: y, cz: z + h + 1.5, r: 2.4, fill: ball });
  return out;
}

/** A road sign shaped as an arrow, in the x–z plane; dir = +1 points to +x. */
function arrowSign(ctx, { x, y, z, w = 22, h = 8, dir = 1, material = "green" }) {
  const tip = 5;
  const P = dir > 0
    ? [[0, 0], [w - tip, 0], [w, h / 2], [w - tip, h], [0, h]]
    : [[tip, 0], [w, 0], [w, h], [tip, h], [0, h / 2]];
  return slab(ctx, { y, t: 1.8, material, pts: P.map(([u, v]) => [x + u, z + v]) }) +
    onFace(ctx, "left", x, y + 1.8, z + h, `<path d="M${dir > 0 ? 3 : tip + 2} ${h / 2}h${w - tip - 5}" ${ctx.paint({ stroke: "paperwhite-top", sw: 1.2, opacity: 0.9 })}/>`);
}

/* ---------- props ---------- */

function vpcProp(ctx, c) {
  const z = c.z;
  // A walled yard with two servers inside: your own private network.
  const Y = yard(ctx, { x: c.x - 27, y: c.y - 27, z, w: 54, d: 54, rim: 6, material: "purple" });
  let inner = server(ctx, { x: c.x - 18, y: c.y - 16, z: z + 2, w: 16, d: 14, h: 26, bays: 3 });
  inner += server(ctx, { x: c.x + 4, y: c.y + 2, z: z + 2, w: 16, d: 14, h: 20, bays: 2 });
  return Y.back + Y.front(inner);
}

function cloudFrontProp(ctx, c) {
  const z = c.z, r = 15;
  // A globe with small edge servers around it, close to the users.
  let out = "";
  const edges = [[-24, 6], [6, -24], [10, 14]];
  for (const [u, v] of edges) out += groundLine(ctx, c.x, c.y, z, `M-8 -8L${u + 5} ${v + 5}`, { color: "teal-left", sw: 1.6, dash: "3 2" });
  out += server(ctx, { x: c.x + 1, y: c.y - 29, z, w: 10, d: 10, h: 12, bays: 1 });
  out += globe(ctx, { cx: c.x - 8, cy: c.y - 8, cz: z + r, r });
  out += server(ctx, { x: c.x - 29, y: c.y + 1, z, w: 10, d: 10, h: 12, bays: 1 });
  out += server(ctx, { x: c.x + 10, y: c.y + 14, z, w: 10, d: 10, h: 12, bays: 1 });
  return out;
}

function route53Prop(ctx, c) {
  const z = c.z;
  // A signpost: names point the way to the right address.
  let out = cylinder(ctx, { cx: c.x, cy: c.y, z, r: 10, h: 3, material: "stone" });
  out += arrowSign(ctx, { x: c.x - 3, y: c.y - 3, z: z + 30, w: 24, dir: 1, material: "green" });
  out += pole(ctx, { x: c.x, y: c.y, z: z + 3, h: 40, ball: "orange-top" });
  out += arrowSign(ctx, { x: c.x - 22, y: c.y + 1.6, z: z + 19, w: 24, dir: -1, material: "blue" });
  out += arrowSign(ctx, { x: c.x - 2, y: c.y + 1.6, z: z + 9, w: 20, dir: 1, material: "orange" });
  return out;
}

function route53ResolverProp(ctx, c) {
  const z = c.z;
  // A smaller signpost and a magnifying glass: looking up names.
  let out = cylinder(ctx, { cx: c.x - 10, cy: c.y - 10, z, r: 7, h: 3, material: "stone" });
  out += pole(ctx, { x: c.x - 10, y: c.y - 10, z: z + 3, h: 30, ball: "orange-top" });
  out += arrowSign(ctx, { x: c.x - 12, y: c.y - 8.4, z: z + 22, w: 20, dir: 1, material: "green" });
  out += arrowSign(ctx, { x: c.x - 28, y: c.y - 8.4, z: z + 12, w: 18, dir: -1, material: "blue" });
  // The glass: a ring with a handle, standing in front.
  const ox = c.x + 10, oz = z + 18, R = 9, b = 2.6;
  const handle = [[-1.6, 0], [1.6, 0], [1.6, 9], [-1.6, 9]].map(([u, v]) => [ox + 3 + u, z + v]);
  out += slab(ctx, { y: c.y + 12, t: 2.5, material: "charcoal", pts: handle });
  out += slab(ctx, { y: c.y + 12, t: 2.5, material: "metal", pts: ring(ox, oz, R, -90, 270, 28).concat(ring(ox, oz, R - b, 270, -90, 28)), smooth: true });
  out += onFace(ctx, "left", ox - R, c.y + 14.5, oz + R,
    `<circle cx="${R}" cy="${R}" r="${R - b}" ${ctx.paint({ fill: "blue-top", opacity: 0.55 })}/>`);
  return out;
}

/** One leaf of the gate, swung open: a plank door in the y–z plane with two iron straps. */
function gateLeaf(ctx, { x, y, z, w = 2.5, d, h }) {
  let f = "";
  for (let k = 1; k < 4; k++) f += `<path d="M${f2((d * k) / 4)} 0.8V${h - 0.8}" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.55 })}/>`;
  for (const v of [5, h - 7]) f += `<rect x="0.9" y="${v}" width="${d - 1.8}" height="2.4" ${ctx.paint({ fill: "charcoal-top" })}/>`;
  return roundedBox(ctx, { x, y, z, w, d, h, r: 0.6, material: "orange" }) + onFace(ctx, "right", x + w, y + d, z + h, f);
}

/**
 * A round arch of five blocks standing in the x–z plane: centre (cx, z),
 * inner radius r, outer radius R, t thick along y.
 */
function arch(ctx, { cx, y, z, r, R, t, material }) {
  // 6° steps, so the change of shade along the back falls on the 36° joint.
  let out = slab(ctx, { y, t, material, pts: ring(cx, z, R, 0, 180, 30).concat(ring(cx, z, r, 180, 0, 30)), smooth: true });
  const at = (rad, deg, v) => ctx.P(cx + rad * Math.cos(deg * DEG), v, z + rad * Math.sin(deg * DEG)).map(f2).join(" ");
  // The back rim, up to the tangent point where the arch turns out of sight.
  let rim = `M${at(R, 135, y + t)}`;
  for (let a = 135; a >= 0; a -= 5) rim += `L${at(R, a, y)}`;
  let joints = "";
  for (const a of [36, 72, 108, 144]) joints += `M${at(r, a, y + t)}L${at(R, a, y + t)}` + (a < 135 ? `L${at(R, a, y)}` : "");
  out += `<path d="${joints}" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.55 })}/>`;
  return out + `<path d="${rim}" ${ctx.paint({ stroke: "ink" })}/>`;
}

function apiGatewayProp(ctx, c) {
  const z = c.z;
  // An arched gate with both leaves open and packets on the road through it:
  // the front door of an API. The gate stands in the x–z plane, the road runs
  // along y, a little left of the middle so that the right pillar does not
  // hide the packet behind the gate. Parts go from back to front, and the
  // arch after the two pillars it rests on.
  const half = 17, pw = 7, t = 7, y = c.y, spring = 24, leaf = 16, road = -3;
  const packet = (v, m) => cube(ctx, c.x + road - 3, c.y + v, z, 6, m);
  let out = groundLine(ctx, c.x, c.y, z, `M${road} -27V27`, { sw: 1.2, dash: "3 2.5", opacity: 0.6 });
  out += gateLeaf(ctx, { x: c.x - half, y: y - leaf, z, d: leaf, h: spring - 1 });
  out += packet(-9, "purple");
  out += gateLeaf(ctx, { x: c.x + half - 2.5, y: y - leaf, z, d: leaf, h: spring - 1 });
  for (const x of [c.x - half - pw, c.x + half]) {
    out += roundedBox(ctx, { x, y, z, w: pw, d: t, h: spring - 3, r: 1, material: "red" });
    out += roundedBox(ctx, { x: x - 1, y: y - 1, z: z + spring - 3, w: pw + 2, d: t + 2, h: 3, r: 1, material: "red" });
  }
  out += arch(ctx, { cx: c.x, y, z: z + spring, r: half, R: half + pw, t, material: "red" });
  out += packet(11, "teal") + packet(21, "green");
  return out;
}

/** Shared layout of the load balancers: a hub at the back, three targets in a row in front. */
function balancer(ctx, c, { hubMat, target, lineColor = "ink" }) {
  const z = c.z, hx = c.x - 14, hy = c.y - 14;
  const T = [[-14, 16], [6, 6], [16, -14]];
  let out = groundLine(ctx, c.x, c.y, z, "M-27 -27L-18 -18", { sw: 2, opacity: 0.7 });
  for (const [u, v] of T) out += groundLine(ctx, hx, hy, z, `M0 0L${u + 14} ${v + 14}`, { color: lineColor, sw: 1.6, dash: "3 2" });
  out += hub(ctx, { cx: hx, cy: hy, z, material: hubMat });
  for (const [u, v] of T.slice().sort((a, b) => a[0] + a[1] - (b[0] + b[1]))) out += target(c.x + u, c.y + v);
  return out;
}

function elbProp(ctx, c) {
  // The hub spreads the work over three servers.
  return balancer(ctx, c, { hubMat: "orange", target: (x, y) => server(ctx, { x: x - 5, y: y - 5, z: c.z, w: 11, d: 11, h: 18, bays: 2 }) });
}

function albProp(ctx, c) {
  // Layer 7: the hub reads each request and sends web pages to the right place.
  return balancer(ctx, c, { hubMat: "teal", lineColor: "teal-left",
    target: (x, y) => sheet(ctx, { x: x - 6, y, z: c.z, w: 12, h: 16 }) });
}

function nlbProp(ctx, c) {
  // Layer 4: the hub passes raw packets on, fast.
  const mats = ["blue", "purple", "green"];
  let k = 0;
  return balancer(ctx, c, { hubMat: "blue", lineColor: "blue-left",
    target: (x, y) => { const m = mats[k++ % 3]; return cube(ctx, x - 4, y - 4, c.z, 8, m) + cube(ctx, x - 3, y - 3, c.z + 8, 6, m); } });
}

/** A brick wall segment along y, as a firewall. */
function firewall(ctx, { x, y, z, d, h, t = 6 }) {
  let out = roundedBox(ctx, { x, y, z, w: t, d, h, r: 0.8, material: "red" });
  let bricks = "";
  for (let row = 0; row * 5 < h - 1; row++) {
    bricks += `<path d="M0 ${row * 5}H${d}" ${ctx.paint({ stroke: "ink", sw: 0.7, opacity: 0.5 })}/>`;
    for (let u = (row % 2) * 4 + 4; u < d; u += 8) bricks += `<path d="M${u} ${row * 5}v5" ${ctx.paint({ stroke: "ink", sw: 0.7, opacity: 0.5 })}/>`;
  }
  out += onFace(ctx, "right", x + t, y + d, z + h, bricks);
  return out;
}

function gwlbProp(ctx, c) {
  const z = c.z;
  // The hub sends traffic through a row of firewalls before it goes on.
  let out = groundLine(ctx, c.x, c.y, z, "M-27 -6H-14", { sw: 2, opacity: 0.7 });
  for (const v of [-18, 0, 18]) out += groundLine(ctx, c.x, c.y, z, `M-12 0L2 ${v}H27`, { color: "purple-left", sw: 1.6, dash: "3 2" });
  out += hub(ctx, { cx: c.x - 16, cy: c.y, z, material: "purple" });
  out += firewall(ctx, { x: c.x + 4, y: c.y - 26, z, d: 52, h: 22 });
  return out;
}

function clbProp(ctx, c) {
  const z = c.z;
  // An old balance scale: the first, simple way to share the load.
  let out = roundedBox(ctx, { x: c.x - 9, y: c.y - 9, z, w: 18, d: 18, h: 4, r: 2, material: "stone" });
  out += roundedBox(ctx, { x: c.x - 2, y: c.y - 2, z: z + 4, w: 4, d: 4, h: 30, r: 1, material: "yellow" });
  const beamZ = z + 34;
  out += roundedBox(ctx, { x: c.x - 26, y: c.y - 1.5, z: beamZ, w: 52, d: 3, h: 3, r: 1, material: "yellow" });
  for (const u of [-22, 22]) {
    out += line3(ctx, [c.x + u, c.y, beamZ], [c.x + u - 5, c.y, beamZ - 16], { sw: 0.9 });
    out += line3(ctx, [c.x + u, c.y, beamZ], [c.x + u + 5, c.y, beamZ - 16], { sw: 0.9 });
    out += cylinder(ctx, { cx: c.x + u, cy: c.y, z: beamZ - 18, r: 6.5, h: 2, material: "metal" });
    out += server(ctx, { x: c.x + u - 4, y: c.y - 4, z: beamZ - 16, w: 8, d: 8, h: 12, bays: 1, material: "stone" });
  }
  out += sphere(ctx, { cx: c.x, cy: c.y, cz: beamZ + 4, r: 2.4, fill: "yellow-top" });
  return out;
}

function directConnectProp(ctx, c) {
  const z = c.z;
  // A thick dedicated cable runs from the office straight to the servers.
  let out = cable(ctx, c.x, c.y, z, "M-12 12C-2 10 -4 2 0 0S4 -10 14 -12", "orange-top", 3);
  out += server(ctx, { x: c.x + 10, y: c.y - 28, z, w: 18, d: 16, h: 32, bays: 4 });
  out += building(ctx, { x: c.x - 28, y: c.y + 8, z, w: 18, d: 18, h: 18, roof: "red" });
  out += roundedBox(ctx, { x: c.x - 3, y: c.y - 3, z, w: 6, d: 6, h: 5, r: 1, material: "charcoal" });
  return out;
}

function siteToSiteVpnProp(ctx, c) {
  const z = c.z;
  // Two sites joined by a tunnel with a padlock: a private road over the internet.
  let out = groundLine(ctx, c.x, c.y, z, "M-14 14L14 -14", { color: "teal-left", sw: 7, opacity: 0.35 });
  out += groundLine(ctx, c.x, c.y, z, "M-17 11L11 -17M-11 17L17 -11", { sw: 1.2, dash: "3 2" });
  out += building(ctx, { x: c.x + 10, y: c.y - 28, z, w: 17, d: 15, h: 15, roof: "blue" });
  out += building(ctx, { x: c.x - 28, y: c.y + 11, z, w: 17, d: 15, h: 15, roof: "red" });
  out += padlock(ctx, { x: c.x - 6, y: c.y - 2, z, s: 0.9 });
  return out;
}

function clientVpnProp(ctx, c) {
  const z = c.z;
  // A laptop joins the network through a locked tunnel.
  let out = groundLine(ctx, c.x, c.y, z, "M-12 12L14 -14", { color: "teal-left", sw: 6, opacity: 0.35 });
  out += groundLine(ctx, c.x, c.y, z, "M-15 9L11 -17M-9 15L17 -11", { sw: 1.2, dash: "3 2" });
  out += server(ctx, { x: c.x + 12, y: c.y - 28, z, w: 16, d: 14, h: 30, bays: 4 });
  out += padlock(ctx, { x: c.x - 5, y: c.y - 2, z, s: 0.75 });
  // The laptop: a flat base and a screen standing at its back edge.
  const lx = c.x - 28, ly = c.y + 12, lw = 22, ld = 14;
  out += roundedBox(ctx, { x: lx, y: ly, z, w: lw, d: ld, h: 2, r: 1.5, material: "metal" });
  out += slab(ctx, { y: ly, t: 1.6, material: "charcoal", pts: [[lx, z + 2], [lx + lw, z + 2], [lx + lw, z + 17], [lx, z + 17]] });
  out += onFace(ctx, "left", lx, ly + 1.6, z + 17,
    `<rect x="1.5" y="1.5" width="${lw - 3}" height="12" rx="0.8" ${ctx.paint({ fill: "blue-top" })}/>` +
    `<path d="M${lw / 2 - 2} 6h4v3h-4ZM${lw / 2 - 1.2} 6v-1.4a1.2 1.2 0 0 1 2.4 0V6" ${ctx.paint({ stroke: "ink", sw: 0.8 })}/>`);
  out += onFace(ctx, "top", lx, ly, z + 2,
    `<rect x="2" y="2" width="${lw - 4}" height="${ld - 7}" rx="0.6" ${ctx.paint({ fill: "metal-left", opacity: 0.7 })}/>`);
  return out;
}

/** A small yard with one server in it: a VPC seen from afar. */
function miniVpc(ctx, x, y, z, material = "purple") {
  const Y = yard(ctx, { x, y, z, w: 16, d: 16, rim: 3, material });
  return Y.back + Y.front(server(ctx, { x: x + 4, y: y + 4, z: z + 2, w: 8, d: 8, h: 10, bays: 1 }));
}

function transitGatewayProp(ctx, c) {
  const z = c.z;
  // A hub in the middle, wired to four networks around it.
  const at = [[-28, -28], [12, -28], [-28, 12], [12, 12]];
  let out = "";
  for (const [u, v] of at) out += cable(ctx, c.x, c.y, z, `M0 0L${u + 8} ${v + 8}`, "teal-top", 1.8);
  out += miniVpc(ctx, c.x - 28, c.y - 28, z);
  out += miniVpc(ctx, c.x + 12, c.y - 28, z, "blue");
  out += miniVpc(ctx, c.x - 28, c.y + 12, z, "green");
  out += cylinder(ctx, { cx: c.x, cy: c.y, z, r: 8, h: 12, material: "teal" });
  out += sphere(ctx, { cx: c.x, cy: c.y, cz: z + 15, r: 3, fill: "orange-top" });
  out += miniVpc(ctx, c.x + 12, c.y + 12, z, "orange");
  return out;
}

/**
 * PrivateLink layout, relative to the centre of the footprint. Two networks
 * side by side along x; a square duct runs from the server of one straight
 * into the server of the other, above the walls, on two short posts.
 */
export const PRIVATELINK_LAYOUT = Object.freeze({
  yards: [{ x: -28, y: -9, w: 18, d: 18 }, { x: 10, y: -9, w: 18, d: 18 }],
  servers: [{ x: -24, y: -5, z: 2, w: 10, d: 10, h: 15 }, { x: 14, y: -5, z: 2, w: 10, d: 10, h: 15 }],
  pipe: { x: -14, y: -2.5, z: 7, w: 28, d: 5, h: 5 },
  posts: [-6, 6],
});

function privateLinkProp(ctx, c) {
  const z = c.z, L = PRIVATELINK_LAYOUT;
  // Two networks joined by a closed duct: traffic goes from one server straight into the other.
  const at = (b) => ({ ...b, x: c.x + b.x, y: c.y + b.y, z: z + (b.z ?? 0) });
  const [ya, yb] = L.yards.map(at), [sa, sb] = L.servers.map(at), p = at(L.pipe);
  const A = yard(ctx, { ...ya, z, rim: 3, material: "blue" });
  const B = yard(ctx, { ...yb, z, rim: 3, material: "purple" });
  let out = A.back + A.front(server(ctx, { ...sa, bays: 2 }));
  out += B.back;
  for (const u of L.posts) out += roundedBox(ctx, { x: c.x + u - 1.5, y: c.y - 1.5, z, w: 3, d: 3, h: p.z - z, r: 0.6, material: "charcoal" });
  // The duct, with a light stripe and arrows along its side.
  out += roundedBox(ctx, { ...p, r: 1.2, material: "teal" });
  out += onFace(ctx, "left", p.x, p.y + p.d, p.z + p.h,
    `<path d="M3 1.6H${p.w - 3}" ${ctx.paint({ stroke: "#ffffff", sw: 1, opacity: 0.6 })}/>` +
    [7, 11, 15, 19].map((u) => `<path d="M${u} 3.2l2.2 -1 -2.2 -1" ${ctx.paint({ stroke: "paperwhite-top", sw: 0.8 })}/>`).join(""));
  out += B.front(server(ctx, { ...sb, bays: 2 }));
  return out;
}

function globalAcceleratorProp(ctx, c) {
  const z = c.z, r = 15;
  // A globe with a lightning bolt and speed lines: the fast lane around the world.
  let out = "";
  for (const v of [6, 14, 22]) out += groundLine(ctx, c.x, c.y, z, `M${-26 + v * 0.4} ${v}H${8 + v * 0.3}`, { color: "orange-left", sw: 1.8, opacity: 0.8 });
  out += globe(ctx, { cx: c.x - 6, cy: c.y - 10, cz: z + r, r });
  const P = [[2, 26], [11, 26], [7, 15], [13, 15], [3, 0], [6, 11], [0, 11]];
  out += slab(ctx, { y: c.y + 12, t: 2.5, material: "yellow", pts: P.map(([u, v]) => [c.x + 12 + u * 0.9, z + v * 0.9]) });
  return out;
}

function cloudWanProp(ctx, c) {
  const z = c.z, r = 13, R = 24;
  // A globe ringed by routers joined in one wide network.
  let out = groundLine(ctx, c.x, c.y, z, `M${R} 0A${R} ${R} 0 1 1 -${R} 0A${R} ${R} 0 1 1 ${R} 0`, { color: "purple-left", sw: 2.2 });
  const at = [200, 260, 320].map((a) => [R * Math.cos(a * DEG), R * Math.sin(a * DEG)]);
  const front = [20, 80, 140].map((a) => [R * Math.cos(a * DEG), R * Math.sin(a * DEG)]);
  const box = ([u, v]) => roundedBox(ctx, { x: c.x + u - 4, y: c.y + v - 4, z, w: 8, d: 8, h: 6, r: 1.5, material: "purple" }) +
    onFace(ctx, "top", c.x + u - 4, c.y + v - 4, z + 6, `<circle cx="4" cy="4" r="1.3" ${ctx.paint({ fill: "green-top", stroke: "ink", sw: 0.4 })}/>`);
  for (const p of at.sort((a, b) => a[0] + a[1] - (b[0] + b[1]))) out += box(p);
  out += globe(ctx, { cx: c.x, cy: c.y, cz: z + r, r, fill: "green-top", lines: "purple-left" });
  for (const p of front.sort((a, b) => a[0] + a[1] - (b[0] + b[1]))) out += box(p);
  return out;
}

function cloudMapProp(ctx, c) {
  const z = c.z;
  // A folded map on the ground with pins: where each service lives.
  const W = 48, D = 40, x0 = c.x - 24, y0 = c.y - 20, n = 4, pw = W / n;
  let out = "";
  for (let k = 0; k < n; k++) {
    const xa = x0 + k * pw, xb = xa + pw, za = z + (k % 2 ? 3 : 0), zb = z + (k % 2 ? 0 : 3);
    const top = [[xa, y0, za], [xb, y0, zb], [xb, y0 + D, zb], [xa, y0 + D, za]];
    const sideFront = [[xa, y0 + D, z], [xb, y0 + D, z], [xb, y0 + D, zb], [xa, y0 + D, za]];
    out += polyhedron(ctx, { material: k % 2 ? "green" : "paperwhite", faces: [{ pts: top }, { pts: sideFront }] });
  }
  out += onFace(ctx, "top", x0, y0, z + 1.5,
    `<path d="M4 30C12 22 18 30 26 18S40 10 44 6" ${ctx.paint({ stroke: "blue-left", sw: 1.4, dash: "3 2", opacity: 0.8 })}/>`);
  for (const [u, v, h, m] of [[-14, -12, 22, "red-top"], [4, 2, 28, "orange-top"], [16, -8, 18, "purple-top"]]) {
    const px = c.x + u, py = c.y + v;
    out += line3(ctx, [px, py, z + 2], [px, py, z + h], { sw: 1.6 });
    out += sphere(ctx, { cx: px, cy: py, cz: z + h + 2.5, r: 3.4, fill: m });
  }
  return out;
}

function vpcLatticeProp(ctx, c) {
  const z = c.z, s = 20, H = 22;
  // Apps on a lattice of rods: every app can reach every other one.
  const corners = [[-s, -s], [s, -s], [-s, s], [s, s]];
  let out = "";
  for (const [u, v] of corners.slice(0, 1)) out += roundedBox(ctx, { x: c.x + u - 6, y: c.y + v - 6, z, w: 12, d: 12, h: 10, r: 2, material: "teal" });
  // A lattice frame above them: a square ring and its diagonals.
  const top = corners.map(([u, v]) => [c.x + u, c.y + v, z + H]);
  const mid = [c.x, c.y, z + H + 6];
  for (const [i, j] of [[0, 1], [0, 2], [0, 3], [1, 2]]) out += rod(ctx, top[i], top[j]);
  for (const p of top) out += rod(ctx, p, mid, "teal-top");
  for (const [u, v] of corners) out += rod(ctx, [c.x + u, c.y + v, z + 10], [c.x + u, c.y + v, z + H], "metal-left");
  for (const [u, v] of corners.slice(1, 3)) out += roundedBox(ctx, { x: c.x + u - 6, y: c.y + v - 6, z, w: 12, d: 12, h: 10, r: 2, material: u > 0 ? "orange" : "purple" });
  out += sphere(ctx, { cx: mid[0], cy: mid[1], cz: mid[2], r: 3.6, fill: "yellow-top" });
  for (const [i, j] of [[1, 3], [2, 3]]) out += rod(ctx, top[i], top[j]);
  out += roundedBox(ctx, { x: c.x + s - 6, y: c.y + s - 6, z, w: 12, d: 12, h: 10, r: 2, material: "blue" });
  for (const p of top) out += sphere(ctx, { cx: p[0], cy: p[1], cz: p[2], r: 2.2, fill: "metal-top", shine: false });
  return out;
}

function ipamProp(ctx, c) {
  const z = c.z;
  // A board of address blocks, some taken, and a card drawer to keep track.
  const x0 = c.x - 4, y0 = c.y - 28, n = 4, cell = 7.5;
  let out = roundedBox(ctx, { x: x0, y: y0, z, w: 32, d: 32, h: 3, r: 2, material: "stone" });
  let grid = "";
  for (let k = 1; k < n; k++) grid += `<path d="M${1 + k * cell} 1V31M1 ${1 + k * cell}H31" ${ctx.paint({ stroke: "ink", sw: 0.7, opacity: 0.35 })}/>`;
  out += onFace(ctx, "top", x0, y0, z + 3, grid);
  const used = [[0, 0, "green"], [1, 0, "green"], [0, 1, "blue"], [2, 1, "orange"], [3, 2, "purple"], [1, 3, "blue"], [2, 3, "teal"]];
  for (const [i, j, m] of used.sort((a, b) => a[0] + a[1] - (b[0] + b[1]))) out += cube(ctx, x0 + 1.6 + i * cell, y0 + 1.6 + j * cell, z + 3, 6.2, m);
  // The drawer cabinet, front left.
  const cx = c.x - 28, cy = c.y + 6, w = 22, d = 20, h = 24;
  out += roundedBox(ctx, { x: cx, y: cy, z, w, d, h, r: 1.5, material: "yellow" });
  let fr = "";
  for (let k = 0; k < 3; k++) {
    fr += `<rect x="2" y="${2 + k * 7.3}" width="${w - 4}" height="6" rx="0.8" ${ctx.paint({ fill: "yellow-left", stroke: "ink", sw: 0.7 })}/>`;
    fr += `<rect x="${w / 2 - 3}" y="${4 + k * 7.3}" width="6" height="1.8" rx="0.6" ${ctx.paint({ fill: "metal-top", stroke: "ink", sw: 0.5 })}/>`;
  }
  out += onFace(ctx, "left", cx, cy + d, z + h, fr);
  return out;
}

function natGatewayProp(ctx, c) {
  const z = c.z;
  // Servers inside a wall go out through one door; nothing comes back in on its own.
  let out = "";
  for (const u of [-24, -12]) out += server(ctx, { x: c.x + u, y: c.y - 27, z, w: 10, d: 10, h: 14, bays: 2 });
  out += groundArrow(ctx, c.x, c.y, z, [[-19, -16], [-19, -8], [-2, -8], [-2, 4]], { color: "teal-left", sw: 1.4 });
  out += groundArrow(ctx, c.x, c.y, z, [[-7, -16], [-7, -8]], { color: "teal-left", sw: 1.4 });
  // The wall along x, with a door in its front face.
  const wx = c.x - 28, wy = c.y - 4, ww = 56, wd = 5, wh = 22;
  out += roundedBox(ctx, { x: wx, y: wy, z, w: ww, d: wd, h: wh, r: 0.8, material: "purple" });
  out += onFace(ctx, "left", wx, wy + wd, z + wh,
    `<path d="M22 ${wh}V8a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4V${wh}Z" ${ctx.paint({ fill: "charcoal-left", stroke: "ink", sw: 0.9 })}/>`);
  out += groundArrow(ctx, c.x, c.y, z, [[0, 2], [0, 14], [18, 26]], { color: "green-left", sw: 2.6 });
  return out;
}

function trafficMirroringProp(ctx, c) {
  const z = c.z;
  // Packets pass in front of a mirror; their copies show in it, to be checked.
  const mx = c.x - 26, my = c.y - 12, mw = 52, mh = 30;
  let out = roundedBox(ctx, { x: mx, y: my - 4, z, w: mw, d: 3, h: 2, r: 0.8, material: "charcoal" });
  out += slab(ctx, { y: my - 2, t: 2, material: "metal", pts: [[mx, z], [mx + mw, z], [mx + mw, z + mh], [mx, z + mh]] });
  out += onFace(ctx, "left", mx, my, z + mh,
    `<rect x="2.5" y="2.5" width="${mw - 5}" height="${mh - 5}" rx="1.2" ${ctx.paint({ fill: "blue-top", stroke: "ink", sw: 0.8 })}/>` +
    `<path d="M8 ${mh - 8}L18 6M14 ${mh - 6}L26 4" ${ctx.paint({ stroke: "#ffffff", sw: 1.6, opacity: 0.6 })}/>`);
  // Copies: dashed boxes against the glass.
  for (const u of [-18, -2, 14]) out += ghostBox(ctx, { x: c.x + u, y: c.y - 9, z: z + 8, w: 7, d: 2, h: 7, material: "teal" });
  out += groundLine(ctx, c.x, c.y, z, "M-27 14H27", { sw: 1.2, dash: "3 2.5", opacity: 0.6 });
  for (const [u, m] of [[-20, "teal"], [-4, "orange"], [12, "purple"]]) out += cube(ctx, c.x + u, c.y + 11, z, 7, m);
  return out;
}

function networkManagerProp(ctx, c) {
  const z = c.z;
  // A monitor showing the map of a network spread over many places.
  const x = c.x - 24, y = c.y - 2, w = 48, h = 32, foot = 8;
  let out = roundedBox(ctx, { x: c.x - 9, y: c.y - 8, z, w: 18, d: 12, h: 2.5, r: 1.5, material: "charcoal" });
  out += roundedBox(ctx, { x: c.x - 2, y: c.y - 4, z: z + 2.5, w: 4, d: 3, h: foot, r: 0.8, material: "charcoal" });
  out += slab(ctx, { y, t: 2.5, material: "charcoal", pts: [[x, z + foot], [x + w, z + foot], [x + w, z + foot + h], [x, z + foot + h]] });
  const N = [[8, 8], [22, 6], [38, 10], [14, 20], [30, 22], [42, 24]];
  let f = `<rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="1.2" ${ctx.paint({ fill: "panel-left" })}/>`;
  for (const [i, j] of [[0, 1], [1, 2], [0, 3], [1, 4], [3, 4], [2, 5], [4, 5]]) {
    f += `<path d="M${N[i][0]} ${N[i][1]}L${N[j][0]} ${N[j][1]}" ${ctx.paint({ stroke: "teal-top", sw: 1.1 })}/>`;
  }
  N.forEach(([u, v], i) => { f += `<circle cx="${u}" cy="${v}" r="2.4" ${ctx.paint({ fill: i === 5 ? "red-top" : "green-top", stroke: "ink", sw: 0.5 })}/>`; });
  out += onFace(ctx, "left", x, y + 2.5, z + foot + h, f);
  return out;
}

function arcProp(ctx, c) {
  const z = c.z;
  // A control desk with a big lever: switch the app from one region to the other.
  let out = server(ctx, { x: c.x - 27, y: c.y - 27, z, w: 14, d: 12, h: 24, bays: 3, light: "green-top" });
  out += server(ctx, { x: c.x + 13, y: c.y - 27, z, w: 14, d: 12, h: 24, bays: 3, light: "red-top" });
  const x = c.x - 14, y = c.y + 2, w = 28, d = 20, h = 12;
  out += roundedBox(ctx, { x, y, z, w, d, h, r: 2, material: "stone" });
  out += onFace(ctx, "top", x, y, z + h,
    `<rect x="5" y="7" width="18" height="5" rx="2.5" ${ctx.paint({ fill: "charcoal-top", stroke: "ink", sw: 0.8 })}/>` +
    `<circle cx="4" cy="16" r="2" ${ctx.paint({ fill: "green-top", stroke: "ink", sw: 0.5 })}/>` +
    `<circle cx="24" cy="16" r="2" ${ctx.paint({ fill: "red-top", stroke: "ink", sw: 0.5 })}/>`);
  // The lever leans toward one side.
  const base = [x + 14, y + 9.5, z + h], tip = [x + 22, y + 9.5, z + h + 16];
  out += rod(ctx, base, tip, "metal-top", 2);
  out += sphere(ctx, { cx: tip[0], cy: tip[1], cz: tip[2], r: 3.6, fill: "red-top" });
  return out;
}

function verifiedAccessProp(ctx, c) {
  const z = c.z;
  // A door that opens only after a shield checks who is coming in.
  const x = c.x - 22, y = c.y - 8, w = 26, h = 38;
  let out = roundedBox(ctx, { x: x - 4, y: y - 2, z, w: 4, d: 6, h, r: 0.8, material: "blue" });
  out += roundedBox(ctx, { x: x + w, y: y - 2, z, w: 4, d: 6, h, r: 0.8, material: "blue" });
  out += roundedBox(ctx, { x: x - 4, y: y - 2, z: z + h, w: w + 8, d: 6, h: 4, r: 0.8, material: "blue" });
  // The door, half open toward the viewer.
  const door = [[x, y + 3, z], [x + 4, y + 18, z], [x + 4, y + 18, z + h - 1], [x, y + 3, z + h - 1]];
  out += onFace(ctx, "left", x, y + 3, z + h, `<rect x="0.5" y="1" width="${w - 1}" height="${h - 2}" ${ctx.paint({ fill: "charcoal-left", opacity: 0.9 })}/>`);
  out += polyhedron(ctx, { material: "yellow", faces: [{ pts: door }] });
  // The shield with a check mark, in front on the right.
  const sx = c.x + 8, sz = z, sh = 22;
  const S = [[0, 8], [3, 3], [9, 0], [15, 3], [18, 8], [18, 15], [9, 22], [0, 15]].map(([u, v]) => [sx + u, sz + sh - v]);
  out += slab(ctx, { y: c.y + 12, t: 3, material: "green", pts: S });
  out += onFace(ctx, "left", sx, c.y + 15, sz + sh, `<path d="M4.5 9.5L8 13.5L14 6" ${ctx.paint({ stroke: "paperwhite-top", sw: 2 })}/>`);
  return out;
}

function interconnectProp(ctx, c) {
  const z = c.z;
  // Two clouds of different providers, joined by a cable.
  let out = cable(ctx, c.x, c.y, z, "M-12 -18C0 -18 0 14 12 14", "orange-top", 2.6);
  out += cloud(ctx, { ox: c.x - 12, y: c.y - 20, z, s: 0.95, material: "blue" });
  out += cloud(ctx, { ox: c.x + 12, y: c.y + 12, z, s: 0.95, material: "paperwhite" });
  return out;
}

function rtbFabricProp(ctx, c) {
  const z = c.z;
  // A woven floor under a billboard, a lightning bolt: ads served in real time.
  const x0 = c.x - 26, y0 = c.y - 26, W = 52;
  let out = roundedBox(ctx, { x: x0, y: y0, z, w: W, d: W, h: 2, r: 2, material: "purple" });
  let weave = "";
  for (let k = 1; k < 8; k++) {
    weave += `<path d="M${k * 6.5} 1V${W - 1}" ${ctx.paint({ stroke: "purple-left", sw: 2.2 })}/>`;
    weave += `<path d="M1 ${k * 6.5}H${W - 1}" ${ctx.paint({ stroke: "paperwhite-top", sw: 1.4, dash: "4 2.5", opacity: 0.9 })}/>`;
  }
  out += onFace(ctx, "top", x0, y0, z + 2, weave);
  // Billboard on two legs.
  const bx = c.x - 20, by = c.y - 8, bw = 30, bh = 18, lift = 12;
  for (const u of [5, bw - 7]) out += roundedBox(ctx, { x: bx + u, y: by - 1, z: z + 2, w: 2, d: 2, h: lift, r: 0.5, material: "charcoal" });
  out += slab(ctx, { y: by + 1, t: 2, material: "stone", pts: [[bx, z + 2 + lift], [bx + bw, z + 2 + lift], [bx + bw, z + 2 + lift + bh], [bx, z + 2 + lift + bh]] });
  out += onFace(ctx, "left", bx, by + 3, z + 2 + lift + bh,
    `<rect x="2" y="2" width="${bw - 4}" height="${bh - 4}" rx="1" ${ctx.paint({ fill: "orange-top" })}/>` +
    `<path d="M7 9l1.6 3.3 3.6.5-2.6 2.5.6 3.6L7 17.2l-3.2 1.7.6-3.6-2.6-2.5 3.6-.5Z" transform="translate(3 -5) scale(0.9)" ${ctx.paint({ fill: "yellow-top", stroke: "ink", sw: 0.6 })}/>` +
    `<rect x="15" y="5" width="9" height="2.4" rx="1" ${ctx.paint({ fill: "paperwhite-top" })}/><rect x="15" y="9.5" width="6" height="2.4" rx="1" ${ctx.paint({ fill: "paperwhite-top" })}/>`);
  const P = [[2, 26], [11, 26], [7, 15], [13, 15], [3, 0], [6, 11], [0, 11]];
  out += slab(ctx, { y: c.y + 14, t: 2.5, material: "yellow", pts: P.map(([u, v]) => [c.x + 12 + u * 0.8, z + 2 + v * 0.8]) });
  return out;
}

function multipathProp(ctx, c) {
  const z = c.z;
  // Three roads between two servers; one is cut, the others still carry traffic.
  let out = "";
  const paths = [
    ["M-14 8Q-16 -16 8 -14", "green-left", null],
    ["M-10 10L10 -10", "green-left", null],
    ["M-8 14Q16 16 14 -8", "red-left", "3 2.5"],
  ];
  for (const [d, m, dash] of paths) out += groundLine(ctx, c.x, c.y, z, d, { sw: 3.6, dash }) + groundLine(ctx, c.x, c.y, z, d, { color: m, sw: 2, dash });
  out += groundLine(ctx, c.x, c.y, z, "M6 6L12 12M12 6L6 12", { color: "red-left", sw: 2.4 });
  out += server(ctx, { x: c.x + 11, y: c.y - 27, z, w: 16, d: 14, h: 22, bays: 3 });
  out += server(ctx, { x: c.x - 27, y: c.y + 11, z, w: 16, d: 14, h: 22, bays: 3 });
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, prop, propH) => service({ id, group, name, desc, prop, propH });

export const awsVpc = svc("vpc", "Amazon VPC", "Mạng riêng ảo", vpcProp, 28);
export const awsCloudFront = svc("cloudfront", "Amazon CloudFront", "CDN toàn cầu", cloudFrontProp, 34);
export const awsRoute53 = svc("route-53", "Amazon Route 53", "DNS và quản lý tên miền", route53Prop, 48);
export const awsRoute53Resolver = svc("route-53-resolver", "Amazon Route 53 Resolver", "DNS resolver", route53ResolverProp, 37);
export const awsApiGateway = svc("api-gateway", "Amazon API Gateway", "Xây dựng và quản lý API", apiGatewayProp, 48);
export const awsElb = svc("elastic-load-balancing", "Elastic Load Balancing (ELB)", "Cân bằng tải", elbProp, 18);
export const awsAlb = svc("application-load-balancer", "Application Load Balancer", "Cân bằng tải Layer 7", albProp, 17);
export const awsNlb = svc("network-load-balancer", "Network Load Balancer", "Cân bằng tải Layer 4", nlbProp, 14);
export const awsGwlb = svc("gateway-load-balancer", "Gateway Load Balancer", "Cân bằng tải thiết bị mạng", gwlbProp, 22);
export const awsClb = svc("classic-load-balancer", "Classic Load Balancer", "Cân bằng tải thế hệ cũ", clbProp, 42);
export const awsDirectConnect = svc("direct-connect", "AWS Direct Connect", "Kết nối mạng chuyên dụng", directConnectProp, 32);
export const awsSiteToSiteVpn = svc("site-to-site-vpn", "AWS Site-to-Site VPN", "VPN giữa các hệ thống mạng", siteToSiteVpnProp, 23);
export const awsClientVpn = svc("client-vpn", "AWS Client VPN", "VPN cho người dùng", clientVpnProp, 30);
export const awsTransitGateway = svc("transit-gateway", "AWS Transit Gateway", "Hub kết nối mạng", transitGatewayProp, 19);
export const awsPrivateLink = svc("privatelink", "AWS PrivateLink", "Kết nối riêng tới dịch vụ", privateLinkProp, 17);
export const awsGlobalAccelerator = svc("global-accelerator", "AWS Global Accelerator", "Tối ưu kết nối toàn cầu", globalAcceleratorProp, 34);
export const awsCloudWan = svc("cloud-wan", "AWS Cloud WAN", "Quản lý WAN toàn cầu", cloudWanProp, 30);
export const awsCloudMap = svc("cloud-map", "AWS Cloud Map", "Service discovery", cloudMapProp, 36);
export const awsVpcLattice = svc("vpc-lattice", "Amazon VPC Lattice", "Kết nối giữa các ứng dụng", vpcLatticeProp, 33);
export const awsVpcIpam = svc("vpc-ip-address-manager", "Amazon VPC IP Address Manager", "Quản lý địa chỉ IP", ipamProp, 24);
export const awsNatGateway = svc("vpc-nat-gateway", "Amazon VPC NAT Gateway", "NAT được quản lý", natGatewayProp, 22);
export const awsTrafficMirroring = svc("vpc-traffic-mirroring", "Amazon VPC Traffic Mirroring", "Sao chép lưu lượng mạng", trafficMirroringProp, 30);
export const awsNetworkManager = svc("network-manager", "AWS Network Manager", "Quản lý mạng toàn cầu", networkManagerProp, 40);
export const awsApplicationRecoveryController = svc("application-recovery-controller", "Amazon Application Recovery Controller", "Điều phối phục hồi ứng dụng", arcProp, 32);
export const awsVerifiedAccess = svc("verified-access", "AWS Verified Access", "Truy cập ứng dụng theo Zero Trust", verifiedAccessProp, 42);
export const awsInterconnect = svc("interconnect", "AWS Interconnect", "Kết nối với nhà cung cấp cloud khác", interconnectProp, 19);
export const awsRtbFabric = svc("rtb-fabric", "AWS RTB Fabric", "Mạng cho quảng cáo thời gian thực", rtbFabricProp, 32);
export const awsMultipathResilience = svc("multipath-resilience", "AWS Multipath Resilience", "Tăng khả năng phục hồi kết nối", multipathProp, 22);

/** Group 5, catalog order. */
export const NETWORKING_SERVICES = Object.freeze([
  awsVpc, awsCloudFront, awsRoute53, awsRoute53Resolver, awsApiGateway, awsElb, awsAlb, awsNlb,
  awsGwlb, awsClb, awsDirectConnect, awsSiteToSiteVpn, awsClientVpn, awsTransitGateway, awsPrivateLink,
  awsGlobalAccelerator, awsCloudWan, awsCloudMap, awsVpcLattice, awsVpcIpam, awsNatGateway,
  awsTrafficMirroring, awsNetworkManager, awsApplicationRecoveryController, awsVerifiedAccess,
  awsInterconnect, awsRtbFabric, awsMultipathResilience,
]);
