/**
 * Icon set · Group 12 · Management – Quản lý và quản trị (19 items with
 * their own icon, COMP-939).
 *
 * Each prop redraws the main shape of the official service icon as solids
 * (COMP-939 option A). Props draw around c = the centre of the footprint on
 * the ground; keep them inside ±28.
 */

import { roundedBox, cylinder, onFace, slab, plate, arrowPts, rod, ball, gear, gearPts, cloudPts, arcPts, cube } from "./parts.js";
import { iconService } from "./define.js";

const group = "management";
const M = "aws-management";

/* ---------- local pieces ---------- */

/** A ring (or an open arc of it) standing in the x–z plane, `t` thick from y. */
function ringSlab(ctx, { cu, cv, y, t, ro, ri, a0 = 0, a1 = 360, material, n = 28 }) {
  const pts = [...arcPts(cu, cv, ro, a0, a1, n), ...arcPts(cu, cv, ri, a1, a0, n)];
  return slab(ctx, { y, t, material, smooth: true, pts });
}

/** Triangle head at the end angle `a` of an arc of radius r, pointing along the travel. */
function arcHead(cu, cv, r, a, dir, len = 6, half = 4.5) {
  const ar = (a * Math.PI) / 180, cs = Math.cos(ar), sn = Math.sin(ar);
  const at = (rr) => [cu + rr * cs, cv + rr * sn];
  const [mu, mv] = at(r);
  return [at(r + half), [mu - sn * dir * len, mv + cs * dir * len], at(r - half)];
}

/** A four-point sparkle in a 2D plane. */
const star = (u, v, r) => [[u, v + r], [u + r * 0.3, v + r * 0.3], [u + r, v], [u + r * 0.3, v - r * 0.3], [u, v - r], [u - r * 0.3, v - r * 0.3], [u - r, v], [u - r * 0.3, v + r * 0.3]];

/** A plus sign in a 2D plane, arm half-length r and arm width w. */
const plusPts = (u, v, r, w = 2.4) => {
  const h = w / 2;
  return [[u - h, v + r], [u + h, v + r], [u + h, v + h], [u + r, v + h], [u + r, v - h], [u + h, v - h], [u + h, v - r], [u - h, v - r], [u - h, v - h], [u - r, v - h], [u - r, v + h], [u - h, v + h]];
};

/** A rectangle on the ground for `plate`. */
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

/** A magnifying glass standing in the x–z plane: a lens ring and a handle to the lower right. */
function magnifier(ctx, { cu, cv, y, ro = 10, ri = 7, material = "paperwhite" }) {
  const a = (-45 * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a);
  let out = rod(ctx, [cu + ro * ca, y + 2, cv + ro * sa], [cu + (ro + 10) * ca, y + 2, cv + (ro + 10) * sa], { material, w: 5 });
  out += onFace(ctx, "left", cu, y + 2, cv, `<circle r="${ri}" ${ctx.paint({ fill: "blue-top", opacity: 0.35 })}/>`);
  out += ringSlab(ctx, { cu, cv, y, t: 4, ro, ri, material });
  return out;
}

/* ---------- props ---------- */

/** Organizations: a cube on top of a tree that branches to three small boxes. */
function organizationsProp(ctx, c) {
  const y = c.y, P = (u, z) => [c.x + u, y, z];
  let out = rod(ctx, P(0, 34), P(0, 24), { material: "stone" });
  out += rod(ctx, P(-18, 24), P(18, 24), { material: "stone" });
  for (const u of [-18, 0, 18]) out += rod(ctx, P(u, 24), P(u, 9), { material: "stone" });
  for (const u of [-18, 0, 18]) out += cube(ctx, { cx: c.x + u, cy: c.y, z: 0, s: 10, r: 1.5, material: "paperwhite" });
  out += cube(ctx, { cx: c.x, cy: c.y, z: 32, s: 15, material: M });
  return out;
}

/** Control Tower: a low round post with a crosshair, arrows out to four diamonds on a dashed square. */
function controlTowerProp(ctx, c) {
  // World diagonals, so the square and its markers read as diamonds on screen.
  const R = 17, k = Math.SQRT1_2, dirs = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  let out = onFace(ctx, "top", c.x, c.y, 0, `<rect x="${-R}" y="${-R}" width="${2 * R}" height="${2 * R}" ${ctx.paint({ stroke: M + "-right", sw: 2, dash: "3 3" })}/>`);
  const piece = ([dx, dy]) => {
    const px = c.x + dx * R, py = c.y + dy * R, s = 4.5;
    return plate(ctx, { z: 0, h: 2.5, material: M, pts: arrowPts([c.x + dx * k * 9, c.y + dy * k * 9], [c.x + dx * k * 19, c.y + dy * k * 19], 3.5, 9, 5) }) +
      plate(ctx, { z: 0, h: 7, material: M, pts: rect(px - s, py - s, px + s, py + s) });
  };
  out += piece(dirs[0]) + piece(dirs[1]) + piece(dirs[2]);
  out += cylinder(ctx, { cx: c.x, cy: c.y, z: 0, r: 7, h: 9, material: M });
  out += cylinder(ctx, { cx: c.x, cy: c.y, z: 9, r: 9.5, h: 3, material: "paperwhite" });
  out += onFace(ctx, "top", c.x, c.y, 12,
    `<circle r="4.5" ${ctx.paint({ stroke: M + "-right", sw: 1.4 })}/>` +
    `<path d="M-7 0H7M0 -7V7" ${ctx.paint({ stroke: M + "-right", sw: 1.4 })}/>`);
  out += piece(dirs[3]);
  return out;
}

/** Management Console: a browser window with a gear standing in front of it. */
function managementConsoleProp(ctx, c) {
  const x = c.x - 22, y = c.y - 6, w = 44, d = 5, h = 40;
  let out = roundedBox(ctx, { x, y, z: 0, w, d, h, r: 1.5, material: M });
  out += onFace(ctx, "left", x, y + d, h,
    `<rect x="3" y="8" width="${w - 6}" height="${h - 11}" rx="1" ${ctx.paint({ fill: "paperwhite-left", stroke: "ink", sw: 0.9 })}/>` +
    [4, 8, 12].map((u) => `<circle cx="${u}" cy="4" r="1.3" ${ctx.paint({ fill: "paperwhite-top" })}/>`).join(""));
  out += gear(ctx, { cx: c.x, y: y + d, cz: 20, r: 12, t: 4, teeth: 8, material: M });
  return out;
}

/** Console Mobile Application: a phone with a cloud on its screen and speed lines from the left. */
function consoleMobileProp(ctx, c) {
  const x = c.x - 5, y = c.y - 3, w = 22, d = 5, h = 44;
  let out = "";
  for (const [x0, z] of [[-28, 25], [-22, 21]]) out += rod(ctx, [c.x + x0, y + d, z], [c.x - 8, y + d, z], { material: "paperwhite", w: 2.4 });
  out += roundedBox(ctx, { x, y, z: 0, w, d, h, r: 3, material: M });
  out += onFace(ctx, "left", x, y + d, h,
    `<rect x="2.5" y="6" width="${w - 5}" height="${h - 13}" rx="1" ${ctx.paint({ fill: "paperwhite-left", stroke: "ink", sw: 0.9 })}/>` +
    `<path d="M${w / 2 - 3} 3H${w / 2 + 3}" ${ctx.paint({ stroke: "paperwhite-top", sw: 1.4 })}/>` +
    `<circle cx="${w / 2}" cy="${h - 3.5}" r="1.6" ${ctx.paint({ fill: "paperwhite-top" })}/>`);
  out += slab(ctx, { y: y + d, t: 2.5, material: M, smooth: true, pts: cloudPts(c.x + 5, 18, 0.36) });
  return out;
}

/** CloudFormation: a text document standing in front of a cloud. */
function cloudFormationProp(ctx, c) {
  let out = slab(ctx, { y: c.y - 10, t: 6, material: M, smooth: true, pts: cloudPts(c.x + 5, 12, 0.88) });
  const x = c.x - 24, y = c.y - 2, w = 24, d = 4, h = 32;
  out += roundedBox(ctx, { x, y, z: 0, w, d, h, r: 1, material: "paperwhite" });
  const rows = [[5, 10], [9, 16], [15, 9], [19, 14], [23, 11]];
  out += onFace(ctx, "left", x, y + d, h, rows.map(([v, l]) =>
    `<path d="M4 ${v}H${4 + l}" ${ctx.paint({ stroke: M + "-right", sw: 2 })}/>`).join(""));
  // The dashes of the icon, leaving the document across the cloud.
  out += onFace(ctx, "left", c.x, c.y - 4, 0, `<path d="M3 -16H16M3 -22H10" ${ctx.paint({ stroke: "paperwhite-top", sw: 2, dash: "4 2.5" })}/>`);
  return out;
}

/** Config: a board with three sliders and a gear in front of its lower corner. */
function configProp(ctx, c) {
  const x = c.x - 22, y = c.y - 6, w = 30, d = 4, h = 42;
  let out = roundedBox(ctx, { x, y, z: 0, w, d, h, r: 1.5, material: M });
  const tracks = [[7, 30], [15, 20], [23, 35]];
  out += onFace(ctx, "left", x, y + d, h, tracks.map(([u]) =>
    `<path d="M${u} 5V${h - 5}" ${ctx.paint({ stroke: "paperwhite-top", sw: 1.6 })}/>`).join(""));
  for (const [u, z] of tracks) out += roundedBox(ctx, { x: x + u - 3.5, y: y + d, z: z - 2.5, w: 7, d: 3, h: 5, r: 1, material: "paperwhite" });
  const g = { cx: c.x + 12, y: y + d, cz: 13, r: 13, t: 4 };
  out += gear(ctx, { ...g, teeth: 9, material: "paperwhite" });
  // Two turning arrows on the hub.
  out += onFace(ctx, "left", g.cx, g.y + g.t, g.cz,
    `<path d="M-5.5 -1.5A5.7 5.7 0 0 1 4.5 -3.5M5.5 1.5A5.7 5.7 0 0 1 -4.5 3.5" ${ctx.paint({ stroke: M + "-right", sw: 1.6 })}/>` +
    `<path d="M2.2 -5L4.8 -3.2L5.4 -6.2M-2.2 5L-4.8 3.2L-5.4 6.2" ${ctx.paint({ stroke: M + "-right", sw: 1.4 })}/>`);
  return out;
}

/** CloudTrail: a cloud sitting on the ground with dashed trails running out to the left. */
function cloudTrailProp(ctx, c) {
  const dashes = (cy, runs) => runs.map(([a, b]) => plate(ctx, { z: 0, h: 2.5, material: M, pts: rect(c.x + a, cy - 1.5, c.x + b, cy + 1.5) })).join("");
  let out = dashes(c.y - 3, [[-28, -22], [-19, -11]]);
  out += slab(ctx, { y: c.y - 7, t: 8, material: M, smooth: true, pts: cloudPts(c.x + 6, 0, 0.92) });
  out += dashes(c.y + 4, [[-26, -21], [-18, -14], [-11, -3]]);
  out += dashes(c.y + 11, [[-28, -18], [-15, -7]]);
  return out;
}

/** Systems Manager: a cloud with a gear in front, three slider lines on the gear. */
function systemsManagerProp(ctx, c) {
  let out = slab(ctx, { y: c.y - 10, t: 6, material: M, smooth: true, pts: cloudPts(c.x - 4, 14, 0.9) });
  const g = { cx: c.x + 9, y: c.y - 3, cz: 16, r: 15, t: 5 };
  out += gear(ctx, { ...g, teeth: 10, material: "paperwhite" });
  const lines = [[-5, -3], [0, 3], [5, -1]];
  out += onFace(ctx, "left", g.cx, g.y + g.t, g.cz, lines.map(([v, k]) =>
    `<path d="M-8 ${v}H8" ${ctx.paint({ stroke: M + "-right", sw: 1.6 })}/>` +
    `<rect x="${k - 1.5}" y="${v - 2}" width="3" height="4" rx="0.6" ${ctx.paint({ fill: M + "-top", stroke: "ink", sw: 0.8 })}/>`).join(""));
  return out;
}

/** AppConfig: a large gear with an open hub and two speed lines at its lower left. */
function appConfigProp(ctx, c) {
  const g = { cx: c.x + 5, y: c.y - 3, cz: 27, r: 20, t: 6 };
  let out = gear(ctx, { ...g, teeth: 10, material: M });
  out += onFace(ctx, "left", g.cx, g.y + g.t, g.cz, `<circle r="7" ${ctx.paint({ fill: "paperwhite-left", stroke: "ink", sw: 1 })}/>`);
  const yy = g.y + g.t + 1;
  out += rod(ctx, [c.x - 8, yy, 12], [c.x - 23, yy, 1], { material: "paperwhite", w: 3 });
  out += rod(ctx, [c.x - 1, yy, 7], [c.x - 9, yy, 1], { material: "paperwhite", w: 3 });
  return out;
}

/** Service Catalog: three stacked cubes inside an orbit ring with three beads. */
function serviceCatalogProp(ctx, c) {
  const R = 24, w = 3;
  const ring = (a0, a1) => plate(ctx, { z: 0, h: 2, material: M, pts: [...arcPts(c.x, c.y, R, a0, a1, 18), ...arcPts(c.x, c.y, R - w, a1, a0, 18)] });
  const bead = (a) => {
    const r = R - w / 2, ar = (a * Math.PI) / 180;
    return ball(ctx, [c.x + r * Math.cos(ar), c.y + r * Math.sin(ar), 3], 3.8, "paperwhite");
  };
  let out = ring(135, 315) + bead(195) + bead(265);
  out += cube(ctx, { cx: c.x + 7, cy: c.y - 7, z: 0, s: 12, r: 1.5, material: M });
  out += cube(ctx, { cx: c.x - 7, cy: c.y + 7, z: 0, s: 12, r: 1.5, material: M });
  out += cube(ctx, { cx: c.x, cy: c.y, z: 12, s: 12, r: 1.5, material: M });
  out += ring(-45, 135) + bead(45);
  return out;
}

/** Resource Explorer: a cube with a magnifying glass held in front of it. */
function resourceExplorerProp(ctx, c) {
  let out = cube(ctx, { cx: c.x - 4, cy: c.y - 6, z: 0, s: 30, r: 2, material: M });
  const y = c.y + 10;
  out += magnifier(ctx, { cu: c.x + 3, cv: 17, y, ro: 11, ri: 7.5 });
  // The small tree inside the lens.
  out += onFace(ctx, "left", c.x + 3, y + 4, 17,
    `<path d="M0 0V5M0 0L-3 -3M0 0L3 -3" ${ctx.paint({ stroke: M + "-right", sw: 1.4, dash: "1.6 1.4" })}/>`);
  return out;
}

/** Launch Wizard: a magic wand next to a block grid with one cell missing, and plus signs. */
function launchWizardProp(ctx, c) {
  let out = "";
  for (const [u, v] of [[6, -22], [18, -22], [18, -10]]) out += cube(ctx, { cx: c.x + u, cy: c.y + v, z: 0, s: 10, r: 1.5, material: M });
  out += slab(ctx, { y: c.y - 6, t: 2, material: "yellow", pts: plusPts(c.x - 14, 34, 5) });
  out += slab(ctx, { y: c.y - 6, t: 2, material: "yellow", pts: [[c.x - 26, 37], [c.x - 18, 37], [c.x - 18, 39.4], [c.x - 26, 39.4]] });
  const a = [c.x - 20, c.y + 14, 1], b = [c.x + 6, c.y - 6, 22];
  const k = 0.78, m = a.map((v, i) => v + (b[i] - v) * k);
  out += rod(ctx, a, m, { material: M, w: 5.5 }) + rod(ctx, m, b, { material: "paperwhite", w: 5.5 });
  out += slab(ctx, { y: c.y + 8, t: 2, material: "yellow", pts: plusPts(c.x + 12, 10, 4.5) });
  out += slab(ctx, { y: c.y + 8, t: 2, material: "yellow", pts: [[c.x + 18, 3], [c.x + 26, 3], [c.x + 26, 5.4], [c.x + 18, 5.4]] });
  return out;
}

/** License Manager: a certificate page with a rosette seal and two ribbon tails. */
function licenseManagerProp(ctx, c) {
  const x = c.x - 15, y = c.y - 5, w = 30, d = 4, h = 46;
  let out = roundedBox(ctx, { x, y, z: 0, w, d, h, r: 1, material: "paperwhite" });
  out += onFace(ctx, "left", x, y + d, h,
    `<path d="M${w - 8} 0V7H${w}" ${ctx.paint({ fill: "stone-right", stroke: "ink", sw: 0.9 })}/>` +
    [[6, 14], [10, 18], [14, 18]].map(([v, l]) => `<path d="M4 ${v}H${4 + l}" ${ctx.paint({ stroke: M + "-right", sw: 1.8 })}/>`).join(""));
  const yy = y + d, cu = c.x, cv = 20;
  out += slab(ctx, { y: yy, t: 2, material: M, pts: [[cu - 7, cv - 4], [cu - 2, cv - 4], [cu - 2, 2], [cu - 4.5, 5], [cu - 7, 2]] });
  out += slab(ctx, { y: yy, t: 2, material: M, pts: [[cu + 2, cv - 4], [cu + 7, cv - 4], [cu + 7, 2], [cu + 4.5, 5], [cu + 2, 2]] });
  out += slab(ctx, { y: yy + 0.5, t: 3, material: M, smooth: true, pts: gearPts(cu, cv, 9, 11, 12) });
  out += onFace(ctx, "left", cu, yy + 3.5, cv,
    `<circle r="6" ${ctx.paint({ fill: "paperwhite-left", stroke: "ink", sw: 0.9 })}/>` +
    `<path d="M-3 0L-1 2.5L3.2 -2.5" ${ctx.paint({ stroke: M + "-right", sw: 1.8 })}/>`);
  return out;
}

/** Trusted Advisor: a shield held in a cradle arc with three pins ending in balls. */
function trustedAdvisorProp(ctx, c) {
  const cv = 34, R = 21, y = c.y - 5;
  const P = (u, z) => [c.x + u, y + 2, z];
  const at = (a, r) => [R * 0 + r * Math.cos((a * Math.PI) / 180), cv + r * Math.sin((a * Math.PI) / 180)];
  let out = "";
  const pins = [[205, [-25, 12]], [270, [0, 5]], [335, [25, 12]]];
  for (const [a, [u, z]] of pins) {
    const [su, sz] = at(a, R);
    out += rod(ctx, P(su, sz), P(u, z), { material: "stone", w: 2.6 });
  }
  out += ringSlab(ctx, { cu: c.x, cv, y, t: 4, ro: R, ri: R - 4, a0: 190, a1: 350, material: M });
  for (const [, [u, z]] of pins) out += ball(ctx, P(u, z), 3.6, "paperwhite");
  const shield = [[-11, 49], [0, 53], [11, 49], [11, 37], [8, 29], [0, 23], [-8, 29], [-11, 37]].map(([u, v]) => [c.x + u, v]);
  out += slab(ctx, { y: y + 4, t: 5, material: M, pts: shield });
  out += onFace(ctx, "left", c.x, y + 9, 0,
    `<path d="M-6 -46.5L0 -49L6 -46.5V-38.5L4 -33L0 -29L-4 -33L-6 -38.5Z" ${ctx.paint({ stroke: "paperwhite-top", sw: 1.4 })}/>` +
    `<path d="M0 -49V-29" ${ctx.paint({ stroke: "paperwhite-top", sw: 1.4 })}/>`);
  return out;
}

/** Well-Architected Tool: three hexagon nuts, one stacked on another. */
function wellArchitectedProp(ctx, c) {
  const hex = (cx, cy, r) => Array.from({ length: 6 }, (_, k) => {
    const a = ((k * 60 + 15) * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
  const nut = (cx, cy, z, h = 7, r = 11) => {
    const hole = hex(0, 0, r * 0.52).map(([u, v]) => `${u.toFixed(2)} ${v.toFixed(2)}`).join("L");
    return plate(ctx, { z, h, material: M, pts: hex(cx, cy, r) }) +
      onFace(ctx, "top", cx, cy, z + h, `<path d="M${hole}Z" ${ctx.paint({ fill: M + "-right", stroke: "ink", sw: 1 })}/>`);
  };
  return nut(c.x - 10, c.y - 11, 0) + nut(c.x + 12, c.y - 3, 0) + nut(c.x - 4, c.y + 12, 0) + nut(c.x - 10, c.y - 11, 7);
}

/** Health Dashboard: a heart with a pulse line running across its front. */
function healthDashboardProp(ctx, c) {
  const pts = [];
  for (let k = 0; k < 48; k++) {
    const t = (k / 48) * Math.PI * 2;
    const hx = 16 * Math.sin(t) ** 3, hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    pts.push([c.x + hx * 1.3, 2 + (17 + hy) * 1.3]);
  }
  let out = slab(ctx, { y: c.y - 4, t: 7, material: M, smooth: true, pts });
  const y = c.y + 4, line = [[-27, 23], [-11, 23], [-7, 17], [-2, 34], [4, 9], [9, 23], [27, 23]];
  for (let i = 1; i < line.length; i++) {
    out += rod(ctx, [c.x + line[i - 1][0], y, line[i - 1][1]], [c.x + line[i][0], y, line[i][1]], { material: "paperwhite", w: 2.8 });
  }
  return out;
}

/** Resilience Hub: a cloud with a round arrow and a check mark in front. */
function resilienceHubProp(ctx, c) {
  let out = slab(ctx, { y: c.y - 10, t: 6, material: M, smooth: true, pts: cloudPts(c.x - 3, 16, 0.85) });
  const cu = c.x + 9, cv = 16, y = c.y - 2;
  out += onFace(ctx, "left", cu, y + 2, cv, `<circle r="9" ${ctx.paint({ fill: "paperwhite-left" })}/>`);
  out += ringSlab(ctx, { cu, cv, y, t: 4, ro: 12.5, ri: 9, a0: 15, a1: 320, material: "paperwhite" });
  out += slab(ctx, { y, t: 4, material: "paperwhite", pts: arcHead(cu, cv, 10.75, 320, 1, 6, 4.5) });
  out += slab(ctx, { y: y + 2, t: 3, material: "green", pts: [[cu - 6, cv + 1], [cu - 3.5, cv + 3.5], [cu - 1, cv + 1], [cu + 5, cv + 7], [cu + 7.5, cv + 4.5], [cu - 1, cv - 4]] });
  return out;
}

/** User Notifications: a thick bell with a clapper and two sparkles. */
function userNotificationsProp(ctx, c) {
  const y = c.y - 5, t = 9, bx = c.x - 6;
  let out = ball(ctx, [bx, y + t / 2, 46], 3.2, M) + ball(ctx, [bx, y + t / 2, 5], 4, M);
  const bell = [[-18, 8], [18, 8], [18, 11.5], [14, 13.5], [13, 22], ...arcPts(0, 30, 12.5, 0, 180, 16).slice(1, -1), [-13, 22], [-14, 13.5], [-18, 11.5]]
    .map(([u, v]) => [bx + u, v]);
  out += slab(ctx, { y, t, material: M, smooth: true, pts: bell });
  out = slab(ctx, { y: c.y - 7, t: 2, material: "yellow", pts: star(c.x + 21, 40, 5.5) }) +
    slab(ctx, { y: c.y - 7, t: 2, material: "yellow", pts: star(c.x + 22, 25, 4.2) }) + out;
  return out;
}

/** Service Management Connector: an open ring with a power plug inside, its cord out the top gap. */
function smConnectorProp(ctx, c) {
  const cv = 25, y = c.y - 3;
  let out = ringSlab(ctx, { cu: c.x, cv, y, t: 6, ro: 22, ri: 17.5, a0: 100, a1: 440, material: M, n: 40 });
  const P = (u, z) => [c.x + u, y + 3, z];
  out += rod(ctx, P(0, 32), P(0, 46), { material: "paperwhite", w: 3 });
  for (const u of [-4, 4]) out += roundedBox(ctx, { x: c.x + u - 1.2, y: y + 1.5, z: 12, w: 2.4, d: 3, h: 7, r: 0.6, material: "metal" });
  out += slab(ctx, { y: y + 1, t: 4, material: "paperwhite", pts: [[c.x - 8, 18], [c.x + 8, 18], [c.x + 8, 28], ...arcPts(c.x, 28, 8, 0, 180, 10).slice(1, -1), [c.x - 8, 28]] });
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconOrganizations = svc("organizations", "AWS Organizations", "Quản lý nhiều tài khoản", "AWS-Organizations", organizationsProp, 47);
export const awsIconControlTower = svc("control-tower", "AWS Control Tower", "Thiết lập landing zone", "AWS-Control-Tower", controlTowerProp, 12);
export const awsIconManagementConsole = svc("management-console", "AWS Management Console", "Giao diện quản lý AWS", "AWS-Management-Console", managementConsoleProp, 40);
export const awsIconConsoleMobileApplication = svc("console-mobile-application", "AWS Console Mobile Application", "Quản lý AWS trên thiết bị di động", "AWS-Console-Mobile-Application", consoleMobileProp, 44);
export const awsIconCloudFormation = svc("cloudformation", "AWS CloudFormation", "Infrastructure as Code", "AWS-CloudFormation", cloudFormationProp, 42);
export const awsIconConfig = svc("config", "AWS Config", "Theo dõi cấu hình tài nguyên", "AWS-Config", configProp, 42);
export const awsIconCloudTrail = svc("cloudtrail", "AWS CloudTrail", "Nhật ký hoạt động AWS", "AWS-CloudTrail", cloudTrailProp, 31);
export const awsIconSystemsManager = svc("systems-manager", "AWS Systems Manager", "Quản lý tài nguyên và máy chủ", "AWS-Systems-Manager", systemsManagerProp, 45);
export const awsIconAppConfig = svc("appconfig", "AWS AppConfig", "Quản lý cấu hình ứng dụng", "AWS-AppConfig", appConfigProp, 47);
export const awsIconServiceCatalog = svc("service-catalog", "AWS Service Catalog", "Danh mục tài nguyên tiêu chuẩn", "AWS-Service-Catalog", serviceCatalogProp, 24);
export const awsIconResourceExplorer = svc("resource-explorer", "AWS Resource Explorer", "Tìm kiếm tài nguyên", "AWS-Resource-Explorer", resourceExplorerProp, 30);
export const awsIconLaunchWizard = svc("launch-wizard", "AWS Launch Wizard", "Triển khai hệ thống phức tạp", "AWS-Launch-Wizard", launchWizardProp, 39);
export const awsIconLicenseManager = svc("license-manager", "AWS License Manager", "Quản lý giấy phép phần mềm", "AWS-License-Manager", licenseManagerProp, 46);
export const awsIconTrustedAdvisor = svc("trusted-advisor", "AWS Trusted Advisor", "Tư vấn tối ưu hệ thống", "AWS-Trusted-Advisor", trustedAdvisorProp, 53);
export const awsIconWellArchitectedTool = svc("well-architected-tool", "AWS Well-Architected Tool", "Đánh giá kiến trúc cloud", "AWS-Well-Architected-Tool", wellArchitectedProp, 14);
export const awsIconHealthDashboard = svc("health-dashboard", "AWS Health Dashboard", "Theo dõi tình trạng dịch vụ AWS", "AWS-Health-Dashboard", healthDashboardProp, 40);
export const awsIconResilienceHub = svc("resilience-hub", "AWS Resilience Hub", "Đánh giá khả năng phục hồi", "AWS-Resilience-Hub", resilienceHubProp, 45);
export const awsIconUserNotifications = svc("user-notifications", "AWS User Notifications", "Quản lý thông báo", "AWS-User-Notifications", userNotificationsProp, 49);
export const awsIconServiceManagementConnector = svc("service-management-connector", "AWS Service Management Connector", "Tích hợp ITSM", "AWS-Service-Management-Connector", smConnectorProp, 47);

/** Group 12 in the icon set, catalog order. */
export const ICON_MANAGEMENT_SERVICES = Object.freeze([
  awsIconOrganizations, awsIconControlTower, awsIconManagementConsole, awsIconConsoleMobileApplication,
  awsIconCloudFormation, awsIconConfig, awsIconCloudTrail, awsIconSystemsManager, awsIconAppConfig,
  awsIconServiceCatalog, awsIconResourceExplorer, awsIconLaunchWizard, awsIconLicenseManager,
  awsIconTrustedAdvisor, awsIconWellArchitectedTool, awsIconHealthDashboard, awsIconResilienceHub,
  awsIconUserNotifications, awsIconServiceManagementConnector,
]);
