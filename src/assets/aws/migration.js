/**
 * Group 16 · Migration & Modernization – Di chuyển và hiện đại hóa (18 items).
 *
 * Built after the Compute template (`compute.js`):
 *   1. one `service()` per catalog item, each with its own prop drawing
 *   2. `reference()` for a service drawn in an earlier group (none here: no
 *      item of this group is listed in groups 1–15)
 *   3. the group list `MIGRATION_SERVICES`, in catalog order
 * Motifs: an arc arrow in the group colour flying from the left object to
 * the right one is a move; the house with a gable roof is the old place
 * (on-premises); a server or a drum in the group colour is the new place on
 * AWS; a four-point star is AI (the AWS Transform family); a board with a
 * header in the group colour is Migration Hub; the .NET items are plum.
 * Props draw around c = the centre of the footprint; keep them inside ±28.
 * Two objects at the two ends of a move stand left and right on screen:
 * left = (c.x − 14, c.y + 14), right = (c.x + 14, c.y − 14).
 */

import { roundedBox, cylinder, sphere, onFace } from "../../core/shapes.js";
import { service } from "./service.js";
import { server, slab, building } from "./props.js";

const group = "migration";
const DEG = Math.PI / 180;
const f2 = (n) => n.toFixed(2);
/** The group colour: move arrows, target servers, Migration Hub boards. */
const MG = "aws-migration";
/** .NET items. */
const NET = "plum";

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
 * The move arrow: a thick arc from world point a to world point b, raised
 * by `lift` at its middle, with a head at b. Drawn in screen space.
 */
function moveArrow(ctx, a, b, { lift = 14, color = MG, w = 3, head = 5.5, dash } = {}) {
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2 + lift];
  const N = 18, P = [];
  for (let k = 0; k <= N; k++) {
    const t = k / N, s = 1 - t;
    P.push(ctx.P(...[0, 1, 2].map((i) => s * s * a[i] + 2 * s * t * m[i] + t * t * b[i])));
  }
  const [px, py] = P[N], [qx, qy] = P[N - 2];
  const L = Math.hypot(px - qx, py - qy) || 1, ux = (px - qx) / L, uy = (py - qy) / L;
  // Stop the shaft inside the head.
  const body = P.slice(0, N - 1).concat([[px - ux * head * 0.8, py - uy * head * 0.8]]);
  const d = "M" + body.map(([x, y]) => `${f2(x)} ${f2(y)}`).join("L");
  let out = `<path d="${d}" ${ctx.paint({ stroke: "ink", sw: w + 1.6, dash })} stroke-linecap="round"/>`;
  out += `<path d="${d}" ${ctx.paint({ stroke: `${color}-top`, sw: w, dash })} stroke-linecap="round"/>`;
  const bx = px - ux * head * 1.5, by = py - uy * head * 1.5, nx = -uy * head * 0.85, ny = ux * head * 0.85;
  out += `<path d="M${f2(px)} ${f2(py)}L${f2(bx + nx)} ${f2(by + ny)}L${f2(bx - nx)} ${f2(by - ny)}Z" ${ctx.paint({ fill: `${color}-top`, stroke: "ink", sw: 0.8 })}/>`;
  return out;
}

/** Arrow on the ground plane, in local points relative to (cx, cy); head at the last point. */
function groundArrow(ctx, cx, cy, z, pts, { color = MG, w = 2.4 } = {}) {
  const d = "M" + pts.map(([u, v]) => `${f2(u)} ${f2(v)}`).join("L");
  const [px, py] = pts[pts.length - 1], [qx, qy] = pts[pts.length - 2];
  const L = Math.hypot(px - qx, py - qy) || 1, ux = (px - qx) / L, uy = (py - qy) / L, h = 5;
  const bx = px - ux * h, by = py - uy * h, nx = -uy * 3.2, ny = ux * 3.2;
  return onFace(ctx, "top", cx, cy, z,
    `<path d="${d}" ${ctx.paint({ stroke: "ink", sw: w + 1.6 })}/><path d="${d}" ${ctx.paint({ stroke: `${color}-top`, sw: w })}/>` +
    `<path d="M${f2(px + ux * 1.5)} ${f2(py + uy * 1.5)}L${f2(bx + nx)} ${f2(by + ny)}L${f2(bx - nx)} ${f2(by - ny)}Z" ${ctx.paint({ fill: `${color}-top`, stroke: "ink", sw: 0.7 })}/>`);
}

/** An upright panel in the x–z plane; `draw(w, h)` fills its front face. */
function panel(ctx, { x, y, z, w, h, t = 1.6, material = "paperwhite", draw, pts }) {
  let out = slab(ctx, { y, t, material, pts: pts ?? [[x, z], [x + w, z], [x + w, z + h], [x, z + h]] });
  if (draw) out += onFace(ctx, "left", x, y + t, z + h, draw(w, h));
  return out;
}

/** A low foot under an upright panel, centred on (x .. x + w, y). */
function foot(ctx, { x, y, w, z, material = "charcoal" }) {
  return roundedBox(ctx, { x, y: y - 2.5, z, w, d: 6, h: 3, r: 1, material });
}

/** A board on a foot: an upright panel whose header bar is in the group colour (Migration Hub). */
function hubBoard(ctx, { x, y, z, w = 40, h = 32, draw }) {
  let out = foot(ctx, { x: x + w / 2 - 11, y: y + 0.8, w: 22, z });
  out += panel(ctx, {
    x, y, z: z + 3, w, h,
    draw: (W, H) => `<rect x="0" y="0" width="${W}" height="6" ${ctx.paint({ fill: `${MG}-top`, stroke: "ink", sw: 0.6 })}/>` +
      `<path d="M3 3h${f2(W * 0.3)}" ${ctx.paint({ stroke: "paperwhite-top", sw: 1.2 })}/>` + (draw ? draw(W, H) : ""),
  });
  return out;
}

/** Text-like lines on a sheet: (u, v) the first, n lines, `gap` apart. */
function lines(ctx, u, v, w, n, { gap = 3.4, color = "ink", opacity = 0.5, sw = 1 } = {}) {
  let f = "";
  for (let k = 0; k < n; k++) f += `<path d="M${f2(u)} ${f2(v + k * gap)}h${f2(Math.max(3, w - ((k * 5) % 8)))}" ${ctx.paint({ stroke: color, sw, opacity })}/>`;
  return f;
}

/** Code lines with indents and a few colours, starting at local (u, v). */
function codeLines(ctx, u, v, w, n, { gap = 3.6 } = {}) {
  const indent = [0, 3, 6, 6, 3, 0, 3];
  const cols = [`${MG}-left`, "plum-left", "ink", "green-left", "ink"];
  let f = "";
  for (let k = 0; k < n; k++) {
    const i = indent[k % indent.length], len = Math.max(4, w - i - ((k * 5) % 9));
    f += `<path d="M${f2(u + i)} ${f2(v + k * gap)}h${f2(len)}" ${ctx.paint({ stroke: cols[k % cols.length], sw: 1.1, opacity: 0.75 })}/>`;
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

/** A check mark at local (u, v), size s. */
const tick = (ctx, u, v, s = 1, color = "green-left", sw = 1.6) =>
  `<path d="M${f2(u - 3 * s)} ${f2(v)}L${f2(u - s)} ${f2(v + 2.4 * s)}L${f2(u + 3.2 * s)} ${f2(v - 2.6 * s)}" ${ctx.paint({ stroke: color, sw })}/>`;

/** A four-point star in the x–z plane, (ox, oz) its centre: AI. */
function star4(ctx, { ox, y, oz, R, material = "yellow" }) {
  const pts = [];
  for (let k = 0; k < 8; k++) {
    const a = 90 + k * 45, r = k % 2 === 0 ? R : R * 0.32;
    pts.push([ox + r * Math.cos(a * DEG), oz + r * Math.sin(a * DEG)]);
  }
  return slab(ctx, { y, t: 1.6, material, pts });
}

/** A small cloud of balls centred on (x, y, z), s its size: the AWS cloud. */
function cloud(ctx, x, y, z, s = 1, fill = "paperwhite-top") {
  const balls = [[-6, 0, 0, 4.2], [6, 0, 0, 4.2], [-2, 0, 2.8, 5.4], [3, 0, 3.6, 4.6], [0, 2, -0.5, 4.8]];
  return balls.map(([dx, dy, dz, r]) => sphere(ctx, { cx: x + dx * s, cy: y + dy * s, cz: z + dz * s, r: r * s, fill, shine: false })).join("");
}

/** A database drum: discs stacked with a dark groove between them. */
function drum(ctx, { cx, cy, z, r, tiers = 3, th = 7, material = "blue" }) {
  let out = "", zz = z;
  for (let i = 0; i < tiers; i++) {
    out += cylinder(ctx, { cx, cy, z: zz, r, h: th, material });
    const [lx, ly] = ctx.P(cx + r * 0.62, cy + r * 0.78, zz + th / 2);
    out += `<circle cx="${f2(lx)}" cy="${f2(ly)}" r="1.2" ${ctx.paint({ fill: "green-top", stroke: "ink", sw: 0.5 })}/>`;
    zz += th;
    if (i < tiers - 1) {
      out += cylinder(ctx, { cx, cy, z: zz, r: r - 1.2, h: 1.4, material: "charcoal" });
      zz += 1.4;
    }
  }
  return out;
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

/**
 * A magnifying glass standing in the x–z plane: (ox, oz) is the centre of
 * the lens, the handle runs down to the right by L.
 */
function magnifier(ctx, { ox, y, oz, r, L, rim = "metal", handle = "charcoal-top", draw }) {
  const a = Math.SQRT1_2;
  let out = rod(ctx, [ox + r * a, y + 1.2, oz - r * a], [ox + r * a + L, y + 1.2, oz - r * a - L], handle, 3);
  out += slab(ctx, { y, t: 2.5, material: rim, pts: circle(ox, oz, r), smooth: true });
  let f = `<circle cx="${r}" cy="${r}" r="${f2(r * 0.76)}" ${ctx.paint({ fill: "blue-top", stroke: "ink", sw: 0.8, opacity: 0.9 })}/>`;
  if (draw) f += draw(r);
  f += `<path d="M${f2(r * 0.5)} ${f2(r * 0.75)}A${f2(r * 0.5)} ${f2(r * 0.5)} 0 0 1 ${f2(r * 0.85)} ${f2(r * 0.45)}" ${ctx.paint({ stroke: "#ffffff", sw: 1.3, opacity: 0.7 })}/>`;
  out += onFace(ctx, "left", ox - r, y + 2.5, oz + r, f);
  return out;
}

/** A gear standing in the x–z plane, centred on (ox, oz). */
function gear(ctx, { ox, y, oz, r, t = 3, teeth = 8, material = "metal" }) {
  const P = [];
  const n = teeth * 4;
  for (let i = 0; i < n; i++) {
    const a = ((i * 360) / n) * DEG, R = i % 4 < 2 ? r : r * 0.78;
    P.push([ox + R * Math.cos(a), oz + R * Math.sin(a)]);
  }
  let out = slab(ctx, { y, t, material, pts: P });
  out += onFace(ctx, "left", ox - r, y + t, oz + r,
    `<circle cx="${r}" cy="${r}" r="${f2(r * 0.3)}" ${ctx.paint({ fill: "charcoal-left", stroke: "ink", sw: 0.8 })}/>`);
  return out;
}

/** A lightning bolt standing in the x–z plane, (x, z) its lower left. */
function bolt(ctx, { x, y, z, s = 1, material = "yellow" }) {
  const pts = [[4, 0], [12, 12], [8, 12], [11, 20], [3, 20], [0, 9], [5, 9]].map(([u, v]) => [x + u * s, z + v * s]);
  return slab(ctx, { y, t: 1.6, material, pts });
}

/** A file folder standing in the x–z plane: a back with a tab, a front sheet. */
function folder(ctx, { x, y, z, w = 18, h = 14, material = "yellow" }) {
  let out = slab(ctx, { y, t: 1.2, material, pts: [[x, z], [x + w, z], [x + w, z + h], [x + w * 0.45, z + h], [x + w * 0.38, z + h + 3], [x, z + h + 3]] });
  out += panel(ctx, { x: x + 2, y: y + 1.4, z: z + 2, w: w - 4, h: h - 1, draw: (W) => lines(ctx, 2.5, 3.5, W - 5, 3, { gap: 3 }) });
  out += slab(ctx, { y: y + 3.2, t: 1.2, material, pts: [[x, z], [x + w, z], [x + w + 1.5, z + h - 3], [x + 1.5, z + h - 3]] });
  return out;
}

/** A small table of a schema: a header bar and rows, at local (u, v). */
function table(ctx, u, v, w, rows, fill) {
  let f = `<rect x="${f2(u)}" y="${f2(v)}" width="${f2(w)}" height="${f2(3 + rows * 2.8)}" rx="0.6" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.6 })}/>`;
  f += `<rect x="${f2(u)}" y="${f2(v)}" width="${f2(w)}" height="3" rx="0.6" ${ctx.paint({ fill, stroke: "ink", sw: 0.6 })}/>`;
  for (let k = 0; k < rows; k++) f += `<path d="M${f2(u + 1.4)} ${f2(v + 4.6 + k * 2.8)}h${f2(w * 0.6)}" ${ctx.paint({ stroke: "ink", sw: 0.7, opacity: 0.5 })}/>`;
  return f;
}

/** A life ring standing in the x–z plane at local (u, v) of a face: red and white bands. */
function lifeRing(ctx, u, v, r = 5.5) {
  const arc = (a0, a1) => {
    const p = (a) => `${f2(u + r * Math.cos(a * DEG))} ${f2(v + r * Math.sin(a * DEG))}`;
    return `M${p(a0)}A${r} ${r} 0 0 1 ${p(a1)}`;
  };
  let f = `<circle cx="${f2(u)}" cy="${f2(v)}" r="${r}" ${ctx.paint({ stroke: "ink", sw: 4.6 })}/>`;
  f += `<circle cx="${f2(u)}" cy="${f2(v)}" r="${r}" ${ctx.paint({ stroke: "paperwhite-top", sw: 3 })}/>`;
  for (const a of [-20, 70, 160, 250]) f += `<path d="${arc(a, a + 40)}" ${ctx.paint({ stroke: "red-top", sw: 3 })}/>`;
  return f;
}

/* ---------- props ---------- */

function mgnProp(ctx, c) {
  // A house on the left, a server in the group colour on the right, an arc arrow between: lift and shift.
  const z = c.z;
  let out = server(ctx, { x: c.x + 6, y: c.y - 22, z, w: 16, d: 16, h: 24, material: MG });
  out += building(ctx, { x: c.x - 22, y: c.y + 6, z, w: 16, d: 16, h: 13 });
  out += moveArrow(ctx, [c.x - 14, c.y + 14, z + 22], [c.x + 13, c.y - 13, z + 26], { lift: 16 });
  return out;
}

function transformMgnProp(ctx, c) {
  // An old server on the left, a new one on the right, the move arrow under an AI star.
  const z = c.z;
  let out = server(ctx, { x: c.x + 6, y: c.y - 22, z, w: 16, d: 16, h: 24, material: MG });
  out += server(ctx, { x: c.x - 22, y: c.y + 6, z, w: 16, d: 16, h: 20, material: "stone", light: "yellow-top" });
  out += star4(ctx, { ox: c.x, y: c.y, oz: z + 40, R: 9 });
  out += moveArrow(ctx, [c.x - 14, c.y + 14, z + 21], [c.x + 13, c.y - 13, z + 25], { lift: 12 });
  return out;
}

function discoveryProp(ctx, c) {
  // A house and its servers seen through a magnifying glass: taking stock of what runs today.
  const z = c.z;
  let out = server(ctx, { x: c.x + 4, y: c.y - 22, z, w: 12, d: 12, h: 18, material: "stone" });
  out += building(ctx, { x: c.x - 22, y: c.y - 12, z, w: 20, d: 18, h: 15 });
  out += magnifier(ctx, {
    ox: c.x + 6, y: c.y + 14, oz: z + 20, r: 10, L: 9, rim: MG,
    draw: (r) => [[r - 4, r - 3], [r + 3, r - 3], [r - 4, r + 3], [r + 3, r + 3]].map(([u, v], k) =>
      `<rect x="${f2(u)}" y="${f2(v - 1.6)}" width="4" height="3.2" rx="0.6" ${ctx.paint({ fill: k === 3 ? "yellow-top" : "paperwhite-top", stroke: "ink", sw: 0.5 })}/>`).join(""),
  });
  return out;
}

function dmsProp(ctx, c) {
  // An old database drum on the left, a new one in the group colour on the right, the move arrow between.
  const z = c.z;
  let out = drum(ctx, { cx: c.x + 14, cy: c.y - 14, z, r: 9, material: MG });
  out += drum(ctx, { cx: c.x - 14, cy: c.y + 14, z, r: 9, material: "stone" });
  out += moveArrow(ctx, [c.x - 14, c.y + 14, z + 26], [c.x + 13, c.y - 13, z + 27], { lift: 14 });
  return out;
}

function schemaConversionProp(ctx, c) {
  // Two sheets with a table diagram: orange tables on the left become tables in the group colour on the right.
  const z = c.z;
  const schema = (fill) => (W) => table(ctx, 2, 3, 9, 3, fill) + table(ctx, W - 10, 12, 8, 2, fill) +
    `<path d="M11 7h${f2(W / 2 - 9)}V15h${f2(W / 2 - 7)}" ${ctx.paint({ stroke: "ink", sw: 0.7 })}/>`;
  let out = foot(ctx, { x: c.x + 10, y: c.y - 13.2, w: 12, z });
  out += panel(ctx, { x: c.x + 6, y: c.y - 14, z: z + 3, w: 21, h: 22, draw: schema(`${MG}-top`) });
  out += foot(ctx, { x: c.x - 22, y: c.y + 10.8, w: 12, z });
  out += panel(ctx, { x: c.x - 26, y: c.y + 10, z: z + 3, w: 21, h: 22, material: "stone", draw: schema("orange-top") });
  out += gear(ctx, { ox: c.x - 1, y: c.y + 2, oz: z + 7, r: 6, t: 2.4, material: "metal" });
  out += moveArrow(ctx, [c.x - 15, c.y + 11, z + 27], [c.x + 15, c.y - 13, z + 27], { lift: 14 });
  return out;
}

function dataSyncProp(ctx, c) {
  // Two storage boxes, one arrow going over and one coming back: data kept in step both ways.
  const z = c.z;
  let out = server(ctx, { x: c.x + 6, y: c.y - 22, z, w: 16, d: 16, h: 20, material: MG });
  out += server(ctx, { x: c.x - 22, y: c.y + 6, z, w: 16, d: 16, h: 20, material: "stone" });
  out += moveArrow(ctx, [c.x - 14, c.y + 14, z + 21], [c.x + 13, c.y - 13, z + 21], { lift: 16 });
  out += moveArrow(ctx, [c.x + 7, c.y - 9, z + 9], [c.x - 8, c.y + 7, z + 9], { lift: 3, color: "teal" });
  return out;
}

function transferFamilyProp(ctx, c) {
  // A file folder on the left, a server on the right, the move arrow carries a padlock: safe file transfer.
  const z = c.z;
  let out = server(ctx, { x: c.x + 6, y: c.y - 22, z, w: 16, d: 16, h: 22, material: MG });
  out += folder(ctx, { x: c.x - 26, y: c.y + 10, z, w: 20, h: 16 });
  out += moveArrow(ctx, [c.x - 15, c.y + 13, z + 21], [c.x + 13, c.y - 13, z + 24], { lift: 16 });
  out += padlock(ctx, { x: c.x - 4.5, y: c.y - 1, z: z + 27, s: 0.65 });
  return out;
}

function migrationHubProp(ctx, c) {
  // A board in the group colour: one row per application, with progress bars and ticks.
  const z = c.z;
  return hubBoard(ctx, {
    x: c.x - 22, y: c.y - 10, z,
    draw: (W) => {
      let f = "";
      [1, 1, 0.6, 0.3].forEach((p, k) => {
        const v = 10 + k * 5.4;
        f += `<rect x="3" y="${f2(v - 1.6)}" width="3.2" height="3.2" rx="0.6" ${ctx.paint({ fill: "stone-top", stroke: "ink", sw: 0.5 })}/>`;
        f += `<rect x="8.5" y="${f2(v - 1.3)}" width="${W - 19}" height="2.6" rx="1.3" ${ctx.paint({ fill: "stone-top", stroke: "ink", sw: 0.5 })}/>`;
        f += `<rect x="8.5" y="${f2(v - 1.3)}" width="${f2((W - 19) * p)}" height="2.6" rx="1.3" ${ctx.paint({ fill: `${MG}-top`, stroke: "ink", sw: 0.5 })}/>`;
        if (p === 1) f += tick(ctx, W - 6, v, 0.55, "green-left", 1.3);
      });
      return f;
    },
  });
}

function orchestratorProp(ctx, c) {
  // A Migration Hub board with a flow of steps, and a gear in front that drives them.
  const z = c.z;
  let out = hubBoard(ctx, {
    x: c.x - 22, y: c.y - 12, z,
    draw: (W) => {
      const box = (u, v, fill) => `<rect x="${f2(u)}" y="${f2(v)}" width="7" height="5" rx="1" ${ctx.paint({ fill, stroke: "ink", sw: 0.6 })}/>`;
      const arrow = (d) => `<path d="${d}" ${ctx.paint({ stroke: "ink", sw: 0.9 })}/>`;
      return box(3, 16, "green-top") + box(W / 2 - 3.5, 10, `${MG}-top`) + box(W / 2 - 3.5, 22, `${MG}-top`) + box(W - 10, 16, "stone-top") +
        arrow(`M10 18.5H${f2(W / 2 - 6)}V12.5H${f2(W / 2 - 3.5)}M${f2(W / 2 - 6)} 18.5V24.5H${f2(W / 2 - 3.5)}`) +
        arrow(`M${f2(W / 2 + 3.5)} 12.5H${f2(W / 2 + 7)}V18.5H${f2(W - 10)}M${f2(W / 2 + 3.5)} 24.5H${f2(W / 2 + 7)}V18.5`);
    },
  });
  out += gear(ctx, { ox: c.x + 10, y: c.y + 12, oz: z + 9, r: 9, material: MG });
  return out;
}

function strategyProp(ctx, c) {
  // A Migration Hub board with three option cards, the middle one picked, and a light bulb in front: a recommended plan.
  const z = c.z;
  let out = hubBoard(ctx, {
    x: c.x - 24, y: c.y - 12, z,
    draw: (W) => {
      let f = "";
      const cw = (W - 12) / 3;
      for (let k = 0; k < 3; k++) {
        const u = 3 + k * (cw + 3), pick = k === 1;
        f += `<rect x="${f2(u)}" y="${pick ? 8.5 : 10}" width="${f2(cw)}" height="${pick ? 20 : 18}" rx="1.2" ${ctx.paint({ fill: pick ? `${MG}-top` : "stone-top", stroke: "ink", sw: pick ? 0.9 : 0.6 })}/>`;
        f += lines(ctx, u + 2, 14, cw - 4, 3, { gap: 3, opacity: 0.45 });
        if (pick) f += tick(ctx, u + cw / 2, 25, 0.55, "paperwhite-top", 1.4);
      }
      return f;
    },
  });
  // The bulb: a glass ball on a metal screw base.
  out += cylinder(ctx, { cx: c.x + 14, cy: c.y + 14, z, r: 3.4, h: 5, material: "metal" });
  out += sphere(ctx, { cx: c.x + 14, cy: c.y + 14, cz: z + 11, r: 6, fill: "yellow-top" });
  return out;
}

function refactorSpacesProp(ctx, c) {
  // A dashed space on the ground holds the old block and new small services; a road splits to both.
  const z = c.z;
  let out = onFace(ctx, "top", c.x, c.y, z,
    `<rect x="-26" y="-26" width="52" height="46" rx="4" ${ctx.paint({ fill: `${MG}-top`, stroke: "ink", sw: 1.2, dash: "3 2.5", opacity: 0.35 })}/>`);
  // The road comes in from the front: a fading branch to the old block, the main branch to the new services.
  out += groundArrow(ctx, c.x, c.y, z, [[12, 6], [-15, 6], [-15, 1]], { color: "stone" });
  out += groundArrow(ctx, c.x, c.y, z, [[12, 19], [12, 6], [12, -14]]);
  // New services, back right.
  for (const [dx, dy] of [[8, -24], [17, -24], [-1, -24]]) out += roundedBox(ctx, { x: c.x + dx, y: c.y + dy, z, w: 7, d: 7, h: 7, r: 1.2, material: MG });
  // The old block, back left.
  out += roundedBox(ctx, { x: c.x - 24, y: c.y - 16, z, w: 16, d: 14, h: 22, r: 2, material: "stone" });
  out += onFace(ctx, "left", c.x - 24, c.y - 2, z + 22, lines(ctx, 3, 4, 10, 5, { gap: 3.4 }));
  return out;
}

function mainframeProp(ctx, c) {
  // A tall mainframe cabinet with tape reels on the left, the move arrow up to the AWS cloud on the right.
  const z = c.z, x = c.x - 24, y = c.y - 4, w = 20, d = 16, h = 30;
  let out = cloud(ctx, c.x + 15, c.y - 15, z + 24, 1);
  out += roundedBox(ctx, { x, y, z, w, d, h, r: 1.5, material: "charcoal" });
  let f = "";
  for (const u of [5.5, w - 5.5]) {
    f += `<circle cx="${u}" cy="8" r="4.2" ${ctx.paint({ fill: "metal-top", stroke: "ink", sw: 0.7 })}/><circle cx="${u}" cy="8" r="1.4" ${ctx.paint({ fill: "charcoal-left", stroke: "ink", sw: 0.5 })}/>`;
  }
  for (let k = 0; k < 3; k++) f += `<rect x="3" y="${15 + k * 4}" width="${w - 6}" height="2.6" rx="0.6" ${ctx.paint({ fill: "panel-left", stroke: "ink", sw: 0.5 })}/>`;
  ["green-top", "yellow-top", "green-top", "red-top"].forEach((m, k) => {
    f += `<circle cx="${4 + k * 3.2}" cy="${h - 3.5}" r="1" ${ctx.paint({ fill: m, stroke: "ink", sw: 0.4 })}/>`;
  });
  out += onFace(ctx, "left", x, y + d, z + h, f);
  out += moveArrow(ctx, [c.x - 10, c.y + 2, z + 31], [c.x + 8, c.y - 13, z + 22], { lift: 12 });
  return out;
}

function transformProp(ctx, c) {
  // An old code sheet on the left turns into a new code window on the right under a big AI star.
  const z = c.z;
  let out = foot(ctx, { x: c.x + 9, y: c.y - 13.2, w: 14, z });
  out += panel(ctx, {
    x: c.x + 5, y: c.y - 14, z: z + 3, w: 23, h: 22,
    draw: (W) => header(ctx, W, `${MG}-top`) + codeLines(ctx, 3, 9, W - 6, 4),
  });
  out += foot(ctx, { x: c.x - 22, y: c.y + 10.8, w: 12, z });
  out += panel(ctx, {
    x: c.x - 26, y: c.y + 10, z: z + 3, w: 20, h: 20, material: "stone",
    draw: (W) => lines(ctx, 3, 4, W - 6, 5, { gap: 3.2, opacity: 0.45 }),
  });
  out += moveArrow(ctx, [c.x - 15, c.y + 11, z + 25], [c.x + 15, c.y - 13, z + 27], { lift: 10 });
  out += star4(ctx, { ox: c.x, y: c.y, oz: z + 40, R: 10 });
  return out;
}

function drsProp(ctx, c) {
  // A house under a storm on the left, a standby server with a life ring on the right: recovering after a disaster.
  const z = c.z;
  let out = server(ctx, { x: c.x + 6, y: c.y - 22, z, w: 16, d: 16, h: 24, material: MG });
  out += onFace(ctx, "left", c.x + 6, c.y - 6, z + 24, lifeRing(ctx, 8, 12, 5));
  out += building(ctx, { x: c.x - 24, y: c.y + 8, z, w: 14, d: 14, h: 11 });
  out += bolt(ctx, { x: c.x - 20, y: c.y + 14, z: z + 25, s: 0.75 });
  out += cloud(ctx, c.x - 17, c.y + 15, z + 42, 0.85, "charcoal-top");
  out += moveArrow(ctx, [c.x - 9, c.y + 10, z + 18], [c.x + 8, c.y - 9, z + 21], { lift: 10 });
  return out;
}

function evsProp(ctx, c) {
  // A wide host with four virtual machines on top, the AWS cloud behind: VMware running on AWS.
  const z = c.z, x = c.x - 16, y = c.y - 12, w = 32, d = 30, h = 10;
  let out = cloud(ctx, c.x + 6, c.y - 22, z + 34, 1);
  out += roundedBox(ctx, { x, y, z, w, d, h, r: 2, material: "metal" });
  let f = "";
  for (let k = 0; k < 4; k++) f += `<rect x="${3 + k * 6.5}" y="3" width="4.6" height="${h - 6}" rx="0.8" ${ctx.paint({ fill: "panel-left", stroke: "ink", sw: 0.5 })}/>`;
  f += `<circle cx="${w - 4}" cy="${h / 2}" r="1.3" ${ctx.paint({ fill: "green-top", stroke: "ink", sw: 0.5 })}/>`;
  out += onFace(ctx, "left", x, y + d, z + h, f);
  const mats = [MG, "stone", "stone", MG];
  [[3, 3], [17, 3], [3, 16], [17, 16]].forEach(([dx, dy], k) => {
    out += roundedBox(ctx, { x: x + dx, y: y + dy, z: z + h, w: 11, d: 11, h: 11, r: 1.6, material: mats[k] });
    out += onFace(ctx, "left", x + dx, y + dy + 11, z + h + 11, header(ctx, 11, "paperwhite-top", 3));
  });
  return out;
}

function microserviceExtractorProp(ctx, c) {
  // A big plum block marked with dashed cuts on the left, small plum services lifted out on the right.
  const z = c.z, x = c.x - 24, y = c.y + 2, s = 20;
  let out = "";
  for (const [dx, dy] of [[6, -24], [16, -16]]) out += roundedBox(ctx, { x: c.x + dx, y: c.y + dy, z, w: 8, d: 8, h: 8, r: 1.2, material: NET });
  out += roundedBox(ctx, { x: c.x + 15, y: c.y - 26, z: z + 15, w: 8, d: 8, h: 8, r: 1.2, material: NET });
  out += roundedBox(ctx, { x, y, z, w: s, d: s, h: s, r: 2, material: NET });
  const cut = (k) => `<path d="M${f2(s / 2)} 1V${s - 1}M1 ${f2(s / 2)}H${s - 1}" ${ctx.paint({ stroke: k, sw: 1.1, dash: "2.4 2" })}/>`;
  out += onFace(ctx, "top", x, y, z + s, cut("paperwhite-top"));
  out += onFace(ctx, "left", x, y + s, z + s, cut("paperwhite-top"));
  out += onFace(ctx, "right", x + s, y + s, z + s, cut("paperwhite-top"));
  out += moveArrow(ctx, [c.x - 12, c.y + 10, z + 22], [c.x + 14, c.y - 17, z + 25], { lift: 12 });
  return out;
}

function portingAssistantProp(ctx, c) {
  // A hand truck carries a plum crate of code across to its new home: porting .NET code.
  const z = c.z, x = c.x - 6, y = c.y - 10, s = 18;
  let out = groundArrow(ctx, c.x, c.y, z, [[-10, 26], [6, 10], [22, -6]]);
  // The back rails, the axle with two wheels, the nose plate.
  for (const dy of [0, s]) out += roundedBox(ctx, { x: x - 4, y: y + dy - 1.2, z: z + 3, w: 2.4, d: 2.4, h: 32, r: 1, material: "charcoal" });
  out += roundedBox(ctx, { x: x - 4, y: y - 1.2, z: z + 33, w: 2.4, d: s + 2.4, h: 2.4, r: 1, material: "charcoal" });
  out += slab(ctx, { y: y - 3, t: 2.4, material: "charcoal", smooth: true, pts: circle(x - 3, z + 5, 5, 16) });
  out += roundedBox(ctx, { x: x - 2, y: y - 1, z, w: s + 2, d: s + 2, h: 2, r: 0.6, material: "metal" });
  out += roundedBox(ctx, { x, y, z: z + 2, w: s, d: s, h: s, r: 1.4, material: NET });
  out += onFace(ctx, "left", x, y + s, z + 2 + s, codeSign(ctx, s / 2, s / 2, 3.4, "paperwhite-top", 1.6));
  out += onFace(ctx, "right", x + s, y + s, z + 2 + s, `<rect x="2" y="2" width="${s - 4}" height="${s - 4}" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.45 })}/>`);
  out += slab(ctx, { y: y + s + 1, t: 2.4, material: "charcoal", smooth: true, pts: circle(x - 3, z + 5, 5, 16) });
  out += onFace(ctx, "left", x - 8, y + s + 3.4, z + 10, `<circle cx="5" cy="5" r="1.6" ${ctx.paint({ fill: "metal-top", stroke: "ink", sw: 0.5 })}/>`);
  return out;
}

function netRefactoringProp(ctx, c) {
  // A code window with a plum header and a block being reshaped, a plum toolbox in front.
  const z = c.z, x = c.x - 22, y = c.y - 14;
  let out = foot(ctx, { x: x + 8, y: y + 0.8, w: 22, z });
  out += panel(ctx, {
    x, y, z: z + 3, w: 38, h: 30,
    draw: (W) => header(ctx, W, `${NET}-top`) + codeLines(ctx, 3, 9, W - 16, 6) +
      `<rect x="${W - 12}" y="10" width="9" height="11" rx="1" ${ctx.paint({ fill: `${NET}-top`, stroke: "ink", sw: 0.6, dash: "2 1.6" })}/>` +
      `<path d="M${W - 7.5} 24.5a3 3 0 1 1 3-3" ${ctx.paint({ stroke: "ink", sw: 1 })}/><path d="M${W - 6.4} 21.5l2 1.2 1-2.1" ${ctx.paint({ stroke: "ink", sw: 1 })}/>`,
  });
  // The toolbox: a plum box with a handle, a wrench sticking out.
  const tx = c.x - 4, ty = c.y + 6, tw = 22, td = 12, th = 9;
  out += roundedBox(ctx, { x: tx, y: ty, z, w: tw, d: td, h: th, r: 1.6, material: NET });
  out += roundedBox(ctx, { x: tx + 3, y: ty + 2.5, z: z + th, w: 2.4, d: 2.4, h: 7, r: 1, material: "metal" });
  out += sphere(ctx, { cx: tx + 4.2, cy: ty + 3.7, cz: z + th + 8, r: 2.2, fill: "metal-top", shine: false });
  out += roundedBox(ctx, { x: tx + tw - 7, y: ty + 3, z: z + th, w: 3, d: 2.4, h: 4, r: 1, material: "yellow" });
  const ym = ty + td / 2 - 1, xm = tx + tw / 2;
  out += slab(ctx, { y: ym, t: 2, material: "charcoal", pts: [...ring(xm, z + th, 6.5, 0, 180, 14), ...ring(xm, z + th, 4.6, 180, 0, 14)] });
  out += onFace(ctx, "left", tx, ty + td, z + th, `<rect x="2" y="2.4" width="${tw - 4}" height="2" rx="1" ${ctx.paint({ fill: `${NET}-right`, stroke: "ink", sw: 0.5 })}/>` +
    `<rect x="${tw / 2 - 2}" y="1.4" width="4" height="3.2" rx="0.6" ${ctx.paint({ fill: "metal-top", stroke: "ink", sw: 0.5 })}/>`);
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, prop, propH) => service({ id, group, name, desc, prop, propH });

export const awsApplicationMigrationService = svc("application-migration-service", "AWS Application Migration Service (MGN)", "Di chuyển ứng dụng lên AWS", mgnProp, 44);
export const awsTransformMgn = svc("transform-mgn", "AWS Transform MGN", "Hiện đại hóa quá trình di chuyển", transformMgnProp, 50);
export const awsApplicationDiscoveryService = svc("application-discovery-service", "AWS Application Discovery Service", "Khám phá hạ tầng hiện tại", discoveryProp, 31);
export const awsDatabaseMigrationService = svc("database-migration-service", "AWS Database Migration Service (DMS)", "Di chuyển database", dmsProp, 41);
export const awsSchemaConversionTool = svc("schema-conversion-tool", "AWS Schema Conversion Tool", "Chuyển đổi schema database", schemaConversionProp, 41);
export const awsDataSync = svc("datasync", "AWS DataSync", "Truyền và đồng bộ dữ liệu", dataSyncProp, 37);
export const awsTransferFamily = svc("transfer-family", "AWS Transfer Family", "SFTP, FTPS, FTP được quản lý", transferFamilyProp, 40);
export const awsMigrationHub = svc("migration-hub", "AWS Migration Hub", "Quản lý dự án migration", migrationHubProp, 35);
export const awsMigrationHubOrchestrator = svc("migration-hub-orchestrator", "AWS Migration Hub Orchestrator", "Điều phối migration", orchestratorProp, 35);
export const awsMigrationHubStrategy = svc("migration-hub-strategy", "AWS Migration Hub Strategy Recommendations", "Đề xuất chiến lược migration", strategyProp, 35);
export const awsMigrationHubRefactorSpaces = svc("migration-hub-refactor-spaces", "AWS Migration Hub Refactor Spaces", "Hiện đại hóa ứng dụng", refactorSpacesProp, 22);
export const awsMainframeModernization = svc("mainframe-modernization", "AWS Mainframe Modernization", "Hiện đại hóa mainframe, hạn chế một số hình thức triển khai", mainframeProp, 40);
export const awsTransform = svc("transform", "AWS Transform", "Hiện đại hóa bằng agentic AI", transformProp, 50);
export const awsElasticDisasterRecovery = svc("elastic-disaster-recovery", "AWS Elastic Disaster Recovery", "Phục hồi hệ thống sau thảm họa", drsProp, 50);
export const awsElasticVmwareService = svc("elastic-vmware-service", "Amazon Elastic VMware Service (EVS)", "Chạy VMware Cloud Foundation trên AWS", evsProp, 42);
export const awsMicroserviceExtractor = svc("microservice-extractor-dotnet", "AWS Microservice Extractor for .NET", "Tách ứng dụng thành microservice", microserviceExtractorProp, 36);
export const awsPortingAssistant = svc("porting-assistant-dotnet", "AWS Porting Assistant for .NET", "Chuyển đổi ứng dụng .NET", portingAssistantProp, 36);
export const awsToolkitDotnetRefactoring = svc("toolkit-dotnet-refactoring", "AWS Toolkit for .NET Refactoring", "Tái cấu trúc ứng dụng .NET", netRefactoringProp, 33);

/** Group 16, catalog order. */
export const MIGRATION_SERVICES = Object.freeze([
  awsApplicationMigrationService, awsTransformMgn, awsApplicationDiscoveryService, awsDatabaseMigrationService,
  awsSchemaConversionTool, awsDataSync, awsTransferFamily, awsMigrationHub, awsMigrationHubOrchestrator,
  awsMigrationHubStrategy, awsMigrationHubRefactorSpaces, awsMainframeModernization, awsTransform,
  awsElasticDisasterRecovery, awsElasticVmwareService, awsMicroserviceExtractor, awsPortingAssistant,
  awsToolkitDotnetRefactoring,
]);
