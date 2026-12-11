/**
 * Shapes shared by the Embedded components: circuit boards, radio shields,
 * USB sockets and wire leads. Same conventions as `../shared/parts.js`: world
 * units, an SVG fragment per call, the caller orders the parts back to front.
 */

import { cylinder, onFace, polyhedron, roundedBox, sphereRadius } from "../../core/shapes.js";
import { box2 } from "../shared/parts.js";

const f2 = (n) => n.toFixed(2);

/**
 * A straight row of header pins under a raised board, from z = `top` to the
 * ground. One path for the whole row, so a row of 20 stays light.
 */
export function legs(ctx, { points, top, bottom = 0, w = 1.1 }) {
  const d = points.map(([x, y]) => {
    const a = ctx.P(x, y, top), b = ctx.P(x, y, bottom);
    return `M${a[0].toFixed(2)} ${a[1].toFixed(2)}L${b[0].toFixed(2)} ${b[1].toFixed(2)}`;
  }).join("");
  const line = (stroke, sw) => `<path class="iso-legs" d="${d}" ${ctx.paint({ stroke, sw, cap: "butt", scaling: true })}/>`;
  return line("ink", w + 0.5) + line("metal-top", w);
}

/** A bare circuit board lying flat. */
export const pcb = (ctx, { x, y, z, w, d, h = 2.4, r = 1.5, material }) => roundedBox(ctx, { x, y, z, w, d, h, r, material });

/** A metal shield over a radio: a low box with a pressed rim on its top. */
export function can(ctx, { x, y, z, w, d, h }) {
  return roundedBox(ctx, { x, y, z, w, d, h, r: 1, material: "metal" }) +
    onFace(ctx, "top", x, y, z + h, `<rect x="1.6" y="1.6" width="${w - 3.2}" height="${d - 3.2}" rx="0.8" ${ctx.paint({ stroke: "ink", sw: 0.6, opacity: 0.35 })}/>`);
}

/** A USB socket: a metal box with a dark slot on its open side (`left` or `right` face). */
export function usb(ctx, { x, y, z, w, d, h, side }) {
  const len = side === "left" ? w : d;
  const slot = box2(ctx, 1.1, 0.9, len - 2.2, h - 1.8, "charcoal-top", { rx: 0.7, sw: 0.6 });
  return roundedBox(ctx, { x, y, z, w, d, h, r: 0.8, material: "metal" }) +
    (side === "left" ? onFace(ctx, "left", x, y + d, z + h, slot) : onFace(ctx, "right", x + w, y + d, z + h, slot));
}

/**
 * A metal wire through world points: the leg or lead of a part. Its width `w`
 * grows with the drawing, so it keeps matching the contact at its end.
 */
export function lead(ctx, pts, w = 1.6) {
  const d = `M${pts.map((p) => ctx.P(...p).map((v) => v.toFixed(2)).join(" ")).join("L")}`;
  const line = (stroke, sw) => `<path d="${d}" ${ctx.paint({ stroke, sw, cap: "butt", scaling: true })}/>`;
  return line("ink", w + 1) + line("metal-top", w);
}

/** A flat plate with any convex outline: a board with cut corners, a turned chip. `pts` are [x, y] corners in order. */
export function plate(ctx, { pts, z, h, material, sw }) {
  const at = (zz) => pts.map(([x, y]) => [x, y, zz]);
  const sides = pts.map(([x, y], i) => { const [X, Y] = pts[(i + 1) % pts.length]; return { pts: [[x, y, z], [X, Y, z], [X, Y, z + h], [x, y, z + h]] }; });
  return polyhedron(ctx, { faces: [...sides, { pts: at(z + h) }], material, sw });
}

/**
 * A square chip that sits turned on its board, with a dot at pin 1. Turned by
 * 25°: at the true 45° its top would look like an upright box in this
 * projection. (cx, cy) is its centre, r the distance to its corners.
 */
export function turnedChip(ctx, { cx, cy, z, r, h = 1.4, material = "panel" }) {
  const at = (k, f) => { const a = ((20 + 90 * k) * Math.PI) / 180; return [cx + f * r * Math.cos(a), cy + f * r * Math.sin(a)]; };
  const [u, v] = at(1, 0.6);
  return plate(ctx, { pts: [0, 1, 2, 3].map((k) => at(k, 1)), z, h, material }) +
    onFace(ctx, "top", u, v, z + h, `<circle r="0.7" ${ctx.paint({ fill: "metal-top", opacity: 0.7 })}/>`);
}

/** A flat black chip with metal legs on its two long sides. `n` legs per side, along y (`axis` "y") or x. */
export function ic(ctx, { x, y, z, w, d, h = 1.8, n = 4, axis = "y", material = "panel" }) {
  const len = axis === "y" ? d : w;
  let marks = "";
  for (let i = 0; i < n; i++) {
    const s = (((i + 0.5) * len) / n).toFixed(2);
    marks += axis === "y" ? `M-1.3 ${s}H${w + 1.3}` : `M${s} -1.3V${d + 1.3}`;
  }
  return onFace(ctx, "top", x, y, z, `<path d="${marks}" ${ctx.paint({ stroke: "metal-top", sw: 0.8, cap: "butt", scaling: true })}/>`) +
    roundedBox(ctx, { x, y, z, w, d, h, r: 0.5, material });
}

/** A small push button: a metal case with a round cap. */
export const button = (ctx, { x, y, z, w, d, h = 1.6, cap = "charcoal" }) =>
  roundedBox(ctx, { x, y, z, w, d, h, r: 0.5, material: "metal" }) + cylinder(ctx, { cx: x + w / 2, cy: y + d / 2, z: z + h, r: Math.min(w, d) * 0.28, h: 0.9, material: cap, sw: 0.8 });

/**
 * A part standing on one row of legs: every contact of `layout` gets a leg from
 * z = `top` down to its contact. With `strip`, the plastic bar of a pin header
 * holds the legs together right below `top`.
 */
export function pinRow(ctx, c, layout, { top, w = 1.8, strip = true }) {
  const pts = layout.points.map(([u, v, h]) => [c.x + u, c.y + v, c.z + h]);
  let out = pts.map((p) => lead(ctx, [[p[0], p[1], top], p], w)).join("") + layout.draw(ctx, c);
  if (strip) {
    const xs = pts.map((p) => p[0]), x0 = Math.min(...xs) - 2, x1 = Math.max(...xs) + 2;
    out += roundedBox(ctx, { x: x0, y: pts[0][1] - 1.6, z: top - 2.8, w: x1 - x0, d: 3.2, h: 2.8, r: 0.3, material: "charcoal" });
  }
  return out;
}

/** Points of a curve from a to b that bends toward `via`. */
export const bend = (a, via, b, n = 14) => Array.from({ length: n + 1 }, (_, k) => { const t = k / n, s = 1 - t; return [0, 1, 2].map((i) => s * s * a[i] + 2 * s * t * via[i] + t * t * b[i]); });

/** An insulated wire of a part, through world points. Like `lead`, it grows with the drawing. */
export function cord(ctx, pts, tone, w = 1.9) {
  const d = `M${pts.map((p) => ctx.P(...p).map(f2).join(" ")).join("L")}`;
  const line = (stroke, sw) => `<path d="${d}" ${ctx.paint({ stroke, sw, cap: "butt", scaling: true })}/>`;
  return line("ink", w + 1.1) + line(tone, w);
}

/**
 * A round wall closed by a half ball: an LED lens, a sensor dome. `wall` is the
 * straight part below the ball. One outline runs over both; `inside` is drawn
 * on the fill, below the outline. Gets the screen centre, the ball's centre
 * height and the screen radius.
 */
export function dome(ctx, { cx, cy, z, r, wall = 0, material, inside }) {
  const R = sphereRadius(r), [x, y0] = ctx.P(cx, cy, z), [, y1] = ctx.P(cx, cy, z + wall);
  const outline = `M${f2(x - R)} ${f2(y0)}A${f2(R)} ${f2(R * 0.5774)} 0 0 0 ${f2(x + R)} ${f2(y0)}V${f2(y1)}A${f2(R)} ${f2(R)} 0 0 0 ${f2(x - R)} ${f2(y1)}Z`;
  const shade = `M${f2(x + R * 0.35)} ${f2(y0 + R * 0.54)}A${f2(R)} ${f2(R * 0.5774)} 0 0 0 ${f2(x + R)} ${f2(y0)}V${f2(y1)}A${f2(R)} ${f2(R)} 0 0 0 ${f2(x + R * 0.35)} ${f2(y1 - R * 0.94)}Q${f2(x + R * 0.72)} ${f2(y1)} ${f2(x + R * 0.35)} ${f2(y0 + R * 0.54)}Z`;
  return `<path d="${outline}" ${ctx.paint({ fill: `${material}-top` })}/><path d="${shade}" ${ctx.paint({ fill: `${material}-right` })}/>` +
    (inside ? inside({ x, y0, y1, R }) : "") + `<path d="${outline}" ${ctx.paint({ stroke: "ink" })}/>`;
}

/**
 * A screw terminal for `n` wires along x or y, its wire holes on the side that
 * `face` names. Its screws are the contacts of the part: draw them after it.
 */
export function terminal(ctx, { x, y, z, n, pitch = 5.4, depth = 7.6, h = 7.6, face = "left", material = "blue" }) {
  const len = n * pitch, w = face === "left" ? len : depth, d = face === "left" ? depth : len;
  const holes = Array.from({ length: n }, (_, k) => box2(ctx, (k + 0.5) * pitch - 1.6, h - 4.6, 3.2, 3.2, "charcoal-top", { rx: 0.4, sw: 0.7 })).join("");
  const screws = Array.from({ length: n }, (_, k) => { const s = (k + 0.5) * pitch; return `<circle cx="${f2(face === "left" ? s : depth / 2)}" cy="${f2(face === "left" ? depth / 2 : s)}" r="1.9" ${ctx.paint({ fill: `${material}-right`, stroke: "ink", sw: 0.7 })}/>`; }).join("");
  return roundedBox(ctx, { x, y, z, w, d, h, r: 0.5, material }) +
    (face === "left" ? onFace(ctx, "left", x, y + d, z + h, holes) : onFace(ctx, "right", x + w, y + d, z + h, holes)) + onFace(ctx, "top", x, y, z + h, screws);
}
