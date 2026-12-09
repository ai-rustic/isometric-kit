/**
 * Group 15 · Cloud Financial Management – Quản lý chi phí cloud (14 items).
 *
 * Built after the Compute template (`compute.js`):
 *   1. one `service()` per catalog item, each with its own prop drawing
 *   2. `reference()` for a service drawn in an earlier group (none here: no
 *      item of this group is listed in groups 1–14)
 *   3. the group list `COST_MANAGEMENT_SERVICES`, in catalog order
 * Motifs: a gold coin with a "$" sign is money; a stack of coins is spend;
 * an invoice with a torn (zig-zag) bottom edge is a bill; a board with bars
 * or a line in the group colour is a cost chart; a green arrow pointing down
 * is a saving.
 * Props draw around c = the centre of the footprint; keep them inside ±28.
 */

import { roundedBox, cylinder, sphere, onFace } from "../../core/shapes.js";
import { service } from "./service.js";
import { server, slab, ghostBox } from "./props.js";

const group = "cloud-financial";
const DEG = Math.PI / 180;
const f2 = (n) => n.toFixed(2);
/** The group colour: charts, wallets, the piggy bank. */
const FN = "aws-cloud-financial";

/* ---------- shared pieces ---------- */

/** Points of an ellipse (or arc of it) in a plane, angles in degrees. */
function ring(cx, cy, rx, a0, a1, n = 16, ry = rx) {
  const out = [];
  for (let k = 0; k <= n; k++) {
    const a = (a0 + ((a1 - a0) * k) / n) * DEG;
    out.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  }
  return out;
}

/** A full circle (or ellipse) without the repeated closing point. */
const circle = (cx, cy, r, n = 24, ry = r) => ring(cx, cy, r, 0, 360, n, ry).slice(0, -1);

/** A "$" sign at local (u, v), half-height 2.6 s. */
function dollar(ctx, u, v, s = 1, color = "ink", sw = 1.2) {
  return `<path d="M${f2(u + 1.6 * s)} ${f2(v - 1.5 * s)}C${f2(u + 0.4 * s)} ${f2(v - 2.5 * s)} ${f2(u - 2.4 * s)} ${f2(v - 1.8 * s)} ${f2(u - 1.4 * s)} ${f2(v - 0.5 * s)}` +
    `C${f2(u - 0.6 * s)} ${f2(v + 0.4 * s)} ${f2(u + 2.4 * s)} ${f2(v + 0.2 * s)} ${f2(u + 1.4 * s)} ${f2(v + 1.4 * s)}` +
    `C${f2(u + 0.6 * s)} ${f2(v + 2.4 * s)} ${f2(u - 1.2 * s)} ${f2(v + 2.2 * s)} ${f2(u - 1.8 * s)} ${f2(v + 1.4 * s)}` +
    `M${f2(u)} ${f2(v - 2.8 * s)}V${f2(v + 2.8 * s)}" ${ctx.paint({ stroke: color, sw })}/>`;
}

/** A stack of n gold coins lying flat, the top one marked with "$". */
function coins(ctx, { cx, cy, z, n = 3, r = 6, h = 2.6 }) {
  let out = "";
  for (let k = 0; k < n; k++) out += cylinder(ctx, { cx, cy, z: z + k * h, r, h, material: "yellow" });
  out += onFace(ctx, "top", cx, cy, z + n * h,
    `<circle r="${f2(r * 0.72)}" ${ctx.paint({ stroke: "ink", sw: 0.6, opacity: 0.45 })}/>` + dollar(ctx, 0, 0, r / 6.5, "ink", 1));
  return out;
}

/** A gold coin standing upright (face toward the viewer), centre (ox, oz). */
function coinUp(ctx, { ox, y, oz, r = 6 }) {
  let out = slab(ctx, { y, t: 2, material: "yellow", smooth: true, pts: circle(ox, oz, r, 20) });
  out += onFace(ctx, "left", ox - r, y + 2, oz + r,
    `<circle cx="${r}" cy="${r}" r="${f2(r * 0.74)}" ${ctx.paint({ stroke: "ink", sw: 0.6, opacity: 0.45 })}/>` + dollar(ctx, r, r, r / 6.5, "ink", 1.1));
  return out;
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

/** An invoice: a sheet with a zig-zag bottom edge, standing upright. */
function invoice(ctx, { x, y, z, w, h, draw }) {
  const teeth = 8, step = w / teeth, pts = [];
  for (let k = 0; k <= teeth; k++) pts.push([x + k * step, z + (k % 2 ? 0 : 1.8)]);
  return panel(ctx, { x, y, z, w, h, draw, pts: [...pts, [x + w, z + h], [x, z + h]] });
}

/** Text-like lines on a sheet: (u, v) the first, n lines, `gap` apart. */
function lines(ctx, u, v, w, n, { gap = 3.4, color = "ink", opacity = 0.5, sw = 1 } = {}) {
  let f = "";
  for (let k = 0; k < n; k++) f += `<path d="M${f2(u)} ${f2(v + k * gap)}h${f2(Math.max(3, w - ((k * 5) % 8)))}" ${ctx.paint({ stroke: color, sw, opacity })}/>`;
  return f;
}

/** A green arrow pointing down at local (u, v): a saving. s = size. */
function downArrow(ctx, u, v, s = 1, fill = "green-top") {
  return `<path d="M${f2(u - 1.6 * s)} ${f2(v - 4 * s)}h${f2(3.2 * s)}v${f2(3.4 * s)}h${f2(2 * s)}L${f2(u)} ${f2(v + 3.4 * s)}L${f2(u - 3.6 * s)} ${f2(v - 0.6 * s)}h${f2(2 * s)}Z" ${ctx.paint({ fill, stroke: "ink", sw: 0.7 })}/>`;
}

/** A check mark at local (u, v), size s. */
const tick = (ctx, u, v, s = 1, color = "green-left", sw = 1.6) =>
  `<path d="M${f2(u - 3 * s)} ${f2(v)}L${f2(u - s)} ${f2(v + 2.4 * s)}L${f2(u + 3.2 * s)} ${f2(v - 2.6 * s)}" ${ctx.paint({ stroke: color, sw })}/>`;

/** A straight line between two world points, drawn in screen space. */
function line3(ctx, a, b, { color = "ink", sw = 1.4, dash, opacity } = {}) {
  const p = ctx.P(...a), q = ctx.P(...b);
  return `<path d="M${f2(p[0])} ${f2(p[1])}L${f2(q[0])} ${f2(q[1])}" ${ctx.paint({ stroke: color, sw, dash, opacity })}/>`;
}

/* ---------- props ---------- */

function billingProp(ctx, c) {
  // An invoice with a total line and a stack of coins in front: the bill and what it costs.
  const z = c.z, x = c.x - 18, y = c.y - 14;
  let out = foot(ctx, { x: x + 6, y: y + 0.8, w: 20, z });
  out += invoice(ctx, {
    x, y, z: z + 3, w: 32, h: 34,
    draw: (W) => `<rect x="3" y="3" width="${W - 6}" height="5" rx="1" ${ctx.paint({ fill: `${FN}-top`, stroke: "ink", sw: 0.6 })}/>` +
      lines(ctx, 4, 13, W - 14, 4) + `<path d="M${W - 9} 11.5v12" ${ctx.paint({ stroke: "ink", sw: 0.6, opacity: 0.3 })}/>` +
      `<path d="M4 27.5h${W - 8}" ${ctx.paint({ stroke: "ink", sw: 1.2 })}/>` + dollar(ctx, W - 6, 30.5, 0.75, `${FN}-left`, 1.1),
  });
  out += coins(ctx, { cx: c.x + 12, cy: c.y + 14, z, n: 4 });
  return out;
}

function costExplorerProp(ctx, c) {
  // A chart board with cost bars that grow month by month, split by colour, and a coin in front.
  const z = c.z, x = c.x - 22, y = c.y - 12;
  let out = foot(ctx, { x: x + 10, y: y + 0.8, w: 22, z });
  out += panel(ctx, {
    x, y, z: z + 3, w: 40, h: 32,
    draw: (W, H) => {
      let f = `<path d="M4 3V${H - 4}H${W - 3}" ${ctx.paint({ stroke: "ink", sw: 1 })}/>`;
      const bars = [[8, 6, 4], [10, 6, 5], [12, 8, 5], [15, 8, 6], [19, 9, 6]];
      bars.forEach(([a, b, cc], k) => {
        let v = H - 4;
        [[a, FN + "-top"], [b, "blue-top"], [cc, "yellow-top"]].forEach(([hh, m]) => {
          const hv = hh * 0.62;
          v -= hv;
          f += `<rect x="${f2(7 + k * 6.4)}" y="${f2(v)}" width="4.6" height="${f2(hv)}" ${ctx.paint({ fill: m, stroke: "ink", sw: 0.5 })}/>`;
        });
      });
      return f;
    },
  });
  out += coinUp(ctx, { ox: c.x + 14, y: c.y + 12, oz: z + 6, r: 6 });
  return out;
}

function budgetsProp(ctx, c) {
  // A piggy bank in the group colour with a coin going into the slot: money set aside for a limit.
  const z = c.z, ox = c.x - 2, oz = z + 15, y = c.y - 6, t = 12;
  // Legs (back pair first, then the front pair).
  let out = "";
  for (const dy of [0, t - 4]) {
    for (const dx of [-8, 5]) out += roundedBox(ctx, { x: ox + dx, y: y + dy, z, w: 4, d: 4, h: 6, r: 1.2, material: FN });
  }
  out += slab(ctx, { y, t, material: FN, smooth: true, pts: circle(ox, oz, 15, 28, 10) });
  // The snout on the right, eye, ear, slot and tail on the front face.
  out += slab(ctx, { y: y + 3, t: 6, material: FN, smooth: true, pts: circle(ox + 15.5, oz - 1, 3.4, 14) });
  out += onFace(ctx, "left", ox - 15, y + t, oz + 10,
    `<circle cx="22" cy="7" r="1.3" ${ctx.paint({ fill: "ink" })}/>` +
    `<path d="M17 1.5L21 -3L22.5 2.4" ${ctx.paint({ fill: `${FN}-right`, stroke: "ink", sw: 0.8 })}/>` +
    `<path d="M0.4 8Q-3.6 6 -2 3.4Q-0.4 2 -1.6 0.4" ${ctx.paint({ stroke: "ink", sw: 1 })}/>` +
    `<circle cx="30" cy="10.4" r="0.7" ${ctx.paint({ fill: "ink" })}/><circle cx="31.6" cy="10.4" r="0.7" ${ctx.paint({ fill: "ink" })}/>`);
  out += onFace(ctx, "top", ox - 4, y + t / 2, oz + 9.6, `<rect x="0" y="-1" width="9" height="2" rx="1" ${ctx.paint({ fill: "charcoal-top", stroke: "ink", sw: 0.6 })}/>`);
  out += coinUp(ctx, { ox: ox + 0.5, y: y + t / 2 - 1, oz: oz + 15, r: 5.5 });
  return out;
}

function anomalyProp(ctx, c) {
  // A cost line that runs flat and then jumps, a red dot on the spike and a red warning sign in front.
  const z = c.z, x = c.x - 22, y = c.y - 12;
  let out = foot(ctx, { x: x + 10, y: y + 0.8, w: 22, z });
  out += panel(ctx, {
    x, y, z: z + 3, w: 40, h: 30,
    draw: (W, H) => {
      const pts = [[4, 22], [9, 20], [14, 21], [19, 19.5], [24, 20.5], [28, 5], [32, 18], [36, 19]];
      let f = `<path d="M3 ${H - 3}H${W - 3}" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.5 })}/>`;
      f += `<path d="M3 13H${W - 3}" ${ctx.paint({ stroke: "ink", sw: 0.8, dash: "2 2", opacity: 0.45 })}/>`;
      f += `<path d="M${pts.map((p) => p.join(" ")).join("L")}" ${ctx.paint({ stroke: `${FN}-left`, sw: 1.6 })}/>`;
      f += `<circle cx="28" cy="5" r="2.4" ${ctx.paint({ fill: "red-top", stroke: "ink", sw: 0.7 })}/>`;
      return f;
    },
  });
  // The warning sign: a red triangle with "!" standing on a post.
  const ox = c.x + 14, oy = c.y + 12;
  out += roundedBox(ctx, { x: ox - 1, y: oy - 1, z, w: 2.4, d: 2.4, h: 10, r: 0.8, material: "charcoal" });
  out += slab(ctx, { y: oy + 1.4, t: 1.8, material: "red", pts: [[ox - 8, z + 9], [ox + 8, z + 9], [ox, z + 23]] });
  out += onFace(ctx, "left", ox - 8, oy + 3.2, z + 23,
    `<path d="M8 4.6V9.6" ${ctx.paint({ stroke: "paperwhite-top", sw: 1.8 })}/><circle cx="8" cy="12" r="1" ${ctx.paint({ fill: "paperwhite-top" })}/>`);
  return out;
}

function curProp(ctx, c) {
  // A thick report: a pile of sheets, the top one a table of usage rows with a cost column.
  const z = c.z, x = c.x - 20, y = c.y - 16, w = 34, d = 30;
  let out = "";
  const mats = ["stone", "paperwhite", "stone", "paperwhite"];
  mats.forEach((m, k) => {
    out += roundedBox(ctx, { x: x + (k % 2) * 1.2, y: y + (k % 2) * 0.8, z: z + k * 2.4, w, d, h: 2.4, r: 1, material: m });
  });
  const top = z + mats.length * 2.4;
  let tab = `<rect x="3" y="3" width="${w - 6}" height="5" ${ctx.paint({ fill: `${FN}-top`, stroke: "ink", sw: 0.6 })}/>`;
  for (let k = 0; k < 5; k++) tab += `<path d="M3 ${f2(11 + k * 4)}H${w - 3}" ${ctx.paint({ stroke: "ink", sw: 0.6, opacity: 0.4 })}/>`;
  tab += `<path d="M13 3V${d - 3}M${w - 10} 3V${d - 3}" ${ctx.paint({ stroke: "ink", sw: 0.6, opacity: 0.4 })}/>`;
  for (let k = 0; k < 5; k++) tab += `<path d="M${w - 8} ${f2(9.5 + k * 4)}h4" ${ctx.paint({ stroke: `${FN}-left`, sw: 1.2 })}/>`;
  out += onFace(ctx, "top", x + 1.2, y + 0.8, top, tab);
  out += coins(ctx, { cx: c.x + 18, cy: c.y + 18, z, n: 2, r: 5 });
  return out;
}

function dataExportsProp(ctx, c) {
  // A cost table on the left, a dashed arrow, and a box of the same data on the right: cost data sent out.
  const z = c.z;
  // The box on the right (further back on screen), its "$" on the front.
  const bx = c.x + 6, by = c.y - 24, s = 16;
  let out = roundedBox(ctx, { x: bx, y: by, z, w: s, d: s, h: 14, r: 1.6, material: "blue" });
  out += onFace(ctx, "left", bx, by + s, z + 14, dollar(ctx, s / 2, 7, 1, "ink", 1.3));
  out += onFace(ctx, "top", bx, by, z + 14, `<path d="M2 ${s / 2}H${s - 2}" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.45 })}/>`);
  // The cost sheet on the left.
  const x = c.x - 28, y = c.y + 2;
  out += foot(ctx, { x: x + 4, y: y + 0.8, w: 16, z });
  out += panel(ctx, {
    x, y, z: z + 3, w: 24, h: 28,
    draw: (W, H) => {
      let f = `<rect x="2.5" y="2.5" width="${W - 5}" height="4" ${ctx.paint({ fill: `${FN}-top`, stroke: "ink", sw: 0.5 })}/>`;
      for (let k = 0; k < 5; k++) f += `<path d="M2.5 ${f2(10 + k * 3.6)}H${W - 2.5}" ${ctx.paint({ stroke: "ink", sw: 0.6, opacity: 0.45 })}/>`;
      return f + `<path d="M${W / 2} 2.5V${H - 3}" ${ctx.paint({ stroke: "ink", sw: 0.6, opacity: 0.45 })}/>`;
    },
  });
  // The arrow from the sheet to the box.
  const [ax, ay] = ctx.P(c.x - 4, c.y + 2, z + 26), [qx, qy] = ctx.P(c.x + 8, c.y - 10, z + 24);
  out += `<path d="M${f2(ax)} ${f2(ay)}Q${f2((ax + qx) / 2)} ${f2(Math.min(ay, qy) - 9)} ${f2(qx - 2)} ${f2(qy - 1)}" ${ctx.paint({ stroke: `${FN}-left`, sw: 1.8, dash: "3 2.4" })}/>`;
  out += `<path d="M${f2(qx - 8)} ${f2(qy - 5)}L${f2(qx)} ${f2(qy)}L${f2(qx - 8)} ${f2(qy + 2)}Z" ${ctx.paint({ fill: `${FN}-top`, stroke: "ink", sw: 0.7 })}/>`;
  return out;
}

function billingConductorProp(ctx, c) {
  // A pie disc on a stand cut into coloured shares, one share pulled out: the bill split between accounts.
  const z = c.z, cx = c.x - 2, cy = c.y - 2, R = 20, h = 5;
  let out = cylinder(ctx, { cx, cy, z, r: 8, h: 4, material: "charcoal" });
  out += cylinder(ctx, { cx, cy, z: z + 4, r: R, h, material: "stone" });
  const wedge = (a0, a1, r, ox = 0, oy = 0) => {
    const pts = ring(ox, oy, r, a0, a1, 10);
    return `M${f2(ox)} ${f2(oy)}L${pts.map((p) => p.map(f2).join(" ")).join("L")}Z`;
  };
  const shares = [[-80, 40, FN], [40, 140, "blue"], [140, 230, "yellow"]];
  let face = "";
  for (const [a0, a1, m] of shares) face += `<path d="${wedge(a0, a1, R - 1.5)}" ${ctx.paint({ fill: `${m}-top`, stroke: "ink", sw: 0.8 })}/>`;
  out += onFace(ctx, "top", cx, cy, z + 4 + h, face);
  // The pulled-out share, raised on the right.
  const a0 = 230, a1 = 280, mid = ((a0 + a1) / 2) * DEG, ox = cx + 5 * Math.cos(mid), oy = cy + 5 * Math.sin(mid);
  out += onFace(ctx, "top", ox, oy, z + 4 + h + 5, `<path d="${wedge(a0, a1, R - 1.5)}" ${ctx.paint({ fill: "red-top", stroke: "ink", sw: 0.8 })}/>`);
  const [px, py] = ctx.P(ox, oy, z + 4 + h + 5), [bx, by] = ctx.P(ox, oy, z + 4 + h);
  out += `<path d="M${f2(px)} ${f2(py)}L${f2(bx)} ${f2(by)}" ${ctx.paint({ stroke: "ink", sw: 0.8, dash: "2 2", opacity: 0.6 })}/>`;
  return out;
}

function pricingCalculatorProp(ctx, c) {
  // A calculator lying flat: a screen and a grid of keys, the equals key in the group colour, a coin beside it.
  const z = c.z, x = c.x - 18, y = c.y - 20, w = 26, d = 36, h = 5;
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 2.5, material: "charcoal" });
  let top = `<rect x="3" y="3" width="${w - 6}" height="8" rx="1" ${ctx.paint({ fill: `${FN}-top`, stroke: "ink", sw: 0.6 })}/>`;
  top += `<path d="M${w - 12} 7h6" ${ctx.paint({ stroke: "ink", sw: 1.2 })}/>`;
  for (let r = 0; r < 4; r++) {
    for (let k = 0; k < 4; k++) {
      const eq = r === 3 && k === 3;
      top += `<rect x="${f2(3 + k * 5.2)}" y="${f2(14 + r * 5.2)}" width="4" height="4" rx="0.8" ${ctx.paint({ fill: eq ? "orange-top" : k === 3 ? "metal-top" : "paperwhite-top", stroke: "ink", sw: 0.5 })}/>`;
    }
  }
  out += onFace(ctx, "top", x, y, z + h, top);
  out += coins(ctx, { cx: c.x + 18, cy: c.y + 14, z, n: 3, r: 6 });
  return out;
}

function computeOptimizerProp(ctx, c) {
  // A dashed box the size of the old machine, a smaller server inside it and a green check: the right size.
  const z = c.z, x = c.x - 20, y = c.y - 20, s = 30;
  let out = server(ctx, { x: x + 4, y: y + 10, z, w: 16, d: 16, h: 18, bays: 2 });
  out += ghostBox(ctx, { x, y, z, w: s, d: s, h: 34, material: FN });
  // The check in a round badge, floating in front on the right.
  out += slab(ctx, { y: c.y + 12, t: 2, material: "green", smooth: true, pts: circle(c.x + 18, z + 10, 7, 20) });
  out += onFace(ctx, "left", c.x + 11, c.y + 14, z + 17, tick(ctx, 7, 7, 1.2, "ink", 1.8));
  return out;
}

function costOptimizationHubProp(ctx, c) {
  // A round tray that gathers three cards, each with a green arrow down, around a stack of coins.
  const z = c.z, cx = c.x, cy = c.y;
  let out = cylinder(ctx, { cx, cy, z, r: 24, h: 3, material: "stone" });
  out += onFace(ctx, "top", cx, cy, z + 3, `<circle r="20" ${ctx.paint({ stroke: `${FN}-left`, sw: 1.2, dash: "3 2.5" })}/>`);
  const card = (x, y) => panel(ctx, {
    x, y, z: z + 3, w: 12, h: 15,
    draw: (W) => `<rect x="1.5" y="1.5" width="${W - 3}" height="2.6" ${ctx.paint({ fill: `${FN}-top`, stroke: "ink", sw: 0.4 })}/>` + downArrow(ctx, W / 2, 9.4, 0.9),
  });
  out += card(cx - 6, cy - 18);
  out += card(cx - 21, cy - 4);
  out += coins(ctx, { cx: cx + 3, cy: cy + 1, z: z + 3, n: 4, r: 6 });
  out += card(cx + 6, cy + 10);
  return out;
}

function savingsPlansProp(ctx, c) {
  // A calendar with months ticked off, and coins with a green arrow down: a lower price for a time commitment.
  const z = c.z, x = c.x - 22, y = c.y - 12;
  let out = foot(ctx, { x: x + 8, y: y + 0.8, w: 20, z });
  out += panel(ctx, {
    x, y, z: z + 3, w: 32, h: 30,
    draw: (W, H) => {
      let f = `<rect x="0" y="0" width="${W}" height="7" ${ctx.paint({ fill: `${FN}-top`, stroke: "ink", sw: 0.6 })}/>`;
      for (const u of [8, W - 8]) f += `<rect x="${u - 1}" y="-3" width="2" height="6" rx="1" ${ctx.paint({ fill: "metal-top", stroke: "ink", sw: 0.5 })}/>`;
      for (let r = 0; r < 3; r++) {
        for (let k = 0; k < 4; k++) {
          const u = 3 + k * 7, v = 10 + r * 6.4;
          f += `<rect x="${u}" y="${v}" width="5.6" height="5" rx="0.6" ${ctx.paint({ fill: "stone-top", stroke: "ink", sw: 0.4 })}/>`;
          if (r * 4 + k < 7) f += tick(ctx, u + 2.8, v + 2.6, 0.55, `${FN}-left`, 1);
        }
      }
      return f;
    },
  });
  out += coins(ctx, { cx: c.x + 16, cy: c.y + 14, z, n: 3, r: 6 });
  out += slab(ctx, { y: c.y + 20, t: 1.6, material: "green", pts: [[c.x + 2, z + 24], [c.x + 6, z + 24], [c.x + 6, z + 16], [c.x + 9, z + 16], [c.x + 4, z + 9], [c.x - 1, z + 16], [c.x + 2, z + 16]] });
  return out;
}

function paymentsManagerProp(ctx, c) {
  // A wallet in the group colour with a card sticking out of it and a coin beside: paying the bill.
  const z = c.z, x = c.x - 16, y = c.y - 10, w = 30, d = 10, h = 20;
  // The card behind the front flap, poking out the top.
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 2, material: FN });
  out += panel(ctx, {
    x: x + 4, y: y + 3, z: z + h - 10, w: 22, h: 24, t: 1.4, material: "blue",
    draw: (W) => `<path d="M0 5h${W}" ${ctx.paint({ stroke: "charcoal-top", sw: 2.6 })}/>` +
      `<rect x="3" y="9" width="6" height="4.6" rx="0.8" ${ctx.paint({ fill: "yellow-top", stroke: "ink", sw: 0.5 })}/>`,
  });
  // The flap and its clasp on the front.
  out += onFace(ctx, "left", x, y + d, z + h,
    `<path d="M0 6H${w}" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.5 })}/>` +
    `<rect x="${w - 9}" y="7.5" width="6" height="5" rx="1.2" ${ctx.paint({ fill: "metal-top", stroke: "ink", sw: 0.6 })}/>`);
  out += coins(ctx, { cx: c.x + 18, cy: c.y + 16, z, n: 2, r: 5.5 });
  return out;
}

function flatRateProp(ctx, c) {
  // Three coin stacks of the same height under a level bar: the same price every month.
  const z = c.z;
  const at = [[-16, 10], [0, -6], [16, -22]].map(([u, v]) => [c.x + u - 4, c.y + v + 4]);
  let out = "";
  // Back stack first.
  for (const [cx, cy] of [...at].reverse()) out += coins(ctx, { cx, cy, z, n: 4, r: 6 });
  // A level bar resting across the three stacks, in the group colour.
  const zb = z + 4 * 2.6 - 6.6;
  out += line3(ctx, [at[0][0] - 9, at[0][1] + 9, zb + 8], [at[2][0] + 9, at[2][1] - 9, zb + 8], { color: "ink", sw: 4.2 });
  out += line3(ctx, [at[0][0] - 9, at[0][1] + 9, zb + 8], [at[2][0] + 9, at[2][1] - 9, zb + 8], { color: `${FN}-top`, sw: 2.6 });
  // A small price tag in front with an "=" sign.
  const tx = c.x + 6, ty = c.y + 14;
  out += slab(ctx, { y: ty, t: 1.6, material: "paperwhite", pts: [[tx, z], [tx + 16, z], [tx + 16, z + 12], [tx + 8, z + 17], [tx, z + 12]] });
  out += onFace(ctx, "left", tx, ty + 1.6, z + 17,
    `<circle cx="8" cy="4" r="1.4" ${ctx.paint({ fill: "paper", stroke: "ink", sw: 0.6 })}/>` +
    `<path d="M4.5 9.5h7M4.5 12.5h7" ${ctx.paint({ stroke: `${FN}-left`, sw: 1.6 })}/>`);
  return out;
}

function sustainabilityProp(ctx, c) {
  // A wind turbine at the back and a large leaf in front: the footprint of the cloud on the planet.
  const z = c.z, ox = c.x + 6, oy = c.y - 14, H = 30;
  let out = roundedBox(ctx, { x: ox - 1.8, y: oy - 1.8, z, w: 3.6, d: 3.6, h: H, r: 1.2, material: "paperwhite" });
  // Three blades in the x–z plane around the hub.
  const hub = [ox, z + H];
  for (const a of [90, 210, 330]) {
    const r = a * DEG, n = (a + 90) * DEG, L = 17;
    const p = (d, w) => [hub[0] + d * Math.cos(r) + w * Math.cos(n), hub[1] + d * Math.sin(r) + w * Math.sin(n)];
    out += slab(ctx, { y: oy + 2, t: 1, material: "paperwhite", pts: [p(1, 2.4), p(7, 3.4), p(L, 0.6), p(L, -0.6), p(1, -1.6)] });
  }
  out += slab(ctx, { y: oy + 3, t: 1.6, material: FN, smooth: true, pts: circle(hub[0], hub[1], 2.4, 12) });
  // The leaf: a pointed lens along a tilted axis, a midrib and side veins.
  const ly = c.y + 10, bx = c.x - 18, bz = z + 2, ang = 52 * DEG, Lf = 36, Wf = 8;
  const ax = [Math.cos(ang), Math.sin(ang)], nx = [-Math.sin(ang), Math.cos(ang)];
  const at = (t, w) => [bx + ax[0] * Lf * t + nx[0] * w, bz + ax[1] * Lf * t + nx[1] * w];
  const N = 14, pts = [];
  for (let k = 0; k <= N; k++) { const t = k / N; pts.push(at(t, Wf * Math.sin(Math.PI * t))); }
  for (let k = N - 1; k > 0; k--) { const t = k / N; pts.push(at(t, -Wf * Math.sin(Math.PI * t))); }
  out += slab(ctx, { y: ly, t: 1.8, material: "green", smooth: true, pts });
  const yf = ly + 1.8, w3 = ([u, v]) => [u, yf, v];
  out += line3(ctx, w3(at(-0.12, 0)), w3(at(0.9, 0)), { color: "ink", sw: 1.2, opacity: 0.6 });
  for (const t of [0.3, 0.5, 0.7]) {
    for (const sgn of [1, -1]) out += line3(ctx, w3(at(t, 0)), w3(at(t + 0.12, sgn * Wf * 0.6 * Math.sin(Math.PI * t))), { color: "ink", sw: 0.9, opacity: 0.5 });
  }
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, prop, propH) => service({ id, group, name, desc, prop, propH });

export const awsBillingCostManagement = svc("billing-cost-management", "AWS Billing and Cost Management", "Quản lý hóa đơn và chi phí", billingProp, 37);
export const awsCostExplorer = svc("cost-explorer", "AWS Cost Explorer", "Phân tích chi phí", costExplorerProp, 35);
export const awsBudgets = svc("budgets", "AWS Budgets", "Quản lý ngân sách", budgetsProp, 36);
export const awsCostAnomalyDetection = svc("cost-anomaly-detection", "AWS Cost Anomaly Detection", "Phát hiện chi phí bất thường", anomalyProp, 33);
export const awsCostUsageReport = svc("cost-usage-report", "AWS Cost and Usage Report", "Báo cáo sử dụng và chi phí", curProp, 10);
export const awsDataExports = svc("data-exports", "AWS Data Exports", "Xuất dữ liệu chi phí", dataExportsProp, 31);
export const awsBillingConductor = svc("billing-conductor", "AWS Billing Conductor", "Quản lý cách phân bổ hóa đơn", billingConductorProp, 14);
export const awsPricingCalculator = svc("pricing-calculator", "AWS Pricing Calculator", "Ước tính chi phí", pricingCalculatorProp, 8);
export const awsComputeOptimizer = svc("compute-optimizer", "AWS Compute Optimizer", "Tối ưu kích thước tài nguyên", computeOptimizerProp, 34);
export const awsCostOptimizationHub = svc("cost-optimization-hub", "AWS Cost Optimization Hub", "Tổng hợp đề xuất tiết kiệm", costOptimizationHubProp, 18);
export const awsSavingsPlans = svc("savings-plans", "AWS Savings Plans", "Chương trình cam kết chi phí", savingsPlansProp, 33);
export const awsPaymentsManager = svc("payments-manager", "AWS Payments Manager", "Quản lý thanh toán", paymentsManagerProp, 34);
export const awsFlatRatePlans = svc("flat-rate-plans", "AWS Flat-Rate Plans", "Gói chi phí cố định", flatRateProp, 19);
export const awsSustainability = svc("sustainability", "AWS Sustainability", "Theo dõi tác động môi trường", sustainabilityProp, 48);

/** Group 15, catalog order. */
export const COST_MANAGEMENT_SERVICES = Object.freeze([
  awsBillingCostManagement, awsCostExplorer, awsBudgets, awsCostAnomalyDetection, awsCostUsageReport, awsDataExports,
  awsBillingConductor, awsPricingCalculator, awsComputeOptimizer, awsCostOptimizationHub, awsSavingsPlans,
  awsPaymentsManager, awsFlatRatePlans, awsSustainability,
]);
