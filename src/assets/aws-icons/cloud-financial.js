/**
 * Icon set · Group 15 · Cloud Financial Management – Quản lý chi phí cloud
 * (7 items with their own icon, COMP-939).
 *
 * Each prop redraws the main shape of the official service icon as solids
 * (COMP-939 option A). Two icons are documents with a folded corner: Cost
 * and Usage Report wires four nodes into it, Billing Conductor carries a
 * table and speed lines.
 * Props draw around c = the centre of the footprint on the ground; keep
 * them inside ±28.
 */

import { roundedBox, cylinder, onFace, slab, plate, rod, ball, gearPts, cloudPts, arcPts } from "./parts.js";
import { iconService } from "./define.js";

const group = "cloud-financial";
const M = "aws-cloud-financial";

/* ---------- shared pieces ---------- */

/** Outline of an annulus sector in a 2D plane (angles in degrees). */
const ringPts = (cu, cv, ro, ri, a0, a1, n = 16) => [...arcPts(cu, cv, ro, a0, a1, n), ...arcPts(cu, cv, ri, a1, a0, n)];

/**
 * A standing sheet with its top-right corner folded: the sheet in x–z
 * between u0..u1 and v0..v1, the fold `f` long, front face at y + t.
 */
function foldedSheet(ctx, { y, t, u0, u1, v0, v1, f, material }) {
  let out = slab(ctx, { y, t, material, pts: [[u0, v0], [u1, v0], [u1, v1 - f], [u1 - f, v1], [u0, v1]] });
  out += slab(ctx, { y: y + t, t: 1.2, material: "paperwhite", pts: [[u1 - f, v1], [u1 - f, v1 - f], [u1, v1 - f]] });
  return out;
}

/* ---------- props ---------- */

/** Cost Explorer: a line chart on four uprights, a big magnifier in front. */
function costExplorerProp(ctx, c) {
  const y = c.y - 8, P = (u, z) => [c.x + u, y, z];
  let out = "";
  for (const u of [-21, -7, 7, 21]) out += rod(ctx, P(u, 2), P(u, 50), { material: "stone", w: 2.8 });
  const pts = [[-21, 26], [-7, 15], [7, 33], [21, 44]];
  for (let i = 1; i < pts.length; i++) out += rod(ctx, P(...pts[i - 1]), P(...pts[i]), { material: M, w: 3.6 });
  for (const p of pts) out += ball(ctx, P(...p), 5.2, M);
  // The magnifier: a glass disc in a thick ring, the handle going down to the right.
  const my = c.y + 8, mu = c.x + 5, mz = 18, R = 12;
  out += rod(ctx, [mu + 8.5, my + 2, mz - 8.5], [mu + 19, my + 2, mz - 19], { material: "charcoal", w: 5.5 });
  out += onFace(ctx, "left", mu, my + 2, mz, `<circle r="${R - 3}" ${ctx.paint({ fill: "blue-top", opacity: 0.55 })}/>`);
  out += slab(ctx, { y: my, t: 4, material: "paperwhite", smooth: true, pts: ringPts(mu, mz, R, R - 4, 0, 180, 16) });
  out += slab(ctx, { y: my, t: 4, material: "paperwhite", smooth: true, pts: ringPts(mu, mz, R, R - 4, 180, 360, 16) });
  return out;
}

/** Budgets: an open envelope (back flap peaking up) holding a sheet with a rising arrow. */
function budgetsProp(ctx, c) {
  let out = slab(ctx, { y: c.y - 9, t: 3, material: M, pts: [[c.x - 24, 0], [c.x + 24, 0], [c.x + 24, 26], [c.x, 40], [c.x - 24, 26]] });
  const sy = c.y - 5, sw = 16, top = 50;
  out += slab(ctx, { y: sy, t: 2.5, material: "paperwhite", pts: [[c.x - sw, 6], [c.x + sw, 6], [c.x + sw, top], [c.x - sw, top]] });
  out += onFace(ctx, "left", c.x - sw, sy + 2.5, top,
    `<path d="M5 22L12 13L18 18L26 7M20 7H26V13" ${ctx.paint({ stroke: M + "-left", sw: 3 })}/>`);
  out += slab(ctx, { y: c.y, t: 4, material: M, pts: [[c.x - 24, 0], [c.x + 24, 0], [c.x + 24, 28], [c.x, 12], [c.x - 24, 28]] });
  out += onFace(ctx, "left", c.x - 24, c.y + 4, 0, `<path d="M2 -2L18 -13M46 -2L30 -13" ${ctx.paint({ stroke: "paperwhite-top", sw: 2 })}/>`);
  return out;
}

/** Cost and Usage Report: four nodes on a bus wired into a folded report. */
function curProp(ctx, c) {
  const y = c.y - 4, t = 6, u0 = c.x - 4, u1 = c.x + 24, v1 = 48;
  let out = foldedSheet(ctx, { y, t, u0, u1, v0: 2, v1, f: 9, material: M });
  const lines = [12, 19, 26, 33, 40].map((v, i) => `M4 ${v}H${i % 2 ? 14 : 21}`).join("");
  out += onFace(ctx, "left", u0, y + t, v1, `<path d="${lines}" ${ctx.paint({ stroke: "paperwhite-top", sw: 2.6 })}/>`);
  const by = c.y + 3, P = (u, z) => [c.x + u, by, z];
  out += rod(ctx, P(-12, 41), P(-12, 9), { material: "stone", w: 3 });
  out += rod(ctx, P(-12, 25), P(-4, 25), { material: "stone", w: 3 });
  for (const z of [41, 30.3, 19.6, 9]) out += rod(ctx, P(-21, z), P(-12, z), { material: "stone", w: 3 });
  for (const z of [41, 30.3, 19.6, 9]) out += ball(ctx, P(-22, z), 5, "paperwhite");
  return out;
}

/** Billing Conductor: a folded document with a table, speed lines behind it. */
function billingConductorProp(ctx, c) {
  const P = (u, z) => [c.x + u, c.y, z];
  let out = "";
  for (const z of [33, 25, 17]) out += rod(ctx, P(-27, z), P(-14, z), { material: M, w: 3.4 });
  const y = c.y - 3, t = 5, u0 = c.x - 12, u1 = c.x + 18, v1 = 48;
  out += foldedSheet(ctx, { y, t, u0, u1, v0: 2, v1, f: 9, material: "paperwhite" });
  // The table: a raised panel with a header bar and a grid of cells.
  const tx = c.x - 8, tw = 22, tz = 34, th = 24;
  out += slab(ctx, { y: y + t, t: 2, material: M, pts: [[tx, tz - th], [tx + tw, tz - th], [tx + tw, tz], [tx, tz]] });
  let grid = `<rect x="2.5" y="2.5" width="${tw - 5}" height="5" rx="0.6" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.8 })}/>`;
  for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) {
    grid += `<rect x="${2.5 + k * 6}" y="${10 + r * 4.4}" width="5" height="3.2" rx="0.5" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.7 })}/>`;
  }
  out += onFace(ctx, "left", tx, y + t + 2, tz, grid);
  return out;
}

/** Compute Optimizer: the left half of a brain joined to the right half of a gear, a cloud in front. */
function computeOptimizerProp(ctx, c) {
  const cu = c.x + 2, cv = 28;
  // The gear sits behind; its left half is hidden by the brain.
  let out = slab(ctx, { y: c.y - 10, t: 6, material: "paperwhite", pts: gearPts(cu, cv, 16, 21, 10) });
  out += onFace(ctx, "left", cu, c.y - 4, cv, `<circle r="8" ${ctx.paint({ fill: "paperwhite-right", stroke: "ink", sw: 1 })}/>`);
  // Left half of a brain: a bumpy half disc closed along its middle line.
  const R = 24, brain = [];
  for (let k = 0; k <= 48; k++) {
    const a = ((90 + (180 * k) / 48) * Math.PI) / 180, r = R - 2.6 + 2.6 * Math.abs(Math.cos(2.5 * (a - Math.PI / 2)));
    brain.push([cu + r * Math.cos(a), cv + r * Math.sin(a)]);
  }
  out += slab(ctx, { y: c.y - 4, t: 8, material: M, smooth: true, pts: brain });
  const folds = "M-3 -15C-10 -15 -11 -7 -18 -7M-3 -2C-9 -2 -13 4 -20 2M-3 10C-9 10 -11 15 -15 18";
  out += onFace(ctx, "left", cu, c.y + 4, cv, `<path d="${folds}" ${ctx.paint({ stroke: "paperwhite-top", sw: 2.6 })}/>`);
  out += slab(ctx, { y: c.y + 6, t: 5, material: "paperwhite", smooth: true, pts: cloudPts(c.x + 15, 1, 0.5) });
  return out;
}

/** Savings Plans: a money bag with a dollar sign, a round arrow around it. */
function savingsPlansProp(ctx, c) {
  const A = (a0, a1) => plate(ctx, { z: 0, h: 2.5, material: M, pts: ringPts(c.x, c.y, 26, 21.5, a0, a1, 14) });
  let out = A(135, 315);
  // The bag: a round body, a neck with a tie, two ears on top.
  const bz = 15, r = 13;
  out += ball(ctx, [c.x, c.y, bz], r, M);
  const [sx, sy] = ctx.P(c.x + 3, c.y + 3, bz);
  const S = `M${sx + 4.5} ${sy - 6}C${sx + 1} ${sy - 9} ${sx - 6} ${sy - 7} ${sx - 4.5} ${sy - 2.5}C${sx - 3} ${sy + 1} ${sx + 5} ${sy - 1} ${sx + 4.5} ${sy + 3.5}C${sx + 4} ${sy + 8} ${sx - 3} ${sy + 8.5} ${sx - 5.5} ${sy + 5}M${sx} ${sy - 11}V${sy + 11}`;
  out += `<path d="${S}" ${ctx.paint({ stroke: "paperwhite-top", sw: 2.6 })}/>`;
  out += cylinder(ctx, { cx: c.x, cy: c.y, z: bz + r * 0.85, r: 4.5, h: 5, material: M });
  out += cylinder(ctx, { cx: c.x, cy: c.y, z: bz + r * 0.85 + 2, r: 5.5, h: 2, material: "yellow" });
  out += ball(ctx, [c.x - 3, c.y + 1, bz + r + 8], 3.6, M) + ball(ctx, [c.x + 2, c.y + 3, bz + r + 8], 3.6, M);
  // Front half of the arrow, ending in a head that points on around.
  out += A(-15, 135);
  const H = (a, rr) => [c.x + rr * Math.cos((a * Math.PI) / 180), c.y + rr * Math.sin((a * Math.PI) / 180)];
  out += plate(ctx, { z: 0, h: 2.5, material: M, pts: [H(-15, 18.5), H(-15, 29), H(-40, 23.75)] });
  return out;
}

/** Sustainability: a window with a bar chart and a leaf in front. */
function sustainabilityProp(ctx, c) {
  const x = c.x - 22, y = c.y - 10, w = 44, d = 6, h = 40;
  let out = roundedBox(ctx, { x, y, z: 0, w, d, h, r: 2, material: M });
  const dots = [5, 9.5, 14].map((u) => `<circle cx="${u}" cy="4.5" r="1.5" ${ctx.paint({ fill: "ink" })}/>`).join("");
  let face = dots + `<rect x="3" y="9" width="${w - 6}" height="${h - 12}" rx="1" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.9 })}/>`;
  for (const [u, bh] of [[7, 8], [13, 14], [19, 20], [25, 11]]) {
    face += `<rect x="${u}" y="${h - 6 - bh}" width="4.5" height="${bh}" rx="0.6" ${ctx.paint({ fill: M + "-left", stroke: "ink", sw: 0.8 })}/>`;
  }
  out += onFace(ctx, "left", x, y + d, h, face);
  // The leaf: a pointed oval tilted up to the right, with a stem and a vein.
  const a = [c.x + 2, 4], b = [c.x + 27, 30], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, side = [], other = [];
  for (let k = 0; k <= 16; k++) {
    const s = k / 16, wv = 10 * Math.sin(Math.PI * s), px = a[0] + ux * L * s, pz = a[1] + uz * L * s;
    side.push([px - uz * wv, pz + ux * wv]);
    other.unshift([px + uz * wv, pz - ux * wv]);
  }
  const ly = c.y + 2;
  out += rod(ctx, [c.x - 4, ly + 2, 0], [a[0] + 2, ly + 2, a[1] + 2], { material: M, w: 3 });
  out += slab(ctx, { y: ly, t: 4, material: M, smooth: true, pts: [...side, ...other.slice(1, -1)] });
  out += onFace(ctx, "left", 0, ly + 4, 0, `<path d="M${a[0] + 3} ${-a[1] - 3}L${b[0] - 4} ${-b[1] + 4}" ${ctx.paint({ stroke: "paperwhite-top", sw: 2 })}/>`);
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconCostExplorer = svc("cost-explorer", "AWS Cost Explorer", "Phân tích chi phí", "AWS-Cost-Explorer", costExplorerProp, 51);
export const awsIconBudgets = svc("budgets", "AWS Budgets", "Quản lý ngân sách", "AWS-Budgets", budgetsProp, 50);
export const awsIconCostAndUsageReport = svc("cost-and-usage-report", "AWS Cost and Usage Report", "Báo cáo sử dụng và chi phí", "AWS-Cost-and-Usage-Report", curProp, 48);
export const awsIconBillingConductor = svc("billing-conductor", "AWS Billing Conductor", "Quản lý cách phân bổ hóa đơn", "AWS-Billing-Conductor", billingConductorProp, 48);
export const awsIconComputeOptimizer = svc("compute-optimizer", "AWS Compute Optimizer", "Tối ưu kích thước tài nguyên", "AWS-Compute-Optimizer", computeOptimizerProp, 52);
export const awsIconSavingsPlans = svc("savings-plans", "AWS Savings Plans", "Chương trình cam kết chi phí", "Savings-Plans", savingsPlansProp, 40);
export const awsIconSustainability = svc("sustainability", "AWS Sustainability", "Theo dõi tác động môi trường", "AWS-Sustainability", sustainabilityProp, 40);

/** Group 15 in the icon set, catalog order. */
export const ICON_CLOUD_FINANCIAL_SERVICES = Object.freeze([
  awsIconCostExplorer, awsIconBudgets, awsIconCostAndUsageReport, awsIconBillingConductor, awsIconComputeOptimizer,
  awsIconSavingsPlans, awsIconSustainability,
]);
