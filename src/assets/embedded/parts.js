/**
 * Shapes shared by the Embedded components: circuit boards, radio shields,
 * USB sockets and wire leads. Same conventions as `../shared/parts.js`: world
 * units, an SVG fragment per call, the caller orders the parts back to front.
 */

import { roundedBox, onFace } from "../../core/shapes.js";
import { box2 } from "../shared/parts.js";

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
