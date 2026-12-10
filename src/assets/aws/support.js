/**
 * Group 30 · Customer Enablement, Support & Professional Services – Hỗ trợ và
 * dịch vụ chuyên nghiệp (13 items).
 *
 * Built after the Compute template (`compute.js`):
 *   1. one `service()` per catalog item, each with its own prop drawing
 *   2. `reference()` for a service drawn in an earlier group (none here: no
 *      item of this group is listed in groups 1–29)
 *   3. the group list `SUPPORT_SERVICES`, in catalog order
 * Motifs: a red and white lifebuoy is AWS Support; a graduation cap is
 * learning; a bubble with "?" and a bubble with a tick are a question and its
 * answer (re:Post); two joined puzzle pieces are a partner; a person in a
 * hard hat is an engineer at the customer's side; a four-point star is AI.
 * Props draw around c = the centre of the footprint; keep them inside ±28.
 */

import { roundedBox, cylinder, onFace, sphere, polyhedron } from "../../core/shapes.js";
import { service } from "./service.js";
import { slab, server } from "./props.js";

const group = "customer-enablement";
const DEG = Math.PI / 180;
const f2 = (n) => n.toFixed(2);
/** The group colour: servers, shirts, answers, the briefcase. */
const CE = "aws-customer-enablement";

/* ---------- shared pieces ---------- */

/** Points of an arc in a plane, angles in degrees. */
function ring(cx, cy, r, a0, a1, n = 16) {
  const out = [];
  for (let k = 0; k <= n; k++) {
    const a = (a0 + ((a1 - a0) * k) / n) * DEG;
    out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return out;
}

/** A path through world points, drawn in screen space. `scaling`: the width grows with the drawing (for solids made of a wide stroke). */
function path3(ctx, pts, { color = "ink", sw = 1.4, cap = "round", scaling = false } = {}) {
  const d = pts.map((p) => ctx.P(...p).map(f2).join(" ")).join("L");
  return `<path d="M${d}" ${ctx.paint({ stroke: color, sw, cap, scaling })}/>`;
}

/** A tube through world points: dark outline, coloured core. */
const tube = (ctx, pts, core, w) => path3(ctx, pts, { sw: w + 1.8 }) + path3(ctx, pts, { color: core, sw: w, cap: "butt", scaling: true });

/** A rectangle on a face. */
const box2 = (ctx, u, v, w, h, fill, { rx = 0.6, sw = 0.5 } = {}) =>
  `<rect x="${f2(u)}" y="${f2(v)}" width="${f2(w)}" height="${f2(h)}" rx="${rx}" ${ctx.paint({ fill, stroke: "ink", sw })}/>`;

/** A circle on a face. */
const dot = (ctx, u, v, r, fill, sw = 0.5) =>
  `<circle cx="${f2(u)}" cy="${f2(v)}" r="${f2(r)}" ${ctx.paint({ fill, stroke: "ink", sw })}/>`;

/** A stroked path on a face. */
const line2 = (ctx, d, color = "ink", sw = 0.8, opacity) =>
  `<path d="${d}" ${ctx.paint({ stroke: color, sw, opacity })}/>`;

/** A filled outline on a face. */
const shape2 = (ctx, pts, fill, sw = 0.7) =>
  `<path d="M${pts.map((p) => p.map(f2).join(" ")).join("L")}Z" ${ctx.paint({ fill, stroke: "ink", sw })}/>`;

/** n text lines on a face, starting at (u, v). */
function lines(ctx, u, v, w, n, gap = 2.8, sw = 0.9) {
  let d = "";
  for (let k = 0; k < n; k++) d += `M${f2(u)} ${f2(v + k * gap)}h${f2(k === n - 1 && n > 1 ? w * 0.6 : w)}`;
  return line2(ctx, d, "ink", sw, 0.55);
}

/** A tick on a face, centred at (u, v), s its half width. */
const tick = (ctx, u, v, s, color = "ink", sw = 1.6) =>
  line2(ctx, `M${f2(u - s)} ${f2(v)}l${f2(s * 0.7)} ${f2(s * 0.75)}l${f2(s * 1.3)} ${f2(-s * 1.6)}`, color, sw);

/** A question mark on a face, centred at (u, v), s its half height. */
const question = (ctx, u, v, s, color = "ink", sw = 2) =>
  line2(ctx, `M${f2(u - s * 0.5)} ${f2(v - s * 0.5)}a${f2(s * 0.52)} ${f2(s * 0.52)} 0 1 1 ${f2(s * 0.84)} ${f2(s * 0.4)}q${f2(-s * 0.34)} ${f2(s * 0.2)} ${f2(-s * 0.34)} ${f2(s * 0.52)}` +
    `M${f2(u)} ${f2(v + s * 0.95)}v0.01`, color, sw);

/** A flat sheet or panel standing upright; `draw(w, h)` fills its front. */
const sheet = (ctx, { x, y, z, w, h, t = 1.6, r = 0.7, material = "paperwhite", draw }) =>
  roundedBox(ctx, { x, y, z, w, d: t, h, r, material }) + onFace(ctx, "left", x, y + t, z + h, draw(w, h));

/** A screen on a foot. `draw(w, h)` fills the display. */
function monitor(ctx, { x, y, z, w, h, draw }) {
  const m = x + w / 2;
  return roundedBox(ctx, { x: m - 7, y: y - 3, z, w: 14, d: 9, h: 2, r: 1.2, material: "metal" }) +
    roundedBox(ctx, { x: m - 2.5, y, z: z + 2, w: 5, d: 2, h: 6, r: 0.6, material: "metal" }) +
    sheet(ctx, { x, y, z: z + 8, w, h, t: 2.6, material: "charcoal", draw: () => `<g transform="translate(1.8 1.8)">${draw(w - 3.6, h - 3.6)}</g>` });
}

/** An upright speech bubble, its tail at the lower left (or lower right when `flip`). */
function speech(ctx, { x, y, z, w, h, t = 3, material = CE, flip = false, draw }) {
  const r = Math.min(4, h / 3), k = Math.min(1, h / 16);
  const pts = [
    ...ring(x + w - r, z + h - r, r, 0, 90, 4),
    ...ring(x + r, z + h - r, r, 90, 180, 4),
    ...(flip ? ring(x + r, z + r, r, 180, 270, 4) : ring(x + r, z + r, r, 180, 230, 2)),
    ...(flip ? [[x + w - r - 4 * k, z], [x + w, z - 5 * k]] : [[x, z - 5 * k], [x + r + 4 * k, z]]),
    ...(flip ? ring(x + w - r, z + r, r, 310, 360, 2) : ring(x + w - r, z + r, r, 270, 360, 4)),
  ];
  return slab(ctx, { y, t, material, pts }) + onFace(ctx, "left", x, y + t, z + h, draw(w, h));
}

/** A four-point star standing in the x–z plane: AI. */
function star4(ctx, { ox, y, oz, R }) {
  const pts = [];
  for (let k = 0; k < 8; k++) {
    const a = (90 + k * 45) * DEG, r = k % 2 === 0 ? R : R * 0.32;
    pts.push([ox + r * Math.cos(a), oz + r * Math.sin(a)]);
  }
  return slab(ctx, { y, t: 1.6, material: "yellow", pts });
}

/** A lifebuoy standing in the x–z plane: a torus, white with four red bands. W is the tube width. */
function lifebuoy(ctx, { cx, y, cz, R, W }) {
  const at = (a0, a1, n) => ring(cx, cz, R, a0, a1, n).map(([x, z]) => [x, y, z]);
  let out = path3(ctx, at(0, 360, 48), { sw: W + 2.8, scaling: true }) + path3(ctx, at(0, 360, 48), { color: "paperwhite-top", sw: W, scaling: true });
  for (const a of [45, 135, 225, 315]) out += path3(ctx, at(a - 22, a + 22, 10), { sw: W + 0.4, cap: "butt", scaling: true }) + path3(ctx, at(a - 19, a + 19, 10), { color: "red-top", sw: W, cap: "butt", scaling: true });
  return out;
}

/** The lifebuoy as a flat mark on a face. */
function buoyMark(ctx, u, v, r) {
  const w = r * 0.52;
  let out = `<circle cx="${f2(u)}" cy="${f2(v)}" r="${f2(r)}" ${ctx.paint({ stroke: "ink", sw: w + 1.2, scaling: true })}/><circle cx="${f2(u)}" cy="${f2(v)}" r="${f2(r)}" ${ctx.paint({ stroke: "paperwhite-top", sw: w, cap: "butt", scaling: true })}/>`;
  for (const a of [45, 135, 225, 315]) out += `<path d="M${ring(u, v, r, a - 22, a + 22, 5).map((p) => p.map(f2).join(" ")).join("L")}" ${ctx.paint({ stroke: "red-top", sw: w, cap: "butt", scaling: true })}/>`;
  return out;
}

/** A person: a body and a head. The head centre is 17.5·s above the ground. */
const person = (ctx, { cx, cy, z, s = 1, shirt = CE }) =>
  cylinder(ctx, { cx, cy, z, r: 5 * s, h: 13 * s, material: shirt }) +
  sphere(ctx, { cx, cy, cz: z + 17.5 * s, r: 4.5 * s, fill: "skin-top" });

/** A hard hat on a head of radius r centred at (cx, cy, cz). */
function hardHat(ctx, { cx, cy, cz, r, material = "yellow" }) {
  const R = r * 1.06, zb = cz + r * 0.3;
  const [sx, sy] = ctx.P(cx, cy, zb + 1);
  const a = R * 1.2247, b = R * 0.7071;
  return cylinder(ctx, { cx, cy, z: zb, r: R * 1.28, h: 1, material }) +
    `<path d="M${f2(sx - a)} ${f2(sy)}A${f2(a)} ${f2(a)} 0 0 1 ${f2(sx + a)} ${f2(sy)}A${f2(a)} ${f2(b)} 0 0 1 ${f2(sx - a)} ${f2(sy)}Z" ${ctx.paint({ fill: `${material}-top`, stroke: "ink" })}/>` +
    `<path d="M${f2(sx - a * 0.5)} ${f2(sy - a * 0.35)}A${f2(a * 0.6)} ${f2(a * 0.6)} 0 0 1 ${f2(sx - a * 0.05)} ${f2(sy - a * 0.68)}" ${ctx.paint({ stroke: "#ffffff", sw: 1.2, opacity: 0.6 })}/>`;
}

/** A gear standing in the x–z plane, with a hub. */
function gear(ctx, { ox, y, oz, R, t = 4, teeth = 8, material = "metal" }) {
  const pts = [];
  for (let k = 0; k < teeth; k++) {
    const a = (k * 360) / teeth, s = 360 / teeth;
    for (const [f, q] of [[-0.3, 0.78], [-0.19, 1], [0.19, 1], [0.3, 0.78]]) pts.push([ox + R * q * Math.cos((a + f * s) * DEG), oz + R * q * Math.sin((a + f * s) * DEG)]);
  }
  return slab(ctx, { y, t, material, pts }) + onFace(ctx, "left", ox, y + t, oz, dot(ctx, 0, 0, R * 0.36, "panel-left", 1));
}

/** A graduation cap: (cx, cy) its centre, z the bottom of its skull cap. */
function gradCap(ctx, { cx, cy, z, s = 1 }) {
  const b = 13 * s, zb = z + 7 * s;
  let out = cylinder(ctx, { cx, cy, z, r: 7.5 * s, h: 7 * s, material: "charcoal" });
  out += roundedBox(ctx, { x: cx - b, y: cy - b, z: zb, w: 2 * b, d: 2 * b, h: 2 * s, r: 1, material: CE });
  // The tassel runs from the button over the front edge.
  const Z = zb + 2 * s + 0.4;
  out += tube(ctx, [[cx, cy, Z], [cx + b * 0.2, cy + b + 0.6, Z], [cx + b * 0.2, cy + b + 0.6, Z - 9 * s]], "yellow-top", 1.2);
  out += roundedBox(ctx, { x: cx + b * 0.2 - 1.5 * s, y: cy + b, z: Z - 14 * s, w: 3 * s, d: 2 * s, h: 5.5 * s, r: 0.6, material: "yellow" });
  return out + cylinder(ctx, { cx, cy, z: zb + 2 * s, r: 1.8 * s, h: 1, material: "yellow" });
}

/**
 * Outline of a puzzle piece with a body s × s at (u, v), v growing upward.
 * Each side is 1 (knob out), -1 (socket) or 0 (flat).
 */
function puzzlePts(u, v, s, { right = 0, top = 0, left = 0, bottom = 0 }) {
  const k = s * 0.16, n = s * 0.09;
  // One side from (0, 0) to (s, 0); a knob bulges toward -y.
  const side = (dir) => dir === 0 ? [[0, 0]] : [[0, 0], [s / 2 - n, 0], ...ring(s / 2, -(n + k * 0.62) * dir, k, dir > 0 ? 125 : -125, dir > 0 ? 415 : -415, 12), [s / 2 + n, 0]];
  const place = (pts, ox, oy, a) => pts.map(([p, q]) => [ox + p * Math.cos(a) - q * Math.sin(a), oy + p * Math.sin(a) + q * Math.cos(a)]);
  return [
    ...place(side(bottom), u, v, 0), ...place(side(right), u + s, v, Math.PI / 2),
    ...place(side(top), u + s, v + s, Math.PI), ...place(side(left), u, v + s, -Math.PI / 2),
  ];
}

/** A closed or open padlock standing in the x–z plane. */
function padlock(ctx, { x, y, z, w, h, t = 4, material = "yellow" }) {
  const m = x + w / 2, r = w * 0.3, yy = y + t / 2;
  return tube(ctx, [[m + r, yy, z + h], ...ring(m, z + h + r * 0.7, r, 0, 180, 10).map(([a, b]) => [a, yy, b]), [m - r, yy, z + h]], "metal-top", 1.8) +
    roundedBox(ctx, { x, y, z, w, d: t, h, r: 1.2, material }) +
    onFace(ctx, "left", x, y + t, z + h, dot(ctx, w / 2, h * 0.42, w * 0.13, "ink", 0) + line2(ctx, `M${f2(w / 2)} ${f2(h * 0.45)}v${f2(h * 0.25)}`, "ink", 1.2));
}

/* ---------- props ---------- */

function supportProp(ctx, c) {
  // A big lifebuoy leans against a server: technical help.
  const z = c.z, R = 15, W = 10;
  let out = server(ctx, { x: c.x - 12, y: c.y - 24, z, w: 34, d: 24, h: 44, bays: 4, material: CE });
  return out + lifebuoy(ctx, { cx: c.x - 2, y: c.y + 15, cz: z + R + W / 2 - 1, R, W });
}

function supportApiProp(ctx, c) {
  // A code cube with "{ }" sends a support ticket down a cable.
  const z = c.z, s = 24, x = c.x - 27, y = c.y + 2;
  // The ticket: notches in its two sides, a lifebuoy mark on the stub.
  const tx = c.x + 2, ty = c.y - 17, w = 26, h = 38, n = z + 2 + h * 0.6, k = 3;
  let out = roundedBox(ctx, { x: tx + 3, y: ty - 3, z, w: w - 6, d: 9, h: 2.4, r: 1, material: "charcoal" });
  out += slab(ctx, { y: ty, t: 2.6, material: CE, pts: [[tx, z + 2], [tx + w, z + 2], ...ring(tx + w, n, k, 270, 90, 6), [tx + w, z + 2 + h], [tx, z + 2 + h], ...ring(tx, n, k, 90, -90, 6)] });
  out += onFace(ctx, "left", tx, ty + 2.6, z + 2 + h, buoyMark(ctx, w / 2, 7.6, 4) +
    `<path d="M${k + 1.6} ${f2(h * 0.4)}H${w - k - 1.6}" ${ctx.paint({ stroke: "ink", sw: 0.9, dash: "1.8 1.8" })}/>` +
    box2(ctx, 3.4, h * 0.5, w - 6.8, 13.5, "paperwhite-top", { rx: 1 }) + lines(ctx, 6, h * 0.5 + 3.6, w - 12, 3, 3.2));
  // The cable from the cube to the ticket's stand.
  out += tube(ctx, [[x + s - 2, y + 9, z + 3], [c.x + 15, y + 9, z + 2], [c.x + 15, ty + 6, z + 2]], "charcoal-top", 2);
  out += roundedBox(ctx, { x, y, z, w: s, d: s, h: s, r: 3, material: "blue" });
  const brace = (u, d) => `M${u + d * 3.4} 5.4h${-d * 0.8}q${-d * 1.8} 0 ${-d * 1.8} 1.8v2.6q0 2.2 ${-d * 2} 2.2q${d * 2} 0 ${d * 2} 2.2v2.6q0 1.8 ${d * 1.8} 1.8h${d * 0.8}`;
  return out + onFace(ctx, "left", x, y + s, z + s, line2(ctx, brace(5.6, 1) + brace(s - 5.6, -1), "ink", 1.8) + [-2.6, 0, 2.6].map((u) => dot(ctx, s / 2 + u, 12, 0.7, "ink", 0)).join(""));
}

function managedServicesProp(ctx, c) {
  // Two servers looked after by an operator; a gear turns beside them.
  const z = c.z;
  let out = server(ctx, { x: c.x - 24, y: c.y - 26, z, w: 24, d: 22, h: 46, bays: 4, material: CE });
  out += server(ctx, { x: c.x + 3, y: c.y - 26, z, w: 24, d: 22, h: 36, bays: 3 });
  out += gear(ctx, { ox: c.x + 14, y: c.y + 9, oz: z + 12, R: 12, t: 5, material: "yellow" });
  // The operator wears a headset and holds a checklist.
  const px = c.x - 16, py = c.y + 12, s = 1.35, hz = z + 17.5 * s, r = 4.5 * s;
  const band = ring(0, 0, r + 0.9, 180, 0, 20).map(([a, b]) => [px + a, py, hz + b]);
  out += tube(ctx, band, "charcoal-top", 1.8) + person(ctx, { cx: px, cy: py, z, s }) + tube(ctx, band.slice(5), "charcoal-top", 1.8);
  out += onFace(ctx, "right", px + r + 1, py, hz, dot(ctx, 0, 0, 2.8, "charcoal-right", 1));
  return out + sheet(ctx, { x: px - 4, y: py + 8, z: z + 4, w: 12, h: 13, t: 1.4, draw: (w) => [0, 1, 2].map((k) => tick(ctx, 3.2, 3.4 + k * 3.5, 1.2, "ink", 0.9) + line2(ctx, `M6 ${3.4 + k * 3.5}h${w - 8.2}`, "ink", 0.8, 0.55)).join("") });
}

function incidentProp(ctx, c) {
  // A monitor catches a spike in the signal; a fire extinguisher stands ready.
  const z = c.z, mx = c.x - 18, my = c.y - 18;
  let out = monitor(ctx, { x: mx, y: my, z, w: 44, h: 34, draw: (w, h) => {
    const p = [[0, 0.7], [0.14, 0.64], [0.26, 0.72], [0.38, 0.66], [0.5, 0.7], [0.62, 0.2], [0.74, 0.74], [0.86, 0.66], [1, 0.7]].map(([a, b], k) => `${k ? "L" : "M"}${f2(2 + a * (w - 4))} ${f2(b * h)}`).join("");
    return box2(ctx, 0, 0, w, h, "paperwhite-top", { rx: 1 }) + line2(ctx, `M2 ${f2(h * 0.4)}H${f2(w - 2)}`, "ink", 0.6, 0.35) + line2(ctx, p, `${CE}-right`, 2.2) +
      dot(ctx, 2 + 0.62 * (w - 4), h * 0.2, 3.4, "red-top", 0.9);
  } });
  // The alarm light on the monitor.
  out += cylinder(ctx, { cx: mx + 8, cy: my + 1.3, z: z + 42, r: 3.6, h: 1.6, material: "charcoal" }) + sphere(ctx, { cx: mx + 8, cy: my + 1.3, cz: z + 46, r: 3, fill: "red-top" });
  // The extinguisher: body, label, neck, lever and hose.
  const ex = c.x - 10, ey = c.y + 15, r = 7.4, h = 24;
  out += cylinder(ctx, { cx: ex, cy: ey, z, r, h, material: "red" });
  const on = (a, v) => [ex + r * Math.cos(a * DEG), ey + r * Math.sin(a * DEG), z + v];
  const band = [...ring(0, 0, 1, 25, 105, 10).map((_, k) => on(25 + k * 8, 15)), ...ring(0, 0, 1, 25, 105, 10).map((_, k) => on(105 - k * 8, 7))];
  out += `<path d="M${band.map((p) => ctx.P(...p).map(f2).join(" ")).join("L")}Z" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.8 })}/>`;
  out += cylinder(ctx, { cx: ex, cy: ey, z: z + h, r: 3.4, h: 3, material: "charcoal" });
  out += tube(ctx, [[ex + 2, ey, z + h + 4], [ex + 9, ey, z + h + 3], [ex + 10.5, ey, z + h - 4], [ex + 10.5, ey, z + 8]], "charcoal-top", 2);
  return out + roundedBox(ctx, { x: ex - 7, y: ey - 1.5, z: z + h + 3, w: 12, d: 3, h: 2, r: 0.6, material: "metal" }) +
    roundedBox(ctx, { x: ex - 8, y: ey - 1.5, z: z + h + 6.4, w: 11, d: 3, h: 1.8, r: 0.6, material: "red" });
}

function professionalServicesProp(ctx, c) {
  // An office tower, and the consultant's briefcase at its door.
  const z = c.z, x = c.x - 8, y = c.y - 26, w = 32, d = 26, h = 54;
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 1.6, material: "stone" });
  const panes = (W, shade) => {
    let f = "";
    for (let r = 0; r < 5; r++) for (let q = 0; q < 3; q++) f += box2(ctx, 3 + q * ((W - 5) / 3), 4 + r * 9.6, (W - 5) / 3 - 1.4, 6.6, (r * 2 + q) % 5 === 1 ? `yellow-${shade}` : `blue-${shade}`, { rx: 0.6, sw: 0.7 });
    return f;
  };
  out += onFace(ctx, "left", x, y + d, z + h, panes(w, "left")) + onFace(ctx, "right", x + w, y + d, z + h, panes(d, "right"));
  out += roundedBox(ctx, { x: x + 5, y: y + 5, z: z + h, w: 11, d: 9, h: 4, r: 0.8, material: "metal" });
  // The briefcase.
  const bx = c.x - 27, by = c.y + 9, bw = 38, bd = 13, bh = 24, my = by + bd / 2, m = bx + bw / 2;
  out += roundedBox(ctx, { x: bx, y: by, z, w: bw, d: bd, h: bh, r: 2.6, material: CE });
  out += onFace(ctx, "left", bx, by + bd, z + bh, line2(ctx, `M2.4 ${bh * 0.42}H${bw - 1}`, "ink", 1.2) + [9, bw - 13].map((u) => box2(ctx, u, bh * 0.42 - 2.6, 4, 5.2, "yellow-top", { rx: 0.8, sw: 0.9 })).join(""));
  out += onFace(ctx, "right", bx + bw, by + bd, z + bh, line2(ctx, `M0 ${bh * 0.42}H${bd - 1}`, "ink", 1.2));
  return out + tube(ctx, [[m - 7, my, z + bh], [m - 7, my, z + bh + 4], [m - 5, my, z + bh + 6], [m + 5, my, z + bh + 6], [m + 7, my, z + bh + 4], [m + 7, my, z + bh]], "charcoal-top", 2.4);
}

function forwardDeployedProp(ctx, c) {
  // An engineer in a hard hat works at a field desk beside a planted flag; AI comes out of the laptop.
  const z = c.z, fx = c.x + 21, fy = c.y - 21;
  // The flag marks the customer's ground.
  let out = cylinder(ctx, { cx: fx, cy: fy, z, r: 5, h: 2.4, material: "stone" });
  out += tube(ctx, [[fx, fy, z + 2.4], [fx, fy, z + 52]], "metal-top", 1.8);
  out += slab(ctx, { y: fy - 0.5, t: 1.4, material: CE, pts: [[fx - 21, z + 36], [fx - 1, z + 36], [fx - 1, z + 51], [fx - 21, z + 51], [fx - 16, z + 43.5]] });
  const px = c.x - 4, py = c.y - 7, s = 1.75, hz = z + 17.5 * s;
  out += person(ctx, { cx: px, cy: py, z, s, shirt: "blue" }) + hardHat(ctx, { cx: px, cy: py, cz: hz, r: 4.5 * s });
  // A folding desk, with the laptop seen from behind.
  const dx = c.x - 25, dy = c.y + 6, w = 46, d = 18, h = 13;
  for (const [a, b] of [[2, 2], [w - 4, 2], [2, d - 4], [w - 4, d - 4]]) out += roundedBox(ctx, { x: dx + a, y: dy + b, z, w: 2, d: 2, h, r: 0.5, material: "metal" });
  out += roundedBox(ctx, { x: dx, y: dy, z: z + h, w, d, h: 2.6, r: 1.6, material: "orange" });
  const lx = c.x - 15, ly = dy + 11, lz = z + h + 2.6;
  out += roundedBox(ctx, { x: lx, y: dy + 2, z: lz, w: 22, d: 11, h: 1.2, r: 0.8, material: "metal" });
  out += sheet(ctx, { x: lx, y: ly, z: lz + 1, w: 22, h: 13, t: 1.4, material: "charcoal", draw: (W, H) => dot(ctx, W / 2, H / 2, 2.4, `${CE}-top`, 0.8) });
  return out + star4(ctx, { ox: c.x - 9, y: ly - 1, oz: lz + 24, R: 8 });
}

function trainingProp(ctx, c) {
  // A graduation cap on a pile of books, and a rolled diploma with its ribbon.
  const z = c.z;
  let out = "", Z = z;
  const x = c.x - 18, y = c.y - 22;
  for (const [dx, dy, w, d, h, m] of [[0, 0, 40, 30, 8, "blue"], [3, 1, 36, 28, 7, "red"], [1, 2, 36, 27, 7, "green"]]) {
    // A cover with the pages showing on the right side.
    out += roundedBox(ctx, { x: x + dx, y: y + dy, z: Z, w, d, h, r: 1, material: m });
    out += onFace(ctx, "right", x + dx + w, y + dy + d, Z + h, box2(ctx, 1.6, 1.5, d - 2.4, h - 3, "paperwhite-top", { rx: 0.3, sw: 0.8 }) + line2(ctx, `M2.4 ${h / 2}h${d - 4.4}`, "ink", 0.5, 0.45));
    out += onFace(ctx, "left", x + dx, y + dy + d, Z + h, [5, w - 8].map((u) => line2(ctx, `M${u} 0.6V${h - 0.6}`, "ink", 0.9, 0.6)).join(""));
    Z += h;
  }
  out += gradCap(ctx, { cx: c.x + 1, cy: c.y - 7, z: Z, s: 1.12 });
  // The diploma lies in front.
  const r = 4.6, ry = c.y + 19, rz = z + r, x0 = c.x - 22, x1 = c.x + 14;
  out += path3(ctx, [[x0, ry, rz], [x1, ry, rz]], { sw: 2 * r * 1.2 + 2.4, cap: "round", scaling: true }) + path3(ctx, [[x0, ry, rz], [x1, ry, rz]], { color: "paperwhite-top", sw: 2 * r * 1.2, cap: "round", scaling: true });
  out += onFace(ctx, "right", x1 + 2, ry, rz, dot(ctx, 0, 0, r, "paperwhite-right", 1) + line2(ctx, `M${ring(0, 0, 1, 0, 540, 24).map(([a, b], k) => [a * (0.5 + k * 0.12), b * (0.5 + k * 0.12)].map(f2).join(" ")).join("L")}`, "ink", 0.7, 0.7));
  const m = (x0 + x1) / 2;
  out += path3(ctx, [[m - 2.8, ry, rz], [m + 2.8, ry, rz]], { sw: 2 * r * 1.2 + 2.4, cap: "butt", scaling: true }) + path3(ctx, [[m - 1.9, ry, rz], [m + 1.9, ry, rz]], { color: `${CE}-left`, sw: 2 * r * 1.2 + 0.4, cap: "butt", scaling: true });
  return out;
}

function skillBuilderProp(ctx, c) {
  // An online lesson on a screen; beside it the learner's skills grow as a tower of toy bricks.
  const z = c.z;
  let out = monitor(ctx, { x: c.x - 10, y: c.y - 22, z, w: 38, h: 32, draw: (w, h) =>
    box2(ctx, 0, 0, w, h, "paperwhite-top", { rx: 1 }) + box2(ctx, 2.4, 2.4, w - 4.8, h - 10, `${CE}-top`, { rx: 1, sw: 0.7 }) +
    dot(ctx, w / 2, (h - 5.2) / 2, 5.4, "paperwhite-top", 0.9) + shape2(ctx, [[w / 2 - 1.6, h / 2 - 5.4], [w / 2 + 3, h / 2 - 2.6], [w / 2 - 1.6, h / 2 + 0.2]], "ink", 0.6) +
    box2(ctx, 2.4, h - 5, w - 4.8, 2.4, "stone-left", { rx: 1.2 }) + box2(ctx, 2.4, h - 5, (w - 4.8) * 0.65, 2.4, "green-top", { rx: 1.2 }) });
  /** A toy brick with studs on top. */
  const brick = (x, y, bz, w, d, material) => {
    let b = roundedBox(ctx, { x, y, z: bz, w, d, h: 8, r: 0.8, material });
    const nx = Math.round(w / 8), ny = Math.round(d / 8);
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) b += cylinder(ctx, { cx: x + (i + 0.5) * (w / nx), cy: y + (j + 0.5) * (d / ny), z: bz + 8, r: 2.3, h: 1.6, material, sw: 1 });
    return b;
  };
  const x = c.x - 25, y = c.y + 3;
  out += brick(x, y, z, 32, 16, "blue");
  out += brick(x, y, z + 8, 24, 16, "yellow");
  out += brick(x, y, z + 16, 16, 16, "red");
  return out + gradCap(ctx, { cx: x + 8, cy: y + 8, z: z + 25.6, s: 0.72 });
}

/** The re:Post pair: a question, and its accepted answer in front. */
function repostPair(ctx, { x, y, z, k }) {
  return speech(ctx, { x: x + 14 * k, y, z: z + 20 * k, w: 34 * k, h: 25 * k, t: 4 * k, material: "paperwhite", flip: true, draw: (w, h) => question(ctx, w / 2, h / 2 - 0.6, 7.4 * k, "ink", 2.8 * k) }) +
    speech(ctx, { x, y: y + 20 * k, z: z + 6 * k, w: 34 * k, h: 23 * k, t: 4 * k, draw: (w, h) => dot(ctx, 8.6 * k, h / 2, 5.4 * k, "green-top", 0.9) + tick(ctx, 8.4 * k, h / 2, 2.6 * k, "ink", 1.7 * k) + lines(ctx, 17 * k, h / 2 - 3.6 * k, 12.6 * k, 3, 3.6 * k, 1.3 * k) });
}

function repostProp(ctx, c) {
  // A question and its accepted answer; the vote arrow beside them lifts the answer up.
  const z = c.z;
  let out = repostPair(ctx, { x: c.x - 24, y: c.y - 14, z, k: 1 });
  const ox = c.x + 21.5, y = c.y + 2, h = 20, w = 13;
  return out + slab(ctx, { y, t: 4, material: "orange", pts: [[ox - 3, z], [ox + 3, z], [ox + 3, z + h - 9], [ox + w / 2 + 1, z + h - 9], [ox, z + h], [ox - w / 2 - 1, z + h - 9], [ox - 3, z + h - 9]] });
}

function repostPrivateProp(ctx, c) {
  // The same question and answer, inside a walled yard with a padlock on its gate.
  const z = c.z, a = 27, t = 4, H = 30, h = 8;
  let out = roundedBox(ctx, { x: c.x - a, y: c.y - a, z, w: 2 * a, d: 2 * a, h: 2, r: 1.5, material: "stone" });
  const Z = z + 2;
  out += roundedBox(ctx, { x: c.x - a, y: c.y - a, z: Z, w: t, d: 2 * a, h: H, r: 0.8, material: CE });
  out += roundedBox(ctx, { x: c.x - a, y: c.y - a, z: Z, w: 2 * a, d: t, h: H, r: 0.8, material: CE });
  out += repostPair(ctx, { x: c.x - 19, y: c.y - 14, z: Z - 1, k: 0.78 });
  out += roundedBox(ctx, { x: c.x + a - t, y: c.y - a + t, z: Z, w: t, d: 2 * a - t, h, r: 0.8, material: CE });
  out += roundedBox(ctx, { x: c.x - a + t, y: c.y + a - t, z: Z, w: 2 * a - t, d: t, h, r: 0.8, material: CE });
  return out + padlock(ctx, { x: c.x - 7, y: c.y + a, z: z + 1, w: 14, h: 12 });
}

function builderCenterProp(ctx, c) {
  // Builders meet round a table, with the code they share in the middle.
  const z = c.z, at = (a, r) => [c.x + r * Math.cos(a * DEG), c.y + r * Math.sin(a * DEG)];
  const who = [[225, "blue"], [160, "green"], [290, "yellow"]];
  let out = "";
  for (const [a, shirt] of who) { const [cx, cy] = at(a, 21); out += person(ctx, { cx, cy, z, s: 1.4, shirt }); }
  out += cylinder(ctx, { cx: c.x + 2, cy: c.y + 2, z, r: 6, h: 11, material: "charcoal" });
  out += cylinder(ctx, { cx: c.x + 2, cy: c.y + 2, z: z + 11, r: 18, h: 3, material: CE });
  const s = 15, x = c.x + 2 - s / 2, y = c.y + 2 - s / 2, Z = z + 14;
  out += roundedBox(ctx, { x, y, z: Z, w: s, d: s, h: s, r: 2, material: "paperwhite" });
  out += onFace(ctx, "left", x, y + s, Z + s, line2(ctx, "M4.6 5l-2.4 2.6l2.4 2.6M10.4 5l2.4 2.6l-2.4 2.6M8.5 4.2l-2 6.8", "ink", 1.5));
  out += onFace(ctx, "right", x + s, y + s, Z + s, line2(ctx, "M3 4.4h6M3 7.4h9M3 10.4h4.6", `${CE}-right`, 1.6));
  // Two builders on the near side, at the table's left and right.
  for (const [a, shirt] of [[95, "orange"], [-5, "purple"]]) { const [cx, cy] = at(a, 23); out += person(ctx, { cx, cy, z, s: 1.4, shirt }); }
  return out;
}

function partnerCentralProp(ctx, c) {
  // A directory of partners on a board; in front, two puzzle pieces fit together.
  const z = c.z;
  let out = roundedBox(ctx, { x: c.x - 2, y: c.y - 24, z, w: 24, d: 8, h: 2.4, r: 1, material: "charcoal" });
  out += sheet(ctx, { x: c.x - 8, y: c.y - 21, z: z + 2, w: 36, h: 44, t: 2.6, r: 1, draw: (w) => {
    let f = box2(ctx, 0, 0, w, 7, "blue-left", { rx: 1, sw: 0.9 }) + [4, 7.6].map((u) => dot(ctx, u, 3.5, 1.1, "paperwhite-top")).join("");
    ["yellow", "green", "red"].forEach((m, k) => {
      const v = 10 + k * 10.6;
      f += box2(ctx, 3, v, w - 6, 8.6, "stone-top", { rx: 1.2 }) + dot(ctx, 8, v + 3.1, 1.8, "skin-top") + `<path d="M4.8 ${f2(v + 7.8)}q0 -3 3.2 -3t3.2 3Z" ${ctx.paint({ fill: `${m}-top`, stroke: "ink", sw: 0.5 })}/>` + lines(ctx, 14, v + 3, w - 20, 2, 2.8);
    });
    return f;
  } });
  const s = 22, x = c.x - 27, y = c.y + 12, Z = z;
  out += slab(ctx, { y, t: 6, smooth: true, material: CE, pts: puzzlePts(x, Z, s, { top: 1, right: -1 }) });
  return out + slab(ctx, { y, t: 6, smooth: true, material: "blue", pts: puzzlePts(x + s, Z, s, { left: 1, top: -1 }) });
}

function diagnosticToolsProp(ctx, c) {
  // A test meter with its two probes on a server; the puzzle piece on the meter says: for partners.
  const z = c.z, sx = c.x + 1, sy = c.y - 25;
  let out = server(ctx, { x: sx, y: sy, z, w: 26, d: 24, h: 42, bays: 3 });
  const x = c.x - 26, y = c.y + 5, w = 27, d = 11, h = 38, top = z + h;
  // The probes: from the meter's side to the server's front.
  const probe = (u, v, color, off) => {
    const tip = [sx + u, sy + 24, z + v], grip = [sx + u, sy + 33, z + v + 2];
    // The lead hangs in one curve from the meter to the grip.
    const a = [x + w, y + 5, z + 8 + off], m1 = [x + w + 14, y + 8, z - 4 + off], m2 = [sx + u + 4, sy + 44, z + v - 22];
    const lead = Array.from({ length: 17 }, (_, k) => { const t = k / 16, q = 1 - t; return a.map((p, i) => q * q * q * p + 3 * q * q * t * m1[i] + 3 * q * t * t * m2[i] + t * t * t * grip[i]); });
    return tube(ctx, lead, `${color}-top`, 1.6) +
      path3(ctx, [tip, grip], { sw: 1.6 }) + tube(ctx, [[sx + u, sy + 28, z + v + 0.9], grip], `${color}-top`, 3.4);
  };
  out += probe(13, 33, "red", 8) + probe(21, 21, "charcoal", 0);
  out += roundedBox(ctx, { x, y, z, w, d, h, r: 2.4, material: CE });
  const marks = ring(w / 2, 15, 8.4, 200, 340, 6).map(([a, b]) => { const q = [w / 2 + (a - w / 2) * 0.8, 15 + (b - 15) * 0.8]; return `M${f2(a)} ${f2(b)}L${q.map(f2).join(" ")}`; }).join("");
  return out + onFace(ctx, "left", x, y + d, top, box2(ctx, 3, 3.4, w - 6, 14, "paperwhite-top", { rx: 1.4, sw: 0.9 }) + line2(ctx, marks, "ink", 0.9) + line2(ctx, `M${w / 2} 15L${w / 2 + 4.6} 8.6`, "red-right", 1.6) + dot(ctx, w / 2, 15, 1.4, "ink", 0) +
    dot(ctx, 8.4, 27.4, 4.8, "charcoal-left", 0.9) + line2(ctx, "M8.4 27.4l2.4 -3", "paperwhite-top", 1.3) +
    shape2(ctx, puzzlePts(0, 0, 8, { right: 1, top: 1 }).map(([a, b]) => [15.2 + a, 32 - b]), "blue-top", 0.9));
}

/* ---------- services ---------- */

const svc = (id, name, desc, prop, propH) => service({ id, group, name, desc, prop, propH });

export const awsSupport = svc("support", "AWS Support", "Hỗ trợ kỹ thuật", supportProp, 44);
export const awsSupportApi = svc("support-api", "AWS Support API", "API quản lý yêu cầu hỗ trợ", supportApiProp, 40);
export const awsManagedServices = svc("managed-services", "AWS Managed Services (AMS)", "Vận hành hạ tầng được quản lý", managedServicesProp, 46);
export const awsIncidentDetection = svc("incident-detection-response", "AWS Incident Detection and Response", "Phát hiện và xử lý sự cố", incidentProp, 50);
export const awsProfessionalServices = svc("professional-services", "AWS Professional Services", "Tư vấn và triển khai doanh nghiệp", professionalServicesProp, 58);
export const awsForwardDeployed = svc("forward-deployed-engineering", "AWS Forward Deployed Engineering", "Hỗ trợ triển khai AI thực tế", forwardDeployedProp, 52);
export const awsTrainingCertification = svc("training-certification", "AWS Training and Certification", "Đào tạo và chứng chỉ", trainingProp, 33);
export const awsSkillBuilder = svc("skill-builder", "AWS Skill Builder", "Nền tảng học AWS", skillBuilderProp, 40);
export const awsRepost = svc("repost", "AWS re:Post", "Cộng đồng hỗ trợ kỹ thuật", repostProp, 45);
export const awsRepostPrivate = svc("repost-private", "AWS re:Post Private", "Nền tảng tri thức nội bộ", repostPrivateProp, 37);
export const awsBuilderCenter = svc("builder-center", "AWS Builder Center", "Cộng đồng nhà phát triển", builderCenterProp, 31);
export const awsPartnerCentral = svc("partner-central", "AWS Partner Central", "Quản lý đối tác AWS", partnerCentralProp, 46);
export const awsDiagnosticTools = svc("diagnostic-tools", "AWS Diagnostic Tools", "Công cụ chẩn đoán cho đối tác", diagnosticToolsProp, 42);

/** The 13 Customer Enablement, Support & Professional Services items, in catalog order. */
export const SUPPORT_SERVICES = Object.freeze([
  awsSupport, awsSupportApi, awsManagedServices, awsIncidentDetection, awsProfessionalServices,
  awsForwardDeployed, awsTrainingCertification, awsSkillBuilder, awsRepost, awsRepostPrivate,
  awsBuilderCenter, awsPartnerCentral, awsDiagnosticTools,
]);
