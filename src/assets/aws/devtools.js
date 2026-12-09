/**
 * Group 14 · Developer Tools & DevOps – Công cụ phát triển (27 items).
 *
 * Built after the Compute template (`compute.js`):
 *   1. one `service()` per catalog item, each with its own prop drawing
 *   2. `reference()` for a service drawn in an earlier group (none here: no
 *      item of this group is listed in groups 1–13)
 *   3. the group list `DEVTOOLS_SERVICES`, in catalog order
 * Motifs: a branch graph (dots on lines) is source code in Git; a code window
 * with coloured lines is code; the "</>" sign is code as a building block; a
 * dark screen with a ">" prompt is a terminal; an open toolbox in the group
 * colour is a toolkit for an editor; a cloud of balls is the AWS cloud.
 * Props draw around c = the centre of the footprint; keep them inside ±28.
 */

import { roundedBox, cylinder, sphere, onFace } from "../../core/shapes.js";
import { service } from "./service.js";
import { server, slab, crate, ghostBox } from "./props.js";

const group = "developer-tools";
const DEG = Math.PI / 180;
const f2 = (n) => n.toFixed(2);
/** The group colour, used for highlights, the toolbox and code marks. */
const DT = "aws-developer-tools";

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

/** A full circle without the repeated closing point. */
const circle = (cx, cy, r, n = 24) => ring(cx, cy, r, 0, 360, n).slice(0, -1);

/** Rotates [x, z] points around (ox, oz) by `a` degrees. */
const turn = (pts, ox, oz, a) => pts.map(([x, z]) => {
  const c = Math.cos(a * DEG), s = Math.sin(a * DEG), dx = x - ox, dz = z - oz;
  return [ox + dx * c - dz * s, oz + dx * s + dz * c];
});

/** An upright panel in the x–z plane; `draw(w, h)` fills its front face. */
function panel(ctx, { x, y, z, w, h, t = 1.6, material = "paperwhite", draw }) {
  let out = slab(ctx, { y, t, material, pts: [[x, z], [x + w, z], [x + w, z + h], [x, z + h]] });
  if (draw) out += onFace(ctx, "left", x, y + t, z + h, draw(w, h));
  return out;
}

/** A low foot under an upright panel, centred on (x .. x + w, y). */
function foot(ctx, { x, y, w, z, material = "charcoal" }) {
  return roundedBox(ctx, { x, y: y - 2.5, z, w, d: 6, h: 3, r: 1, material });
}

/** Code lines with indents and a few colours, starting at local (u, v). */
function codeLines(ctx, u, v, w, n, { gap = 3.6, light = false } = {}) {
  const indent = [0, 3, 6, 6, 3, 0, 3];
  const cols = light
    ? [`${DT}-top`, "blue-top", "paperwhite-top", "green-top", "paperwhite-top"]
    : [`${DT}-left`, "blue-left", "ink", "green-left", "ink"];
  let f = "";
  for (let k = 0; k < n; k++) {
    const i = indent[k % indent.length], len = Math.max(4, w - i - ((k * 5) % 9));
    f += `<path d="M${f2(u + i)} ${f2(v + k * gap)}h${f2(len)}" ${ctx.paint({ stroke: cols[k % cols.length], sw: 1.1, opacity: light ? 0.9 : 0.75 })}/>`;
  }
  return f;
}

/** A window header bar with three dots. */
function header(ctx, W, fill = "stone-top", h = 5) {
  let f = `<rect x="0" y="0" width="${W}" height="${h}" ${ctx.paint({ fill, stroke: "ink", sw: 0.6 })}/>`;
  ["red-top", "yellow-top", "green-top"].forEach((m, k) => {
    f += `<circle cx="${f2(2.5 + k * 3)}" cy="${f2(h / 2)}" r="1" ${ctx.paint({ fill: m, stroke: "ink", sw: 0.4 })}/>`;
  });
  return f;
}

/** The "</>" code sign at local (u, v), half-height s. */
function codeSign(ctx, u, v, s = 3, color = "ink", sw = 1.4) {
  return `<path d="M${f2(u - s * 0.7)} ${f2(v - s)}L${f2(u - s * 1.7)} ${f2(v)}L${f2(u - s * 0.7)} ${f2(v + s)}` +
    `M${f2(u + s * 0.7)} ${f2(v - s)}L${f2(u + s * 1.7)} ${f2(v)}L${f2(u + s * 0.7)} ${f2(v + s)}` +
    `M${f2(u + s * 0.35)} ${f2(v - s * 1.1)}L${f2(u - s * 0.35)} ${f2(v + s * 1.1)}" ${ctx.paint({ stroke: color, sw })}/>`;
}

/** A terminal prompt "> _" at local (u, v), size s. */
function prompt(ctx, u, v, s = 1, color = "green-top") {
  return `<path d="M${f2(u)} ${f2(v - 2.4 * s)}L${f2(u + 2.6 * s)} ${f2(v)}L${f2(u)} ${f2(v + 2.4 * s)}M${f2(u + 4 * s)} ${f2(v + 2.6 * s)}h${f2(4 * s)}" ${ctx.paint({ stroke: color, sw: 1.4 * s })}/>`;
}

/** A Git branch graph at local (u, v): a main line, a branch that leaves and merges back. */
function gitGraph(ctx, u, v, w, { line = "ink", main = "paperwhite-top", branch = "blue-top" } = {}) {
  const a = u + w * 0.2, b = u + w * 0.8, top = v - w * 0.24;
  let f = `<path d="M${f2(u)} ${f2(v)}H${f2(u + w)}" ${ctx.paint({ stroke: line, sw: 1.4 })}/>`;
  f += `<path d="M${f2(a)} ${f2(v)}Q${f2(a + 2)} ${f2(top)} ${f2(a + w * 0.18)} ${f2(top)}H${f2(b - w * 0.18)}Q${f2(b - 2)} ${f2(top)} ${f2(b)} ${f2(v)}" ${ctx.paint({ stroke: line, sw: 1.4 })}/>`;
  for (const p of [u, a, u + w / 2, b, u + w]) f += `<circle cx="${f2(p)}" cy="${f2(v)}" r="1.8" ${ctx.paint({ fill: main, stroke: "ink", sw: 0.6 })}/>`;
  for (const p of [a + w * 0.18, b - w * 0.18]) f += `<circle cx="${f2(p)}" cy="${f2(top)}" r="1.8" ${ctx.paint({ fill: branch, stroke: "ink", sw: 0.6 })}/>`;
  return f;
}

/** A check mark at local (u, v), size s. */
const tick = (ctx, u, v, s = 1, color = "green-left", sw = 1.6) =>
  `<path d="M${f2(u - 3 * s)} ${f2(v)}L${f2(u - s)} ${f2(v + 2.4 * s)}L${f2(u + 3.2 * s)} ${f2(v - 2.6 * s)}" ${ctx.paint({ stroke: color, sw })}/>`;

/** A straight line between two world points, drawn in screen space. */
function line3(ctx, a, b, { color = "ink", sw = 1.4, dash, opacity } = {}) {
  const p = ctx.P(...a), q = ctx.P(...b);
  return `<path d="M${f2(p[0])} ${f2(p[1])}L${f2(q[0])} ${f2(q[1])}" ${ctx.paint({ stroke: color, sw, dash, opacity })}/>`;
}

/** A cable or pipe between two world points: dark outline, coloured core. */
function cable(ctx, a, b, core = "charcoal-top", w = 1.6) {
  return line3(ctx, a, b, { sw: w + 1.4 }) + line3(ctx, a, b, { color: core, sw: w });
}

/** A small cloud of balls centred on (x, y, z), s its size. Back balls first. */
function cloud(ctx, x, y, z, s = 1, fill = "paperwhite-top") {
  const balls = [[-6, 0, 0, 4.2], [6, 0, 0, 4.2], [-2, 0, 2.8, 5.4], [3, 0, 3.6, 4.6], [0, 2, -0.5, 4.8]];
  return balls.map(([dx, dy, dz, r]) => sphere(ctx, { cx: x + dx * s, cy: y + dy * s, cz: z + dz * s, r: r * s, fill, shine: false })).join("");
}

/** A four-point star in the x–z plane, (ox, oz) its centre. */
function star4(ctx, { ox, y, oz, R, material = "yellow" }) {
  const pts = [];
  for (let k = 0; k < 8; k++) {
    const a = 90 + k * 45, r = k % 2 === 0 ? R : R * 0.32;
    pts.push([ox + r * Math.cos(a * DEG), oz + r * Math.sin(a * DEG)]);
  }
  return slab(ctx, { y, t: 1.6, material, pts });
}

/** A dashed ring on the ground: the serverless mark. */
const floatRing = (ctx, cx, cy, z, r = 16) =>
  onFace(ctx, "top", cx, cy, z, `<path d="M${r} 0A${r} ${r} 0 1 1 ${-r} 0A${r} ${r} 0 1 1 ${r} 0" ${ctx.paint({ stroke: "ink", sw: 1.4, dash: "3 2.5", opacity: 0.7 })}/>`);

/** An open toolbox in the group colour, a handle arching over it. */
function toolbox(ctx, { x, y, z, w = 22, d = 12, h = 9 }) {
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 1.6, material: DT });
  // Tools sticking out: a screwdriver and a wrench, seen from above.
  out += roundedBox(ctx, { x: x + 3, y: y + 2.5, z: z + h, w: 2.4, d: 2.4, h: 6, r: 1, material: "red" });
  out += roundedBox(ctx, { x: x + w - 7, y: y + 3, z: z + h, w: 3, d: 2.4, h: 4, r: 1, material: "metal" });
  // The handle arch at mid depth.
  const ym = y + d / 2 - 1, xm = x + w / 2;
  const outer = ring(xm, z + h, 6.5, 0, 180, 14), inner = ring(xm, z + h, 4.6, 180, 0, 14);
  out += slab(ctx, { y: ym, t: 2, material: "charcoal", pts: [...outer, ...inner] });
  out += onFace(ctx, "left", x, y + d, z + h, `<rect x="2" y="2.4" width="${w - 4}" height="2" rx="1" ${ctx.paint({ fill: `${DT}-right`, stroke: "ink", sw: 0.5 })}/>` +
    `<rect x="${w / 2 - 2}" y="1.4" width="4" height="3.2" rx="0.6" ${ctx.paint({ fill: "metal-top", stroke: "ink", sw: 0.5 })}/>`);
  return out;
}

/** An editor window behind and a toolbox in front: an AWS toolkit inside an editor. */
function toolkit(ctx, c, { material = "paperwhite", draw }) {
  const z = c.z, x = c.x - 22, y = c.y - 14;
  let out = foot(ctx, { x: x + 8, y: y + 0.8, w: 22, z });
  out += panel(ctx, { x, y, z: z + 3, w: 38, h: 30, material, draw });
  out += toolbox(ctx, { x: c.x - 4, y: c.y + 6, z });
  return out;
}

/* ---------- props ---------- */

function codeCommitProp(ctx, c) {
  // A strong box in the group colour with a branch graph on its front: a private Git repository.
  const z = c.z, x = c.x - 18, y = c.y - 12, w = 36, d = 22, h = 20;
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 2, material: DT });
  out += onFace(ctx, "left", x, y + d, z + h,
    `<rect x="2.5" y="2.5" width="${w - 5}" height="${h - 5}" rx="1.4" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.7 })}/>` +
    gitGraph(ctx, 6, 13, w - 12));
  let side = "";
  for (const v of [6, 10, 14]) side += `<path d="M5 ${v}h${d - 10}" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.35 })}/>`;
  out += onFace(ctx, "right", x + w, y + d, z + h, side);
  out += onFace(ctx, "top", x, y, z + h, `<path d="M3 ${d / 2}h${w - 6}" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.4 })}/>`);
  return out;
}

function codeBuildProp(ctx, c) {
  // Two finished blocks on a work tray, a dashed block still to come on top, and a hammer: building the software.
  const z = c.z;
  let out = roundedBox(ctx, { x: c.x - 22, y: c.y - 14, z, w: 42, d: 26, h: 3, r: 2, material: "stone" });
  out += roundedBox(ctx, { x: c.x - 14, y: c.y - 10, z: z + 3, w: 12, d: 12, h: 12, r: 1.4, material: DT });
  out += roundedBox(ctx, { x: c.x, y: c.y - 10, z: z + 3, w: 12, d: 12, h: 12, r: 1.4, material: "blue" });
  out += ghostBox(ctx, { x: c.x - 7, y: c.y - 10, z: z + 15, w: 12, d: 12, h: 12, material: "green" });
  // The hammer leaning on the front of the tray.
  const ox = c.x - 12, oz = z + 3, hy = c.y + 6;
  out += slab(ctx, { y: hy, t: 2.4, material: "yellow", pts: turn([[ox - 1.4, oz], [ox + 1.4, oz], [ox + 1.4, oz + 17], [ox - 1.4, oz + 17]], ox, oz, -28) });
  out += slab(ctx, { y: hy - 0.6, t: 3.6, material: "charcoal", pts: turn([[ox - 6, oz + 16], [ox + 6, oz + 16], [ox + 6, oz + 21], [ox - 6, oz + 21]], ox, oz, -28) });
  return out;
}

function codeDeployProp(ctx, c) {
  // A package on the left jumps along a dashed arc to two servers on the right: the release lands on every machine.
  const z = c.z;
  let out = server(ctx, { x: c.x + 4, y: c.y - 26, z, w: 12, d: 12, h: 22, bays: 3 });
  out += server(ctx, { x: c.x + 14, y: c.y - 12, z, w: 12, d: 12, h: 22, bays: 3 });
  out += crate(ctx, { x: c.x - 26, y: c.y + 6, z, s: 14, material: DT });
  const [ax, ay] = ctx.P(c.x - 19, c.y + 13, z + 16), [bx, by] = ctx.P(c.x + 10, c.y - 14, z + 26);
  const mx = (ax + bx) / 2, my = Math.min(ay, by) - 16;
  out += `<path d="M${f2(ax)} ${f2(ay)}Q${f2(mx)} ${f2(my)} ${f2(bx - 2)} ${f2(by - 2)}" ${ctx.paint({ stroke: `${DT}-left`, sw: 1.8, dash: "3 2.4" })}/>`;
  out += `<path d="M${f2(bx - 8)} ${f2(by - 6)}L${f2(bx)} ${f2(by)}L${f2(bx - 9)} ${f2(by + 1)}Z" ${ctx.paint({ fill: `${DT}-top`, stroke: "ink", sw: 0.7 })}/>`;
  return out;
}

function codePipelineProp(ctx, c) {
  // Three stage blocks joined by a pipe, left to right: source, build, deploy, each with its own mark.
  const z = c.z, s = 12;
  const at = (i) => [c.x - 24 + i * 16, c.y + 10 - i * 16];
  const mid = (i) => { const [x, y] = at(i); return [x + s / 2, y + s / 2, z + 6]; };
  let out = "";
  for (let i = 0; i < 2; i++) out += cable(ctx, mid(i), mid(i + 1), `${DT}-top`, 3.4);
  const mats = ["blue", "yellow", "green"];
  for (let i = 0; i < 3; i++) {
    const [x, y] = at(i);
    out += roundedBox(ctx, { x, y, z, w: s, d: s, h: 11, r: 1.8, material: mats[i] });
    let mark;
    if (i === 0) mark = gitGraph(ctx, 2.5, 7.5, 7, { main: "paperwhite-top", branch: `${DT}-top` });
    else if (i === 1) mark = codeSign(ctx, s / 2, s / 2, 2.2, "ink", 1.2);
    else mark = tick(ctx, s / 2, s / 2, 0.9, "ink", 1.4);
    out += onFace(ctx, "top", x, y, z + 11, mark);
  }
  // A small flow arrow on each pipe.
  for (let i = 0; i < 2; i++) {
    const a = mid(i), b = mid(i + 1), p = ctx.P(...a.map((v, k) => (v + b[k]) / 2));
    out += `<path d="M${f2(p[0] - 2)} ${f2(p[1] - 3.4)}L${f2(p[0] + 2.6)} ${f2(p[1] - 0.6)}L${f2(p[0] - 2.6)} ${f2(p[1] + 0.8)}Z" ${ctx.paint({ fill: "ink" })}/>`;
  }
  return out;
}

function codeArtifactProp(ctx, c) {
  // A two-tier rack of packages in different colours: shared software packages kept on shelves.
  const z = c.z, x0 = c.x - 20, y0 = c.y - 10, W = 40, D = 18;
  const post = (x, y) => roundedBox(ctx, { x, y, z, w: 2.4, d: 2.4, h: 31, r: 0.8, material: "charcoal" });
  let out = roundedBox(ctx, { x: x0, y: y0, z, w: W, d: D, h: 2, r: 1, material: "metal" });
  out += post(x0, y0) + post(x0 + W - 2.4, y0);
  out += crate(ctx, { x: x0 + 3, y: y0 + 4, z: z + 2, s: 11, material: DT });
  out += crate(ctx, { x: x0 + 16, y: y0 + 5, z: z + 2, s: 10, material: "blue" });
  out += crate(ctx, { x: x0 + 28, y: y0 + 4, z: z + 2, s: 9, material: "yellow" });
  out += roundedBox(ctx, { x: x0, y: y0, z: z + 15, w: W, d: D, h: 1.8, r: 1, material: "metal" });
  out += crate(ctx, { x: x0 + 5, y: y0 + 5, z: z + 16.8, s: 10, material: "green" });
  out += crate(ctx, { x: x0 + 19, y: y0 + 4, z: z + 16.8, s: 11, material: DT });
  out += roundedBox(ctx, { x: x0, y: y0, z: z + 31, w: W, d: D, h: 1.8, r: 1, material: "metal" });
  out += post(x0, y0 + D - 2.4) + post(x0 + W - 2.4, y0 + D - 2.4);
  return out;
}

function codeConnectionsProp(ctx, c) {
  // A code box on the left and a server on the right, the cable between them joined by a plug and a socket.
  const z = c.z;
  let out = server(ctx, { x: c.x + 10, y: c.y - 26, z, w: 14, d: 14, h: 22, bays: 3 });
  const a = [c.x - 12, c.y + 11, z + 7], b = [c.x + 12, c.y - 12, z + 7];
  const at = (t) => a.map((v, i) => v + (b[i] - v) * t);
  out += cable(ctx, a, at(0.38), "charcoal-top", 2) + cable(ctx, at(0.62), b, "charcoal-top", 2);
  // Socket (right half) then plug with its prongs (left half).
  const [sx, sy, sz] = at(0.56), [px, py, pz] = at(0.4);
  out += roundedBox(ctx, { x: sx - 3, y: sy - 3, z: sz - 4, w: 7, d: 7, h: 8, r: 1.4, material: "metal" });
  out += line3(ctx, [px + 2, py - 1, pz + 1.4], [sx - 1, sy - 4, sz + 1.4], { sw: 1.4 });
  out += line3(ctx, [px + 2, py - 1, pz - 1.6], [sx - 1, sy - 4, sz - 1.6], { sw: 1.4 });
  out += roundedBox(ctx, { x: px - 4, y: py - 3, z: pz - 4, w: 7, d: 7, h: 8, r: 1.4, material: DT });
  // The code box: a repository with a branch graph.
  const x = c.x - 26, y = c.y + 4, s = 14;
  out += roundedBox(ctx, { x, y, z, w: s, d: s, h: 16, r: 1.6, material: "charcoal" });
  out += onFace(ctx, "left", x, y + s, z + 16, gitGraph(ctx, 2, 10, s - 4, { line: "paperwhite-top", main: `${DT}-top`, branch: "blue-top" }));
  return out;
}

function codeStarNotificationsProp(ctx, c) {
  // A bell in the group colour with a red dot and ring waves: news about builds and pull requests.
  const z = c.z, ox = c.x, oz = z + 3, y = c.y - 4;
  let out = roundedBox(ctx, { x: c.x - 14, y: c.y - 8, z, w: 28, d: 12, h: 3, r: 2, material: "charcoal" });
  const pts = [[ox - 12, oz], [ox + 12, oz], [ox + 9, oz + 4], ...ring(ox, oz + 13, 9, 0, 180, 16), [ox - 9, oz + 4]];
  out += slab(ctx, { y, t: 5, material: DT, smooth: true, pts });
  out += slab(ctx, { y: y + 1.5, t: 2, material: "charcoal", smooth: true, pts: circle(ox, oz + 23.5, 2.2, 14) });
  out += sphere(ctx, { cx: ox, cy: y + 6, cz: oz - 0.5, r: 2.6, fill: "yellow-top", shine: false });
  // A band across the bell and the waves on each side.
  out += onFace(ctx, "left", ox - 10, y + 5, oz + 8, `<path d="M1 0h18" ${ctx.paint({ stroke: `${DT}-right`, sw: 1.6 })}/>`);
  const [sx, sy] = ctx.P(ox, y + 5, oz + 12);
  let waves = "";
  for (const s of [-1, 1]) {
    for (const r of [17, 22]) waves += `<path d="M${f2(sx + s * r)} ${f2(sy - 7)}Q${f2(sx + s * (r + 3))} ${f2(sy)} ${f2(sx + s * r)} ${f2(sy + 7)}" ${ctx.paint({ stroke: `${DT}-left`, sw: 1.6 })}/>`;
  }
  out += waves;
  const [rx, ry] = ctx.P(ox + 7, y + 5, oz + 20);
  out += `<circle cx="${f2(rx)}" cy="${f2(ry)}" r="4" ${ctx.paint({ fill: "red-top", stroke: "ink", sw: 0.8 })}/>`;
  return out;
}

function codeCatalystProp(ctx, c) {
  // A round platform with a code window, a package and a rocket: one place to plan, code, build and ship.
  const z = c.z;
  let out = cylinder(ctx, { cx: c.x, cy: c.y, z, r: 24, h: 3, material: "stone" });
  out += onFace(ctx, "top", c.x, c.y, z + 3, `<circle r="20" ${ctx.paint({ stroke: `${DT}-left`, sw: 1.4, dash: "3 2.5" })}/>`);
  const px = c.x - 18, py = c.y - 14;
  out += foot(ctx, { x: px + 6, y: py + 0.8, w: 14, z: z + 3 });
  out += panel(ctx, { x: px, y: py, z: z + 6, w: 26, h: 20, draw: (W) => header(ctx, W, `${DT}-top`, 4) + codeLines(ctx, 3, 8, W - 7, 4, { gap: 3.2 }) });
  out += crate(ctx, { x: c.x - 18, y: c.y + 4, z: z + 3, s: 10, material: "blue" });
  // The rocket: fins, body, window.
  const ox = c.x + 12, oz = z + 3, ry = c.y + 2;
  out += slab(ctx, { y: ry + 0.5, t: 2, material: "red", pts: [[ox - 9, oz], [ox + 9, oz], [ox + 5, oz + 8], [ox - 5, oz + 8]] });
  const body = [[ox - 5, oz + 2], [ox + 5, oz + 2], [ox + 5, oz + 18], [ox + 3.5, oz + 23], [ox, oz + 27], [ox - 3.5, oz + 23], [ox - 5, oz + 18]];
  out += slab(ctx, { y: ry, t: 3, material: "paperwhite", pts: body });
  out += onFace(ctx, "left", ox - 5, ry + 3, oz + 27,
    `<circle cx="5" cy="11" r="2.6" ${ctx.paint({ fill: "blue-top", stroke: "ink", sw: 0.7 })}/>` +
    `<path d="M0 17h10" ${ctx.paint({ stroke: `${DT}-left`, sw: 1.8 })}/>`);
  return out;
}

function codeGuruProfilerProp(ctx, c) {
  // A window with a flame chart of stacked bars and a stopwatch in front: where the code spends its time.
  const z = c.z, x = c.x - 22, y = c.y - 10;
  let out = foot(ctx, { x: x + 8, y: y + 0.8, w: 22, z });
  out += panel(ctx, {
    x, y, z: z + 3, w: 38, h: 28,
    draw: (W, H) => {
      let f = header(ctx, W);
      const rows = [[2, W - 4, "orange-top"], [2, 20, "yellow-top"], [23, 12, DT + "-top"], [4, 10, "red-top"], [24, 6, "yellow-top"], [6, 5, "orange-top"]];
      const lv = [0, 1, 1, 2, 2, 3];
      rows.forEach(([u, w, m], k) => {
        f += `<rect x="${u}" y="${f2(H - 6 - lv[k] * 4.4)}" width="${w}" height="3.8" rx="0.6" ${ctx.paint({ fill: m, stroke: "ink", sw: 0.5 })}/>`;
      });
      return f;
    },
  });
  // The stopwatch: button, case, face and hand.
  const ox = c.x + 14, oz = z + 9, R = 8, sy = c.y + 8;
  out += roundedBox(ctx, { x: ox - 9, y: sy - 3, z, w: 18, d: 6, h: 1.8, r: 1, material: "charcoal" });
  out += roundedBox(ctx, { x: ox - 1.6, y: sy, z: oz + R - 1, w: 3.2, d: 3, h: 4, r: 0.8, material: "charcoal" });
  out += slab(ctx, { y: sy, t: 3, material: "metal", smooth: true, pts: circle(ox, oz, R, 28) });
  out += onFace(ctx, "left", ox - R, sy + 3, oz + R,
    `<circle cx="${R}" cy="${R}" r="${R - 1.8}" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.6 })}/>` +
    `<path d="M${R} ${R}L${R + 3.6} ${R - 3}" ${ctx.paint({ stroke: "red-left", sw: 1.4 })}/>` +
    `<path d="M${R} ${R}V${R - 5}" ${ctx.paint({ stroke: "ink", sw: 1.2 })}/>`);
  return out;
}

function codeGuruReviewerProp(ctx, c) {
  // A code sheet with ticks and one red cross beside its lines, and a red pen leaning on it: a review of each change.
  const z = c.z, x = c.x - 20, y = c.y - 8;
  let out = foot(ctx, { x: x + 7, y: y + 0.8, w: 20, z });
  out += panel(ctx, {
    x, y, z: z + 3, w: 34, h: 32,
    draw: (W) => {
      let f = header(ctx, W);
      for (let k = 0; k < 5; k++) {
        const v = 10 + k * 4.8;
        f += k === 3
          ? `<rect x="2" y="${f2(v - 2.2)}" width="${W - 4}" height="4.4" ${ctx.paint({ fill: "red-top", opacity: 0.35 })}/>` +
            `<path d="M3.2 ${f2(v - 1.6)}l3 3m0 -3l-3 3" ${ctx.paint({ stroke: "red-left", sw: 1.2 })}/>`
          : tick(ctx, 4.6, v - 0.4, 0.5, "green-left", 1.1);
        f += `<path d="M9 ${f2(v)}h${f2(W - 14 - (k % 3) * 4)}" ${ctx.paint({ stroke: k % 2 ? "blue-left" : "ink", sw: 1.1, opacity: 0.75 })}/>`;
      }
      return f;
    },
  });
  // The pen, tip down, leaning to the right.
  const ox = c.x + 10, oz = z, py = c.y + 8;
  const pen = [[ox - 1.8, oz + 4], [ox, oz], [ox + 1.8, oz + 4], [ox + 1.8, oz + 30], [ox - 1.8, oz + 30]];
  out += slab(ctx, { y: py, t: 3.2, material: "red", pts: turn(pen, ox, oz, 18) });
  out += slab(ctx, { y: py - 0.2, t: 3.6, material: "charcoal", pts: turn([[ox - 2, oz + 26], [ox + 2, oz + 26], [ox + 2, oz + 30], [ox - 2, oz + 30]], ox, oz, 18) });
  return out;
}

function codeGuruSecurityProp(ctx, c) {
  // A code window behind a shield in the group colour, a crossed-out bug on the shield: security flaws found in code.
  const z = c.z, x = c.x - 16, y = c.y - 16;
  let out = foot(ctx, { x: x + 8, y: y + 0.8, w: 22, z });
  out += panel(ctx, { x, y, z: z + 3, w: 38, h: 30, draw: (W) => header(ctx, W) + codeLines(ctx, 3, 10, W - 6, 5, { gap: 4 }) });
  // The shield.
  const ox = c.x - 8, oz = z, sy = c.y + 8;
  const shield = [[ox, oz], [ox + 8, oz + 5], [ox + 12, oz + 13], [ox + 12, oz + 26], [ox, oz + 30], [ox - 12, oz + 26], [ox - 12, oz + 13], [ox - 8, oz + 5]];
  out += slab(ctx, { y: sy, t: 3.6, material: DT, pts: shield });
  let bug = `<ellipse cx="12" cy="15" rx="4.2" ry="5.6" ${ctx.paint({ fill: "charcoal-top", stroke: "ink", sw: 0.7 })}/>`;
  bug += `<circle cx="12" cy="8.6" r="2.4" ${ctx.paint({ fill: "charcoal-top", stroke: "ink", sw: 0.7 })}/>`;
  for (const v of [12, 15, 18]) bug += `<path d="M7.8 ${v}h-3M16.2 ${v}h3" ${ctx.paint({ stroke: "ink", sw: 1 })}/>`;
  bug += `<path d="M4 23L20 6" ${ctx.paint({ stroke: "red-left", sw: 2.2 })}/>`;
  out += onFace(ctx, "left", ox - 12, sy + 3.6, oz + 30, bug);
  return out;
}

function cloud9Prop(ctx, c) {
  // A laptop with code on its screen and a cloud above: an editor that runs in the cloud.
  const z = c.z, x = c.x - 18, y = c.y - 6, w = 34, d = 20;
  let out = cloud(ctx, c.x + 6, c.y - 20, z + 30, 1.1);
  out += roundedBox(ctx, { x, y, z, w, d, h: 2.6, r: 1.6, material: "metal" });
  let keys = "";
  for (let r = 0; r < 3; r++) for (let k = 0; k < 8; k++) keys += `<rect x="${f2(3 + k * 3.6)}" y="${f2(3 + r * 3.4)}" width="2.8" height="2.6" rx="0.5" ${ctx.paint({ fill: "stone-top", stroke: "ink", sw: 0.4 })}/>`;
  keys += `<rect x="${w / 2 - 5}" y="${d - 6}" width="10" height="4" rx="0.8" ${ctx.paint({ fill: "stone-top", stroke: "ink", sw: 0.4 })}/>`;
  out += onFace(ctx, "top", x, y, z + 2.6, keys);
  out += panel(ctx, {
    x, y: y - 1.2, z: z + 2.6, w, h: 22, material: "charcoal",
    draw: (W, H) => `<rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="1" ${ctx.paint({ fill: "panel-left" })}/>` +
      `<rect x="2" y="2" width="7" height="${H - 4}" ${ctx.paint({ fill: "panel-right" })}/>` +
      codeLines(ctx, 11, 6, W - 16, 4, { gap: 3.6, light: true }),
  });
  return out;
}

function cloudShellProp(ctx, c) {
  // A browser window whose page is a dark terminal with a prompt, a small cloud at its corner: a shell in the browser.
  const z = c.z, x = c.x - 22, y = c.y - 6;
  let out = foot(ctx, { x: x + 9, y: y + 0.8, w: 22, z });
  out += panel(ctx, {
    x, y, z: z + 3, w: 40, h: 30,
    draw: (W, H) => header(ctx, W, "stone-top", 6) +
      `<rect x="12" y="1.4" width="${W - 15}" height="3.2" rx="1.4" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.5 })}/>` +
      `<rect x="1.6" y="7.4" width="${W - 3.2}" height="${H - 9}" ${ctx.paint({ fill: "charcoal-left", stroke: "ink", sw: 0.5 })}/>` +
      prompt(ctx, 4, 13, 0.8) +
      `<path d="M4 19h16M4 23h22" ${ctx.paint({ stroke: "paperwhite-top", sw: 1, opacity: 0.6 })}/>` +
      prompt(ctx, 4, 27, 0.6, `${DT}-top`),
  });
  out += cloud(ctx, c.x + 15, c.y - 2, z + 33, 0.8, "blue-top");
  return out;
}

function cloudControlApiProp(ctx, c) {
  // A console with one control stick, dashed lines to three different resources: one API to manage every kind.
  const z = c.z;
  const srv = [c.x - 26, c.y - 10, 10, 10];
  const db = [c.x - 6, c.y - 20];
  const box = [c.x + 12, c.y - 22];
  const cz = [c.x, c.y + 11, z + 6];
  let out = "";
  for (const t of [[srv[0] + 5, srv[1] + 5, z + 8], [db[0], db[1], z + 7], [box[0] + 5.5, box[1] + 5.5, z + 6]]) {
    out += line3(ctx, cz, t, { color: `${DT}-left`, sw: 1.4, dash: "2.6 2" });
  }
  out += server(ctx, { x: srv[0], y: srv[1], z, w: srv[2], d: srv[3], h: 16, bays: 2 });
  out += cylinder(ctx, { cx: db[0], cy: db[1], z, r: 6, h: 6, material: "blue" });
  out += cylinder(ctx, { cx: db[0], cy: db[1], z: z + 6.6, r: 6, h: 6, material: "blue" });
  out += crate(ctx, { x: box[0], y: box[1], z, s: 11, material: "yellow" });
  // The console.
  const x = c.x - 12, y = c.y + 4;
  out += roundedBox(ctx, { x, y, z, w: 24, d: 14, h: 6, r: 2, material: "charcoal" });
  out += onFace(ctx, "top", x, y, z + 6,
    `<circle cx="17" cy="4" r="1.6" ${ctx.paint({ fill: "green-top", stroke: "ink", sw: 0.4 })}/>` +
    `<circle cx="20.4" cy="4" r="1.6" ${ctx.paint({ fill: "red-top", stroke: "ink", sw: 0.4 })}/>`);
  out += cylinder(ctx, { cx: x + 8, cy: y + 7, z: z + 6, r: 4, h: 1.4, material: "metal" });
  out += cylinder(ctx, { cx: x + 8, cy: y + 7, z: z + 7.4, r: 1, h: 10, material: "metal" });
  out += sphere(ctx, { cx: x + 8, cy: y + 7, cz: z + 19, r: 3.2, fill: `${DT}-top` });
  return out;
}

function cdkProp(ctx, c) {
  // Toy blocks stacked like a small building, the front one carrying the "</>" sign: infrastructure written as code.
  const z = c.z, s = 15;
  let out = roundedBox(ctx, { x: c.x - 16, y: c.y - 16, z, w: s, d: s, h: s, r: 2, material: "blue" });
  out += roundedBox(ctx, { x: c.x + 1, y: c.y - 16, z, w: s, d: s, h: s, r: 2, material: "green" });
  out += roundedBox(ctx, { x: c.x - 8, y: c.y - 16, z: z + s, w: s, d: s, h: s, r: 2, material: "yellow" });
  const fx = c.x - 10, fy = c.y + 1;
  out += roundedBox(ctx, { x: fx, y: fy, z, w: s, d: s, h: s, r: 2, material: DT });
  out += onFace(ctx, "left", fx, fy + s, z + s, codeSign(ctx, s / 2, s / 2, 3, "ink", 1.6));
  out += onFace(ctx, "right", fx + s, fy + s, z + s, codeSign(ctx, s / 2, s / 2, 2.4, `${DT}-left`, 1.2));
  return out;
}

function samProp(ctx, c) {
  // A blueprint sheet on the ground and a lightning bolt floating over a dashed ring: a template for serverless apps.
  const z = c.z, x = c.x - 24, y = c.y - 4, w = 26, d = 22;
  let out = roundedBox(ctx, { x, y, z, w, d, h: 1.6, r: 1, material: "blue" });
  let grid = "";
  for (let k = 1; k < 5; k++) grid += `<path d="M${k * 5.2} 1V${d - 1}M1 ${k * 4.4}H${w - 1}" ${ctx.paint({ stroke: "paperwhite-top", sw: 0.5, opacity: 0.7 })}/>`;
  grid += `<rect x="4" y="4" width="8" height="6" ${ctx.paint({ stroke: "paperwhite-top", sw: 1 })}/><rect x="15" y="12" width="7" height="6" ${ctx.paint({ stroke: "paperwhite-top", sw: 1 })}/>`;
  grid += `<path d="M12 7H18V12" ${ctx.paint({ stroke: "paperwhite-top", sw: 1 })}/>`;
  out += onFace(ctx, "top", x, y, z + 1.6, grid);
  const ox = c.x + 12, oy = c.y - 10;
  out += floatRing(ctx, ox, oy, z, 12);
  const oz = z + 8;
  const bolt = [[ox + 2, oz + 26], [ox - 6, oz + 11], [ox - 0.5, oz + 11], [ox - 3, oz], [ox + 7, oz + 15], [ox + 1.5, oz + 15], [ox + 5, oz + 26]];
  out += slab(ctx, { y: oy, t: 3, material: DT, pts: bolt });
  return out;
}

function infrastructureComposerProp(ctx, c) {
  // A drawing board on a stand with boxes joined by lines, and a pointer arrow dragging one: designing by drawing.
  const z = c.z, x = c.x - 20, y = c.y - 10;
  let out = roundedBox(ctx, { x: x + 5, y: y - 1, z, w: 2.4, d: 4, h: 6, r: 0.8, material: "charcoal" });
  out += roundedBox(ctx, { x: x + 30, y: y - 1, z, w: 2.4, d: 4, h: 6, r: 0.8, material: "charcoal" });
  out += panel(ctx, {
    x, y, z: z + 6, w: 38, h: 28, material: "stone",
    draw: (W, H) => {
      let f = `<rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="1" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.6 })}/>`;
      f += `<path d="M11 9H24M11 9V19H28M24 9V12" ${ctx.paint({ stroke: "ink", sw: 1, opacity: 0.7 })}/>`;
      f += `<rect x="5" y="5" width="9" height="7" rx="1" ${ctx.paint({ fill: "blue-top", stroke: "ink", sw: 0.6 })}/>`;
      f += `<rect x="21" y="6" width="9" height="7" rx="1" ${ctx.paint({ fill: "green-top", stroke: "ink", sw: 0.6 })}/>`;
      f += `<rect x="7" y="16" width="9" height="7" rx="1" ${ctx.paint({ fill: "yellow-top", stroke: "ink", sw: 0.6 })}/>`;
      f += `<rect x="24" y="16" width="9" height="7" rx="1" ${ctx.paint({ fill: `${DT}-top`, stroke: "ink", sw: 0.6, dash: "2 1.4" })}/>`;
      return f;
    },
  });
  // The pointer arrow in front.
  const ox = c.x + 10, oz = z + 2, py = c.y + 10;
  const arrow = [[ox, oz + 20], [ox, oz + 4], [ox + 4, oz + 8], [ox + 7, oz + 1], [ox + 10, oz + 2.4], [ox + 7, oz + 9], [ox + 12, oz + 9]];
  out += slab(ctx, { y: py, t: 2.6, material: "paperwhite", pts: arrow });
  return out;
}

function cliProp(ctx, c) {
  // A dark screen with prompts on a stand and a keyboard in front: typing commands to AWS.
  const z = c.z, x = c.x - 18, y = c.y - 16, w = 36;
  let out = roundedBox(ctx, { x: c.x - 7, y: y - 2, z, w: 14, d: 10, h: 2, r: 1.4, material: "charcoal" });
  out += roundedBox(ctx, { x: c.x - 2, y: y + 1, z: z + 2, w: 4, d: 3, h: 6, r: 1, material: "charcoal" });
  out += roundedBox(ctx, { x, y, z: z + 7, w, d: 5, h: 23, r: 1.6, material: "charcoal" });
  out += onFace(ctx, "left", x, y + 5, z + 30,
    `<rect x="2.2" y="2.2" width="${w - 4.4}" height="18.6" rx="1" ${ctx.paint({ fill: "panel-left" })}/>` +
    prompt(ctx, 5, 6.6, 0.75) + `<path d="M5 12h20" ${ctx.paint({ stroke: "paperwhite-top", sw: 1, opacity: 0.55 })}/>` +
    prompt(ctx, 5, 16.6, 0.75, `${DT}-top`));
  const kx = c.x - 15, ky = c.y + 4, kw = 30, kd = 12;
  out += roundedBox(ctx, { x: kx, y: ky, z, w: kw, d: kd, h: 2.6, r: 1.4, material: "stone" });
  let keys = "";
  for (let r = 0; r < 3; r++) for (let k = 0; k < 7; k++) keys += `<rect x="${f2(2 + k * 3.8)}" y="${f2(1.6 + r * 3.3)}" width="3" height="2.6" rx="0.5" ${ctx.paint({ fill: r === 2 && k === 6 ? `${DT}-top` : "paperwhite-top", stroke: "ink", sw: 0.4 })}/>`;
  out += onFace(ctx, "top", kx, ky, z + 2.6, keys);
  return out;
}

function sdksProp(ctx, c) {
  // A stack of three books and a block with curly braces: ready-made code libraries for each language.
  const z = c.z;
  let out = roundedBox(ctx, { x: c.x + 2, y: c.y - 24, z, w: 18, d: 12, h: 20, r: 2, material: "charcoal" });
  const brace = (u, s) => `<path d="M${u + 2 * s} 4q${-3 * s} 0 ${-3 * s} 3v2.6q0 1.4 ${-2 * s} 1.4q${2 * s} 0 ${2 * s} 1.4V15q0 3 ${3 * s} 3" ${ctx.paint({ stroke: `${DT}-top`, sw: 1.6 })}/>`;
  out += onFace(ctx, "left", c.x + 2, c.y - 12, z + 20, brace(4, 1) + brace(14, -1));
  const books = [["blue", 0, 0], ["green", 1.5, 1], [DT, -1, 2]];
  books.forEach(([m, dx, k]) => {
    const x = c.x - 24 + dx, y = c.y - 4, zz = z + k * 6;
    out += roundedBox(ctx, { x, y, z: zz, w: 30, d: 20, h: 6, r: 1.2, material: m });
    out += onFace(ctx, "left", x, y + 20, zz + 6, `<path d="M3 3h24" ${ctx.paint({ stroke: "paperwhite-top", sw: 1, opacity: 0.8 })}/>`);
    out += onFace(ctx, "right", x + 30, y + 20, zz + 6, `<rect x="1.4" y="1" width="${20 - 2.8}" height="4" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.5 })}/>`);
  });
  out += onFace(ctx, "top", c.x - 25, c.y - 4, z + 18, codeSign(ctx, 15, 10, 3, "ink", 1.4));
  return out;
}

function emulatorProp(ctx, c) {
  // A computer tower on the left and, on the right, a small cloud on a stand inside a dashed glass box: AWS copied onto your own machine.
  const z = c.z;
  const gx = c.x + 4, gy = c.y - 24, g = 20;
  let out = roundedBox(ctx, { x: gx + 3, y: gy + 3, z, w: 14, d: 14, h: 3, r: 1.4, material: "charcoal" });
  out += cloud(ctx, gx + 10, gy + 10, z + 11, 0.85, "blue-top");
  out += ghostBox(ctx, { x: gx, y: gy, z, w: g, d: g, h: 22, material: DT });
  // The tower.
  const tx = c.x - 26, ty = c.y + 2;
  out += cable(ctx, [tx + 12, ty + 6, z + 3], [gx + 2, gy + g - 2, z + 3], "charcoal-top", 1.6);
  out += roundedBox(ctx, { x: tx, y: ty, z, w: 12, d: 20, h: 26, r: 2, material: "charcoal" });
  out += onFace(ctx, "left", tx, ty + 20, z + 26,
    `<rect x="2" y="3" width="8" height="3" rx="0.6" ${ctx.paint({ fill: "panel-left", stroke: "ink", sw: 0.4 })}/>` +
    `<circle cx="6" cy="10" r="1.6" ${ctx.paint({ fill: "green-top", stroke: "ink", sw: 0.4 })}/>` +
    `<path d="M2 16h8M2 19h8M2 22h8" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.5 })}/>`);
  return out;
}

function correttoProp(ctx, c) {
  // A coffee cup on a saucer with steam rising: a free, ready-to-use Java.
  const z = c.z, cx = c.x - 2, cy = c.y + 2, r = 10;
  let out = cylinder(ctx, { cx, cy, z, r: 17, h: 1.6, material: "stone" });
  // Handle on the right side, drawn first so the cup hides its root.
  const hz = z + 9;
  const handle = [...ring(cx + r - 1, hz, 6, -80, 80, 12), ...ring(cx + r - 1, hz, 3.4, 80, -80, 12)];
  out += slab(ctx, { y: cy - 1.4, t: 2.8, material: DT, pts: handle });
  out += cylinder(ctx, { cx, cy, z: z + 1.6, r, h: 15, material: DT });
  out += cylinder(ctx, { cx, cy, z: z + 16.6, r: r - 1.4, h: 0, top: "charcoal-left" });
  out += onFace(ctx, "left", cx - 4, cy + r - 0.4, z + 12, `<path d="M0 0h8" ${ctx.paint({ stroke: "paperwhite-top", sw: 1.6 })}/>`);
  const [sx, sy] = ctx.P(cx, cy, z + 20);
  let steam = "";
  for (const k of [-5, 0, 5]) steam += `<path d="M${f2(sx + k)} ${f2(sy)}q-3 -4 0 -8q3 -4 0 -8" ${ctx.paint({ stroke: "ink", sw: 1.3, opacity: 0.45 })}/>`;
  out += steam;
  return out;
}

function vsToolkitProp(ctx, c) {
  // A plum editor window with a file tree on the left, a toolbox in front: the AWS toolkit in Visual Studio.
  return toolkit(ctx, c, {
    draw: (W, H) => header(ctx, W, "plum-top") +
      `<rect x="1.6" y="6.6" width="10" height="${H - 8.2}" ${ctx.paint({ fill: "stone-top", stroke: "ink", sw: 0.5 })}/>` +
      [0, 1, 2, 3].map((k) => `<path d="M${3 + (k % 2) * 2} ${10 + k * 4}h${5 - (k % 2) * 2}" ${ctx.paint({ stroke: "plum-left", sw: 1.1 })}/>`).join("") +
      codeLines(ctx, 14, 10, W - 18, 5, { gap: 3.6 }),
  });
}

function vsCodeToolkitProp(ctx, c) {
  // A dark editor window with a blue header, a bar of small icons and tabs, a toolbox in front: the AWS toolkit in VS Code.
  return toolkit(ctx, c, {
    material: "charcoal",
    draw: (W, H) => {
      let f = `<rect x="0" y="0" width="${W}" height="${H}" ${ctx.paint({ fill: "panel-left" })}/>` + header(ctx, W, "blue-top");
      f += `<rect x="0" y="5" width="5.4" height="${H - 5}" ${ctx.paint({ fill: "charcoal-right" })}/>`;
      for (let k = 0; k < 4; k++) f += `<rect x="1.4" y="${7 + k * 4.6}" width="2.6" height="2.6" rx="0.5" ${ctx.paint({ fill: k === 3 ? `${DT}-top` : "metal-top" })}/>`;
      f += `<rect x="6.4" y="5.6" width="9" height="3" ${ctx.paint({ fill: "charcoal-top" })}/><rect x="16" y="5.6" width="9" height="3" ${ctx.paint({ fill: "charcoal-left" })}/>`;
      return f + codeLines(ctx, 8, 12.5, W - 12, 5, { gap: 3.3, light: true });
    },
  });
}

function jetBrainsToolkitProp(ctx, c) {
  // A square dark window with a corner of coloured triangles, a toolbox in front: the AWS toolkit in JetBrains editors.
  return toolkit(ctx, c, {
    material: "charcoal",
    draw: (W, H) => {
      let f = `<rect x="0" y="0" width="${W}" height="${H}" ${ctx.paint({ fill: "panel-left" })}/>`;
      f += `<path d="M0 0H14L0 14Z" ${ctx.paint({ fill: "orange-top", stroke: "ink", sw: 0.5 })}/>`;
      f += `<path d="M14 0H24L4 20V12Z" ${ctx.paint({ fill: "red-top", stroke: "ink", sw: 0.5 })}/>`;
      f += `<path d="M0 14L4 12V20L0 24Z" ${ctx.paint({ fill: "purple-top", stroke: "ink", sw: 0.5 })}/>`;
      f += `<rect x="${W - 13}" y="${H - 8}" width="10" height="2" ${ctx.paint({ fill: "paperwhite-top" })}/>`;
      return f + codeLines(ctx, 18, 9, W - 22, 4, { gap: 3.6, light: true });
    },
  });
}

function azureDevOpsToolkitProp(ctx, c) {
  // A board with three columns of task cards and a pipeline line under it, a toolbox in front: the AWS toolkit in Azure DevOps.
  return toolkit(ctx, c, {
    draw: (W, H) => {
      let f = `<rect x="0" y="0" width="${W}" height="5" ${ctx.paint({ fill: "blue-left", stroke: "ink", sw: 0.6 })}/>`;
      const cw = (W - 4) / 3;
      for (let k = 0; k < 3; k++) {
        const u = 2 + k * cw;
        f += `<rect x="${f2(u + 0.6)}" y="7" width="${f2(cw - 1.2)}" height="${H - 15}" ${ctx.paint({ fill: "stone-top", stroke: "ink", sw: 0.4 })}/>`;
        for (let j = 0; j < 3 - k; j++) f += `<rect x="${f2(u + 1.8)}" y="${9 + j * 4.4}" width="${f2(cw - 3.6)}" height="3.4" rx="0.6" ${ctx.paint({ fill: ["yellow-top", "blue-top", "green-top"][k], stroke: "ink", sw: 0.4 })}/>`;
      }
      f += `<path d="M4 ${H - 4}H${W - 4}" ${ctx.paint({ stroke: "blue-left", sw: 1.4 })}/>`;
      for (const u of [4, W / 2, W - 4]) f += `<circle cx="${f2(u)}" cy="${H - 4}" r="1.8" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.5 })}/>`;
      return f;
    },
  });
}

function powerShellProp(ctx, c) {
  // A blue terminal window with a ">" prompt sending dashed lines to two small resources: managing AWS from PowerShell.
  const z = c.z, x = c.x - 24, y = c.y - 2;
  let out = "";
  const from = [x + 30, y + 1.6, z + 18];
  out += line3(ctx, from, [c.x + 16, c.y - 18, z + 7], { color: `${DT}-left`, sw: 1.4, dash: "2.6 2" });
  out += line3(ctx, from, [c.x + 20, c.y - 4, z + 6], { color: `${DT}-left`, sw: 1.4, dash: "2.6 2" });
  out += server(ctx, { x: c.x + 10, y: c.y - 24, z, w: 11, d: 11, h: 14, bays: 2 });
  out += crate(ctx, { x: c.x + 14, y: c.y - 10, z, s: 11, material: "green" });
  out += foot(ctx, { x: x + 6, y: y + 0.8, w: 20, z });
  out += panel(ctx, {
    x, y, z: z + 3, w: 32, h: 26, material: "blue",
    draw: (W, H) => `<rect x="1.6" y="5" width="${W - 3.2}" height="${H - 6.6}" ${ctx.paint({ fill: "plum-left", stroke: "ink", sw: 0.5 })}/>` +
      `<path d="M2 2.5h6" ${ctx.paint({ stroke: "paperwhite-top", sw: 1.2 })}/>` +
      prompt(ctx, 5, 11, 0.85, "paperwhite-top") +
      `<path d="M5 17h18M5 21h12" ${ctx.paint({ stroke: "paperwhite-top", sw: 1, opacity: 0.6 })}/>`,
  });
  return out;
}

function abapPluginProp(ctx, c) {
  // A code window, a puzzle piece in the group colour plugged into it and an AI star: an AI helper added to the SAP editor.
  const z = c.z, x = c.x - 14, y = c.y - 18;
  let out = foot(ctx, { x: x + 8, y: y + 0.8, w: 22, z });
  out += panel(ctx, { x, y, z: z + 3, w: 38, h: 30, draw: (W) => header(ctx, W, "blue-top") + codeLines(ctx, 3, 10, W - 6, 5, { gap: 4 }) });
  // The puzzle piece: a knob on top and one on the right.
  const x0 = c.x - 22, z0 = z, x1 = x0 + 18, z1 = z0 + 18, py = c.y + 6;
  const pts = [[x0, z0], [x1, z0], [x1, z0 + 6], ...ring(x1 + 2.2, z0 + 9, 3.6, -125, 125, 12), [x1, z0 + 12], [x1, z1],
    [x0 + 12, z1], ...ring(x0 + 9, z1 + 2.2, 3.6, -35, 215, 12), [x0 + 6, z1], [x0, z1]];
  out += slab(ctx, { y: py, t: 3.6, material: DT, pts });
  out += star4(ctx, { ox: c.x + 12, y: c.y + 8, oz: z + 12, R: 10, material: "yellow" });
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, prop, propH) => service({ id, group, name, desc, prop, propH });

export const awsCodeCommit = svc("codecommit", "AWS CodeCommit", "Kho Git được quản lý", codeCommitProp, 20);
export const awsCodeBuild = svc("codebuild", "AWS CodeBuild", "Build và test phần mềm", codeBuildProp, 27);
export const awsCodeDeploy = svc("codedeploy", "AWS CodeDeploy", "Tự động triển khai", codeDeployProp, 30);
export const awsCodePipeline = svc("codepipeline", "AWS CodePipeline", "CI/CD pipeline", codePipelineProp, 11);
export const awsCodeArtifact = svc("codeartifact", "AWS CodeArtifact", "Kho artifact phần mềm", codeArtifactProp, 33);
export const awsCodeConnections = svc("codeconnections", "AWS CodeConnections", "Kết nối kho mã nguồn", codeConnectionsProp, 22);
export const awsCodeStarNotifications = svc("codestar-notifications", "AWS CodeStar Notifications", "Thông báo phát triển phần mềm", codeStarNotificationsProp, 28);
export const awsCodeCatalyst = svc("codecatalyst", "Amazon CodeCatalyst", "Nền tảng phát triển phần mềm", codeCatalystProp, 30);
export const awsCodeGuruProfiler = svc("codeguru-profiler", "Amazon CodeGuru Profiler", "Phân tích hiệu năng code", codeGuruProfilerProp, 31);
export const awsCodeGuruReviewer = svc("codeguru-reviewer", "Amazon CodeGuru Reviewer", "Kiểm tra chất lượng code", codeGuruReviewerProp, 35);
export const awsCodeGuruSecurity = svc("codeguru-security", "Amazon CodeGuru Security", "Kiểm tra bảo mật code", codeGuruSecurityProp, 33);
export const awsCloud9 = svc("cloud9", "AWS Cloud9", "IDE trên cloud", cloud9Prop, 38);
export const awsCloudShell = svc("cloudshell", "AWS CloudShell", "Terminal trên trình duyệt", cloudShellProp, 37);
export const awsCloudControlApi = svc("cloud-control-api", "AWS Cloud Control API", "API quản lý hạ tầng thống nhất", cloudControlApiProp, 22);
export const awsCdk = svc("cdk", "AWS Cloud Development Kit (CDK)", "Infrastructure as Code bằng ngôn ngữ lập trình", cdkProp, 30);
export const awsSam = svc("sam", "AWS Serverless Application Model (SAM)", "Framework phát triển serverless", samProp, 34);
export const awsInfrastructureComposer = svc("infrastructure-composer", "AWS Infrastructure Composer", "Thiết kế trực quan hạ tầng", infrastructureComposerProp, 34);
export const awsCli = svc("cli", "AWS CLI", "Công cụ dòng lệnh", cliProp, 30);
export const awsSdks = svc("sdks", "AWS SDKs", "Bộ thư viện lập trình", sdksProp, 20);
export const awsEmulator = svc("emulator", "AWS Emulator", "Giả lập API AWS trên máy local", emulatorProp, 26);
export const awsCorretto = svc("corretto", "Amazon Corretto", "Bản phân phối OpenJDK", correttoProp, 36);
export const awsToolkitVisualStudio = svc("toolkit-visual-studio", "AWS Toolkit for Visual Studio", "Công cụ tích hợp Visual Studio", vsToolkitProp, 33);
export const awsToolkitVsCode = svc("toolkit-vs-code", "AWS Toolkit for VS Code", "Công cụ tích hợp VS Code", vsCodeToolkitProp, 33);
export const awsToolkitJetBrains = svc("toolkit-jetbrains", "AWS Toolkit for JetBrains", "Công cụ tích hợp JetBrains", jetBrainsToolkitProp, 33);
export const awsToolkitAzureDevOps = svc("toolkit-azure-devops", "AWS Toolkit for Azure DevOps", "Công cụ tích hợp Azure DevOps", azureDevOpsToolkitProp, 33);
export const awsToolsPowerShell = svc("tools-powershell", "AWS Tools for PowerShell", "Quản lý AWS bằng PowerShell", powerShellProp, 29);
export const awsCodingPluginSapAbap = svc("coding-plugin-sap-abap", "AWS Coding Plugin for SAP ABAP", "AI hỗ trợ phát triển SAP", abapPluginProp, 33);

/** Group 14, catalog order. */
export const DEVTOOLS_SERVICES = Object.freeze([
  awsCodeCommit, awsCodeBuild, awsCodeDeploy, awsCodePipeline, awsCodeArtifact, awsCodeConnections, awsCodeStarNotifications,
  awsCodeCatalyst, awsCodeGuruProfiler, awsCodeGuruReviewer, awsCodeGuruSecurity, awsCloud9, awsCloudShell, awsCloudControlApi,
  awsCdk, awsSam, awsInfrastructureComposer, awsCli, awsSdks, awsEmulator, awsCorretto, awsToolkitVisualStudio, awsToolkitVsCode,
  awsToolkitJetBrains, awsToolkitAzureDevOps, awsToolsPowerShell, awsCodingPluginSapAbap,
]);
