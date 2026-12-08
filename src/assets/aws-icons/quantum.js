/**
 * Icon set · Group 27 · Quantum – Điện toán lượng tử (1 item with its own
 * icon, COMP-939).
 *
 * The prop redraws the main shape of the official service icon as solids
 * (COMP-939 option A). It draws around c = the centre of the footprint on
 * the ground and keeps inside ±28.
 */

import { roundedBox } from "./parts.js";
import { iconService } from "./define.js";

const group = "quantum";
const M = "aws-quantum";

/* ---------- local helpers ---------- */

/** A large chip lying flat with a row of pins on each side. */
function bigChip(ctx, { cx, cy, s, h = 7 }) {
  const x = cx - s / 2, y = cy - s / 2, n = 6, step = (s - 8) / (n - 1);
  const pin = (px, py, w, d) => roundedBox(ctx, { x: px, y: py, z: 1.5, w, d, h: 2.4, r: 0.4, material: "metal" });
  let out = "";
  for (let i = 0; i < n; i++) out += pin(x + 4 + i * step - 1.2, y - 4, 2.4, 4) + pin(x - 4, y + 4 + i * step - 1.2, 4, 2.4);
  out += roundedBox(ctx, { x, y, z: 0, w: s, d: s, h, r: 2, material: M });
  for (let i = 0; i < n; i++) out += pin(x + 4 + i * step - 1.2, y + s, 2.4, 4) + pin(x + s, y + 4 + i * step - 1.2, 4, 2.4);
  return out;
}

/* ---------- props ---------- */

/** Braket: a chip with a tilted orbit around it and a particle on the orbit. */
function braketProp(ctx, c) {
  // The orbit is a tilted ellipse on screen around the chip; its upper half
  // passes behind the chip and its lower half in front.
  const [ox, oy] = ctx.P(c.x, c.y, 16), rx = 34, ry = 12, tilt = (-28 * Math.PI) / 180;
  const at = (t) => {
    const u = rx * Math.cos(t), v = ry * Math.sin(t);
    return [ox + u * Math.cos(tilt) - v * Math.sin(tilt), oy + u * Math.sin(tilt) + v * Math.cos(tilt)];
  };
  const path = (t0, t1) => {
    const pts = [];
    for (let k = 0; k <= 32; k++) pts.push(at(t0 + ((t1 - t0) * k) / 32));
    const d = "M" + pts.map((p) => p.map((v) => v.toFixed(2)).join(" ")).join("L");
    return `<path d="${d}" ${ctx.paint({ stroke: "ink", sw: 6 })}/><path d="${d}" ${ctx.paint({ stroke: "paperwhite-top", sw: 3.8 })}/>`;
  };
  let out = path(Math.PI, 2 * Math.PI);
  out += bigChip(ctx, { cx: c.x, cy: c.y, s: 32 });
  out += roundedBox(ctx, { x: c.x - 9, y: c.y - 9, z: 7, w: 18, d: 18, h: 2, r: 1.5, material: "paperwhite" });
  out += path(0, Math.PI);
  // The particle sits on the near half, low on the right.
  const [px, py] = at(Math.PI * 0.18);
  out += `<circle cx="${px}" cy="${py}" r="5.6" ${ctx.paint({ fill: M + "-top", stroke: "ink" })}/>`;
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconBraket = svc("braket", "Amazon Braket", "Nền tảng điện toán lượng tử", "Amazon-Braket", braketProp, 40);

/** Group 27 in the icon set, catalog order. */
export const ICON_QUANTUM_SERVICES = Object.freeze([awsIconBraket]);
