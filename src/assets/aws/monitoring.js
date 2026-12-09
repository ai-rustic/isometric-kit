/**
 * Group 13 · Monitoring & Observability – Giám sát hệ thống (20 items).
 *
 * Built after the Compute template (`compute.js`):
 *   1. one `service()` per catalog item, each with its own prop drawing
 *   2. `reference()` for a service drawn in an earlier group (none here: no
 *      item of this group is listed in groups 1–12)
 *   3. the group list `MONITORING_SERVICES`, in catalog order
 * Motifs: a board with a line chart in the group colour is monitoring (the
 * CloudWatch family); a stack of lined sheets is logs; bars are metrics; a
 * red lamp is an alarm; a magnifier is a closer look; a four-point star is AI.
 * Props draw around c = the centre of the footprint; keep them inside ±28.
 */

import { roundedBox, cylinder, sphere, onFace, sphereRadius } from "../../core/shapes.js";
import { service } from "./service.js";
import { server, slab } from "./props.js";

const group = "monitoring";
const DEG = Math.PI / 180;
const f2 = (n) => n.toFixed(2);
/** The group colour, used for chart lines, headers and highlights. */
const MO = "aws-monitoring";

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

/** Text lines on a face, starting at local (u, v). */
function textLines(ctx, u, v, w, n, gap = 4) {
  let f = "";
  for (let k = 0; k < n; k++) f += `<path d="M${f2(u)} ${f2(v + k * gap)}h${f2(w - (k % 3) * 3)}" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.45 })}/>`;
  return f;
}

/** A polyline through local points, with optional dots on each point. */
function chartLine(ctx, pts, { color = `${MO}-left`, sw = 1.6, dots = false } = {}) {
  let f = `<path d="M${pts.map((p) => `${f2(p[0])} ${f2(p[1])}`).join("L")}" ${ctx.paint({ stroke: color, sw })}/>`;
  if (dots) for (const [u, v] of pts) f += `<circle cx="${f2(u)}" cy="${f2(v)}" r="1.1" ${ctx.paint({ fill: color, stroke: "ink", sw: 0.4 })}/>`;
  return f;
}

/** A panel face with a header bar in the group colour. */
const header = (ctx, W, fill = `${MO}-top`, h = 5) => `<rect x="0" y="0" width="${W}" height="${h}" ${ctx.paint({ fill, stroke: "ink", sw: 0.6 })}/>`;

/** Three window dots in a header. */
const windowDots = (ctx, u = 2.5, v = 2.5) =>
  ["red-top", "yellow-top", "green-top"].map((m, k) => `<circle cx="${f2(u + k * 3)}" cy="${f2(v)}" r="1" ${ctx.paint({ fill: m, stroke: "ink", sw: 0.4 })}/>`).join("");

/** A check mark at local (u, v), size s. */
const tick = (ctx, u, v, s = 1, color = "green-left", sw = 1.6) =>
  `<path d="M${f2(u - 3 * s)} ${f2(v)}L${f2(u - s)} ${f2(v + 2.4 * s)}L${f2(u + 3.2 * s)} ${f2(v - 2.6 * s)}" ${ctx.paint({ stroke: color, sw })}/>`;

/** A flat gear sign at local (u, v), outer radius R. */
function gearSign(ctx, u, v, R = 4, fill = `${MO}-top`) {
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

/** A straight line between two world points, drawn in screen space. */
function line3(ctx, a, b, { color = "ink", sw = 1.4, dash, opacity } = {}) {
  const p = ctx.P(...a), q = ctx.P(...b);
  return `<path d="M${f2(p[0])} ${f2(p[1])}L${f2(q[0])} ${f2(q[1])}" ${ctx.paint({ stroke: color, sw, dash, opacity })}/>`;
}

/** A cable between two world points: dark outline, coloured core. */
function cable(ctx, a, b, core = "charcoal-top", w = 1.6) {
  return line3(ctx, a, b, { sw: w + 1.4 }) + line3(ctx, a, b, { color: core, sw: w });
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

/** A small cube on the ground, with two lines on its front. */
function cube(ctx, x, y, z, s, material) {
  return roundedBox(ctx, { x, y, z, w: s, d: s, h: s, r: 1.4, material }) +
    onFace(ctx, "left", x, y + s, z + s, `<path d="M2 3h${f2(s - 4)}M2 5.6h${f2(s / 2 - 1)}" ${ctx.paint({ stroke: "ink", sw: 0.6, opacity: 0.5 })}/>`);
}

/** A faint grid behind a chart, local (u, v) top-left, w × h. */
function grid(ctx, u, v, w, h, n = 3) {
  let f = "";
  for (let k = 1; k <= n; k++) f += `<path d="M${f2(u)} ${f2(v + (k * h) / (n + 1))}h${f2(w)}" ${ctx.paint({ stroke: "ink", sw: 0.4, opacity: 0.22 })}/>`;
  return f;
}

/* ---------- props ---------- */

function cloudWatchProp(ctx, c) {
  // A server at the back and a board in front with a live line chart in the group colour: watching a resource.
  const z = c.z;
  let out = server(ctx, { x: c.x + 4, y: c.y - 24, z, w: 16, d: 14, h: 28, bays: 3 });
  const x = c.x - 24, y = c.y + 6;
  out += foot(ctx, { x: x + 7, y: y + 0.8, w: 22, z });
  out += panel(ctx, {
    x, y, z: z + 3, w: 36, h: 26,
    draw: (W, H) => header(ctx, W) + grid(ctx, 3, 7, W - 6, H - 10) +
      chartLine(ctx, [[3, 20], [9, 16], [14, 18], [19, 11], [24, 14], [29, 8], [33, 10]], { dots: true }) +
      `<path d="M3 ${H - 2.5}h${W - 6}" ${ctx.paint({ stroke: "ink", sw: 0.7, opacity: 0.6 })}/>`,
  });
  return out;
}

function logsProp(ctx, c) {
  // A pile of log pages at the back and a tall log sheet in front, each line with a level dot: logs kept in one place.
  const z = c.z;
  let out = "";
  for (let k = 0; k < 3; k++) {
    const x = c.x - 2 + k, y = c.y - 24 + k * 1.2, zz = z + k * 2.6;
    out += roundedBox(ctx, { x, y, z: zz, w: 24, d: 18, h: 2.6, r: 1, material: "paperwhite" });
  }
  out += onFace(ctx, "top", c.x, c.y - 21.6, z + 7.8, textLines(ctx, 3, 3, 16, 4, 3.2));
  const x = c.x - 22, y = c.y + 4;
  out += foot(ctx, { x: x + 5, y: y + 0.8, w: 18, z });
  out += panel(ctx, {
    x, y, z: z + 3, w: 28, h: 32,
    draw: (W) => {
      let f = header(ctx, W);
      const lv = ["green-top", "green-top", "yellow-top", "green-top", "red-top", "green-top"];
      lv.forEach((m, k) => {
        f += `<circle cx="4" cy="${f2(9 + k * 4)}" r="1.2" ${ctx.paint({ fill: m, stroke: "ink", sw: 0.4 })}/>`;
        f += `<path d="M7 ${f2(9 + k * 4)}h${f2(16 - (k % 3) * 3)}" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.45 })}/>`;
      });
      return f;
    },
  });
  return out;
}

function metricsProp(ctx, c) {
  // Bars of different heights on a tray, a dot on each bar joined by a line: numbers collected over time.
  const z = c.z;
  let out = roundedBox(ctx, { x: c.x - 24, y: c.y - 8, z, w: 48, d: 16, h: 2, r: 2, material: "stone" });
  const hs = [9, 17, 13, 25], tops = [];
  hs.forEach((h, k) => {
    const x = c.x - 20 + k * 10.5, y = c.y - 4;
    out += roundedBox(ctx, { x, y, z: z + 2, w: 8, d: 8, h, r: 1.2, material: k === 3 ? MO : "blue" });
    tops.push([x + 4, y + 4, z + 2 + h + 3]);
  });
  for (let k = 0; k < tops.length - 1; k++) out += line3(ctx, tops[k], tops[k + 1], { color: `${MO}-left`, sw: 1.6 });
  for (const [x, y, zz] of tops) out += sphere(ctx, { cx: x, cy: y, cz: zz, r: 1.6, fill: `${MO}-top`, shine: false });
  return out;
}

function alarmsProp(ctx, c) {
  // A red warning lamp sending out rays, and a small chart whose line crosses a dashed limit: an alarm goes off.
  const z = c.z, lx = c.x + 8, ly = c.y - 8;
  let out = roundedBox(ctx, { x: lx - 10, y: ly - 10, z, w: 20, d: 20, h: 4, r: 3, material: "charcoal" });
  out += cylinder(ctx, { cx: lx, cy: ly, z: z + 4, r: 7, h: 12, material: "red" });
  out += cylinder(ctx, { cx: lx, cy: ly, z: z + 16, r: 7.6, h: 2, material: "charcoal" });
  out += sphere(ctx, { cx: lx, cy: ly, cz: z + 19, r: 1.6, fill: "metal-top", shine: false });
  const [sx, sy] = ctx.P(lx, ly, z + 11);
  let rays = "";
  for (const a of [-160, -130, -50, -20]) {
    const ca = Math.cos(a * DEG), sa = Math.sin(a * DEG);
    rays += `<path d="M${f2(sx + ca * 13)} ${f2(sy + sa * 13)}L${f2(sx + ca * 19)} ${f2(sy + sa * 19)}" ${ctx.paint({ stroke: "yellow-left", sw: 2 })}/>`;
  }
  out += rays;
  const x = c.x - 26, y = c.y + 10;
  out += foot(ctx, { x: x + 4, y: y + 0.8, w: 14, z });
  out += panel(ctx, {
    x, y, z: z + 3, w: 22, h: 18,
    draw: (W) => `<path d="M2 7h${W - 4}" ${ctx.paint({ stroke: "red-left", sw: 0.9, dash: "2 1.4" })}/>` +
      chartLine(ctx, [[2, 15], [7, 13], [11, 14], [15, 9], [19, 4]], { sw: 1.4 }) +
      `<circle cx="16.4" cy="7" r="1.6" ${ctx.paint({ fill: "red-top", stroke: "ink", sw: 0.5 })}/>`,
  });
  return out;
}

function appInsightsProp(ctx, c) {
  // An app window with blocks of the app and a magnifier held over it: looking into an application's health.
  const z = c.z, x = c.x - 20, y = c.y - 8;
  let out = foot(ctx, { x: x + 9, y: y + 0.8, w: 20, z });
  out += panel(ctx, {
    x, y, z: z + 3, w: 38, h: 30,
    draw: (W) => {
      let f = header(ctx, W, "stone-top") + windowDots(ctx);
      f += `<rect x="3" y="8" width="12" height="9" rx="1" ${ctx.paint({ fill: "blue-top", stroke: "ink", sw: 0.5 })}/>`;
      f += `<rect x="17" y="8" width="18" height="4" rx="1" ${ctx.paint({ fill: "yellow-top", stroke: "ink", sw: 0.5 })}/>`;
      f += `<rect x="17" y="13" width="18" height="4" rx="1" ${ctx.paint({ fill: "green-top", stroke: "ink", sw: 0.5 })}/>`;
      f += textLines(ctx, 3, 21, 30, 2, 3.5);
      return f;
    },
  });
  // The magnifier in front: handle first, then the ring and its glass.
  const ox = c.x - 4, oz = z + 18, R = 9, my = c.y + 12;
  out += slab(ctx, { y: my, t: 2.4, material: "charcoal", pts: turn([[ox - 1.8, oz - 20], [ox + 1.8, oz - 20], [ox + 1.8, oz - 7], [ox - 1.8, oz - 7]], ox, oz, 35) });
  out += slab(ctx, { y: my, t: 2.4, material: MO, smooth: true, pts: circle(ox, oz, R, 28) });
  out += onFace(ctx, "left", ox - R, my + 2.4, oz + R,
    `<circle cx="${R}" cy="${R}" r="${R - 2.2}" ${ctx.paint({ fill: "blue-top", stroke: "ink", sw: 0.6 })}/>` +
    chartLine(ctx, [[R - 5, R + 2], [R - 2, R - 1], [R + 1, R + 1], [R + 4, R - 3]], { sw: 1.2 }));
  return out;
}

function appSignalsProp(ctx, c) {
  // A speed gauge with green, yellow and red zones, the needle in the green: how fast the application answers.
  const z = c.z, ox = c.x, y = c.y - 2, R = 22, oz = z + 4;
  let out = roundedBox(ctx, { x: ox - 18, y: y - 4, z, w: 36, d: 10, h: 4, r: 2, material: "charcoal" });
  out += slab(ctx, { y, t: 3, material: MO, smooth: true, pts: ring(ox, oz, R, 0, 180, 24) });
  const arc = (r, a0, a1) => {
    const p = (a) => [R + r * Math.cos(a * DEG), R - r * Math.sin(a * DEG)];
    const [u0, v0] = p(a0), [u1, v1] = p(a1);
    return `M${f2(u0)} ${f2(v0)}A${r} ${r} 0 0 1 ${f2(u1)} ${f2(v1)}`;
  };
  let f = `<path d="${arc(R - 3, 178, 2)}" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.6 })}/>`;
  f += `<path d="${arc(R - 6, 172, 120)}" ${ctx.paint({ stroke: "green-left", sw: 3.4 })}/>`;
  f += `<path d="${arc(R - 6, 116, 64)}" ${ctx.paint({ stroke: "yellow-left", sw: 3.4 })}/>`;
  f += `<path d="${arc(R - 6, 60, 8)}" ${ctx.paint({ stroke: "red-left", sw: 3.4 })}/>`;
  const na = 140 * DEG;
  f += `<path d="M${R} ${R - 1}L${f2(R + 13 * Math.cos(na))} ${f2(R - 1 - 13 * Math.sin(na))}" ${ctx.paint({ stroke: "ink", sw: 1.8 })}/>`;
  f += `<circle cx="${R}" cy="${R - 1}" r="2.2" ${ctx.paint({ fill: "charcoal-top", stroke: "ink", sw: 0.5 })}/>`;
  out += onFace(ctx, "left", ox - R, y + 3, oz + R, f);
  return out;
}

function internetMonitorProp(ctx, c) {
  // A globe on a stand with a pulse line in front: the health of the Internet paths to your users.
  const z = c.z, gx = c.x + 6, gy = c.y - 8, r = 12, gz = z + 7 + r;
  let out = cylinder(ctx, { cx: gx, cy: gy, z, r: 9, h: 2.5, material: "charcoal" });
  out += cylinder(ctx, { cx: gx, cy: gy, z: z + 2.5, r: 2, h: 4, material: "metal" });
  out += sphere(ctx, { cx: gx, cy: gy, cz: gz, r, fill: "blue-top" });
  const [sx, sy] = ctx.P(gx, gy, gz), R = sphereRadius(r);
  out += `<ellipse cx="${f2(sx)}" cy="${f2(sy)}" rx="${f2(R)}" ry="${f2(R * 0.35)}" ${ctx.paint({ stroke: "ink", sw: 0.7, opacity: 0.55 })}/>`;
  out += `<ellipse cx="${f2(sx)}" cy="${f2(sy)}" rx="${f2(R * 0.42)}" ry="${f2(R)}" ${ctx.paint({ stroke: "ink", sw: 0.7, opacity: 0.55 })}/>`;
  out += `<path d="M${f2(sx - R * 0.4)} ${f2(sy - R * 0.45)}q4 -3 7 1q2 4 -3 5z" ${ctx.paint({ fill: "green-top", stroke: "ink", sw: 0.5 })}/>`;
  const x = c.x - 26, y = c.y + 10;
  out += foot(ctx, { x: x + 4, y: y + 0.8, w: 16, z });
  out += panel(ctx, {
    x, y, z: z + 3, w: 24, h: 16, material: "charcoal",
    draw: (W, H) => `<rect x="1.6" y="1.6" width="${W - 3.2}" height="${H - 3.2}" rx="1" ${ctx.paint({ fill: "panel-left" })}/>` +
      chartLine(ctx, [[3, 9], [8, 9], [10, 4], [12.5, 13], [15, 7], [17, 9], [21, 9]], { color: `${MO}-top`, sw: 1.5 }),
  });
  return out;
}

function networkSyntheticProp(ctx, c) {
  // Two servers far apart joined by a cable, test pulses running along it: checking the network path on its own.
  const z = c.z;
  let out = server(ctx, { x: c.x - 26, y: c.y + 4, z, w: 14, d: 14, h: 20, bays: 2 });
  out += server(ctx, { x: c.x + 8, y: c.y - 24, z, w: 14, d: 14, h: 20, bays: 2 });
  const a = [c.x - 12, c.y + 11, z + 12], b = [c.x + 15, c.y - 10, z + 12];
  out += cable(ctx, a, b, `${MO}-top`, 1.8);
  for (const t of [0.25, 0.5, 0.75]) {
    const p = a.map((v, i) => v + (b[i] - v) * t);
    out += sphere(ctx, { cx: p[0], cy: p[1], cz: p[2], r: t === 0.5 ? 2.4 : 1.6, fill: t === 0.5 ? "yellow-top" : `${MO}-top`, shine: false });
  }
  const [sx, sy] = ctx.P(c.x + 1.5, c.y + 0.5, z + 22);
  out += `<g transform="translate(${f2(sx)} ${f2(sy)})"><circle r="4.4" ${ctx.paint({ fill: "green-top", stroke: "ink", sw: 0.6 })}/>${tick(ctx, 0, 0, 0.8, "ink", 1.2)}</g>`;
  return out;
}

function syntheticsProp(ctx, c) {
  // A canary on a perch next to a test page with a tick: a small scripted visitor that checks the site all the time.
  const z = c.z;
  let out = foot(ctx, { x: c.x + 6, y: c.y - 19.2, w: 16, z });
  out += panel(ctx, {
    x: c.x + 4, y: c.y - 20, z: z + 3, w: 20, h: 24,
    draw: (W) => header(ctx, W, "stone-top", 4) + windowDots(ctx, 2.5, 2) + textLines(ctx, 3, 9, 13, 3, 3.6) +
      `<circle cx="${W - 5}" cy="18.5" r="3.6" ${ctx.paint({ fill: "green-top", stroke: "ink", sw: 0.5 })}/>` + tick(ctx, W - 5, 18.4, 0.6, "ink", 1.1),
  });
  const px = c.x - 8, py = c.y + 6;
  out += cylinder(ctx, { cx: px, cy: py, z, r: 8, h: 2.5, material: "charcoal" });
  out += cylinder(ctx, { cx: px, cy: py, z: z + 2.5, r: 1.3, h: 14, material: "metal" });
  out += roundedBox(ctx, { x: px - 9, y: py - 1.2, z: z + 16.5, w: 18, d: 2.4, h: 2.4, r: 1, material: "charcoal" });
  // The bird: tail, body, wing, head, beak, eye.
  const [bx, by] = ctx.P(px, py, z + 25), [hx, hy] = ctx.P(px - 3, py + 3, z + 31);
  out += `<path d="M${f2(bx + 6)} ${f2(by + 1)}L${f2(bx + 15)} ${f2(by + 5)}L${f2(bx + 13)} ${f2(by - 1)}Z" ${ctx.paint({ fill: "yellow-right", stroke: "ink", sw: 0.7 })}/>`;
  out += `<ellipse cx="${f2(bx)}" cy="${f2(by)}" rx="9" ry="7" ${ctx.paint({ fill: "yellow-top", stroke: "ink", sw: 0.9 })}/>`;
  out += `<path d="M${f2(bx - 2)} ${f2(by - 1)}q6 -2 9 3q-6 3 -9 -3z" ${ctx.paint({ fill: "yellow-left", stroke: "ink", sw: 0.6 })}/>`;
  out += `<circle cx="${f2(hx)}" cy="${f2(hy)}" r="5" ${ctx.paint({ fill: "yellow-top", stroke: "ink", sw: 0.9 })}/>`;
  out += `<path d="M${f2(hx - 4.4)} ${f2(hy - 1)}L${f2(hx - 8.4)} ${f2(hy + 0.6)}L${f2(hx - 4.2)} ${f2(hy + 1.8)}Z" ${ctx.paint({ fill: "orange-top", stroke: "ink", sw: 0.6 })}/>`;
  out += `<circle cx="${f2(hx - 1.6)}" cy="${f2(hy - 1)}" r="0.9" ${ctx.paint({ fill: "ink" })}/>`;
  for (const k of [-1.6, 1.6]) out += `<path d="M${f2(bx + k)} ${f2(by + 6.6)}v3" ${ctx.paint({ stroke: "orange-left", sw: 1 })}/>`;
  return out;
}

function rumProp(ctx, c) {
  // A browser page with three faces from unhappy to happy and a pointer on the happy one: what real users feel.
  const z = c.z, x = c.x - 21, y = c.y - 4;
  let out = foot(ctx, { x: x + 10, y: y + 0.8, w: 22, z });
  out += panel(ctx, {
    x, y, z: z + 3, w: 42, h: 30,
    draw: (W) => {
      let f = header(ctx, W, "stone-top") + windowDots(ctx);
      f += `<rect x="12" y="1.4" width="${W - 15}" height="2.4" rx="1.2" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.4 })}/>`;
      const faces = [["red-top", 8, 1], ["yellow-top", 21, 0], ["green-top", 34, -1]];
      for (const [m, u, mood] of faces) {
        const r = mood === -1 ? 5.4 : 4.4, v = 15;
        f += `<circle cx="${u}" cy="${v}" r="${r}" ${ctx.paint({ fill: m, stroke: "ink", sw: mood === -1 ? 1 : 0.6 })}/>`;
        f += `<circle cx="${u - 1.6}" cy="${v - 1.2}" r="0.6" ${ctx.paint({ fill: "ink" })}/><circle cx="${u + 1.6}" cy="${v - 1.2}" r="0.6" ${ctx.paint({ fill: "ink" })}/>`;
        f += mood === 0 ? `<path d="M${u - 1.8} ${v + 1.8}h3.6" ${ctx.paint({ stroke: "ink", sw: 0.7 })}/>`
          : `<path d="M${u - 2} ${v + 1.2 + mood * 1.2}q2 ${-mood * 2.4} 4 0" ${ctx.paint({ stroke: "ink", sw: 0.7 })}/>`;
      }
      f += `<path d="M36 18l0 8l2 -2l1.6 3l1.2 -0.6l-1.6 -3l2.8 0z" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.6 })}/>`;
      f += `<rect x="4" y="24" width="24" height="2.4" rx="1.2" ${ctx.paint({ fill: `${MO}-top`, stroke: "ink", sw: 0.4 })}/>`;
      return f;
    },
  });
  return out;
}

function oamProp(ctx, c) {
  // Three account boxes send dashed lines to one shared chart board: watching many accounts from one place.
  const z = c.z, bx = c.x - 12, by = c.y - 14;
  const cubes = [[c.x - 26, c.y + 6, "blue"], [c.x - 6, c.y + 16, "yellow"], [c.x + 14, c.y + 4, "green"]];
  let lines = "";
  for (const [x, y] of cubes) lines += `<path d="M${f2(x + 4.5 - c.x)} ${f2(y + 4.5 - c.y)}L${f2(bx + 13 - c.x)} ${f2(by + 1 - c.y)}" ${ctx.paint({ stroke: `${MO}-left`, sw: 1.4, dash: "3 2" })}/>`;
  let out = onFace(ctx, "top", c.x, c.y, z, lines);
  out += foot(ctx, { x: bx + 4, y: by + 0.8, w: 18, z });
  out += panel(ctx, {
    x: bx, y: by, z: z + 3, w: 26, h: 26,
    draw: (W, H) => header(ctx, W) + grid(ctx, 3, 7, W - 6, H - 10) +
      chartLine(ctx, [[3, 19], [8, 15], [13, 17], [18, 10], [23, 12]], { color: "blue-left", sw: 1.2 }) +
      chartLine(ctx, [[3, 13], [8, 18], [13, 12], [18, 15], [23, 8]], { color: "green-left", sw: 1.2 }),
  });
  for (const [x, y, m] of cubes.slice().sort((p, q) => p[0] + p[1] - q[0] - q[1])) out += cube(ctx, x, y, z, 9, m);
  return out;
}

function observabilityAdminProp(ctx, c) {
  // A big gear behind a settings board with switches and a chart: one place to set up how everything is watched.
  const z = c.z, ox = c.x + 14, gy = c.y - 18, R = 12, oz = z + 2 + R;
  let out = roundedBox(ctx, { x: ox - 6, y: gy - 3, z, w: 12, d: 9, h: 3, r: 1, material: "charcoal" });
  out += slab(ctx, { y: gy, t: 3, material: MO, pts: gearPts(ox, oz, R) });
  const h = R * 0.36;
  out += onFace(ctx, "left", ox - h, gy + 3, oz + h,
    `<circle cx="${f2(h)}" cy="${f2(h)}" r="${f2(h)}" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.7 })}/>`);
  const x = c.x - 24, y = c.y + 2;
  out += foot(ctx, { x: x + 7, y: y + 0.8, w: 20, z });
  out += panel(ctx, {
    x, y, z: z + 3, w: 34, h: 26,
    draw: (W) => {
      let f = header(ctx, W);
      for (let k = 0; k < 3; k++) {
        const v = 9 + k * 5.4, on = k !== 1;
        f += `<path d="M3 ${f2(v + 1.4)}h9" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.45 })}/>`;
        f += `<rect x="14" y="${f2(v)}" width="7" height="3.2" rx="1.6" ${ctx.paint({ fill: on ? "green-top" : "stone-left", stroke: "ink", sw: 0.5 })}/>`;
        f += `<circle cx="${on ? 19.4 : 15.6}" cy="${f2(v + 1.6)}" r="1.3" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.4 })}/>`;
      }
      f += chartLine(ctx, [[23, 22], [26, 17], [28.5, 19], [31, 12]], { sw: 1.3 });
      return f;
    },
  });
  return out;
}

function omniProp(ctx, c) {
  // Three kinds of data, coloured boxes, flow into one tower of stacked rings: logs, metrics and traces seen as one.
  const z = c.z, hx = c.x + 4, hy = c.y - 6;
  const srcs = [[c.x - 26, c.y + 6, "blue"], [c.x - 8, c.y + 17, "yellow"], [c.x + 15, c.y + 12, "green"]];
  let lines = "";
  for (const [x, y, m] of srcs) lines += `<path d="M${f2(x + 4 - c.x)} ${f2(y + 4 - c.y)}L${f2(hx - c.x)} ${f2(hy - c.y)}" ${ctx.paint({ stroke: `${m}-left`, sw: 2.2 })}/>`;
  let out = onFace(ctx, "top", c.x, c.y, z, lines);
  const layers = ["blue", "yellow", "green", MO];
  layers.forEach((m, k) => { out += cylinder(ctx, { cx: hx, cy: hy, z: z + k * 5, r: 12, h: 5, material: m }); });
  out += onFace(ctx, "top", hx, hy, z + 20,
    `<circle r="7" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.7 })}/><circle r="3.4" ${ctx.paint({ fill: `${MO}-left`, stroke: "ink", sw: 0.6 })}/><circle r="1.4" ${ctx.paint({ fill: "ink" })}/>`);
  for (const [x, y, m] of srcs.slice().sort((p, q) => p[0] + p[1] - q[0] - q[1])) out += cube(ctx, x, y, z, 8, m);
  return out;
}

function xrayProp(ctx, c) {
  // A waterfall of timed bars for one request and a small map of services joined in a chain: tracing a call across services.
  const z = c.z;
  const nodes = [[c.x + 4, c.y - 24, z + 4], [c.x + 17, c.y - 17, z + 4], [c.x + 23, c.y - 4, z + 4]];
  let out = "";
  for (let k = 0; k < nodes.length - 1; k++) out += cable(ctx, nodes[k], nodes[k + 1], `${MO}-top`, 1.2);
  nodes.forEach(([x, y, zz], k) => { out += sphere(ctx, { cx: x, cy: y, cz: zz, r: 3.4, fill: ["blue-top", `${MO}-top`, "green-top"][k] }); });
  const x = c.x - 24, y = c.y + 2;
  out += foot(ctx, { x: x + 9, y: y + 0.8, w: 22, z });
  out += panel(ctx, {
    x, y, z: z + 3, w: 40, h: 28,
    draw: (W) => {
      let f = header(ctx, W);
      const bars = [[3, 30, "blue-top"], [6, 12, `${MO}-top`], [17, 10, "green-top"], [20, 5, "yellow-top"], [27, 6, `${MO}-top`]];
      bars.forEach(([u, w, m], k) => { f += `<rect x="${u}" y="${f2(8 + k * 3.8)}" width="${w}" height="2.6" rx="0.8" ${ctx.paint({ fill: m, stroke: "ink", sw: 0.4 })}/>`; });
      f += `<path d="M2 ${8 + 5 * 3.8 + 1}h${W - 4}" ${ctx.paint({ stroke: "ink", sw: 0.6, opacity: 0.5 })}/>`;
      for (let k = 0; k <= 4; k++) f += `<path d="M${3 + k * 8.5} ${8 + 5 * 3.8}v2" ${ctx.paint({ stroke: "ink", sw: 0.6, opacity: 0.5 })}/>`;
      return f;
    },
  });
  return out;
}

function grafanaProp(ctx, c) {
  // A wide dark dashboard on two feet: an orange line chart, a round gauge and bars side by side.
  const z = c.z, x = c.x - 24, y = c.y - 2, w = 48, h = 30;
  let out = foot(ctx, { x: x + 4, y: y + 1.2, w: 10, z }) + foot(ctx, { x: x + w - 14, y: y + 1.2, w: 10, z });
  out += panel(ctx, {
    x, y, z: z + 3, w, h, t: 2.4, material: "charcoal",
    draw: (W, H) => {
      let f = `<rect x="1.8" y="1.8" width="${W - 3.6}" height="${H - 3.6}" rx="1" ${ctx.paint({ fill: "panel-left" })}/>`;
      f += `<rect x="4" y="4" width="22" height="13" rx="1" ${ctx.paint({ stroke: "metal-top", sw: 0.4, opacity: 0.5 })}/>`;
      f += chartLine(ctx, [[5, 14], [9, 11], [13, 12.5], [17, 7], [21, 9], [25, 6]], { color: "orange-top", sw: 1.4 });
      f += `<path d="M5 14L9 11L13 12.5L17 7L21 9L25 6V16H5Z" ${ctx.paint({ fill: "orange-top", opacity: 0.3 })}/>`;
      f += `<path d="M30 14a7 7 0 0 1 14 0" ${ctx.paint({ stroke: "metal-left", sw: 2.6 })}/>`;
      f += `<path d="M30 14a7 7 0 0 1 10.5 -6" ${ctx.paint({ stroke: "green-top", sw: 2.6 })}/>`;
      f += `<circle cx="37" cy="14" r="1.2" ${ctx.paint({ fill: "yellow-top" })}/>`;
      for (let k = 0; k < 8; k++) {
        const bh = [4, 6, 3, 7, 5, 8, 4, 6][k];
        f += `<rect x="${f2(5 + k * 4.9)}" y="${f2(26 - bh)}" width="3.2" height="${bh}" ${ctx.paint({ fill: k % 2 ? "yellow-top" : "orange-top" })}/>`;
      }
      return f;
    },
  });
  return out;
}

function prometheusProp(ctx, c) {
  // A torch with a two-tone flame on a round base, small bars at its foot: a fire that keeps the metrics burning.
  const z = c.z, tx = c.x + 4, ty = c.y - 4;
  let out = cylinder(ctx, { cx: tx, cy: ty, z, r: 10, h: 3, material: "charcoal" });
  out += cylinder(ctx, { cx: tx, cy: ty, z: z + 3, r: 2.6, h: 18, material: "metal" });
  out += cylinder(ctx, { cx: tx, cy: ty, z: z + 21, r: 6.5, h: 4, material: MO });
  const fz = z + 25;
  const flame = (s) => [[tx - 6 * s, fz], [tx + 6 * s, fz], [tx + 7 * s, fz + 6 * s], [tx + 3 * s, fz + 11 * s], [tx + 2 * s, fz + 7 * s], [tx - 1 * s, fz + 16 * s], [tx - 4 * s, fz + 9 * s], [tx - 7 * s, fz + 5 * s]];
  out += slab(ctx, { y: ty, t: 2, material: "orange", pts: flame(1) });
  out += slab(ctx, { y: ty + 2, t: 0.8, material: "yellow", pts: flame(0.55) });
  [[c.x - 24, 6, "blue"], [c.x - 17, 10, "blue"], [c.x - 10, 14, MO]].forEach(([x, h, m]) => { out += roundedBox(ctx, { x, y: c.y + 14, z, w: 6, d: 6, h, r: 1, material: m }); });
  return out;
}

function aiOperationsProp(ctx, c) {
  // A chart board with one spike ringed in red and a four-point star above: AI that spots trouble and helps operators.
  const z = c.z;
  let out = star4(ctx, { ox: c.x + 16, y: c.y - 14, oz: z + 30, R: 9 });
  out += star4(ctx, { ox: c.x + 6, y: c.y - 14, oz: z + 40, R: 4 });
  const x = c.x - 24, y = c.y + 2;
  out += foot(ctx, { x: x + 7, y: y + 0.8, w: 22, z });
  out += panel(ctx, {
    x, y, z: z + 3, w: 36, h: 26,
    draw: (W, H) => header(ctx, W) + grid(ctx, 3, 7, W - 6, H - 10) +
      chartLine(ctx, [[3, 18], [8, 17], [12, 19], [16, 17], [19, 8], [22, 18], [27, 17], [33, 18]], { sw: 1.4 }) +
      `<circle cx="19" cy="9" r="4" ${ctx.paint({ stroke: "red-left", sw: 1.2 })}/>` +
      `<rect x="24" y="8" width="9" height="4" rx="2" ${ctx.paint({ fill: "yellow-top", stroke: "ink", sw: 0.4 })}/>`,
  });
  return out;
}

function devOpsGuruProp(ctx, c) {
  // A crystal ball on a stand, showing a line with one red spike inside: it sees operational problems coming.
  const z = c.z, bx = c.x, by = c.y, r = 13, bz = z + 6 + r;
  let out = cylinder(ctx, { cx: bx, cy: by, z, r: 11, h: 3, material: MO });
  out += cylinder(ctx, { cx: bx, cy: by, z: z + 3, r: 8, h: 4, material: "charcoal" });
  out += sphere(ctx, { cx: bx, cy: by, cz: bz, r, fill: "purple-top" });
  const [sx, sy] = ctx.P(bx, by, bz);
  const pts = [[-11, 3], [-7, 2], [-4, 4], [-1, -7], [2, 3], [6, 1], [10, 2]].map(([u, v]) => [sx + u, sy + v]);
  out += chartLine(ctx, pts, { color: "paperwhite-top", sw: 1.4 });
  out += `<circle cx="${f2(sx - 1)}" cy="${f2(sy - 7)}" r="1.8" ${ctx.paint({ fill: "red-top", stroke: "ink", sw: 0.5 })}/>`;
  out += `<path d="M${f2(sx - 9)} ${f2(sy - 8)}a11 11 0 0 1 7 -6" ${ctx.paint({ stroke: "#ffffff", sw: 1.4, opacity: 0.6 })}/>`;
  return out;
}

function opsAgentProp(ctx, c) {
  // A robot with a wrench stands by a server whose light is red: an AI agent that fixes incidents.
  const z = c.z;
  let out = server(ctx, { x: c.x + 6, y: c.y - 24, z, w: 16, d: 14, h: 22, bays: 2, light: "red-top" });
  const rx = c.x - 14, ry = c.y + 2;
  out += roundedBox(ctx, { x: rx + 1, y: ry + 2, z, w: 4, d: 4, h: 6, r: 1, material: "charcoal" });
  out += roundedBox(ctx, { x: rx + 9, y: ry + 2, z, w: 4, d: 4, h: 6, r: 1, material: "charcoal" });
  out += roundedBox(ctx, { x: rx, y: ry, z: z + 6, w: 14, d: 8, h: 13, r: 2, material: "metal" });
  out += onFace(ctx, "left", rx, ry + 8, z + 19, `<rect x="3" y="3" width="8" height="6" rx="1" ${ctx.paint({ fill: `${MO}-top`, stroke: "ink", sw: 0.5 })}/>` +
    `<circle cx="5.4" cy="6" r="0.9" ${ctx.paint({ fill: "green-top" })}/><path d="M7.4 6h2.4" ${ctx.paint({ stroke: "ink", sw: 0.6 })}/>`);
  out += roundedBox(ctx, { x: rx + 1.5, y: ry, z: z + 19, w: 11, d: 8, h: 9, r: 2, material: MO });
  out += onFace(ctx, "left", rx + 1.5, ry + 8, z + 28, `<circle cx="3.4" cy="4" r="1.4" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.5 })}/><circle cx="7.6" cy="4" r="1.4" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.5 })}/>` +
    `<path d="M3.6 6.8h4" ${ctx.paint({ stroke: "ink", sw: 0.7 })}/>`);
  out += cylinder(ctx, { cx: rx + 7, cy: ry + 4, z: z + 28, r: 0.7, h: 4, material: "metal" });
  out += sphere(ctx, { cx: rx + 7, cy: ry + 4, cz: z + 33.4, r: 1.4, fill: "yellow-top", shine: false });
  // The wrench in its right hand, held up toward the server.
  const wx = rx + 18, wz = z + 14;
  out += slab(ctx, { y: ry + 3, t: 1.6, material: "metal", pts: turn([[wx - 1.4, wz], [wx + 1.4, wz], [wx + 1.4, wz + 12], [wx + 4, wz + 14], [wx + 3, wz + 18], [wx + 1.2, wz + 16], [wx - 1.2, wz + 16], [wx - 3, wz + 18], [wx - 4, wz + 14], [wx - 1.4, wz + 12]], wx, wz, -25) });
  return out;
}

function faultInjectionProp(ctx, c) {
  // A syringe pointed at a cracked server, a spark at the needle tip: faults injected on purpose to test how it copes.
  const z = c.z;
  let out = server(ctx, { x: c.x - 22, y: c.y - 16, z, w: 16, d: 16, h: 30, bays: 3 });
  out += onFace(ctx, "right", c.x - 6, c.y, z + 30,
    `<path d="M5 3l3 6l-3 3l4 6l-2 4" ${ctx.paint({ stroke: "ink", sw: 1 })}/>`);
  // The syringe, drawn flat facing the viewer, its needle touching the server's side.
  const [tx, ty] = ctx.P(c.x - 6, c.y - 2, z + 14);
  const p = (o) => ctx.paint({ stroke: "ink", sw: 0.8, ...o });
  let g = `<path d="M0 0H11" ${p({ sw: 2.6 })}/><path d="M0 0H11" ${p({ stroke: "metal-top", sw: 1.1 })}/>`;
  g += `<rect x="11" y="-4.5" width="20" height="9" rx="1.2" ${p({ fill: "paperwhite-top" })}/>`;
  g += `<rect x="12" y="-3.3" width="10" height="6.6" ${p({ fill: "red-top", sw: 0 })}/>`;
  for (const u of [15, 19, 23, 27]) g += `<path d="M${u} -4.5v2.6" ${p({ sw: 0.6 })}/>`;
  g += `<rect x="31" y="-7" width="2.6" height="14" rx="0.8" ${p({ fill: `${MO}-top` })}/>`;
  g += `<rect x="33.6" y="-1.3" width="8" height="2.6" ${p({ fill: "charcoal-top" })}/>`;
  g += `<rect x="41.6" y="-5.5" width="2.6" height="11" rx="0.8" ${p({ fill: "charcoal-top" })}/>`;
  let spark = "";
  for (let k = 0; k < 8; k++) {
    const r = k % 2 ? 2.2 : 5.5, ang = (k * 45 - 90) * DEG;
    spark += `${k ? "L" : "M"}${f2(-1 + r * Math.cos(ang))} ${f2(r * Math.sin(ang))}`;
  }
  g += `<path d="${spark}Z" ${p({ fill: "yellow-top", sw: 0.6 })}/>`;
  out += `<g transform="translate(${f2(tx)} ${f2(ty)}) rotate(-24)">${g}</g>`;
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, prop, propH) => service({ id, group, name, desc, prop, propH });

export const awsCloudWatch = svc("cloudwatch", "Amazon CloudWatch", "Giám sát tài nguyên", cloudWatchProp, 29);
export const awsCloudWatchLogs = svc("cloudwatch-logs", "Amazon CloudWatch Logs", "Quản lý log", logsProp, 35);
export const awsCloudWatchMetrics = svc("cloudwatch-metrics", "Amazon CloudWatch Metrics", "Thu thập metrics", metricsProp, 32);
export const awsCloudWatchAlarms = svc("cloudwatch-alarms", "Amazon CloudWatch Alarms", "Cảnh báo hệ thống", alarmsProp, 30);
export const awsCloudWatchApplicationInsights = svc("cloudwatch-application-insights", "Amazon CloudWatch Application Insights", "Giám sát ứng dụng", appInsightsProp, 33);
export const awsCloudWatchApplicationSignals = svc("cloudwatch-application-signals", "Amazon CloudWatch Application Signals", "Theo dõi hiệu năng ứng dụng", appSignalsProp, 26);
export const awsCloudWatchInternetMonitor = svc("cloudwatch-internet-monitor", "Amazon CloudWatch Internet Monitor", "Giám sát Internet", internetMonitorProp, 34);
export const awsCloudWatchNetworkSyntheticMonitor = svc("cloudwatch-network-synthetic-monitor", "Amazon CloudWatch Network Synthetic Monitor", "Giám sát kết nối mạng", networkSyntheticProp, 27);
export const awsCloudWatchSynthetics = svc("cloudwatch-synthetics", "Amazon CloudWatch Synthetics", "Kiểm thử khả dụng tự động", syntheticsProp, 36);
export const awsCloudWatchRum = svc("cloudwatch-rum", "Amazon CloudWatch RUM", "Theo dõi trải nghiệm người dùng", rumProp, 33);
export const awsCloudWatchOam = svc("cloudwatch-oam", "Amazon CloudWatch OAM", "Observability đa tài khoản", oamProp, 29);
export const awsCloudWatchObservabilityAdmin = svc("cloudwatch-observability-admin", "Amazon CloudWatch Observability Admin", "Quản trị observability", observabilityAdminProp, 29);
export const awsCloudWatchOmni = svc("cloudwatch-omni", "Amazon CloudWatch Omni", "Giám sát hợp nhất", omniProp, 20);
export const awsXRay = svc("x-ray", "AWS X-Ray", "Distributed tracing", xrayProp, 31);
export const awsManagedGrafana = svc("managed-grafana", "Amazon Managed Grafana", "Dashboard giám sát", grafanaProp, 33);
export const awsManagedPrometheus = svc("managed-prometheus", "Amazon Managed Service for Prometheus", "Prometheus được quản lý", prometheusProp, 41);
export const awsAiOperations = svc("ai-operations", "Amazon AI Operations", "AI hỗ trợ vận hành", aiOperationsProp, 44);
export const awsDevOpsGuru = svc("devops-guru", "Amazon DevOps Guru", "Phát hiện bất thường vận hành", devOpsGuruProp, 35);
export const awsOpsAgent = svc("ops-agent", "AWS Ops Agent", "AI agent vận hành và xử lý sự cố", opsAgentProp, 35);
export const awsFaultInjectionService = svc("fault-injection-service", "AWS Fault Injection Service", "Chaos engineering", faultInjectionProp, 36);

/** Group 13, catalog order. */
export const MONITORING_SERVICES = Object.freeze([
  awsCloudWatch, awsCloudWatchLogs, awsCloudWatchMetrics, awsCloudWatchAlarms, awsCloudWatchApplicationInsights,
  awsCloudWatchApplicationSignals, awsCloudWatchInternetMonitor, awsCloudWatchNetworkSyntheticMonitor, awsCloudWatchSynthetics,
  awsCloudWatchRum, awsCloudWatchOam, awsCloudWatchObservabilityAdmin, awsCloudWatchOmni, awsXRay, awsManagedGrafana,
  awsManagedPrometheus, awsAiOperations, awsDevOpsGuru, awsOpsAgent, awsFaultInjectionService,
]);
