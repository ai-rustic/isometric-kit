/**
 * Group 27 · Quantum Computing (3 items).
 *
 * Built after the Compute template (`compute.js`):
 *   1. one `service()` per catalog item, each with its own prop drawing
 *   2. the group list `QUANTUM_SERVICES`, in catalog order
 * Motifs: golden plates hanging under one another, smaller and smaller, with
 * a chip at the tip are a quantum computer (the inside of its cryostat); a
 * metal server is a classical computer; dashed outlines are a simulation.
 * Props draw around c = the centre of the footprint; keep them inside ±28.
 */

import { roundedBox, cylinder, onFace } from "../../core/shapes.js";
import { service } from "./service.js";
import { server } from "./props.js";

const group = "quantum";
const DEG = Math.PI / 180;
const f2 = (n) => n.toFixed(2);
/** The group colour: the plates of the quantum computer. */
const QC = "aws-quantum";

/* ---------- shared pieces ---------- */

/** A path through world points, drawn in screen space. */
function path3(ctx, pts, { color = "ink", sw = 1.4, dash, opacity } = {}) {
  const d = pts.map((p) => ctx.P(...p).map(f2).join(" ")).join("L");
  return `<path d="M${d}" ${ctx.paint({ stroke: color, sw, dash, opacity })}/>`;
}

/** A rod or cable through world points: dark outline, coloured core. */
const cable = (ctx, pts, core = "metal-top", w = 2) => path3(ctx, pts, { sw: w + 1.8 }) + path3(ctx, pts, { color: core, sw: w });

/** A point at angle a (degrees) on a circle around (cx, cy). */
const at = (cx, cy, r, a) => [cx + r * Math.cos(a * DEG), cy + r * Math.sin(a * DEG)];

/**
 * A quantum computer centred on (cx, cy): posts at the back, left and right
 * carry the widest plate, the others hang under it.
 * `plates` go from the tip up: `[radius, height of the underside]`; lower
 * plates draw first, the ones above them are nearer to the viewer.
 */
function quantumComputer(ctx, { cx, cy, z, plates, t = 2.4, rod = 1.6, chip = 6, chipH = 8, post = 3.4 }) {
  const [R, top] = plates[plates.length - 1];
  let out = cylinder(ctx, { cx, cy, z, r: R + 1, h: 2.4, material: "stone" });
  for (const a of [225, 135, -45]) {
    const [px, py] = at(cx, cy, R - 2.6, a);
    out += cylinder(ctx, { cx: px, cy: py, z: z + 2.4, r: post / 2, h: top - z - 2.4, material: "charcoal" });
  }
  out += roundedBox(ctx, { x: cx - chip / 2, y: cy - chip / 2, z: plates[0][1] - chipH, w: chip, d: chip, h: chipH, r: 0.8, material: "purple" });
  plates.forEach(([r, pz], i) => {
    out += cylinder(ctx, { cx, cy, z: pz, r, h: t, material: QC });
    const up = plates[i + 1]?.[1];
    if (!up) return;
    const line = (a, q, core) => {
      const [px, py] = at(cx, cy, q, a);
      return cable(ctx, [[px, py, pz + t], [px, py, up]], core, rod);
    };
    // The signal cables in the middle, then the rods that carry the plate.
    const k = r * 0.78;
    out += line(225, k, "metal-top") + line(135, k * 0.4, "red-top") + line(-45, k * 0.4, "blue-top");
    out += line(135, k, "metal-top") + line(-45, k, "metal-top");
  });
  return out;
}

/** An arrow along a world path: dark outline, coloured core, a flat head at its end. */
function arrow(ctx, pts, color, w = 2.6, head = 6.5) {
  const q = pts.map((p) => ctx.P(...p)), [ex, ey] = q[q.length - 1], [bx, by] = q[q.length - 4];
  const l = Math.hypot(ex - bx, ey - by), ux = (ex - bx) / l, uy = (ey - by) / l, k = head * 0.62;
  const tri = `M${f2(ex + ux * head)} ${f2(ey + uy * head)}L${f2(ex - uy * k)} ${f2(ey + ux * k)}L${f2(ex + uy * k)} ${f2(ey - ux * k)}Z`;
  return path3(ctx, pts, { sw: w + 2.4 }) + `<path d="${tri}" ${ctx.paint({ fill: color, stroke: "ink", sw: 1.3 })}/>` + path3(ctx, pts, { color, sw: w });
}

/* ---------- props ---------- */

function braketProp(ctx, c) {
  // A whole quantum computer: the golden plates hang under one another, the chip is at the tip.
  const z = c.z, top = z + 49.5, t = 2.6;
  let out = quantumComputer(ctx, { cx: c.x, cy: c.y, z, t, plates: [[7.5, z + 11], [10.5, z + 21.5], [13.5, z + 32.5], [22, top]] });
  // On the top plate: the cooling unit and the ports where the signal cables enter.
  for (const [a, m] of [[225, "blue"], [165, "red"], [285, "red"], [105, "blue"], [-15, "blue"], [45, "red"]]) {
    const [px, py] = at(c.x, c.y, 15.5, a);
    if (a === 105) out += cylinder(ctx, { cx: c.x, cy: c.y, z: top + t, r: 7.5, h: 7, material: "metal" });
    out += cylinder(ctx, { cx: px, cy: py, z: top + t, r: 2.2, h: 3.4, material: m });
  }
  return out;
}

function hybridJobsProp(ctx, c) {
  // A classical server on the left and a quantum computer on the right hand the work to each other in a loop.
  const z = c.z, sx = c.x - 17, sy = c.y + 17, qx = c.x + 15, qy = c.y - 15;
  const arc = (a, b, lift, n = 24) => Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t + lift * 4 * t * (1 - t)];
  });
  return quantumComputer(ctx, { cx: qx, cy: qy, z, t: 2, rod: 1.2, chip: 4.4, chipH: 5, post: 2.6, plates: [[5, z + 12], [8, z + 23], [13, z + 35]] }) +
    server(ctx, { x: sx - 11, y: sy - 11, z, w: 22, d: 22, h: 34, bays: 3 }) +
    arrow(ctx, arc([sx + 2, sy - 2, z + 38], [qx - 4, qy + 4, z + 46], 13), "green-top") +
    arrow(ctx, arc([qx + 4, qy + 18, z], [sx + 20, sy + 8, z], -6), "blue-top");
}

function simulatorsProp(ctx, c) {
  // A classical server projects a quantum computer: the same plates, only light and dashed outlines.
  const z = c.z, H = 13.5, Z = z + H, t = 2.4, dash = "3 2.2";
  const scr = (pts) => pts.map((p) => ctx.P(...p).map(f2).join(" ")).join("L");
  const run = (r, zz, a0, a1) => Array.from({ length: 41 }, (_, i) => [...at(c.x, c.y, r, a0 + ((a1 - a0) * i) / 40), zz]);
  let out = server(ctx, { x: c.x - 24, y: c.y - 24, z, w: 48, d: 48, h: H, bays: 1 });
  out += cylinder(ctx, { cx: c.x, cy: c.y, z: Z, r: 15, h: 2, material: "charcoal" });
  out += onFace(ctx, "top", c.x, c.y, Z + 2, `<circle r="11" ${ctx.paint({ fill: "blue-top", stroke: "ink", sw: 1 })}/>`);
  const plates = [[7.5, Z + 18], [11, Z + 31], [15, Z + 44]];
  // The light from the projector to the widest plate.
  out += `<path d="M${scr(run(11, Z + 2, 135, -45))}L${scr(run(15, Z + 44, -45, -225))}Z" ${ctx.paint({ fill: "blue-top", opacity: 0.38 })}/>`;
  const rod = (px, py, z0, z1) => path3(ctx, [[px, py, z0], [px, py, z1]], { sw: 1.3, dash });
  // The chip at the tip.
  const q = 3, b = Z + 11;
  out += `<path d="M${scr([[c.x - q, c.y + q, b], [c.x + q, c.y + q, b], [c.x + q, c.y - q, b], [c.x + q, c.y - q, b + 7], [c.x - q, c.y + q, b + 7]])}Z" ${ctx.paint({ fill: "purple-top", stroke: "ink", sw: 1.3, dash, opacity: 0.85 })}/>`;
  plates.forEach(([r, pz], i) => {
    const side = [...run(r, pz, 135, -45), ...run(r, pz + t, -45, 135)];
    out += `<path d="M${scr(side)}Z" ${ctx.paint({ fill: `${QC}-left`, opacity: 0.8 })}/>` +
      `<path d="M${scr(run(r, pz + t, 0, 360))}Z" ${ctx.paint({ fill: `${QC}-top`, opacity: 0.8 })}/>` +
      path3(ctx, run(r, pz + t, 0, 360), { sw: 1.3, dash }) +
      path3(ctx, [[...at(c.x, c.y, r, 135), pz + t], ...run(r, pz, 135, -45), [...at(c.x, c.y, r, -45), pz + t]], { sw: 1.3, dash });
    const up = plates[i + 1]?.[1];
    if (up) for (const a of [225, 135, -45]) out += rod(...at(c.x, c.y, r * 0.78, a), pz + t, up);
  });
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, prop, propH) => service({ id, group, name, desc, prop, propH });

export const awsBraket = svc("braket", "Amazon Braket", "Nền tảng điện toán lượng tử", braketProp, 60);
export const awsBraketHybridJobs = svc("braket-hybrid-jobs", "Amazon Braket Hybrid Jobs", "Tính toán lượng tử kết hợp cổ điển", hybridJobsProp, 60);
export const awsBraketSimulators = svc("braket-simulators", "Amazon Braket Simulators", "Mô phỏng điện toán lượng tử", simulatorsProp, 60);

/** The 3 Quantum Computing items, in catalog order. */
export const QUANTUM_SERVICES = Object.freeze([awsBraket, awsBraketHybridJobs, awsBraketSimulators]);
