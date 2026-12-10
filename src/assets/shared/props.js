/**
 * Building blocks shared by every service pack. Every function draws in world units and
 * returns an SVG fragment; the caller orders the parts back to front
 * (smaller x + y first, lower z first).
 * All drawings are original to this kit.
 */

import { polyPath } from "../../core/context.js";
import { roundedBox, onFace, shadeFor, polyhedron } from "../../core/shapes.js";
import { icon } from "../icons.js";

/**
 * A small server: a box with drive bays and lights on its front (left) face.
 * @param {object} ctx
 * @param {{x:number,y:number,z:number,w:number,d:number,h:number,bays?:number,material?:string,light?:string}} o
 */
export function server(ctx, o) {
  const { x, y, z, w, d, h } = o;
  const bays = o.bays ?? Math.max(1, Math.round(h / 12));
  const m = o.material ?? "metal";
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 2.5, material: m });
  const inset = 3, top = 4, bayH = (h - top - 4) / bays;
  let front = "";
  for (let i = 0; i < bays; i++) {
    const by = top + i * bayH;
    front += `<rect x="${inset}" y="${by}" width="${w - inset * 2}" height="${bayH - 2}" rx="1.2" ${ctx.paint({ fill: "panel-left", stroke: "ink", sw: 0.8 })}/>`;
    front += `<path d="M${inset + 3} ${by + (bayH - 2) / 2}h${w * 0.35}" ${ctx.paint({ stroke: "metal-top", sw: 0.8, opacity: 0.7 })}/>`;
    front += `<circle cx="${w - inset - 4}" cy="${by + (bayH - 2) / 2}" r="1.4" ${ctx.paint({ fill: i % 3 === 2 ? "yellow-top" : (o.light ?? "green-top"), stroke: "ink", sw: 0.5 })}/>`;
  }
  out += onFace(ctx, "left", x, y + d, z + h, front);
  let side = "";
  for (let i = 0; i < Math.min(5, Math.floor(h / 7)); i++) side += `<path d="M${d * 0.28} ${6 + i * 4.5}h${d * 0.44}" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.4 })}/>`;
  out += onFace(ctx, "right", x + w, y + d, z + h, side);
  return out;
}

/**
 * A flat polygon with thickness, standing upright: the outline `pts` lies in
 * the x–z plane ([x, z] pairs), extruded from y to y + t. The face toward
 * the viewer is the one at y + t. Works for concave outlines when t is small.
 * @param {object} ctx
 * Set `smooth` for round outlines: side walls then draw without seams and
 * the back outline gives the silhouette.
 * @param {{pts:number[][], y:number, t?:number, material?:string, sw?:number, smooth?:boolean}} o
 */
export function slab(ctx, o) {
  const { pts, y } = o;
  const t = o.t ?? 3;
  const m = o.material ?? "stone";
  let area = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    area += a[0] * b[1] - b[0] * a[1];
  }
  const sign = area >= 0 ? 1 : -1;
  const walls = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const dx = b[0] - a[0], dz = b[1] - a[1];
    const len = Math.hypot(dx, dz) || 1;
    const n = [(sign * dz) / len, 0, (-sign * dx) / len];
    if (n[0] + n[2] <= 1e-9) continue;
    const quad = [[a[0], y, a[1]], [b[0], y, b[1]], [b[0], y + t, b[1]], [a[0], y + t, a[1]]];
    walls.push({ quad, n, depth: (a[0] + b[0] + a[1] + b[1]) / 2 });
  }
  walls.sort((p, q) => p.depth - q.depth);
  let out = o.smooth ? `<path d="${polyPath(pts.map((p) => ctx.P(p[0], y, p[1])))}" ${ctx.paint({ fill: `${m}-right`, stroke: "ink", sw: o.sw })}/>` : "";
  for (const wl of walls) {
    const fill = `${m}-${shadeFor(wl.n)}`;
    out += `<path d="${polyPath(wl.quad.map((p) => ctx.P(...p)))}" ${ctx.paint({ fill, stroke: o.smooth ? fill : "ink", sw: o.smooth ? 0.6 : 0.9 })}/>`;
  }
  out += `<path d="${polyPath(pts.map((p) => ctx.P(p[0], y + t, p[1])))}" ${ctx.paint({ fill: `${m}-left`, stroke: "ink", sw: o.sw })}/>`;
  return out;
}

/**
 * A wooden-style crate with a cross brace on its two visible sides.
 */
export function crate(ctx, { x, y, z, s, material = "yellow" }) {
  let out = roundedBox(ctx, { x, y, z, w: s, d: s, h: s, r: 1.2, material });
  const brace = `<rect x="1.8" y="1.8" width="${s - 3.6}" height="${s - 3.6}" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.55 })}/>` +
    `<path d="M1.8 1.8L${s - 1.8} ${s - 1.8}" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.55 })}/>`;
  out += onFace(ctx, "left", x, y + s, z + s, brace);
  out += onFace(ctx, "right", x + s, y + s, z + s, brace);
  return out;
}

/**
 * A shipping container: ribbed walls, door bars on the right end.
 */
export function container(ctx, { x, y, z, w, d, h, material = "blue" }) {
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 1.5, material });
  let ribs = "";
  for (let i = 1; i < Math.floor(w / 5); i++) ribs += `<path d="M${i * 5} 2V${h - 2}" ${ctx.paint({ stroke: "ink", sw: 0.7, opacity: 0.45 })}/>`;
  out += onFace(ctx, "left", x, y + d, z + h, ribs);
  let door = `<path d="M${d / 2} 2V${h - 2}" ${ctx.paint({ stroke: "ink", sw: 0.9 })}/>`;
  for (const k of [0.27, 0.73]) door += `<path d="M${d * k} 3V${h - 3}" ${ctx.paint({ stroke: "ink", sw: 0.7, opacity: 0.55 })}/>`;
  out += onFace(ctx, "right", x + w, y + d, z + h, door);
  return out;
}

/**
 * A processor chip: a board with pins and a die with a short mark on top.
 */
export function chip(ctx, { x, y, z, s, mark, board = "green", die = "charcoal" }) {
  let out = roundedBox(ctx, { x, y, z, w: s, d: s, h: 4, r: 2, material: board });
  // Pins along the two visible edges.
  let pins = "";
  for (let i = 0; i < 7; i++) pins += `<rect x="${4 + (i * (s - 10)) / 6}" y="0.6" width="2.2" height="2.8" ${ctx.paint({ fill: "yellow-top", stroke: "ink", sw: 0.5 })}/>`;
  out += onFace(ctx, "left", x, y + s, z + 4, pins);
  out += onFace(ctx, "right", x + s, y + s, z + 4, pins);
  // Traces on the board.
  let traces = "";
  for (let i = 0; i < 4; i++) {
    const k = 6 + i * ((s - 12) / 3);
    traces += `<path d="M${k} 2V${s * 0.22}M2 ${k}H${s * 0.22}M${k} ${s - 2}V${s * 0.78}M${s - 2} ${k}H${s * 0.78}" ${ctx.paint({ stroke: "ink", sw: 0.6, opacity: 0.45 })}/>`;
  }
  out += onFace(ctx, "top", x, y, z + 4, traces);
  const ds = s * 0.56, dx = x + (s - ds) / 2, dy = y + (s - ds) / 2;
  out += roundedBox(ctx, { x: dx, y: dy, z: z + 4, w: ds, d: ds, h: 5, r: 2, material: die });
  if (mark) {
    out += onFace(ctx, "top", dx, dy, z + 9,
      `<text x="${ds / 2}" y="${ds / 2 + 2.6}" font-size="7.5" font-weight="700" text-anchor="middle" ${ctx.paint({ fill: "paperwhite-top" })}>${mark}</text>`);
  }
  return out;
}

/** A small building with windows, a door and a gable roof: on-premises. */
export function building(ctx, { x, y, z, w, d, h, wall = "stone", roof = "red" }) {
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 1, material: wall });
  // Windows and a door on the front (left) face.
  let front = "";
  for (const u of [3, w - 9]) front += `<rect x="${u}" y="5" width="6" height="6" rx="0.8" ${ctx.paint({ fill: "blue-top", stroke: "ink", sw: 0.8 })}/>`;
  front += `<rect x="${w / 2 - 3.5}" y="${h - 12}" width="7" height="12" rx="1" ${ctx.paint({ fill: "charcoal-left", stroke: "ink", sw: 0.8 })}/>`;
  out += onFace(ctx, "left", x, y + d, z + h, front);
  let side = "";
  for (const u of [4, d - 10]) side += `<rect x="${u}" y="5" width="6" height="6" rx="0.8" ${ctx.paint({ fill: "blue-right", stroke: "ink", sw: 0.8 })}/>`;
  out += onFace(ctx, "right", x + w, y + d, z + h, side);
  // Gable roof, ridge along x.
  const x0 = x - 1.5, x1 = x + w + 1.5, y0 = y - 2, y1 = y + d + 2, Z = z + h, R = Z + d * 0.45, ym = y + d / 2;
  out += polyhedron(ctx, {
    material: roof,
    faces: [
      { pts: [[x0, y0, Z], [x1, y0, Z], [x1, ym, R], [x0, ym, R]] },
      { pts: [[x0, y1, Z], [x1, y1, Z], [x1, ym, R], [x0, ym, R]] },
      { pts: [[x0, y0, Z], [x0, y1, Z], [x0, ym, R]] },
      { pts: [[x1, y0, Z], [x1, y1, Z], [x1, ym, R]] },
      { pts: [[x0, y0, Z], [x1, y0, Z], [x1, y1, Z], [x0, y1, Z]] },
    ],
  });
  return out;
}

/** A see-through box drawn with dashed edges: something that will be added. */
export function ghostBox(ctx, { x, y, z, w, d, h, material = "green" }) {
  const X = x + w, Y = y + d, Z = z + h;
  const face = (pts, shade) =>
    `<path d="${polyPath(pts.map((p) => ctx.P(...p)))}" ${ctx.paint({ fill: `${material}-${shade}`, stroke: "ink", sw: 1, dash: "3 2.5", opacity: 0.55 })}/>`;
  return (
    face([[X, y, z], [X, Y, z], [X, Y, Z], [X, y, Z]], "right") +
    face([[x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z]], "left") +
    face([[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]], "top")
  );
}

/** An icon drawn flat on a face plane, centred at local (u, v). */
export function faceIcon(ctx, which, corner, name, u, v, size = 10) {
  return onFace(ctx, which, corner[0], corner[1], corner[2], icon(ctx, name, u - size / 2, v - size / 2, size));
}
