/**
 * Group 12 · Management & Governance – Quản trị hạ tầng (30 items).
 *
 * Built after the Compute template (`compute.js`):
 *   1. one `service()` per catalog item, each with its own prop drawing
 *   2. `reference()` for a service drawn in an earlier group (none here: no
 *      item of this group is listed in groups 1–11)
 *   3. the group list `MANAGEMENT_SERVICES`, in catalog order
 * Motifs: a gear in the group colour is management (the Systems Manager
 * family); footprints are an activity trail (CloudTrail); a classical column
 * is a well-architected design; a screen of tiles is the console.
 * Props draw around c = the centre of the footprint; keep them inside ±28.
 */

import { roundedBox, cylinder, sphere, onFace, polyhedron } from "../../core/shapes.js";
import { service } from "./service.js";
import { server, slab, crate, ghostBox } from "./props.js";

const group = "management";
const DEG = Math.PI / 180;
const f2 = (n) => n.toFixed(2);
/** The group colour, used for gears, headers and highlights. */
const MG = "aws-management";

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

/** Text lines on a face, starting at local (u, v). */
function textLines(ctx, u, v, w, n, gap = 4) {
  let f = "";
  for (let k = 0; k < n; k++) f += `<path d="M${f2(u)} ${f2(v + k * gap)}h${f2(w - (k % 3) * 3)}" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.45 })}/>`;
  return f;
}

/** A check mark at local (u, v), size s. */
const tick = (ctx, u, v, s = 1, color = "green-left", sw = 1.6) =>
  `<path d="M${f2(u - 3 * s)} ${f2(v)}L${f2(u - s)} ${f2(v + 2.4 * s)}L${f2(u + 3.2 * s)} ${f2(v - 2.6 * s)}" ${ctx.paint({ stroke: color, sw })}/>`;

/** A flat gear sign at local (u, v), outer radius R. */
function gearSign(ctx, u, v, R = 4, fill = `${MG}-top`) {
  let d = "";
  const n = 8;
  for (let k = 0; k < n * 2; k++) {
    const a0 = ((k - 0.5) * 180) / n, a1 = ((k + 0.5) * 180) / n;
    const r = k % 2 === 0 ? R : R * 0.74;
    for (const a of [a0, a1]) d += `${d ? "L" : "M"}${f2(u + r * Math.cos(a * DEG))} ${f2(v + r * Math.sin(a * DEG))}`;
  }
  return `<path d="${d}Z" ${ctx.paint({ fill, stroke: "ink", sw: 0.6 })}/>` +
    `<circle cx="${f2(u)}" cy="${f2(v)}" r="${f2(R * 0.32)}" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.5 })}/>`;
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

/** An upright gear in the group colour with a hub on its face. */
function gear(ctx, { ox, y, oz, R, t = 3, material = MG, teeth = 8 }) {
  let out = slab(ctx, { y, t, material, pts: gearPts(ox, oz, R, teeth) });
  const h = R * 0.36;
  out += onFace(ctx, "left", ox - h, y + t, oz + h,
    `<circle cx="${f2(h)}" cy="${f2(h)}" r="${f2(h)}" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.7 })}/>` +
    `<circle cx="${f2(h)}" cy="${f2(h)}" r="${f2(h * 0.4)}" ${ctx.paint({ fill: "charcoal-top" })}/>`);
  return out;
}

/** A straight line between two world points, drawn in screen space. */
function line3(ctx, a, b, { color = "ink", sw = 1.4, dash, opacity } = {}) {
  const p = ctx.P(...a), q = ctx.P(...b);
  return `<path d="M${f2(p[0])} ${f2(p[1])}L${f2(q[0])} ${f2(q[1])}" ${ctx.paint({ stroke: color, sw, dash, opacity })}/>`;
}

/** A cable between two world points: dark outline, coloured core. */
function cable(ctx, a, b, core = "charcoal-top", w = 1.6) {
  return line3(ctx, a, b, { sw: w + 1.4 }) + line3(ctx, a, b, { color: core, sw: w });
}

/** A cone standing on (cx, cy, z), radius r, height h. */
function cone(ctx, { cx, cy, z, r, h, material = "red", n = 16 }) {
  const base = ring(cx, cy, r, 0, 360, n).slice(0, -1);
  const apex = [cx, cy, z + h];
  const faces = base.map((p, i) => {
    const q = base[(i + 1) % base.length];
    return { pts: [[p[0], p[1], z], [q[0], q[1], z], apex] };
  });
  faces.push({ pts: base.map((p) => [p[0], p[1], z]).reverse() });
  return polyhedron(ctx, { material, faces });
}

/** A footprint on the ground at (x, y), turned by `a` degrees. */
function footprint(ctx, x, y, a, fill = `${MG}-left`) {
  return onFace(ctx, "top", x, y, 0,
    `<g transform="rotate(${f2(a)})"><ellipse cx="0" cy="0" rx="2.6" ry="1.5" ${ctx.paint({ fill, stroke: "ink", sw: 0.5 })}/>` +
    `<ellipse cx="3.6" cy="0" rx="1.1" ry="1.2" ${ctx.paint({ fill, stroke: "ink", sw: 0.5 })}/></g>`);
}

/** A trail of footprints along a list of ground points. */
function trail(ctx, pts, fill) {
  let out = "";
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b] = [pts[i], pts[i + 1]];
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const side = i % 2 === 0 ? 1.8 : -1.8;
    out += footprint(ctx, a[0] - Math.sin(ang) * side, a[1] + Math.cos(ang) * side, ang / DEG, fill);
  }
  return out;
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

/** A classical column: base, fluted shaft, capital. (cx, cy) its axis. */
function column(ctx, { cx, cy, z, h, r = 5.5, material = "paperwhite", cap = "paperwhite" }) {
  let out = roundedBox(ctx, { x: cx - r - 3, y: cy - r - 3, z, w: 2 * r + 6, d: 2 * r + 6, h: 3, r: 1, material: cap });
  out += cylinder(ctx, { cx, cy, z: z + 3, r, h: h - 6, material });
  // Flutes on the side facing the viewer.
  for (const a of [20, 45, 70]) {
    const px = cx + r * 0.98 * Math.cos(a * DEG), py = cy + r * 0.98 * Math.sin(a * DEG);
    out += line3(ctx, [px, py, z + 4.5], [px, py, z + h - 4.5], { sw: 0.7, opacity: 0.4 });
  }
  out += roundedBox(ctx, { x: cx - r - 3, y: cy - r - 3, z: z + h - 3, w: 2 * r + 6, d: 2 * r + 6, h: 3, r: 1, material: cap });
  return out;
}

/* ---------- props ---------- */

function organizationsProp(ctx, c) {
  // A tree: one tall block in the group colour joined to three smaller account blocks. Many accounts under one root.
  const z = c.z, root = [c.x - 14, c.y - 14];
  const kids = [[c.x + 21, c.y + 1, "blue"], [c.x + 11, c.y + 11, "yellow"], [c.x + 1, c.y + 21, "green"]];
  let lines = "";
  for (const [kx, ky] of kids) lines += `<path d="M${f2(root[0] - c.x)} ${f2(root[1] - c.y)}L${f2(kx - c.x)} ${f2(ky - c.y)}" ${ctx.paint({ stroke: "ink", sw: 1.6 })}/>`;
  let out = onFace(ctx, "top", c.x, c.y, z, lines);
  out += roundedBox(ctx, { x: root[0] - 7, y: root[1] - 7, z, w: 14, d: 14, h: 22, r: 2, material: MG });
  out += onFace(ctx, "left", root[0] - 7, root[1] + 7, z + 22, gearSign(ctx, 7, 6, 3.6, "paperwhite-top"));
  for (const [kx, ky, m] of kids) {
    out += roundedBox(ctx, { x: kx - 5, y: ky - 5, z, w: 10, d: 10, h: 10, r: 1.6, material: m });
    out += onFace(ctx, "left", kx - 5, ky + 5, z + 10, `<path d="M2.5 3.5h5M2.5 6h3.5" ${ctx.paint({ stroke: "ink", sw: 0.7, opacity: 0.5 })}/>`);
  }
  return out;
}

function controlTowerProp(ctx, c) {
  // An airport control tower: a glass cab on a tall shaft, set up to watch over a landing zone.
  const z = c.z, cx = c.x, cy = c.y;
  let out = roundedBox(ctx, { x: cx - 13, y: cy - 13, z, w: 26, d: 26, h: 3, r: 3, material: "stone" });
  out += onFace(ctx, "top", cx - 13, cy - 13, z + 3, `<path d="M3 13h20M13 3v20" ${ctx.paint({ stroke: "yellow-left", sw: 1.2, dash: "2.5 2" })}/>`);
  out += cylinder(ctx, { cx, cy, z: z + 3, r: 5, h: 26, material: "paperwhite" });
  out += cylinder(ctx, { cx, cy, z: z + 29, r: 9, h: 2, material: MG });
  out += cylinder(ctx, { cx, cy, z: z + 31, r: 9.5, h: 7, material: "blue" });
  // Window bars on the glass, on the side facing the viewer.
  for (const a of [5, 45, 85]) {
    const px = cx + 9.5 * Math.cos(a * DEG), py = cy + 9.5 * Math.sin(a * DEG);
    out += line3(ctx, [px, py, z + 31], [px, py, z + 38], { sw: 1 });
  }
  out += cylinder(ctx, { cx, cy, z: z + 38, r: 11, h: 2, material: MG });
  out += cylinder(ctx, { cx, cy, z: z + 40, r: 0.8, h: 6, material: "metal" });
  out += sphere(ctx, { cx, cy, cz: z + 46.5, r: 1.4, fill: "red-top", shine: false });
  return out;
}

function controlCatalogProp(ctx, c) {
  // A card index cabinet with one drawer pulled out, a checked card on top: a catalog of governance controls.
  const z = c.z, x = c.x - 16, y = c.y - 16, w = 30, d = 24, h = 28;
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 2, material: MG });
  let front = "";
  for (let r = 0; r < 3; r++) for (let k = 0; k < 2; k++) {
    if (r === 1 && k === 1) continue;
    const u = 2.5 + k * 13, v = 2.5 + r * 8.4;
    front += `<rect x="${u}" y="${f2(v)}" width="12" height="7.4" rx="1" ${ctx.paint({ fill: `${MG}-left`, stroke: "ink", sw: 0.7 })}/>`;
    front += `<rect x="${u + 3.5}" y="${f2(v + 1.4)}" width="5" height="2.4" rx="0.4" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.4 })}/>`;
    front += `<path d="M${u + 4} ${f2(v + 5.4)}h4" ${ctx.paint({ stroke: "ink", sw: 1.2 })}/>`;
  }
  out += onFace(ctx, "left", x, y + d, z + h, front);
  // The open drawer with index cards standing in it.
  const dx = x + 15.5, dz = z + h - 2.5 - 8.4 - 7.4, dy = y + d;
  out += roundedBox(ctx, { x: dx, y: dy - 4, z: dz, w: 12, d: 14, h: 6, r: 1, material: "paperwhite", top: "charcoal-top" });
  for (let k = 0; k < 3; k++) {
    out += panel(ctx, { x: dx + 1.5, y: dy + 1 + k * 3, z: dz + 2, w: 9, h: 7, t: 0.6, material: "paperwhite" });
  }
  out += panel(ctx, {
    x: dx + 1.5, y: dy + 9.4, z: dz + 2, w: 9, h: 8, t: 0.6, material: "paperwhite",
    draw: () => tick(ctx, 4.5, 4, 0.7, "green-left", 1.3),
  });
  out += onFace(ctx, "left", dx, dy + 10, dz + 6, `<path d="M4 3h4" ${ctx.paint({ stroke: "ink", sw: 1.2 })}/>`);
  return out;
}

function accountManagementProp(ctx, c) {
  // Three account cards standing one behind the other, the front one with a gear: settings of each account.
  const z = c.z;
  let out = "";
  const cards = [[c.x - 10, c.y - 12, z + 10, "stone"], [c.x - 15, c.y - 4, z + 5, "blue"]];
  for (const [x, y, zz, m] of cards) {
    out += panel(ctx, { x, y, z: zz, w: 30, h: 20, t: 1.4, material: m, draw: (W) => `<rect x="2" y="2" width="${W - 4}" height="4" rx="1" ${ctx.paint({ fill: "paperwhite-top", opacity: 0.6 })}/>` });
  }
  const x = c.x - 20, y = c.y + 4;
  out += foot(ctx, { x: x + 5, y: y + 0.7, w: 28, z });
  out += panel(ctx, {
    x, y, z: z + 3, w: 36, h: 24, t: 1.6,
    draw: (W) => `<rect x="0" y="0" width="${W}" height="6" ${ctx.paint({ fill: `${MG}-top`, stroke: "ink", sw: 0.6 })}/>` +
      `<rect x="3" y="9" width="9" height="9" rx="1.4" ${ctx.paint({ fill: `${MG}-left`, stroke: "ink", sw: 0.6 })}/>` +
      textLines(ctx, 15, 11, 14, 2, 4) + gearSign(ctx, W - 6, 18.5, 3.6),
  });
  return out;
}

function consoleProp(ctx, c) {
  // A monitor showing a dashboard of tiles, a chart and a list: the web console to manage AWS.
  const z = c.z, x = c.x - 22, y = c.y - 2, w = 44, h = 28;
  let out = roundedBox(ctx, { x: c.x - 9, y: y - 6, z, w: 18, d: 12, h: 2, r: 2, material: "charcoal" });
  out += roundedBox(ctx, { x: c.x - 2, y: y - 1.5, z: z + 2, w: 4, d: 3, h: 7, r: 1, material: "metal" });
  out += panel(ctx, {
    x, y, z: z + 8, w, h, t: 2.4, material: "charcoal",
    draw: (W, H) => {
      let f = `<rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="1" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.5 })}/>`;
      f += `<rect x="2" y="2" width="${W - 4}" height="3.4" ${ctx.paint({ fill: `${MG}-left` })}/>`;
      const tiles = [["blue-top", 4, 7.5], [`${MG}-top`, 14.5, 7.5], ["green-top", 25, 7.5], ["yellow-top", 35.5, 7.5]];
      for (const [m, u, v] of tiles) f += `<rect x="${u}" y="${v}" width="8.5" height="6" rx="0.8" ${ctx.paint({ fill: m, stroke: "ink", sw: 0.5 })}/>`;
      for (let k = 0; k < 5; k++) {
        const bh = [5, 8, 6, 10, 7][k];
        f += `<rect x="${f2(5 + k * 3.4)}" y="${f2(24.5 - bh)}" width="2.4" height="${bh}" ${ctx.paint({ fill: `${MG}-right` })}/>`;
      }
      f += textLines(ctx, 24, 17, 15, 3, 3);
      return f;
    },
  });
  return out;
}

function mobileAppProp(ctx, c) {
  // A phone on a small stand, its screen a column of tiles: AWS in your pocket.
  const z = c.z, x = c.x - 10, y = c.y - 2, w = 20, h = 36;
  let out = roundedBox(ctx, { x: x + 1, y: y - 5, z, w: w - 2, d: 9, h: 3, r: 2, material: MG });
  out += panel(ctx, {
    x, y, z: z + 1, w, h, t: 2.4, material: "charcoal",
    draw: (W, H) => {
      let f = `<rect x="1.8" y="4" width="${W - 3.6}" height="${H - 8}" rx="1.2" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.5 })}/>`;
      f += `<path d="M${W / 2 - 2.5} 2h5" ${ctx.paint({ stroke: "metal-top", sw: 1 })}/>`;
      f += `<rect x="1.8" y="4" width="${W - 3.6}" height="3.6" ${ctx.paint({ fill: `${MG}-left` })}/>`;
      const rows = [["blue-top", "green-top"], [`${MG}-top`, "yellow-top"]];
      rows.forEach((row, r) => row.forEach((m, k) => {
        f += `<rect x="${f2(3.6 + k * 6.6)}" y="${f2(10 + r * 7)}" width="5.6" height="5.6" rx="0.8" ${ctx.paint({ fill: m, stroke: "ink", sw: 0.5 })}/>`;
      }));
      f += textLines(ctx, 4, 26, 11, 2, 2.6);
      f += `<circle cx="${W / 2}" cy="${H - 2}" r="1" ${ctx.paint({ fill: "metal-top" })}/>`;
      return f;
    },
  });
  return out;
}

function cloudFormationProp(ctx, c) {
  // A blueprint on the ground and blocks built on it, one still dashed: infrastructure built from a written plan.
  const z = c.z, x = c.x - 25, y = c.y - 25, s = 50;
  let out = roundedBox(ctx, { x, y, z, w: s, d: s, h: 1.2, r: 1, material: "blue" });
  let grid = "";
  for (let k = 1; k < 6; k++) grid += `<path d="M${k * 8.3} 2V${s - 2}M2 ${k * 8.3}H${s - 2}" ${ctx.paint({ stroke: "paperwhite-top", sw: 0.5, opacity: 0.55 })}/>`;
  grid += `<rect x="4" y="4" width="${s - 8}" height="${s - 8}" ${ctx.paint({ stroke: "paperwhite-top", sw: 0.8, dash: "2 1.6", opacity: 0.8 })}/>`;
  out += onFace(ctx, "top", x, y, z + 1.2, grid);
  const Z = z + 1.2, b = 12;
  out += roundedBox(ctx, { x: c.x - 15, y: c.y - 15, z: Z, w: b, d: b, h: b, r: 1.4, material: MG });
  out += roundedBox(ctx, { x: c.x - 15, y: c.y - 15, z: Z + b, w: b, d: b, h: b, r: 1.4, material: MG });
  out += roundedBox(ctx, { x: c.x - 2, y: c.y - 15, z: Z, w: b, d: b, h: b, r: 1.4, material: MG });
  out += roundedBox(ctx, { x: c.x - 15, y: c.y - 2, z: Z, w: b, d: b, h: b, r: 1.4, material: MG });
  out += ghostBox(ctx, { x: c.x - 2, y: c.y - 2, z: Z, w: b, d: b, h: b, material: MG });
  return out;
}

function configProp(ctx, c) {
  // A mixing desk: sliders on three tracks set to different places, lights on its front. Settings tracked over time.
  const z = c.z, x = c.x - 22, y = c.y - 15, w = 44, d = 30, h = 8;
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 2.5, material: "charcoal" });
  let tracks = "";
  for (let k = 0; k < 3; k++) tracks += `<rect x="4" y="${f2(5 + k * 9)}" width="${w - 8}" height="2" rx="1" ${ctx.paint({ fill: "ink", opacity: 0.55 })}/>`;
  out += onFace(ctx, "top", x, y, z + h, tracks);
  const knobs = [[x + 26, y + 5, MG], [x + 10, y + 14, "yellow"], [x + 32, y + 23, MG]];
  for (const [kx, ky, m] of knobs) out += roundedBox(ctx, { x: kx - 2.5, y: ky - 1.5, z: z + h, w: 5, d: 5, h: 4, r: 1, material: m });
  let front = "";
  for (let k = 0; k < 5; k++) front += `<circle cx="${6 + k * 8}" cy="4" r="1.4" ${ctx.paint({ fill: k === 3 ? "yellow-top" : "green-top", stroke: "ink", sw: 0.5 })}/>`;
  out += onFace(ctx, "left", x, y + d, z + h, front);
  return out;
}

function cloudTrailProp(ctx, c) {
  // Footprints walk up to a log sheet with time-stamped lines: a record of every action taken.
  const z = c.z;
  let out = panel(ctx, {
    x: c.x - 22, y: c.y - 22, z: z + 3, w: 30, h: 30, t: 1.6,
    draw: (W) => {
      let f = `<rect x="0" y="0" width="${W}" height="5" ${ctx.paint({ fill: `${MG}-top`, stroke: "ink", sw: 0.6 })}/>`;
      for (let k = 0; k < 5; k++) {
        f += `<circle cx="4" cy="${f2(9.5 + k * 4.2)}" r="1.2" ${ctx.paint({ fill: `${MG}-left`, stroke: "ink", sw: 0.4 })}/>`;
        f += `<path d="M7.5 ${f2(9.5 + k * 4.2)}h${f2(18 - (k % 3) * 4)}" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.45 })}/>`;
      }
      return f;
    },
  });
  out = foot(ctx, { x: c.x - 18, y: c.y - 21.2, w: 22, z }) + out;
  const pts = [[c.x + 22, c.y + 24], [c.x + 18, c.y + 17], [c.x + 12, c.y + 11], [c.x + 5, c.y + 6], [c.x - 1, c.y], [c.x - 6, c.y - 7], [c.x - 9, c.y - 13]];
  return trail(ctx, pts) + out;
}

function cloudTrailLakeProp(ctx, c) {
  // Footprints lead into a lake where log pages float: activity records kept in one place to query.
  const z = c.z, lx = c.x + 3, ly = c.y - 3;
  let out = trail(ctx, [[c.x - 26, c.y + 26], [c.x - 22, c.y + 22], [c.x - 17, c.y + 19], [c.x - 13, c.y + 15], [c.x - 9, c.y + 12]]);
  out += cylinder(ctx, { cx: lx, cy: ly, z, r: 19, h: 1.6, material: "blue" });
  out += onFace(ctx, "top", lx, ly, z + 1.6,
    `<path d="M-12 -4q3 -2 6 0t6 0M2 8q3 -2 6 0t6 0" ${ctx.paint({ stroke: "paperwhite-top", sw: 0.8, opacity: 0.7 })}/>`);
  const pages = [[lx - 9, ly - 6], [lx + 3, ly + 1], [lx - 2, ly + 9]];
  for (const [px, py] of pages) {
    out += roundedBox(ctx, { x: px - 4, y: py - 5, z: z + 1.6, w: 8, d: 10, h: 1.2, r: 0.6, material: "paperwhite" });
    out += onFace(ctx, "top", px - 4, py - 5, z + 2.8,
      `<rect x="0" y="0" width="8" height="2.2" ${ctx.paint({ fill: `${MG}-top` })}/><path d="M1.5 4.5h5M1.5 6.5h4M1.5 8.5h5" ${ctx.paint({ stroke: "ink", sw: 0.6, opacity: 0.5 })}/>`);
  }
  return out;
}

function systemsManagerProp(ctx, c) {
  // A server with a big gear on top: one place to run and patch your machines.
  const z = c.z;
  let out = server(ctx, { x: c.x - 13, y: c.y - 13, z, w: 26, d: 26, h: 24, bays: 3 });
  out += roundedBox(ctx, { x: c.x - 4, y: c.y - 3, z: z + 24, w: 8, d: 5, h: 3, r: 1, material: "charcoal" });
  out += gear(ctx, { ox: c.x, y: c.y - 1.5, oz: z + 37, R: 11, t: 3 });
  return out;
}

function ssmSapProp(ctx, c) {
  // Three stacked business modules with a gear beside them: an SAP system run and watched as one.
  const z = c.z, x = c.x - 22, y = c.y - 12, w = 28, d = 24;
  let out = "";
  const mods = [["blue", 9], ["teal", 9], ["blue", 9]];
  let Z = z;
  mods.forEach(([m, h], i) => {
    out += roundedBox(ctx, { x: x + i * 1.5, y: y + i * 1.5, z: Z, w: w - i * 3, d: d - i * 3, h, r: 2, material: m });
    out += onFace(ctx, "left", x + i * 1.5, y + d - i * 1.5, Z + h,
      `<rect x="3" y="2.5" width="6" height="4" rx="0.6" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.5 })}/>` + textLines(ctx, 12, 3.4, 10 - i * 2, 2, 2.4));
    Z += h + 0.5;
  });
  out += roundedBox(ctx, { x: c.x + 10, y: c.y - 6, z, w: 12, d: 7, h: 3, r: 1, material: "charcoal" });
  out += gear(ctx, { ox: c.x + 16, y: c.y - 3.5, oz: z + 13, R: 9.5, t: 3 });
  return out;
}

function appConfigProp(ctx, c) {
  // A switch box with two toggles, one on, and a flag on a pole: app settings and feature flags changed live.
  const z = c.z, x = c.x - 18, y = c.y - 10, w = 30, d = 22, h = 18;
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 2.5, material: "paperwhite" });
  const toggle = (u, v, on) =>
    `<rect x="${u}" y="${v}" width="14" height="6.4" rx="3.2" ${ctx.paint({ fill: on ? "green-top" : "stone-left", stroke: "ink", sw: 0.7 })}/>` +
    `<circle cx="${on ? u + 10.8 : u + 3.2}" cy="${v + 3.2}" r="2.5" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.6 })}/>`;
  out += onFace(ctx, "left", x, y + d, z + h, toggle(3, 3, true) + toggle(3, 10.5, false) +
    `<path d="M20 6.2h6M20 13.7h5" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.5 })}/>`);
  out += onFace(ctx, "right", x + w, y + d, z + h, gearSign(ctx, d / 2, h / 2, 5));
  // The flag on a pole standing on the lid.
  const px = c.x + 4, py = c.y - 1;
  out += cylinder(ctx, { cx: px, cy: py, z: z + h, r: 0.9, h: 22, material: "metal" });
  out += slab(ctx, { y: py - 0.4, t: 0.8, material: MG, pts: [[px + 0.8, z + h + 21], [px + 14, z + h + 18.5], [px + 11, z + h + 16], [px + 14, z + h + 13.5], [px + 0.8, z + h + 12]] });
  return out;
}

function serviceCatalogProp(ctx, c) {
  // A shelf of identical boxes in the group colour: approved, standard resources ready to take.
  const z = c.z, x0 = c.x - 24, x1 = c.x + 21, y = c.y - 8, d = 16;
  const post = (x) => roundedBox(ctx, { x, y, z, w: 3, d, h: 38, r: 0.8, material: "yellow" });
  const board = (zz) => roundedBox(ctx, { x: x0, y, z: zz, w: x1 + 3 - x0, d, h: 2, r: 0.8, material: "yellow" });
  let out = post(x0);
  out += board(z + 2);
  for (const k of [0, 1, 2]) out += crate(ctx, { x: x0 + 5 + k * 13, y: y + 3, z: z + 4, s: 10, material: MG });
  out += board(z + 18);
  for (const k of [0, 1, 2]) out += crate(ctx, { x: x0 + 5 + k * 13, y: y + 3, z: z + 20, s: 10, material: k === 1 ? "blue" : MG });
  out += board(z + 34);
  out += post(x1);
  return out;
}

function serviceQuotasProp(ctx, c) {
  // Three gauge tubes filled to different levels, a red ring marks the limit on each: how much of each service you may use.
  const z = c.z;
  let out = roundedBox(ctx, { x: c.x - 22, y: c.y - 8, z, w: 44, d: 16, h: 3, r: 2, material: "charcoal" });
  const tubes = [[c.x - 14, 9, "green"], [c.x, 17, MG], [c.x + 14, 24, "red"]];
  const H = 30, LIM = 22;
  for (const [tx, fill, m] of tubes) {
    out += cylinder(ctx, { cx: tx, cy: c.y, z: z + 3, r: 5, h: fill, material: m });
    out += cylinder(ctx, { cx: tx, cy: c.y, z: z + 3 + fill, r: 5, h: H - fill, material: "paperwhite" });
    if (fill < LIM) out += cylinder(ctx, { cx: tx, cy: c.y, z: z + 3 + LIM, r: 5.6, h: 1.2, material: "red" });
    else out += cylinder(ctx, { cx: tx, cy: c.y, z: z + 3 + LIM, r: 5.6, h: 1.2, material: "red" }) + cylinder(ctx, { cx: tx, cy: c.y, z: z + 4.2 + LIM, r: 5, h: fill - LIM - 1.2, material: m }) +
      cylinder(ctx, { cx: tx, cy: c.y, z: z + 3 + fill, r: 5, h: H - fill, material: "paperwhite" });
  }
  return out;
}

function resourceGroupsProp(ctx, c) {
  // A tray in the group colour holding a server, a disk stack and a box together: resources grouped by one tag.
  const z = c.z, x = c.x - 25, y = c.y - 25, s = 50;
  let out = roundedBox(ctx, { x, y, z, w: s, d: s, h: 3, r: 6, material: MG });
  out += onFace(ctx, "top", x, y, z + 3, `<rect x="3" y="3" width="${s - 6}" height="${s - 6}" rx="4" ${ctx.paint({ stroke: "paperwhite-top", sw: 1, dash: "3 2" })}/>`);
  out += server(ctx, { x: c.x - 18, y: c.y - 18, z: z + 3, w: 14, d: 14, h: 22, bays: 2 });
  out += cylinder(ctx, { cx: c.x + 10, cy: c.y - 8, z: z + 3, r: 7, h: 6, material: "blue" });
  out += cylinder(ctx, { cx: c.x + 10, cy: c.y - 8, z: z + 9.5, r: 7, h: 6, material: "blue" });
  out += crate(ctx, { x: c.x - 9, y: c.y + 4, z: z + 3, s: 13, material: "yellow" });
  return out;
}

function resourceExplorerProp(ctx, c) {
  // A compass lying flat with its needle: find any resource, in any region.
  const z = c.z, cx = c.x, cy = c.y, R = 22;
  let out = cylinder(ctx, { cx, cy, z, r: R, h: 5, material: MG });
  let face = `<circle r="${R - 3}" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.7 })}/>`;
  for (let k = 0; k < 16; k++) {
    const a = k * 22.5 * DEG, r0 = k % 4 === 0 ? R - 8 : R - 5.5;
    face += `<path d="M${f2(r0 * Math.cos(a))} ${f2(r0 * Math.sin(a))}L${f2((R - 3.5) * Math.cos(a))} ${f2((R - 3.5) * Math.sin(a))}" ${ctx.paint({ stroke: "ink", sw: k % 4 === 0 ? 1.2 : 0.6, opacity: 0.7 })}/>`;
  }
  // The needle points to the back left (north on the dial), red half first.
  face += `<path d="M-12 -12L2.2 -2.2L-2.2 2.2Z" ${ctx.paint({ fill: "red-top", stroke: "ink", sw: 0.6 })}/>`;
  face += `<path d="M12 12L2.2 -2.2L-2.2 2.2Z" ${ctx.paint({ fill: "metal-top", stroke: "ink", sw: 0.6 })}/>`;
  out += onFace(ctx, "top", cx, cy, z + 5, face);
  out += cylinder(ctx, { cx, cy, z: z + 5, r: 1.8, h: 1.6, material: "charcoal" });
  return out;
}

function tagEditorProp(ctx, c) {
  // A big tag on a string with a pencil beside it: tags written and edited on many resources at once.
  const z = c.z, x = c.x - 20, y = c.y - 6, w = 34, h = 22, Z = z + 3;
  let out = foot(ctx, { x: x + 6, y: y + 1, w: 22, z });
  const pts = [[x + 9, Z], [x + w, Z], [x + w, Z + h], [x + 9, Z + h], [x, Z + h / 2]];
  out += slab(ctx, { y, t: 2, material: MG, pts });
  out += onFace(ctx, "left", x, y + 2, Z + h,
    `<circle cx="7.5" cy="${h / 2}" r="2" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.7 })}/>` +
    `<path d="M14 8h15M14 12h11M14 16h13" ${ctx.paint({ stroke: "paperwhite-top", sw: 1.2, opacity: 0.85 })}/>` +
    `<path d="M7.5 ${h / 2}C2 4 -4 2 -6 -4" ${ctx.paint({ stroke: "ink", sw: 0.9 })}/>`);
  // The pencil lies on the ground in front, along x.
  const px = c.x - 8, py = c.y + 14;
  out += roundedBox(ctx, { x: px, y: py, z, w: 24, d: 4.4, h: 4.4, r: 0.8, material: "yellow" });
  out += roundedBox(ctx, { x: px - 4, y: py, z, w: 4, d: 4.4, h: 4.4, r: 0.8, material: "red" });
  out += polyhedron(ctx, {
    material: "paperwhite",
    faces: [
      { pts: [[px + 24, py, z], [px + 24, py + 4.4, z], [px + 24, py + 4.4, z + 4.4], [px + 24, py, z + 4.4]] },
      { pts: [[px + 24, py + 4.4, z], [px + 24, py + 4.4, z + 4.4], [px + 30, py + 2.2, z + 2.2]] },
      { pts: [[px + 24, py, z + 4.4], [px + 24, py + 4.4, z + 4.4], [px + 30, py + 2.2, z + 2.2]] },
      { pts: [[px + 24, py, z], [px + 24, py, z + 4.4], [px + 30, py + 2.2, z + 2.2]] },
      { pts: [[px + 24, py, z], [px + 24, py + 4.4, z], [px + 30, py + 2.2, z + 2.2]] },
    ],
  });
  return out;
}

function launchWizardProp(ctx, c) {
  // A rocket on its launch pad: a complex system set up and launched step by step.
  const z = c.z, cx = c.x, cy = c.y;
  let out = roundedBox(ctx, { x: cx - 18, y: cy - 18, z, w: 36, d: 36, h: 3, r: 3, material: "stone" });
  out += onFace(ctx, "top", cx - 18, cy - 18, z + 3, `<circle cx="18" cy="18" r="13" ${ctx.paint({ stroke: "yellow-left", sw: 1.4, dash: "3 2" })}/>`);
  // Fins in the x–z plane, then the body over them.
  out += slab(ctx, { y: cy - 0.8, t: 1.6, material: "red", pts: [[cx - 13, z + 3], [cx - 6, z + 3], [cx - 6, z + 17], [cx - 13, z + 8]] });
  out += cylinder(ctx, { cx, cy, z: z + 3, r: 6.5, h: 26, material: "paperwhite" });
  out += cylinder(ctx, { cx, cy, z: z + 22, r: 6.5, h: 3, material: MG });
  out += slab(ctx, { y: cy - 0.8, t: 1.6, material: "red", pts: [[cx + 6, z + 3], [cx + 13, z + 3], [cx + 13, z + 8], [cx + 6, z + 17]] });
  // A round window on the side facing the viewer.
  const [wx, wy] = ctx.P(cx + 6.5 * Math.cos(45 * DEG), cy + 6.5 * Math.sin(45 * DEG), z + 15);
  out += `<ellipse cx="${f2(wx)}" cy="${f2(wy)}" rx="2.8" ry="3.2" ${ctx.paint({ fill: "blue-top", stroke: "ink", sw: 0.9 })}/>`;
  out += cone(ctx, { cx, cy, z: z + 29, r: 6.5, h: 12, material: "red" });
  return out;
}

function licenseManagerProp(ctx, c) {
  // A boxed software package and a license ticket with a tick: who may use which software, counted.
  const z = c.z, x = c.x - 22, y = c.y - 16, w = 18, d = 26, h = 32;
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 1.2, material: "blue" });
  out += onFace(ctx, "left", x, y + d, z + h,
    `<circle cx="${w / 2}" cy="12" r="6" ${ctx.paint({ fill: "metal-top", stroke: "ink", sw: 0.6 })}/>` +
    `<circle cx="${w / 2}" cy="12" r="1.6" ${ctx.paint({ fill: "blue-left", stroke: "ink", sw: 0.5 })}/>` + textLines(ctx, 3, 23, w - 6, 2, 3));
  out += onFace(ctx, "right", x + w, y + d, z + h, `<rect x="3" y="3" width="${d - 6}" height="5" rx="1" ${ctx.paint({ fill: `${MG}-top`, stroke: "ink", sw: 0.5 })}/>`);
  // The ticket, with a notch on each end and a perforation.
  const tx = c.x + 2, ty = c.y + 5, tw = 24, th = 16, Z = z + 3;
  out += foot(ctx, { x: tx + 4, y: ty + 0.8, w: 16, z });
  const n = 2.4;
  const pts = [[tx, Z], [tx + tw, Z], [tx + tw, Z + th / 2 - n], [tx + tw - n, Z + th / 2], [tx + tw, Z + th / 2 + n], [tx + tw, Z + th],
    [tx, Z + th], [tx, Z + th / 2 + n], [tx + n, Z + th / 2], [tx, Z + th / 2 - n]];
  out += slab(ctx, { y: ty, t: 1.4, material: MG, pts });
  out += onFace(ctx, "left", tx, ty + 1.4, Z + th,
    `<path d="M17 1.5V${th - 1.5}" ${ctx.paint({ stroke: "paperwhite-top", sw: 0.9, dash: "1.6 1.4" })}/>` +
    textLines(ctx, 4.5, 5, 9, 2, 3) + tick(ctx, 20.5, 8.5, 0.55, "paperwhite-top", 1.3));
  return out;
}

function trustedAdvisorProp(ctx, c) {
  // A lighthouse on rocks, its lamp lit: advice that guides your setup away from trouble.
  const z = c.z, cx = c.x, cy = c.y;
  let out = roundedBox(ctx, { x: cx - 16, y: cy - 15, z, w: 30, d: 30, h: 4, r: 5, material: "stone" });
  out += roundedBox(ctx, { x: cx - 10, y: cy - 10, z: z + 4, w: 20, d: 20, h: 2, r: 4, material: "stone" });
  const bands = [["red", 7], ["paperwhite", 7], ["red", 7]];
  let Z = z + 6, r = 7.5;
  for (const [m, h] of bands) {
    out += cylinder(ctx, { cx, cy, z: Z, r, h, material: m });
    Z += h; r -= 0.8;
  }
  out += cylinder(ctx, { cx, cy, z: Z, r: r + 2, h: 1.5, material: "charcoal" });
  out += cylinder(ctx, { cx, cy, z: Z + 1.5, r: r - 0.5, h: 6, material: "yellow" });
  for (const a of [10, 45, 80]) {
    const px = cx + (r - 0.5) * Math.cos(a * DEG), py = cy + (r - 0.5) * Math.sin(a * DEG);
    out += line3(ctx, [px, py, Z + 1.5], [px, py, Z + 7.5], { sw: 0.9 });
  }
  // Two light beams, drawn flat on screen.
  const [lx, ly] = ctx.P(cx, cy, Z + 4.5);
  out += `<path d="M${f2(lx + 6)} ${f2(ly)}L${f2(lx + 26)} ${f2(ly - 7)}L${f2(lx + 26)} ${f2(ly + 4)}Z" ${ctx.paint({ fill: "yellow-top", opacity: 0.55 })}/>`;
  out += `<path d="M${f2(lx - 6)} ${f2(ly)}L${f2(lx - 26)} ${f2(ly - 7)}L${f2(lx - 26)} ${f2(ly + 4)}Z" ${ctx.paint({ fill: "yellow-top", opacity: 0.55 })}/>`;
  out += cone(ctx, { cx, cy, z: Z + 7.5, r: r + 1.5, h: 6, material: MG });
  return out;
}

function wellArchitectedToolProp(ctx, c) {
  // A classical column next to a set square: a design checked against good building rules.
  const z = c.z;
  let out = column(ctx, { cx: c.x - 10, cy: c.y + 8, z, h: 36 });
  // The set square stands on the right of the column, in the x–z plane.
  const x = c.x - 2, y = c.y - 8;
  out += foot(ctx, { x: x + 2, y: y + 0.8, w: 18, z, material: "charcoal" });
  out += slab(ctx, { y, t: 1.6, material: MG, pts: [[x, z + 3], [x + 24, z + 3], [x, z + 25]] });
  let marks = "";
  for (let k = 1; k < 7; k++) marks += `<path d="M${k * 3} 22V${k % 2 ? 20 : 18.6}" ${ctx.paint({ stroke: "ink", sw: 0.6 })}/>`;
  marks += `<path d="M4.5 9V17.5H13Z" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.6 })}/>`;
  out += onFace(ctx, "left", x, y + 1.6, z + 25, marks);
  return out;
}

function waOptimizationProp(ctx, c) {
  // A column in the group colour with an arrow going up and a sparkle: AI that suggests how to make the design better.
  const z = c.z;
  let out = column(ctx, { cx: c.x - 12, cy: c.y + 8, z, h: 28, material: MG, cap: "paperwhite" });
  const x = c.x + 2, y = c.y - 8;
  out += foot(ctx, { x: x + 3, y: y + 1, w: 14, z, material: "charcoal" });
  out += slab(ctx, { y, t: 2, material: "green", pts: [[x + 7, z + 3], [x + 13, z + 3], [x + 13, z + 18], [x + 18, z + 18], [x + 10, z + 28], [x + 2, z + 18], [x + 7, z + 18]] });
  out += star4(ctx, { ox: c.x - 22, y: c.y + 8, oz: z + 36, R: 6 });
  out += star4(ctx, { ox: c.x + 24, y: c.y - 8, oz: z + 32, R: 3.6 });
  return out;
}

function healthDashboardProp(ctx, c) {
  // A status board with a pulse line and rows of lights, a heart on its corner: is every AWS service well?
  const z = c.z, x = c.x - 21, y = c.y - 4, w = 40, h = 28;
  let out = foot(ctx, { x: x + 3, y: y + 1, w: 10, z }) + foot(ctx, { x: x + w - 13, y: y + 1, w: 10, z });
  out += panel(ctx, {
    x, y, z: z + 3, w, h, t: 2, material: "charcoal",
    draw: (W) => {
      let f = `<rect x="2" y="2" width="${W - 4}" height="11" rx="1" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.5 })}/>`;
      f += `<path d="M4 8H13L15 4L18 11.5L21 5L23 8H${W - 4}" ${ctx.paint({ stroke: "green-left", sw: 1.4 })}/>`;
      for (let r = 0; r < 3; r++) {
        const v = 16.5 + r * 3.6;
        f += `<circle cx="5" cy="${f2(v)}" r="1.3" ${ctx.paint({ fill: r === 1 ? "yellow-top" : "green-top", stroke: "ink", sw: 0.4 })}/>`;
        f += `<path d="M8.5 ${f2(v)}h${f2(18 - r * 3)}" ${ctx.paint({ stroke: "paperwhite-top", sw: 0.8, opacity: 0.7 })}/>`;
      }
      return f;
    },
  });
  const hx = x + w - 6, hz = z + 3 + h - 4;
  out += slab(ctx, {
    y: y + 2, t: 2, material: "red", smooth: true,
    pts: [[hx, hz - 9]].concat(ring(hx + 3.2, hz, 3.2, -40, 180, 10)).concat(ring(hx - 3.2, hz, 3.2, 0, 220, 10)),
  });
  return out;
}

function resilienceHubProp(ctx, c) {
  // A life ring on a stand: check that your app can recover when something fails.
  const z = c.z, ox = c.x, y = c.y - 2, oz = z + 22, R = 17, r = 10;
  let out = roundedBox(ctx, { x: ox - 14, y: y - 6, z, w: 28, d: 12, h: 3, r: 2, material: "charcoal" });
  out += roundedBox(ctx, { x: ox - 1.5, y: y - 2.5, z: z + 3, w: 3, d: 2.5, h: 4, r: 0.6, material: "metal" });
  const pts = ring(ox, oz, R, 90, 450, 32).concat(ring(ox, oz, r, 450, 90, 24));
  out += slab(ctx, { y, t: 5, material: "paperwhite", pts });
  // Red bands on the front face.
  const m = (R + r) / 2;
  let bands = "";
  for (const a of [45, 135, 225, 315]) {
    const a0 = (a - 22) * DEG, a1 = (a + 22) * DEG;
    bands += `<path d="M${f2(R + m * Math.cos(a0))} ${f2(R - m * Math.sin(a0))}A${m} ${m} 0 0 0 ${f2(R + m * Math.cos(a1))} ${f2(R - m * Math.sin(a1))}" ${ctx.paint({ stroke: "red-top", sw: R - r - 0.8 })}/>`;
  }
  bands += `<circle cx="${R}" cy="${R}" r="${R - 0.4}" ${ctx.paint({ stroke: "ink", sw: 0.9 })}/><circle cx="${R}" cy="${R}" r="${r + 0.4}" ${ctx.paint({ stroke: "ink", sw: 0.9 })}/>`;
  out += onFace(ctx, "left", ox - R, y + 5, oz + R, bands);
  return out;
}

function userNotificationsProp(ctx, c) {
  // A bell on a stand with a red dot: notifications from every service in one place.
  const z = c.z, ox = c.x, y = c.y - 3, Z = z + 9;
  let out = roundedBox(ctx, { x: ox - 14, y: y - 8, z, w: 28, d: 16, h: 3, r: 2, material: MG });
  out += sphere(ctx, { cx: ox, cy: y + 2, cz: z + 6.5, r: 3, fill: "charcoal-top" });
  const bell = [[ox - 16, Z], [ox + 16, Z], [ox + 13, Z + 3], [ox + 11, Z + 16]]
    .concat(ring(ox, Z + 18, 11, 10, 170, 12)).concat([[ox - 11, Z + 16], [ox - 13, Z + 3]]);
  out += slab(ctx, { y, t: 5, material: "yellow", pts: bell });
  out += onFace(ctx, "left", ox - 16, y + 5, Z + 30, `<path d="M8 25h16" ${ctx.paint({ stroke: "yellow-left", sw: 1.6 })}/>`);
  out += slab(ctx, { y: y + 1.6, t: 1.8, material: "metal", smooth: true, pts: ring(ox, Z + 30, 3, 0, 180, 10).concat(ring(ox, Z + 30, 1.6, 180, 0, 10)) });
  out += sphere(ctx, { cx: ox + 12, cy: y + 6, cz: Z + 26, r: 4, fill: "red-top" });
  return out;
}

function uxCustomizationProp(ctx, c) {
  // A painter's palette with colour blobs and a brush: the AWS console set up the way you like.
  const z = c.z, ox = c.x - 2, y = c.y - 2, oz = z + 19;
  let out = foot(ctx, { x: ox - 12, y: y + 1, w: 24, z });
  const pts = ring(ox, oz, 17, 200, 520, 30).concat([[ox - 11, oz - 2], [ox - 9, oz - 9]]);
  out += slab(ctx, { y, t: 2, material: "yellow", smooth: true, pts });
  const blobs = [[-8, -9, "red-top"], [0, -12, "blue-top"], [8, -9, "green-top"], [11, 0, `${MG}-top`], [6, 8, "purple-top"]];
  let f = "";
  for (const [u, v, m] of blobs) f += `<circle cx="${f2(17 + u)}" cy="${f2(17 + v)}" r="3.2" ${ctx.paint({ fill: m, stroke: "ink", sw: 0.6 })}/>`;
  f += `<circle cx="13" cy="24" r="2.6" ${ctx.paint({ fill: "card", stroke: "ink", sw: 0.7 })}/>`;
  out += onFace(ctx, "left", ox - 17, y + 2, oz + 17, f);
  // The brush leans across the front.
  out += cable(ctx, [c.x + 6, c.y + 10, z + 2], [c.x + 22, c.y + 4, z + 34], "red-top", 2.2);
  out += cable(ctx, [c.x + 5, c.y + 10.4, z + 0.5], [c.x + 7, c.y + 9.6, z + 4], `${MG}-top`, 3);
  return out;
}

function smConnectorProp(ctx, c) {
  // A help-desk ticket on the left joined by a plugged cable to a block in the group colour: AWS linked to your ITSM tool.
  const z = c.z;
  // The block on the right (back, +x side).
  const bx = c.x + 4, by = c.y - 22, bw = 18, bd = 18, bh = 20;
  let out = roundedBox(ctx, { x: bx, y: by, z, w: bw, d: bd, h: bh, r: 2, material: MG });
  out += onFace(ctx, "left", bx, by + bd, z + bh,
    `<rect x="${bw / 2 - 4}" y="7" width="8" height="6" rx="1" ${ctx.paint({ fill: "charcoal-left", stroke: "ink", sw: 0.6 })}/>` +
    `<path d="M${bw / 2 - 1.6} 9v2M${bw / 2 + 1.6} 9v2" ${ctx.paint({ stroke: "paperwhite-top", sw: 0.9 })}/>`);
  // The cable, from the ticket to the socket.
  const sock = [bx + bw / 2, by + bd, z + 10];
  out += cable(ctx, [c.x - 8, c.y + 6, z + 10], [sock[0] - 1, sock[1] + 4, sock[2]]);
  out += roundedBox(ctx, { x: sock[0] - 3, y: sock[1], z: sock[2] - 2.5, w: 6, d: 5, h: 5, r: 1, material: "charcoal" });
  // The ticket on the left (front, +y side).
  const tx = c.x - 26, ty = c.y + 8, tw = 22, th = 24, Z = z + 3;
  out += foot(ctx, { x: tx + 3, y: ty + 0.8, w: 16, z });
  const n = 2.4;
  const pts = [[tx, Z], [tx + tw, Z], [tx + tw, Z + th], [tx + tw / 2 + n, Z + th], [tx + tw / 2, Z + th - n], [tx + tw / 2 - n, Z + th], [tx, Z + th]];
  out += slab(ctx, { y: ty, t: 1.4, material: "paperwhite", pts });
  out += onFace(ctx, "left", tx, ty + 1.4, Z + th,
    `<rect x="3" y="4" width="${tw - 6}" height="4" rx="0.6" ${ctx.paint({ fill: "orange-top", stroke: "ink", sw: 0.5 })}/>` +
    textLines(ctx, 3, 12, tw - 6, 3, 3.4) + `<circle cx="${tw - 5}" cy="${th - 4}" r="2" ${ctx.paint({ fill: "green-top", stroke: "ink", sw: 0.5 })}/>`);
  return out;
}

function quickSetupProp(ctx, c) {
  // A stopwatch with a lightning bolt on its face: resources set up in a few clicks.
  const z = c.z, ox = c.x, y = c.y - 2, R = 16, oz = z + 3 + R;
  let out = foot(ctx, { x: ox - 10, y: y + 1, w: 20, z });
  out += roundedBox(ctx, { x: ox - 3, y: y + 0.4, z: oz + R - 1, w: 6, d: 3.2, h: 4, r: 0.8, material: "metal" });
  out += roundedBox(ctx, { x: ox - 4.5, y: y + 0.2, z: oz + R + 3, w: 9, d: 3.6, h: 2.4, r: 0.8, material: "red" });
  out += slab(ctx, { y, t: 4, material: MG, smooth: true, pts: circle(ox, oz, R, 28) });
  let f = `<circle cx="${R}" cy="${R}" r="${R - 2.6}" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.7 })}/>`;
  for (let k = 0; k < 12; k++) {
    const a = k * 30 * DEG;
    f += `<path d="M${f2(R + (R - 4) * Math.cos(a))} ${f2(R + (R - 4) * Math.sin(a))}L${f2(R + (R - 5.8) * Math.cos(a))} ${f2(R + (R - 5.8) * Math.sin(a))}" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.6 })}/>`;
  }
  f += `<path d="M${R + 1.5} ${R - 9}L${R - 4} ${R + 1}H${R}L${R - 1.5} ${R + 9}L${R + 4} ${R - 1}H${R}Z" ${ctx.paint({ fill: "yellow-top", stroke: "ink", sw: 0.7 })}/>`;
  out += onFace(ctx, "left", ox - R, y + 4, oz + R, f);
  return out;
}

function signInProp(ctx, c) {
  // A sign-in panel with a name field, a hidden password and a button, an arrow going into a door: signing in to AWS.
  const z = c.z;
  // The door on the right (back, +x side).
  const dx = c.x + 4, dy = c.y - 22, dw = 20, dh = 36;
  let out = roundedBox(ctx, { x: dx, y: dy, z, w: dw, d: 8, h: dh, r: 1, material: "stone" });
  out += onFace(ctx, "left", dx, dy + 8, z + dh,
    `<rect x="4" y="4" width="${dw - 8}" height="${dh - 4}" ${ctx.paint({ fill: "charcoal-left", stroke: "ink", sw: 0.7 })}/>`);
  out += slab(ctx, { y: dy + 8, t: 1, material: MG, pts: [[dx + 4, z], [dx + 9, z + 2], [dx + 9, z + dh - 2], [dx + 4, z + dh - 4]] });
  // The arrow on the ground, pointing into the door.
  out += onFace(ctx, "top", c.x - 6, c.y + 2, z,
    `<path d="M-2 10L14 -6M14 -6L13 2M14 -6L6 -5" ${ctx.paint({ stroke: `${MG}-left`, sw: 2.6 })}/>`);
  // The panel on the left (front, +y side).
  const px = c.x - 26, py = c.y + 10, pw = 24, ph = 28;
  out += foot(ctx, { x: px + 4, y: py + 0.8, w: 16, z });
  out += panel(ctx, {
    x: px, y: py, z: z + 3, w: pw, h: ph, t: 1.6,
    draw: (W) => {
      let f = `<rect x="0" y="0" width="${W}" height="5" ${ctx.paint({ fill: `${MG}-top`, stroke: "ink", sw: 0.6 })}/>`;
      f += `<rect x="3" y="8" width="${W - 6}" height="4.4" rx="0.8" ${ctx.paint({ fill: "card", stroke: "ink", sw: 0.6 })}/>`;
      f += `<path d="M5 10.2h7" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.5 })}/>`;
      f += `<rect x="3" y="14.5" width="${W - 6}" height="4.4" rx="0.8" ${ctx.paint({ fill: "card", stroke: "ink", sw: 0.6 })}/>`;
      for (let k = 0; k < 5; k++) f += `<circle cx="${6 + k * 2.6}" cy="16.7" r="0.8" ${ctx.paint({ fill: "ink" })}/>`;
      f += `<rect x="${W / 2 - 6}" y="21.5" width="12" height="4" rx="2" ${ctx.paint({ fill: `${MG}-left`, stroke: "ink", sw: 0.6 })}/>`;
      return f;
    },
  });
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, prop, propH) => service({ id, group, name, desc, prop, propH });

export const awsOrganizations = svc("organizations", "AWS Organizations", "Quản lý nhiều tài khoản", organizationsProp, 22);
export const awsControlTower = svc("control-tower", "AWS Control Tower", "Thiết lập landing zone", controlTowerProp, 48);
export const awsControlCatalog = svc("control-catalog", "AWS Control Catalog", "Danh mục kiểm soát quản trị", controlCatalogProp, 28);
export const awsAccountManagement = svc("account-management", "AWS Account Management", "Quản lý tài khoản", accountManagementProp, 30);
export const awsManagementConsole = svc("management-console", "AWS Management Console", "Giao diện quản lý AWS", consoleProp, 36);
export const awsConsoleMobileApp = svc("console-mobile-app", "AWS Console Mobile Application", "Quản lý AWS trên thiết bị di động", mobileAppProp, 37);
export const awsCloudFormation = svc("cloudformation", "AWS CloudFormation", "Infrastructure as Code", cloudFormationProp, 26);
export const awsConfig = svc("config", "AWS Config", "Theo dõi cấu hình tài nguyên", configProp, 12);
export const awsCloudTrail = svc("cloudtrail", "AWS CloudTrail", "Nhật ký hoạt động AWS", cloudTrailProp, 33);
export const awsCloudTrailLake = svc("cloudtrail-lake", "AWS CloudTrail Lake", "Phân tích nhật ký hoạt động", cloudTrailLakeProp, 4);
export const awsSystemsManager = svc("systems-manager", "AWS Systems Manager", "Quản lý tài nguyên và máy chủ", systemsManagerProp, 48);
export const awsSystemsManagerSap = svc("systems-manager-sap", "AWS Systems Manager for SAP", "Quản lý hệ thống SAP", ssmSapProp, 29);
export const awsAppConfig = svc("appconfig", "AWS AppConfig", "Quản lý cấu hình ứng dụng", appConfigProp, 40);
export const awsServiceCatalog = svc("service-catalog", "AWS Service Catalog", "Danh mục tài nguyên tiêu chuẩn", serviceCatalogProp, 38);
export const awsServiceQuotas = svc("service-quotas", "AWS Service Quotas", "Quản lý hạn mức dịch vụ", serviceQuotasProp, 33);
export const awsResourceGroups = svc("resource-groups", "AWS Resource Groups", "Nhóm tài nguyên", resourceGroupsProp, 25);
export const awsResourceExplorer = svc("resource-explorer", "AWS Resource Explorer", "Tìm kiếm tài nguyên", resourceExplorerProp, 7);
export const awsTagEditor = svc("tag-editor", "AWS Tag Editor", "Quản lý tag", tagEditorProp, 25);
export const awsLaunchWizard = svc("launch-wizard", "AWS Launch Wizard", "Triển khai hệ thống phức tạp", launchWizardProp, 41);
export const awsLicenseManager = svc("license-manager", "AWS License Manager", "Quản lý giấy phép phần mềm", licenseManagerProp, 32);
export const awsTrustedAdvisor = svc("trusted-advisor", "AWS Trusted Advisor", "Tư vấn tối ưu hệ thống", trustedAdvisorProp, 42);
export const awsWellArchitectedTool = svc("well-architected-tool", "AWS Well-Architected Tool", "Đánh giá kiến trúc cloud", wellArchitectedToolProp, 36);
export const awsWellArchitectedOptimization = svc("well-architected-optimization", "AWS Well-Architected Optimization", "Tối ưu kiến trúc bằng AI", waOptimizationProp, 42);
export const awsHealthDashboard = svc("health-dashboard", "AWS Health Dashboard", "Theo dõi tình trạng dịch vụ AWS", healthDashboardProp, 34);
export const awsResilienceHub = svc("resilience-hub", "AWS Resilience Hub", "Đánh giá khả năng phục hồi", resilienceHubProp, 39);
export const awsUserNotifications = svc("user-notifications", "AWS User Notifications", "Quản lý thông báo", userNotificationsProp, 42);
export const awsUserExperienceCustomization = svc("user-experience-customization", "AWS User Experience Customization", "Tùy chỉnh trải nghiệm AWS", uxCustomizationProp, 36);
export const awsServiceManagementConnector = svc("service-management-connector", "AWS Service Management Connector", "Tích hợp ITSM", smConnectorProp, 27);
export const awsQuickSetup = svc("quick-setup", "AWS Quick Setup", "Tự động thiết lập tài nguyên", quickSetupProp, 41);
export const awsSignIn = svc("sign-in", "AWS Sign-In", "Quản lý đăng nhập AWS", signInProp, 36);

/** Group 12, catalog order. */
export const MANAGEMENT_SERVICES = Object.freeze([
  awsOrganizations, awsControlTower, awsControlCatalog, awsAccountManagement, awsManagementConsole, awsConsoleMobileApp,
  awsCloudFormation, awsConfig, awsCloudTrail, awsCloudTrailLake, awsSystemsManager, awsSystemsManagerSap,
  awsAppConfig, awsServiceCatalog, awsServiceQuotas, awsResourceGroups, awsResourceExplorer, awsTagEditor,
  awsLaunchWizard, awsLicenseManager, awsTrustedAdvisor, awsWellArchitectedTool, awsWellArchitectedOptimization, awsHealthDashboard,
  awsResilienceHub, awsUserNotifications, awsUserExperienceCustomization, awsServiceManagementConnector, awsQuickSetup, awsSignIn,
]);
