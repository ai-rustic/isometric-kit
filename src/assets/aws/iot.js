/**
 * Group 18 · Internet of Things – IoT (11 items).
 *
 * Built after the Compute template (`compute.js`):
 *   1. one `service()` per catalog item, each with its own prop drawing
 *   2. `reference()` for a service drawn in an earlier group (none here: no
 *      item of this group is listed in groups 1–17)
 *   3. the group list `IOT_SERVICES`, in catalog order
 * Motifs: a small box with an antenna and signal arcs in the group colour
 * is an IoT device; a round puck in the group colour is the IoT hub; a
 * factory with a sawtooth roof is industry.
 * Props draw around c = the centre of the footprint; keep them inside ±28.
 */

import { roundedBox, cylinder, onFace, sphere, polyhedron } from "../../core/shapes.js";
import { service } from "./service.js";
import { slab, chip, building, ghostBox } from "./props.js";

const group = "iot";
const DEG = Math.PI / 180;
const f2 = (n) => n.toFixed(2);
/** The group colour: the hub, antenna tips, signal arcs. */
const IOT = "aws-iot";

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

/** A straight line between two world points, drawn in screen space. */
function line3(ctx, a, b, { color = "ink", sw = 1.4, dash, opacity } = {}) {
  const p = ctx.P(...a), q = ctx.P(...b);
  return `<path d="M${f2(p[0])} ${f2(p[1])}L${f2(q[0])} ${f2(q[1])}" ${ctx.paint({ stroke: color, sw, dash, opacity })}/>`;
}

/** A rod between two world points: dark outline, light core. */
function rod(ctx, a, b, core = "metal-top", w = 1.4) {
  return line3(ctx, a, b, { sw: w + 1.4 }) + line3(ctx, a, b, { color: core, sw: w });
}

/** A line on the ground, in local points relative to (x, y). */
function groundLine(ctx, x, y, z, d, { color = "ink", sw = 1.4, dash, opacity } = {}) {
  return onFace(ctx, "top", x, y, z, `<path d="${d}" ${ctx.paint({ stroke: color, sw, dash, opacity })}/>`);
}

/** Signal arcs above a world point, opening upward: a wireless link. */
function waves(ctx, at, { n = 3, r0 = 4, step = 3.4, color = `${IOT}-left`, sw = 1.5 } = {}) {
  const [px, py] = ctx.P(...at);
  let out = "";
  for (let k = 0; k < n; k++) {
    const r = r0 + k * step, a = r * Math.SQRT1_2;
    const d = `M${f2(px - a)} ${f2(py - a)}A${f2(r)} ${f2(r)} 0 0 1 ${f2(px + a)} ${f2(py - a)}`;
    out += `<path d="${d}" ${ctx.paint({ stroke: "ink", sw: sw + 1.2 })} stroke-linecap="round"/>`;
    out += `<path d="${d}" ${ctx.paint({ stroke: color, sw })} stroke-linecap="round"/>`;
  }
  return out;
}

/**
 * An IoT device: a small box with a light on its front, an antenna with a
 * ball tip in the group colour and, when `signal`, arcs above the tip.
 */
function device(ctx, { x, y, z, w = 10, d = 10, h = 8, material = "blue", ant = 8, signal = true, arcs = 2 }) {
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 1.6, material });
  out += onFace(ctx, "left", x, y + d, z + h,
    `<circle cx="${f2(w * 0.28)}" cy="${f2(h * 0.5)}" r="1.1" ${ctx.paint({ fill: "green-top", stroke: "ink", sw: 0.4 })}/>` +
    `<path d="M${f2(w * 0.5)} ${f2(h * 0.5)}h${f2(w * 0.28)}" ${ctx.paint({ stroke: "ink", sw: 0.7, opacity: 0.5 })}/>`);
  const ax = x + w * 0.7, ay = y + d * 0.35, top = z + h + ant;
  out += rod(ctx, [ax, ay, z + h], [ax, ay, top], "charcoal-top", 1);
  out += sphere(ctx, { cx: ax, cy: ay, cz: top + 1.2, r: 1.8, fill: `${IOT}-top` });
  if (signal) out += waves(ctx, [ax, ay, top + 3], { n: arcs, r0: 3.4, step: 2.8, sw: 1.2 });
  return out;
}

/** Outline of a gear in the x–z plane: (ox, oz) the centre, R the tip radius. */
function gearPts(ox, oz, R, teeth = 8) {
  const pts = [], r = R * 0.76;
  for (let k = 0; k < teeth; k++) {
    const a = (k * 360) / teeth, w = 360 / teeth / 4.4;
    for (const [ang, rad] of [[a - 2 * w, r], [a - w, R], [a + w, R], [a + 2 * w, r]]) {
      pts.push([ox + rad * Math.cos(ang * DEG), oz + rad * Math.sin(ang * DEG)]);
    }
  }
  return pts;
}

/** A gear standing in the x–z plane, a hub circle on its face. */
function gear(ctx, { ox, y, oz, R, material = IOT, t = 3 }) {
  return slab(ctx, { y, t, material, pts: gearPts(ox, oz, R) }) +
    onFace(ctx, "left", ox - R, y + t, oz + R, `<circle cx="${f2(R)}" cy="${f2(R)}" r="${f2(R * 0.3)}" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.7 })}/>`);
}

/** Outline of a shield, 18·s wide and 22·s tall, (ox, oz) its bottom tip. */
const shieldPts = (ox, oz, s) =>
  [[0, 0], [9, 7], [9, 15], [6, 19], [0, 22], [-6, 19], [-9, 15], [-9, 7]].map(([u, v]) => [ox + u * s, oz + v * s]);

/** A green check mark on a face, centred at (u, v). */
const check = (ctx, u, v, s = 4, color = "green-left") =>
  `<path d="M${f2(u - s)} ${f2(v)}l${f2(s * 0.7)} ${f2(s * 0.7)}l${f2(s * 1.3)} ${f2(-s * 1.4)}" ${ctx.paint({ stroke: color, sw: 1.8 })} stroke-linecap="round" stroke-linejoin="round"/>`;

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

/** A factory: a block with a sawtooth roof along x and a chimney at the back. */
function factory(ctx, { x, y, z, w, d, h, wall = "stone", roof = IOT, teeth = 3, chimney = true }) {
  let out = "";
  if (chimney) out += cylinder(ctx, { cx: x + w * 0.2, cy: y + 3, z, r: 2.6, h: h + 14, material: "metal" });
  out += roundedBox(ctx, { x, y, z, w, d, h, r: 1, material: wall });
  let front = "";
  for (let k = 0; k < 3; k++) front += `<rect x="${f2(3 + k * ((w - 6) / 3))}" y="4" width="${f2((w - 6) / 3 - 2)}" height="5" rx="0.6" ${ctx.paint({ fill: "blue-top", stroke: "ink", sw: 0.6 })}/>`;
  front += `<rect x="${f2(w - 10)}" y="${f2(h - 8)}" width="7" height="8" rx="0.6" ${ctx.paint({ fill: "charcoal-left", stroke: "ink", sw: 0.7 })}/>`;
  out += onFace(ctx, "left", x, y + d, z + h, front);
  // Sawtooth roof: each tooth rises at the back (low y) and slopes to the front.
  const tw = w / teeth, Z = z + h, R = 6;
  for (let k = 0; k < teeth; k++) {
    const x0 = x + k * tw, x1 = x0 + tw;
    out += polyhedron(ctx, {
      material: roof,
      faces: [
        { pts: [[x0, y, Z], [x1, y, Z], [x1, y, Z + R], [x0, y, Z + R]] },
        { pts: [[x0, y, Z + R], [x1, y, Z + R], [x1, y + d, Z], [x0, y + d, Z]] },
        { pts: [[x0, y, Z], [x0, y, Z + R], [x0, y + d, Z]] },
        { pts: [[x1, y, Z], [x1, y, Z + R], [x1, y + d, Z]] },
      ],
    });
  }
  return out;
}

/* ---------- props ---------- */

function iotCoreProp(ctx, c) {
  // Devices around a hub in the group colour, dashed links on the ground: devices connect to the cloud.
  const z = c.z, hx = c.x, hy = c.y, s = 9;
  // Devices at the back, left, right and front of the hub; centres 21 apart.
  const spots = [[-21, -21, "yellow"], [-21, 21, "blue"], [21, -21, "green"], [21, 21, "purple"]];
  const links = spots.map(([u, v]) => `M${u} ${v}L0 0`).join("");
  let out = groundLine(ctx, hx, hy, z, links, { color: `${IOT}-left`, sw: 1.4, dash: "2.6 2" });
  const dev = ([u, v, m]) => device(ctx, { x: c.x + u - s / 2, y: c.y + v - s / 2, z, w: s, d: s, h: 7, material: m, ant: 6 });
  out += dev(spots[0]) + dev(spots[1]) + dev(spots[2]);
  out += cylinder(ctx, { cx: hx, cy: hy, z, r: 9, h: 9, material: IOT });
  out += onFace(ctx, "top", hx, hy, z + 9, `<circle cx="0" cy="0" r="4.6" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.8 })}/>` +
    `<circle cx="0" cy="0" r="1.8" ${ctx.paint({ fill: `${IOT}-left`, stroke: "ink", sw: 0.6 })}/>`);
  out += dev(spots[3]);
  return out;
}

function deviceManagementProp(ctx, c) {
  // A tray of devices in rows, a gear in the group colour at the back: the device fleet is managed.
  const z = c.z;
  let out = gear(ctx, { ox: c.x + 14, y: c.y - 24, oz: z + 16, R: 12 });
  out += roundedBox(ctx, { x: c.x - 26, y: c.y - 12, z, w: 40, d: 36, h: 3, r: 1.5, material: "charcoal" });
  const mats = ["blue", "yellow", "green", "purple"];
  [[-22, -8], [-4, -8], [-22, 10], [-4, 10]].forEach(([dx, dy], k) => {
    out += device(ctx, { x: c.x + dx, y: c.y + dy, z: z + 3, w: 12, d: 10, h: 7, material: mats[k], ant: 6, signal: false });
  });
  return out;
}

function deviceDefenderProp(ctx, c) {
  // A device behind a shield in the group colour with a check mark: device security is audited.
  const z = c.z;
  const ox = c.x + 12, y = c.y - 12, oz = z, s = 1.4, t = 3.4;
  let out = slab(ctx, { y, t, material: IOT, pts: shieldPts(ox, oz, s) });
  const W = 18 * s, H = 22 * s;
  const inner = shieldPts(W / 2, 0, s * 0.78).map(([u, v]) => [u, H - v - 2.4 * s]);
  const face = `<path d="M${inner.map(([u, v]) => `${f2(u)} ${f2(v)}`).join("L")}Z" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.7, opacity: 0.9 })}/>` +
    check(ctx, W / 2 - 1, H * 0.48, 4.4);
  out += onFace(ctx, "left", ox - 9 * s, y + t, oz + H, face);
  out += device(ctx, { x: c.x - 26, y: c.y + 6, z, w: 15, d: 14, h: 11, material: "blue", ant: 9 });
  return out;
}

function greengrassProp(ctx, c) {
  // An edge gateway box with blades of green grass growing on its top: IoT software running at the edge.
  const z = c.z, x = c.x - 18, y = c.y - 14, w = 34, d = 28, h = 14;
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 2, material: "charcoal" });
  let front = "";
  for (let k = 0; k < 4; k++) front += `<rect x="${f2(4 + k * 6)}" y="${f2(h - 6)}" width="4" height="3" rx="0.6" ${ctx.paint({ fill: "metal-top", stroke: "ink", sw: 0.4 })}/>`;
  front += `<circle cx="${f2(w - 5)}" cy="4" r="1.3" ${ctx.paint({ fill: "green-top", stroke: "ink", sw: 0.4 })}/>`;
  front += `<circle cx="${f2(w - 9)}" cy="4" r="1.3" ${ctx.paint({ fill: `${IOT}-top`, stroke: "ink", sw: 0.4 })}/>`;
  out += onFace(ctx, "left", x, y + d, z + h, front);
  // A turf patch on top, then blades back to front.
  out += roundedBox(ctx, { x: x + 4, y: y + 4, z: z + h, w: w - 8, d: d - 8, h: 2, r: 1, material: "green" });
  const Z = z + h + 2;
  for (const by of [y + 7, y + 13, y + 19]) {
    for (let k = 0; k < 5; k++) {
      const bx = x + 6 + k * 4.8 + (Math.round(by) % 2) * 1.5, bh = 7 + ((k * 7 + Math.round(by)) % 4) * 1.8, lean = ((k % 3) - 1) * 1.6;
      out += slab(ctx, { y: by, t: 1, material: "green", sw: 0.6, pts: [[bx, Z], [bx + 4, Z], [bx + 2 + lean, Z + bh]] });
    }
  }
  // The antenna of the gateway, at the back right.
  const ax = x + w - 4, ay = y + 3;
  out += rod(ctx, [ax, ay, z + h], [ax, ay, z + h + 16], "charcoal-top", 1.2);
  out += sphere(ctx, { cx: ax, cy: ay, cz: z + h + 17.5, r: 2, fill: `${IOT}-top` });
  out += waves(ctx, [ax, ay, z + h + 20], { n: 2, r0: 3.4, step: 3, sw: 1.2 });
  return out;
}

function siteWiseProp(ctx, c) {
  // A factory with a sawtooth roof, a pressure gauge on a post in front: data from industrial equipment.
  const z = c.z;
  let out = factory(ctx, { x: c.x - 10, y: c.y - 26, z, w: 36, d: 26, h: 14 });
  // The gauge on a post, at the left.
  const gx = c.x - 18, gy = c.y + 14, r = 9, oz = z + 12 + r;
  out += roundedBox(ctx, { x: gx - 1.5, y: gy - 1, z, w: 3, d: 3, h: 12, r: 0.6, material: "metal" });
  out += slab(ctx, { y: gy, t: 2.6, material: "metal", pts: ring(gx, oz, r, 0, 360, 28).slice(0, -1), smooth: true });
  let face = `<circle cx="${r}" cy="${r}" r="${r - 1.8}" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.6 })}/>`;
  face += `<path d="M${f2(r - 5.2)} ${f2(r + 3)}A6 6 0 0 1 ${f2(r + 1.2)} ${f2(r - 5.9)}" ${ctx.paint({ stroke: "green-left", sw: 1.6 })}/>`;
  face += `<path d="M${f2(r + 1.2)} ${f2(r - 5.9)}A6 6 0 0 1 ${f2(r + 5.2)} ${f2(r + 3)}" ${ctx.paint({ stroke: `${IOT}-left`, sw: 1.6 })}/>`;
  face += `<path d="M${r} ${r}L${f2(r + 4)} ${f2(r - 3.2)}" ${ctx.paint({ stroke: "ink", sw: 1.2 })} stroke-linecap="round"/>` +
    `<circle cx="${r}" cy="${r}" r="1.2" ${ctx.paint({ fill: "charcoal-top" })}/>`;
  out += onFace(ctx, "left", gx - r, gy + 2.6, oz + r, face);
  return out;
}

function twinMakerProp(ctx, c) {
  // A real machine on the left, its dashed see-through copy on the right, a dashed arc between: a digital twin.
  const z = c.z, s = 18, h = 16;
  // Right (back) twin first.
  const rx = c.x + 8, ry = c.y - 24;
  let out = ghostBox(ctx, { x: rx, y: ry, z, w: s, d: s, h, material: "blue" });
  out += onFace(ctx, "left", rx, ry + s, z + h,
    `<circle cx="${s / 2}" cy="${h / 2}" r="4.4" ${ctx.paint({ stroke: "blue-left", sw: 1, dash: "2 1.6" })}/>`);
  // The real machine on the left, a gear on its front.
  const lx = c.x - 26, ly = c.y + 4;
  out += roundedBox(ctx, { x: lx, y: ly, z, w: s, d: s, h, r: 1.6, material: IOT });
  const R = 5, cx = s / 2, cy = h / 2;
  let g = "";
  for (let k = 0; k < 16; k++) {
    const a0 = ((k - 0.5) * 180) / 8, a1 = ((k + 0.5) * 180) / 8, rr = k % 2 === 0 ? R : R * 0.74;
    for (const a of [a0, a1]) g += `${g ? "L" : "M"}${f2(cx + rr * Math.cos(a * DEG))} ${f2(cy + rr * Math.sin(a * DEG))}`;
  }
  out += onFace(ctx, "left", lx, ly + s, z + h, `<path d="${g}Z" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.6 })}/>` +
    `<circle cx="${cx}" cy="${cy}" r="1.6" ${ctx.paint({ fill: `${IOT}-left`, stroke: "ink", sw: 0.5 })}/>`);
  // A dashed arc from the machine top to the copy top.
  const a = ctx.P(lx + s / 2, ly + s / 2, z + h + 2), b = ctx.P(rx + s / 2, ry + s / 2, z + h + 2);
  const mx = (a[0] + b[0]) / 2, my = Math.min(a[1], b[1]) - 14;
  const d = `M${f2(a[0])} ${f2(a[1])}Q${f2(mx)} ${f2(my)} ${f2(b[0])} ${f2(b[1])}`;
  out += `<path d="${d}" ${ctx.paint({ stroke: `${IOT}-left`, sw: 1.6, dash: "3 2.4" })} stroke-linecap="round"/>`;
  out += `<circle cx="${f2(b[0])}" cy="${f2(b[1])}" r="1.8" ${ctx.paint({ fill: `${IOT}-top`, stroke: "ink", sw: 0.6 })}/>`;
  return out;
}

function fleetWiseProp(ctx, c) {
  // A car with an antenna on its roof sending signal arcs: data collected from vehicles.
  const z = c.z, x = c.x - 24, y = c.y - 9, w = 46, d = 20;
  // Wheels on the hidden side peek out under the body: draw them first.
  let out = "";
  const wheel = (wx, wy) => slab(ctx, { y: wy, t: 3, material: "charcoal", pts: ring(wx, z + 5, 5, 0, 360, 20).slice(0, -1), smooth: true });
  out += wheel(x + 10, y - 0.5) + wheel(x + w - 10, y - 0.5);
  out += roundedBox(ctx, { x, y, z: z + 3, w, d, h: 10, r: 3, material: "blue" });
  // Cabin with windows.
  const cx0 = x + 10, cw = 24, cd = d - 4, ch = 9;
  out += roundedBox(ctx, { x: cx0, y: y + 2, z: z + 13, w: cw, d: cd, h: ch, r: 2.6, material: "blue" });
  out += onFace(ctx, "left", cx0, y + 2 + cd, z + 13 + ch,
    `<rect x="2" y="1.6" width="${f2(cw / 2 - 3)}" height="${f2(ch - 3.4)}" rx="1" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.6 })}/>` +
    `<rect x="${f2(cw / 2 + 1)}" y="1.6" width="${f2(cw / 2 - 3)}" height="${f2(ch - 3.4)}" rx="1" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.6 })}/>`);
  out += onFace(ctx, "right", cx0 + cw, y + 2 + cd, z + 13 + ch,
    `<rect x="2" y="1.6" width="${f2(cd - 4)}" height="${f2(ch - 3.4)}" rx="1" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.6 })}/>`);
  // Lights on the front (x end hidden) and a stripe on the side.
  out += onFace(ctx, "left", x, y + d, z + 13, `<path d="M4 4h${w - 8}" ${ctx.paint({ stroke: `${IOT}-left`, sw: 1.6 })}/>`);
  out += onFace(ctx, "right", x + w, y + d, z + 13,
    `<rect x="2" y="2" width="4" height="2.6" rx="0.8" ${ctx.paint({ fill: "yellow-top", stroke: "ink", sw: 0.5 })}/>` +
    `<rect x="${d - 6}" y="2" width="4" height="2.6" rx="0.8" ${ctx.paint({ fill: "yellow-top", stroke: "ink", sw: 0.5 })}/>`);
  // Wheels on the visible side.
  out += wheel(x + 10, y + d - 1.5) + wheel(x + w - 10, y + d - 1.5);
  for (const wx of [x + 10, x + w - 10]) {
    out += onFace(ctx, "left", wx - 5, y + d + 1.5, z + 10, `<circle cx="5" cy="5" r="2" ${ctx.paint({ fill: "metal-top", stroke: "ink", sw: 0.5 })}/>`);
  }
  // The antenna on the roof.
  const ax = cx0 + cw - 5, ay = y + d / 2, top = z + 13 + ch + 9;
  out += rod(ctx, [ax, ay, z + 13 + ch], [ax, ay, top], "charcoal-top", 1);
  out += sphere(ctx, { cx: ax, cy: ay, cz: top + 1.2, r: 1.8, fill: `${IOT}-top` });
  out += waves(ctx, [ax, ay, top + 3], { n: 3, r0: 3.6, step: 3 });
  return out;
}

function expressLinkProp(ctx, c) {
  // A small connectivity module on a board, a padlock beside it and an antenna: a ready-made secure link.
  const z = c.z;
  let out = roundedBox(ctx, { x: c.x - 26, y: c.y - 20, z, w: 34, d: 38, h: 3, r: 1.6, material: "green" });
  let traces = "";
  for (let k = 0; k < 4; k++) traces += `<path d="M3 ${f2(5 + k * 8)}h6l3 3h5" ${ctx.paint({ stroke: "ink", sw: 0.6, opacity: 0.4 })}/>`;
  out += onFace(ctx, "top", c.x - 26, c.y - 20, z + 3, traces);
  out += chip(ctx, { x: c.x - 12, y: c.y - 14, z: z + 3, s: 18, board: IOT, die: "charcoal" });
  // The antenna on the board, back left.
  const ax = c.x - 21, ay = c.y - 15, top = z + 3 + 18;
  out += rod(ctx, [ax, ay, z + 3], [ax, ay, top], "charcoal-top", 1.2);
  out += sphere(ctx, { cx: ax, cy: ay, cz: top + 1.2, r: 1.9, fill: `${IOT}-top` });
  out += waves(ctx, [ax, ay, top + 3], { n: 2, r0: 3.4, step: 3, sw: 1.2 });
  out += padlock(ctx, { x: c.x + 12, y: c.y - 24, z, s: 1.05, material: "yellow" });
  return out;
}

function iotWirelessProp(ctx, c) {
  // A tall gateway mast with wide signal arcs, a small sensor far away on the ground: long-range wireless (LoRaWAN).
  const z = c.z, mx = c.x + 6, my = c.y - 6, H = 40;
  let out = "";
  // Mast: three legs meeting at the top, with cross bars.
  const feet = [[mx - 8, my - 6], [mx + 8, my - 6], [mx, my + 8]];
  const top = [mx, my, z + H];
  for (const [fx, fy] of feet.slice(0, 2)) out += rod(ctx, [fx, fy, z], top, "metal-top", 1.4);
  for (const k of [0.3, 0.6]) {
    const p = (f) => [f[0] + (mx - f[0]) * k, f[1] + (my - f[1]) * k, z + H * k];
    out += rod(ctx, p(feet[0]), p(feet[1]), "metal-top", 0.9) + rod(ctx, p(feet[1]), p(feet[2]), "metal-top", 0.9) + rod(ctx, p(feet[2]), p(feet[0]), "metal-top", 0.9);
  }
  out += rod(ctx, [feet[2][0], feet[2][1], z], top, "metal-top", 1.4);
  // The gateway box near the top, the antenna above it.
  out += roundedBox(ctx, { x: mx - 4, y: my - 1, z: z + H - 14, w: 8, d: 6, h: 9, r: 1.2, material: IOT });
  out += rod(ctx, top, [mx, my, z + H + 6], "charcoal-top", 1.2);
  out += sphere(ctx, { cx: mx, cy: my, cz: z + H + 7.5, r: 2.2, fill: `${IOT}-top` });
  out += waves(ctx, [mx, my, z + H + 10], { n: 3, r0: 5, step: 4.2 });
  // A small sensor far to the left, sending to the mast.
  out += device(ctx, { x: c.x - 26, y: c.y + 14, z, w: 9, d: 9, h: 7, material: "yellow", ant: 6, arcs: 2 });
  return out;
}

function freeRtosProp(ctx, c) {
  // A microcontroller chip with a stopwatch standing behind it: an operating system that meets real-time deadlines.
  const z = c.z;
  // The stopwatch, back right.
  const ox = c.x + 6, sy = c.y - 22, r = 13, oz = z + r + 1;
  let out = roundedBox(ctx, { x: ox - 2.5, y: sy - 0.5, z: oz + r - 1, w: 5, d: 4, h: 5, r: 1, material: "metal" });
  out += roundedBox(ctx, { x: ox - 4, y: sy - 0.5, z: oz + r + 4, w: 8, d: 4, h: 2.4, r: 1, material: IOT });
  out += slab(ctx, { y: sy, t: 3.2, material: IOT, pts: ring(ox, oz, r, 0, 360, 30).slice(0, -1), smooth: true });
  let face = `<circle cx="${r}" cy="${r}" r="${r - 2.4}" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.7 })}/>`;
  for (let k = 0; k < 12; k++) {
    const a = k * 30 * DEG, i = k % 3 === 0 ? r - 6 : r - 5, o = r - 3.6;
    face += `<path d="M${f2(r + i * Math.sin(a))} ${f2(r - i * Math.cos(a))}L${f2(r + o * Math.sin(a))} ${f2(r - o * Math.cos(a))}" ${ctx.paint({ stroke: "ink", sw: k % 3 === 0 ? 1 : 0.6 })}/>`;
  }
  face += `<path d="M${r} ${r}V${f2(r - 5)}A5 5 0 0 1 ${f2(r + 5 * Math.sin(100 * DEG))} ${f2(r - 5 * Math.cos(100 * DEG))}Z" ${ctx.paint({ fill: `${IOT}-top`, opacity: 0.6 })}/>`;
  face += `<path d="M${r} ${r}L${f2(r + 7.4 * Math.sin(100 * DEG))} ${f2(r - 7.4 * Math.cos(100 * DEG))}" ${ctx.paint({ stroke: "ink", sw: 1.3 })} stroke-linecap="round"/>` +
    `<circle cx="${r}" cy="${r}" r="1.2" ${ctx.paint({ fill: "charcoal-top" })}/>`;
  out += onFace(ctx, "left", ox - r, sy + 3.2, oz + r, face);
  // The microcontroller in front, left.
  out += chip(ctx, { x: c.x - 24, y: c.y - 2, z, s: 26, board: "blue", die: "charcoal" });
  return out;
}

function sidewalkProp(ctx, c) {
  // Two houses joined by a path of paving tiles, a small tracker tag on the path sending arcs: a shared neighbourhood network.
  const z = c.z;
  // Right house (back) first.
  let out = building(ctx, { x: c.x + 10, y: c.y - 26, z, w: 16, d: 14, h: 11, wall: "stone", roof: "blue" });
  // The path: square tiles from the left house to the right house.
  let tiles = "";
  const from = [-14, 16], to = [14, -10], n = 6;
  for (let k = 0; k < n; k++) {
    const t = (k + 0.5) / n, u = from[0] + (to[0] - from[0]) * t, v = from[1] + (to[1] - from[1]) * t;
    tiles += `<rect x="${f2(u - 3.6)}" y="${f2(v - 3.6)}" width="7.2" height="7.2" rx="0.8" ${ctx.paint({ fill: "metal-top", stroke: "ink", sw: 0.6 })}/>`;
  }
  out += onFace(ctx, "top", c.x, c.y, z, tiles);
  // The tag on the middle of the path: a round puck in the group colour.
  const tx = c.x + 0.5, ty = c.y + 2.5;
  out += cylinder(ctx, { cx: tx, cy: ty, z, r: 4.2, h: 3, material: IOT });
  out += onFace(ctx, "top", tx, ty, z + 3, `<circle cx="0" cy="0" r="1.4" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.5 })}/>`);
  out += waves(ctx, [tx, ty, z + 5], { n: 3, r0: 4, step: 3.2 });
  // Left house (front) last.
  out += building(ctx, { x: c.x - 28, y: c.y + 12, z, w: 16, d: 14, h: 11, wall: "stone", roof: "orange" });
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, prop, propH) => service({ id, group, name, desc, prop, propH });

export const awsIotCore = svc("core", "AWS IoT Core", "Kết nối thiết bị IoT", iotCoreProp, 24);
export const awsIotDeviceManagement = svc("device-management", "AWS IoT Device Management", "Quản lý thiết bị IoT", deviceManagementProp, 28);
export const awsIotDeviceDefender = svc("device-defender", "AWS IoT Device Defender", "Bảo mật thiết bị IoT", deviceDefenderProp, 33);
export const awsIotGreengrass = svc("greengrass", "AWS IoT Greengrass V2", "Edge computing cho IoT", greengrassProp, 36);
export const awsIotSiteWise = svc("sitewise", "AWS IoT SiteWise", "Dữ liệu IoT công nghiệp", siteWiseProp, 30);
export const awsIotTwinMaker = svc("twinmaker", "AWS IoT TwinMaker", "Digital Twin", twinMakerProp, 28);
export const awsIotFleetWise = svc("fleetwise", "AWS IoT FleetWise", "Thu thập dữ liệu phương tiện", fleetWiseProp, 34);
export const awsIotExpressLink = svc("expresslink", "AWS IoT ExpressLink", "Kết nối thiết bị IoT bảo mật", expressLinkProp, 25);
export const awsIotWireless = svc("wireless", "AWS IoT Wireless", "LoRaWAN và mạng không dây", iotWirelessProp, 50);
export const awsFreeRtos = svc("freertos", "FreeRTOS", "Hệ điều hành thời gian thực", freeRtosProp, 33);
export const awsSidewalk = svc("sidewalk", "Amazon Sidewalk", "Mạng kết nối thiết bị IoT", sidewalkProp, 20);

/** Group 18, catalog order. */
export const IOT_SERVICES = Object.freeze([
  awsIotCore, awsIotDeviceManagement, awsIotDeviceDefender, awsIotGreengrass,
  awsIotSiteWise, awsIotTwinMaker, awsIotFleetWise, awsIotExpressLink,
  awsIotWireless, awsFreeRtos, awsSidewalk,
]);
