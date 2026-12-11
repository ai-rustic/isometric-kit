/**
 * Shapes shared by every asset pack (AWS, Azure, Embedded, ...): people, screens,
 * clouds, gears, locks and other recurring motifs. `props.js` holds the
 * basic blocks; this file builds on them.
 *
 * Same conventions: world units, an SVG fragment per call, the caller orders
 * the parts back to front. Defaults keep the colours of the pack a shape was
 * first drawn for; pass `material`, `fill` or `color` to change them.
 */

import { polyPath, openPath } from "../../core/context.js";
import { roundedBox, cylinder, polyhedron, boxFaces, sphere, sphereRadius, onFace } from "../../core/shapes.js";
import { slab } from "./props.js";

const DEG = Math.PI / 180;
const f2 = (n) => n.toFixed(2);

/** Points of a circle (or arc) in a plane, angles in degrees. */
export function ring(cx, cy, r, a0, a1, n = 16) {
  const out = [];
  for (let k = 0; k <= n; k++) {
    const a = (a0 + ((a1 - a0) * k) / n) * DEG;
    out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return out;
}

/** A full circle without the repeated closing point. */
export const circle = (cx, cy, r, n = 24) => ring(cx, cy, r, 0, 360, n).slice(0, -1);

/** A line on the ground (or any level z), in world points relative to (cx, cy). */
export function groundLine(ctx, cx, cy, z, d, { color = "ink", sw = 1.4, dash, opacity } = {}) {
  return onFace(ctx, "top", cx, cy, z, `<path d="${d}" ${ctx.paint({ stroke: color, sw, dash, opacity })}/>`);
}

/** A straight line between two world points, drawn in screen space. */
export function line3(ctx, a, b, { color = "ink", sw = 1.4, dash, opacity } = {}) {
  const p = ctx.P(...a), q = ctx.P(...b);
  return `<path d="M${f2(p[0])} ${f2(p[1])}L${f2(q[0])} ${f2(q[1])}" ${ctx.paint({ stroke: color, sw, dash, opacity })}/>`;
}

/** A rod between two world points: dark outline, light core. */
export function rod(ctx, a, b, core = "metal-top", w = 1.4) {
  return line3(ctx, a, b, { sw: w + 1.4 }) + line3(ctx, a, b, { color: core, sw: w });
}

/** An upright panel in the x–z plane; `draw(w, h)` fills its front face. */
export function panel(ctx, { x, y, z, w, h, t = 1.6, material = "paperwhite", draw }) {
  let out = slab(ctx, { y, t, material, pts: [[x, z], [x + w, z], [x + w, z + h], [x, z + h]] });
  if (draw) out += onFace(ctx, "left", x, y + t, z + h, draw(w, h));
  return out;
}

/** A low foot under an upright panel, centred on (x .. x + w, y). */
export function foot(ctx, { x, y, w, z, material = "charcoal" }) {
  return roundedBox(ctx, { x, y: y - 2.5, z, w, d: 6, h: 3, r: 1, material });
}

/** Text lines on a face, starting at local (u, v). */
export function textLines(ctx, u, v, w, n, gap = 4) {
  let f = "";
  for (let k = 0; k < n; k++) f += `<path d="M${f2(u)} ${f2(v + k * gap)}h${f2(w - (k % 3) * 3)}" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.45 })}/>`;
  return f;
}

/** A check mark at local (u, v), size s. */
export const tick = (ctx, u, v, s = 1, color = "green-left", sw = 1.6) =>
  `<path d="M${f2(u - 3 * s)} ${f2(v)}L${f2(u - s)} ${f2(v + 2.4 * s)}L${f2(u + 3.2 * s)} ${f2(v - 2.6 * s)}" ${ctx.paint({ stroke: color, sw })}/>`;

/** A cross at local (u, v), size s. */
export const cross = (ctx, u, v, s = 1, color = "red-left", sw = 1.6) =>
  `<path d="M${f2(u - 2.4 * s)} ${f2(v - 2.4 * s)}L${f2(u + 2.4 * s)} ${f2(v + 2.4 * s)}M${f2(u + 2.4 * s)} ${f2(v - 2.4 * s)}L${f2(u - 2.4 * s)} ${f2(v + 2.4 * s)}" ${ctx.paint({ stroke: color, sw })}/>`;

/** A small portrait (head and shoulders) at local (u, v), the head centre. */
export const portrait = (ctx, u, v, s = 1, shirt = "blue-left") =>
  `<path d="M${f2(u - 4 * s)} ${f2(v + 7 * s)}a${f2(4 * s)} ${f2(4 * s)} 0 0 1 ${f2(8 * s)} 0Z" ${ctx.paint({ fill: shirt, stroke: "ink", sw: 0.6 })}/>` +
  `<circle cx="${f2(u)}" cy="${f2(v)}" r="${f2(2.4 * s)}" ${ctx.paint({ fill: "skin-top", stroke: "ink", sw: 0.6 })}/>`;

/**
 * An ID card standing on a foot: a header stripe in the group colour, a
 * portrait and text lines. (x, y) is its back left corner on the ground.
 */
export function idCard(ctx, { x, y, z, w = 28, h = 20, stripe = `aws-security-top`, shirt = "blue-left", mark }) {
  let out = foot(ctx, { x: x + 2, y: y + 0.8, w: w - 4, z });
  out += panel(ctx, {
    x, y, z: z + 3, w, h, t: 1.6, material: "paperwhite",
    draw: (W, H) => {
      let f = `<rect x="0.6" y="0.6" width="${f2(W - 1.2)}" height="${f2(H * 0.22)}" ${ctx.paint({ fill: stripe })}/>`;
      const pw = W * 0.34, pv = H * 0.3;
      f += `<rect x="2" y="${f2(pv)}" width="${f2(pw)}" height="${f2(H - pv - 2)}" rx="0.8" ${ctx.paint({ fill: "stone-left", stroke: "ink", sw: 0.5 })}/>`;
      f += portrait(ctx, 2 + pw / 2, pv + (H - pv - 2) * 0.38, (H - pv) / 14, shirt);
      f += textLines(ctx, pw + 5, pv + 2.5, W - pw - 8, 3, 3.6);
      if (mark) f += mark(W, H);
      return f;
    },
  });
  return out;
}

/** Outline of a shield, 18·s wide and 22·s tall, (ox, oz) its bottom tip. */
export const shieldPts = (ox, oz, s) =>
  [[0, 0], [9, 7], [9, 15], [6, 19], [0, 22], [-6, 19], [-9, 15], [-9, 7]].map(([u, v]) => [ox + u * s, oz + v * s]);

/**
 * A shield standing in the x–z plane, (ox, oz) its bottom tip.
 * `draw(W, H)` adds a mark on its face (local units, W × H box).
 */
export function shield(ctx, { ox, y, oz, s = 1, t = 3, material = "aws-security", draw }) {
  let out = slab(ctx, { y, t, material, pts: shieldPts(ox, oz, s) });
  const W = 18 * s, H = 22 * s;
  const inner = shieldPts(W / 2, 0, s * 0.78).map(([u, v]) => [u, H - v - 2.4 * s]);
  let f = `<path d="M${inner.map(([u, v]) => `${f2(u)} ${f2(v)}`).join("L")}Z" ${ctx.paint({ stroke: "ink", sw: 0.7, opacity: 0.45 })}/>`;
  if (draw) f += draw(W, H);
  out += onFace(ctx, "left", ox - 9 * s, y + t, oz + H, f);
  return out;
}

/** An eye at local (u, v), half-width a. */
export const eye = (ctx, u, v, a) =>
  `<path d="M${f2(u - a)} ${f2(v)}Q${f2(u)} ${f2(v - a * 0.75)} ${f2(u + a)} ${f2(v)}Q${f2(u)} ${f2(v + a * 0.75)} ${f2(u - a)} ${f2(v)}Z" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.8 })}/>` +
  `<circle cx="${f2(u)}" cy="${f2(v)}" r="${f2(a * 0.34)}" ${ctx.paint({ fill: "teal-left", stroke: "ink", sw: 0.6 })}/>` +
  `<circle cx="${f2(u)}" cy="${f2(v)}" r="${f2(a * 0.14)}" ${ctx.paint({ fill: "ink" })}/>`;

/** A padlock standing in the x–z plane, (x, z) its lower left. */
export function padlock(ctx, { x, y, z, s = 1, material = "yellow" }) {
  const w = 14 * s, h = 11 * s, R = 4.4 * s, b = 1.8 * s;
  const ox = x + w / 2, oz = z + h;
  const shackle = ring(ox, oz, R, 0, 180, 14).concat(ring(ox, oz, R - b, 180, 0, 14));
  let out = slab(ctx, { y: y + 1, t: 1.6, material: "metal", pts: shackle, smooth: true });
  out += roundedBox(ctx, { x, y, z, w, d: 4 * s, h, r: 1.2, material });
  out += onFace(ctx, "left", x, y + 4 * s, z + h,
    `<circle cx="${f2(w / 2)}" cy="${f2(h * 0.4)}" r="${f2(1.6 * s)}" ${ctx.paint({ fill: "charcoal-top" })}/>` +
    `<path d="M${f2(w / 2)} ${f2(h * 0.4)}V${f2(h * 0.72)}" ${ctx.paint({ stroke: "charcoal-top", sw: 1.4 })}/>`);
  return out;
}

/** Bricks drawn on a w × h face. */
export function bricks(ctx, w, h, rowH = 4, brickW = 8) {
  let f = "";
  for (let r = 1; r * rowH < h; r++) f += `<path d="M0 ${f2(r * rowH)}H${f2(w)}" ${ctx.paint({ stroke: "ink", sw: 0.6, opacity: 0.5 })}/>`;
  for (let r = 0; r * rowH < h; r++) {
    const off = r % 2 ? brickW / 2 : 0, v0 = r * rowH, v1 = Math.min(h, v0 + rowH);
    for (let u = off + brickW; u < w - 1; u += brickW) f += `<path d="M${f2(u)} ${f2(v0)}V${f2(v1)}" ${ctx.paint({ stroke: "ink", sw: 0.6, opacity: 0.5 })}/>`;
  }
  return f;
}

/** A brick wall: w along x, d along y, h tall. */
export function brickWall(ctx, { x, y, z, w, d = 5, h, material = "red" }) {
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 0.8, material });
  out += onFace(ctx, "left", x, y + d, z + h, bricks(ctx, w, h, 4, w > 8 ? 8 : 5));
  out += onFace(ctx, "right", x + w, y + d, z + h, bricks(ctx, d, h, 4, d > 8 ? 8 : 5));
  return out;
}

/** A flame standing in the x–z plane, (ox, oz) the middle of its base. */
export function flame(ctx, { ox, y, oz, s = 1 }) {
  const outer = [[-6, 0], [6, 0], [7, 5], [4, 10], [5, 15], [1, 12], [0, 18], [-3, 11], [-5, 13], [-7, 6]];
  const inner = [[-3, 0.5], [3, 0.5], [3.5, 4], [1, 8], [0, 11], [-2, 6], [-3.5, 4]];
  return slab(ctx, { y, t: 1.6, material: "orange", pts: outer.map(([u, v]) => [ox + u * s, oz + v * s]) }) +
    slab(ctx, { y: y + 1.6, t: 0.6, material: "yellow", pts: inner.map(([u, v]) => [ox + u * s, oz + v * s]) });
}

/** A magnifying glass standing in the x–z plane: (ox, oz) is the centre of the lens. */
export function magnifier(ctx, { ox, y, oz, r, L, rim = "metal", handle = "charcoal-top", draw }) {
  const a = Math.SQRT1_2;
  let out = rod(ctx, [ox + r * a, y + 1.2, oz - r * a], [ox + r * a + L, y + 1.2, oz - r * a - L], handle, 3);
  out += slab(ctx, { y, t: 2.5, material: rim, pts: circle(ox, oz, r), smooth: true });
  let f = `<circle cx="${r}" cy="${r}" r="${f2(r * 0.76)}" ${ctx.paint({ fill: "blue-top", stroke: "ink", sw: 0.8, opacity: 0.9 })}/>`;
  if (draw) f += draw(r);
  f += `<path d="M${f2(r * 0.5)} ${f2(r * 0.75)}A${f2(r * 0.5)} ${f2(r * 0.5)} 0 0 1 ${f2(r * 0.85)} ${f2(r * 0.45)}" ${ctx.paint({ stroke: "#ffffff", sw: 1.3, opacity: 0.7 })}/>`;
  out += onFace(ctx, "left", ox - r, y + 2.5, oz + r, f);
  return out;
}

/** A cloud standing in the x–z plane, (ox, oz) the middle of its flat base. */
export function flatCloud(ctx, { ox, y, oz, s = 1, t = 4, material = "blue" }) {
  const P = [[-14, 0], [14, 0]]
    .concat(ring(14, 6, 6, -90, 90, 8).slice(1))
    .concat(ring(5, 11, 8, 10, 150, 10))
    .concat(ring(-8, 9, 7, 40, 200, 10))
    .concat(ring(-14, 5, 5, 140, 270, 6));
  return slab(ctx, { y, t, material, smooth: true, pts: P.map(([u, v]) => [ox + u * s, oz + v * s]) });
}

/** A threat: a small red cube. */
export const threat = (ctx, x, y, z, s = 6) => roundedBox(ctx, { x, y, z, w: s, d: s, h: s, r: 1, material: "red" });

/** A ground arrow ring around (cx, cy): two arcs, each with a head. */
export function loopArrows(ctx, cx, cy, z, r, color = `aws-security-left`) {
  let d = "";
  for (const [a0, a1] of [[200, 330], [20, 150]]) {
    const p = ring(0, 0, r, a0, a1, 12);
    d += "M" + p.map(([u, v]) => `${f2(u)} ${f2(v)}`).join("L");
    const [e, q] = [p[p.length - 1], p[p.length - 2]];
    const len = Math.hypot(e[0] - q[0], e[1] - q[1]), ux = (e[0] - q[0]) / len, uy = (e[1] - q[1]) / len;
    d += `M${f2(e[0] - ux * 4 - uy * 3)} ${f2(e[1] - uy * 4 + ux * 3)}L${f2(e[0])} ${f2(e[1])}L${f2(e[0] - ux * 4 + uy * 3)} ${f2(e[1] - uy * 4 - ux * 3)}`;
  }
  return groundLine(ctx, cx, cy, z, d, { sw: 3.4 }) + groundLine(ctx, cx, cy, z, d, { color, sw: 2 });
}

/**
 * Bedrock: layers of rock, each a little smaller than the one below.
 * Returns the drawing and the height of its top.
 */
export function strata(ctx, { cx, cy, z, w, d, layers = ["stone", "yellow", "orange"], h = 5, step = 4 }) {
  let out = "";
  layers.forEach((m, i) => {
    const W = w - 2 * step * i, D = d - 2 * step * i;
    out += roundedBox(ctx, { x: cx - W / 2, y: cy - D / 2, z: z + i * h, w: W, d: D, h, r: 2, material: m });
    // A crack line on the front of each layer, so it reads as rock.
    out += onFace(ctx, "left", cx - W / 2, cy + D / 2, z + (i + 1) * h,
      `<path d="M${W * 0.18} ${h * 0.55}l3 -1.4 4 1.2 3 -0.8" ${ctx.paint({ stroke: "ink", sw: 0.7, opacity: 0.45 })}/>`);
  });
  return { out, top: z + layers.length * h };
}

/** A four-point star standing in the x–z plane, centred on (ox, oz). */
export function star(ctx, { ox, y, oz, r, t = 2.5, material = "yellow" }) {
  const k = r * 0.3;
  const P = [[0, r], [k, k], [r, 0], [k, -k], [0, -r], [-k, -k], [-r, 0], [-k, k]];
  return slab(ctx, { y, t, material, pts: P.map(([u, v]) => [ox + u, oz + v]) });
}

/** A star with many rays (a sunburst) standing in the x–z plane. */
export function burst(ctx, { ox, y, oz, r, rays = 8, t = 3, material = "orange" }) {
  const P = [];
  for (let i = 0; i < rays * 2; i++) {
    const a = (90 + (i * 180) / rays) * DEG, R = i % 2 ? r * 0.38 : r;
    P.push([ox + R * Math.cos(a), oz + R * Math.sin(a)]);
  }
  return slab(ctx, { y, t, material, pts: P });
}

/**
 * A speech bubble standing in the x–z plane: (x, z) is the tip of its tail,
 * the body rises from z + 5 to z + h. Returns the corner for face content.
 */
export function bubble(ctx, { x, y, z, w, h, t = 2.5, material = "paperwhite", R = 4 }) {
  const b = z + 5, T = z + h;
  const pts = ring(x + w - R, b + R, R, -90, 0, 5)
    .concat(ring(x + w - R, T - R, R, 0, 90, 5))
    .concat(ring(x + R, T - R, R, 90, 180, 5))
    .concat(ring(x + R, b + R, R, 180, 270, 5))
    .concat([[x + 7, b], [x + 3, z], [x + 13, b]]);
  return { out: slab(ctx, { y, t, material, pts, smooth: true }), face: [x, y + t, T] };
}

/**
 * A robot: the shape of an AI agent. (x, y, z) is the back corner of its
 * head's footprint; the face looks toward +y.
 */
export function robot(ctx, { x, y, z, s = 1, body = "metal", head = "blue", eyes = "teal-top", square = false, light = "orange-top" }) {
  const hw = 14 * s, hd = 11 * s, hh = 11 * s, bw = 10 * s, bd = 8 * s, bh = 9 * s;
  let out = roundedBox(ctx, { x: x + (hw - bw) / 2, y: y + (hd - bd) / 2, z, w: bw, d: bd, h: bh, r: 2 * s, material: body });
  out += onFace(ctx, "left", x + (hw - bw) / 2, y + (hd + bd) / 2, z + bh,
    `<rect x="${f2(bw * 0.3)}" y="${f2(bh * 0.25)}" width="${f2(bw * 0.4)}" height="${f2(bh * 0.3)}" rx="0.8" ${ctx.paint({ fill: "yellow-top", stroke: "ink", sw: 0.6 })}/>`);
  const Z = z + bh;
  out += roundedBox(ctx, { x, y, z: Z, w: hw, d: hd, h: hh, r: square ? 0.8 : 3 * s, material: head });
  const eye = (u) => square
    ? `<rect x="${f2(u - 1.8 * s)}" y="${f2(hh * 0.3)}" width="${f2(3.6 * s)}" height="${f2(3.2 * s)}" ${ctx.paint({ fill: eyes, stroke: "ink", sw: 0.7 })}/>`
    : `<circle cx="${f2(u)}" cy="${f2(hh * 0.42)}" r="${f2(1.9 * s)}" ${ctx.paint({ fill: eyes, stroke: "ink", sw: 0.7 })}/>`;
  out += onFace(ctx, "left", x, y + hd, Z + hh,
    eye(hw * 0.3) + eye(hw * 0.7) +
    `<path d="M${f2(hw * 0.36)} ${f2(hh * 0.74)}h${f2(hw * 0.28)}" ${ctx.paint({ stroke: "ink", sw: 1 })}/>`);
  const top = [x + hw / 2, y + hd / 2, Z + hh];
  out += line3(ctx, top, [top[0], top[1], top[2] + 5 * s], { sw: 1.2 });
  out += sphere(ctx, { cx: top[0], cy: top[1], cz: top[2] + 5 * s + 1.4 * s, r: 1.6 * s, fill: light });
  return out;
}

/** A cone frustum standing on the ground, (cx, cy) its axis. */
export function frustum(ctx, { cx, cy, z, r0, r1, h, material = "blue" }) {
  const run = (r, a0, a1, Z) => ring(cx, cy, r, a0, a1, 18).map(([u, v]) => ctx.P(u, v, Z));
  const wall = (a0, a1) => polyPath(run(r0, a0, a1, z).concat(run(r1, a0, a1, z + h).reverse()));
  const back = ring(cx, cy, r0, 135, -45, 36).map(([u, v]) => ctx.P(u, v, z));
  const a = ctx.P(cx + r1 * Math.cos(135 * DEG), cy + r1 * Math.sin(135 * DEG), z + h);
  const b = ctx.P(cx + r1 * Math.cos(-45 * DEG), cy + r1 * Math.sin(-45 * DEG), z + h);
  return (
    `<path d="${wall(-45, 45)}" ${ctx.paint({ fill: `${material}-right`, stroke: `${material}-right`, sw: 0.6 })}/>` +
    `<path d="${wall(45, 135)}" ${ctx.paint({ fill: `${material}-left`, stroke: `${material}-left`, sw: 0.6 })}/>` +
    `<path d="${openPath([a, ...back, b])}" ${ctx.paint({ stroke: "ink" })}/>` +
    onFace(ctx, "top", cx, cy, z + h, `<circle r="${r1}" ${ctx.paint({ fill: `${material}-top`, stroke: "ink" })}/>`)
  );
}

/** A lab flask: a cone of liquid under glass, a neck and a lip. */
export function flask(ctx, { cx, cy, z, s = 1, liquid = "teal" }) {
  let out = frustum(ctx, { cx, cy, z, r0: 12 * s, r1: 8 * s, h: 8 * s, material: liquid });
  out += frustum(ctx, { cx, cy, z: z + 8 * s, r0: 8 * s, r1: 3.6 * s, h: 9 * s, material: "blue" });
  out += cylinder(ctx, { cx, cy, z: z + 17 * s, r: 3.6 * s, h: 8 * s, material: "blue" });
  out += cylinder(ctx, { cx, cy, z: z + 25 * s, r: 4.6 * s, h: 1.6 * s, material: "metal" });
  // A shine on the glass.
  const p = ctx.P(cx - 4 * s, cy + 6 * s, z + 12 * s), q = ctx.P(cx - 2 * s, cy + 3 * s, z + 20 * s);
  out += `<path d="M${f2(p[0])} ${f2(p[1])}L${f2(q[0])} ${f2(q[1])}" ${ctx.paint({ stroke: "#ffffff", sw: 1.4, opacity: 0.6 })}/>`;
  return out;
}

/** A cog standing in the x–z plane, centred on (ox, oz). */
export function gear(ctx, { ox, y, oz, r, t = 3, teeth = 8, material = "metal" }) {
  const P = [];
  const n = teeth * 4;
  for (let i = 0; i < n; i++) {
    const a = (i * 360) / n * DEG, R = (i % 4 < 2) ? r : r * 0.78;
    P.push([ox + R * Math.cos(a), oz + R * Math.sin(a)]);
  }
  let out = slab(ctx, { y, t, material, pts: P });
  out += onFace(ctx, "left", ox - r, y + t, oz + r,
    `<circle cx="${r}" cy="${r}" r="${f2(r * 0.3)}" ${ctx.paint({ fill: "charcoal-left", stroke: "ink", sw: 0.8 })}/>`);
  return out;
}

/** Three dots: the assistant is typing. */
export const dots = (ctx, w, v, color = "ink") =>
  [0.3, 0.5, 0.7].map((k) => `<circle cx="${f2(w * k)}" cy="${f2(v)}" r="1.6" ${ctx.paint({ fill: color })}/>`).join("");

/** Height of a drum of `tiers` discs of height `th`. */
export const drumH = (tiers, th) => tiers * th + (tiers - 1) * 1.6;

/**
 * A database drum: discs stacked with a dark groove between them, a small
 * light on the front of each disc.
 */
export function drum(ctx, { cx, cy, z, r, tiers = 3, th = 9, material = "blue", light = "green-top" }) {
  let out = "", zz = z;
  for (let i = 0; i < tiers; i++) {
    out += cylinder(ctx, { cx, cy, z: zz, r, h: th, material });
    // A light on the front of the disc, where the wall faces the viewer.
    const [lx, ly] = ctx.P(cx + r * 0.62, cy + r * 0.78, zz + th / 2);
    out += `<circle cx="${lx.toFixed(2)}" cy="${ly.toFixed(2)}" r="1.3" ${ctx.paint({ fill: light, stroke: "ink", sw: 0.5 })}/>`;
    zz += th;
    if (i < tiers - 1) {
      out += cylinder(ctx, { cx, cy, z: zz, r: r - 1.4, h: 1.6, material: "charcoal" });
      zz += 1.6;
    }
  }
  return out;
}

/**
 * A key standing upright in the x–z plane: a round bow with a hole, a shaft
 * and teeth. (x, z) is the lower left of its bow; it stands from y to y + t.
 */
export function key(ctx, { x, y, z, len = 32, r = 7, t = 2.5, material = "yellow" }) {
  const bx = x + r, bz = z + r, s = r * Math.sin(25 * DEG);
  const pts = ring(bx, bz, r, 25, 335, 20);
  const e = x + len;
  pts.push([e - 12, bz - s], [e - 12, bz - s - 4], [e - 8, bz - s - 4], [e - 8, bz - s], [e - 5, bz - s], [e - 5, bz - s - 5], [e, bz - s - 5], [e, bz + s]);
  let out = slab(ctx, { y, t, material, pts, smooth: true });
  out += onFace(ctx, "left", x, y + t, z + 2 * r, `<circle cx="${r}" cy="${r}" r="${(r * 0.42).toFixed(2)}" ${ctx.paint({ fill: "panel-left", stroke: "ink", sw: 0.7 })}/>`);
  return out;
}

/** A lightning bolt standing in the x–z plane, (x, z) its lower left. */
export function bolt(ctx, { x, y, z, s = 1, material = "yellow" }) {
  const P = [[2, 26], [11, 26], [7, 15], [13, 15], [3, 0], [6, 11], [0, 11]];
  return slab(ctx, { y, t: 2.5, material, pts: P.map(([u, v]) => [x + u * s, z + v * s]) });
}

/** A clock standing in the x–z plane: a round face with marks and hands. */
export function clock(ctx, { ox, y, oz, r = 12, material = "orange", hour = -60, minute = 60 }) {
  let out = slab(ctx, { y, t: 3, material, pts: ring(ox, oz, r, 0, 360, 28).slice(0, -1), smooth: true });
  let face = `<circle cx="${r}" cy="${r}" r="${r - 2.2}" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.7 })}/>`;
  for (let k = 0; k < 12; k++) {
    const a = k * 30 * DEG, i = k % 3 === 0 ? r - 6 : r - 4.6, o = r - 3.4;
    face += `<path d="M${(r + i * Math.sin(a)).toFixed(2)} ${(r - i * Math.cos(a)).toFixed(2)}L${(r + o * Math.sin(a)).toFixed(2)} ${(r - o * Math.cos(a)).toFixed(2)}" ${ctx.paint({ stroke: "ink", sw: k % 3 === 0 ? 1 : 0.6 })}/>`;
  }
  const hand = (deg, len, sw) => `<path d="M${r} ${r}L${(r + len * Math.sin(deg * DEG)).toFixed(2)} ${(r - len * Math.cos(deg * DEG)).toFixed(2)}" ${ctx.paint({ stroke: "ink", sw })}/>`;
  face += hand(hour, r * 0.42, 1.6) + hand(minute, r * 0.62, 1.1) + `<circle cx="${r}" cy="${r}" r="1.2" ${ctx.paint({ fill: "red-top", stroke: "ink", sw: 0.4 })}/>`;
  out += onFace(ctx, "left", ox - r, y + 3, oz + r, face);
  return out;
}

/**
 * An object shelf: a metal cabinet whose front (left) face is a grid of
 * cells, each holding one coloured object; a few cells stay empty.
 * Shelf lines run along the right side.
 */
export const OBJ = ["red", "blue", "yellow", "green", "purple", "orange", "teal"];

export function shelf(ctx, { x, y, z, w, d, h, cols, rows, material = "charcoal", cell = "panel-left", objects = OBJ, empty = 5 }) {
  cols = cols ?? Math.max(2, Math.round(w / 12));
  rows = rows ?? Math.max(1, Math.round(h / 11));
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 1.5, material });
  const cw = (w - 5) / cols, rh = (h - 5) / rows;
  let face = "";
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
    const u = 2.5 + k * cw, v = 2.5 + r * rh, m = objects[(r * 3 + k * 2) % objects.length];
    face += `<rect x="${u.toFixed(2)}" y="${v.toFixed(2)}" width="${(cw - 1.5).toFixed(2)}" height="${(rh - 1.5).toFixed(2)}" rx="0.8" ${ctx.paint({ fill: cell, stroke: "ink", sw: 0.6 })}/>`;
    if ((r + k) % empty !== 3) {
      const oh = Math.min(6, rh - 3.5);
      face += `<rect x="${(u + 2).toFixed(2)}" y="${(v + rh - 3 - oh).toFixed(2)}" width="${(cw - 5.5).toFixed(2)}" height="${oh.toFixed(2)}" rx="0.8" ${ctx.paint({ fill: `${m}-left`, stroke: "ink", sw: 0.6 })}/>`;
    }
  }
  out += onFace(ctx, "left", x, y + d, z + h, face);
  let side = "";
  for (let i = 1; i < rows; i++) side += `<path d="M2 ${(i * rh + 2.5).toFixed(2)}H${d - 2}" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.5 })}/>`;
  out += onFace(ctx, "right", x + w, y + d, z + h, side);
  return out;
}

/**
 * An upright file folder seen from the front: the back with its tab, a sheet
 * of paper, the front cover. It stands in the x–z plane from y to y + 5.
 */
export function folder(ctx, { x, y, z, w, h, material = "yellow", paper = true }) {
  const tw = Math.min(14, w * 0.42);
  let out = slab(ctx, { y, t: 2, material, pts: [[x, z], [x + w, z], [x + w, z + h], [x + tw, z + h], [x + tw - 2.5, z + h + 3.5], [x, z + h + 3.5]] });
  if (paper) out += slab(ctx, { y: y + 2, t: 1, material: "paperwhite", pts: [[x + 2.5, z + 2], [x + w - 2.5, z + 2], [x + w - 2.5, z + h + 1], [x + 2.5, z + h + 1]] });
  out += slab(ctx, { y: y + (paper ? 3 : 2), t: 1.6, material, pts: [[x, z], [x + w, z], [x + w, z + h - 3.5], [x, z + h - 3.5]] });
  return out;
}

/** A hard drive lying flat: a platter and an arm seen on its top. */
export function drive(ctx, { x, y, z, w, d, h, material = "charcoal" }) {
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 2, material });
  const pr = Math.min(w, d) * 0.36, px = w * 0.42, py = d / 2;
  out += onFace(ctx, "top", x, y, z + h,
    `<circle cx="${px}" cy="${py}" r="${pr}" ${ctx.paint({ fill: "metal-top", stroke: "ink", sw: 0.8 })}/>` +
    `<circle cx="${px}" cy="${py}" r="${pr * 0.62}" ${ctx.paint({ stroke: "ink", sw: 0.6, opacity: 0.35 })}/>` +
    `<circle cx="${px}" cy="${py}" r="${pr * 0.2}" ${ctx.paint({ fill: "panel-left", stroke: "ink", sw: 0.6 })}/>` +
    `<path d="M${w - 4} ${d - 4}L${px + pr * 0.35} ${py + pr * 0.2}" ${ctx.paint({ stroke: "yellow-top", sw: 1.8 })}/>` +
    `<circle cx="${w - 4}" cy="${d - 4}" r="1.8" ${ctx.paint({ fill: "yellow-top", stroke: "ink", sw: 0.6 })}/>`);
  out += onFace(ctx, "left", x, y + d, z + h, `<circle cx="${w - 4}" cy="${h / 2}" r="1.2" ${ctx.paint({ fill: "green-top", stroke: "ink", sw: 0.5 })}/>`);
  return out;
}

/**
 * A globe: a ball with its equator, a meridian and two parallels.
 * (cx, cy, cz) is its centre in world units.
 */
export function globe(ctx, { cx, cy, cz, r, fill = "blue-top", lines = "teal-left" }) {
  const [sx, sy] = ctx.P(cx, cy, cz);
  const R = sphereRadius(r);
  let out = sphere(ctx, { cx, cy, cz, r, fill, shine: false });
  const p = (o) => ctx.paint({ stroke: lines, sw: 1.1, ...o });
  out += `<ellipse cx="${f2(sx)}" cy="${f2(sy)}" rx="${f2(R)}" ry="${f2(R * 0.34)}" ${p()}/>`;
  out += `<ellipse cx="${f2(sx)}" cy="${f2(sy)}" rx="${f2(R * 0.42)}" ry="${f2(R)}" ${p()}/>`;
  out += `<path d="M${f2(sx)} ${f2(sy - R)}V${f2(sy + R)}" ${p()}/>`;
  for (const k of [-0.6, 0.6]) {
    const half = R * Math.sqrt(1 - k * k);
    out += `<path d="M${f2(sx - half)} ${f2(sy + k * R)}H${f2(sx + half)}" ${p({ opacity: 0.8 })}/>`;
  }
  out += `<path d="M${f2(sx - R * 0.55)} ${f2(sy - R * 0.25)}A${f2(R * 0.62)} ${f2(R * 0.62)} 0 0 1 ${f2(sx - R * 0.1)} ${f2(sy - R * 0.62)}" ${ctx.paint({ stroke: "#ffffff", sw: 1.2, opacity: 0.55 })}/>`;
  return out;
}

/** A small walled yard: a low plate with a rim. A VPC. */
export function yard(ctx, { x, y, z, w, d, rim = 4, material = "purple", floor = "stone" }) {
  let out = roundedBox(ctx, { x, y, z, w, d, h: 2, r: 1.5, material: floor });
  const t = 2.2, Z = z + 2;
  // Back walls first, front walls last.
  out += roundedBox(ctx, { x, y, z: Z, w, d: t, h: rim, r: 0.6, material });
  out += roundedBox(ctx, { x, y: y + t, z: Z, w: t, d: d - t, h: rim, r: 0.6, material });
  return { back: out, front: (inner = "") => inner +
    roundedBox(ctx, { x: x + w - t, y: y + t, z: Z, w: t, d: d - t, h: rim, r: 0.6, material }) +
    roundedBox(ctx, { x, y: y + d - t, z: Z, w: w - t, d: t, h: rim, r: 0.6, material }) };
}

/** An arrow lying on the ground along a path of [u, v] points; head at the end. */
export function pathArrow(ctx, cx, cy, z, pts, { color = "green-left", sw = 2 } = {}) {
  const d = "M" + pts.map(([u, v]) => `${u} ${v}`).join("L");
  const [a, b] = pts.slice(-2);
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len, hw = 3.2, hl = 5;
  const head = `M${f2(b[0] - ux * hl - uy * hw)} ${f2(b[1] - uy * hl + ux * hw)}L${f2(b[0])} ${f2(b[1])}L${f2(b[0] - ux * hl + uy * hw)} ${f2(b[1] - uy * hl - ux * hw)}`;
  return groundLine(ctx, cx, cy, z, d + head, { sw: sw + 1.6 }) + groundLine(ctx, cx, cy, z, d + head, { color, sw });
}

/** The hub of a load balancer: a round puck with arrows fanning out on top. */
export function hub(ctx, { cx, cy, z, r = 9, h = 9, material = "orange" }) {
  let out = cylinder(ctx, { cx, cy, z, r, h, material });
  const a = r * 0.55;
  out += onFace(ctx, "top", cx, cy, z + h,
    `<path d="M${-a} 0H${a * 0.5}M${a * 0.1} ${-a * 0.6}L${a} 0L${a * 0.1} ${a * 0.6}M${-a * 0.2} 0L${a * 0.5} ${-a}M${-a * 0.2} 0L${a * 0.5} ${a}" ${ctx.paint({ stroke: "ink", sw: 1.2 })}/>`);
  return out;
}

/** A small cube: a packet of data. */
export const cube = (ctx, x, y, z, s, material) => roundedBox(ctx, { x, y, z, w: s, d: s, h: s, r: 1, material });

/** A thin pole with a ball on top. */
export function pole(ctx, { x, y, z, h, w = 3, material = "metal", ball }) {
  let out = roundedBox(ctx, { x: x - w / 2, y: y - w / 2, z, w, d: w, h, r: 0.8, material });
  if (ball) out += sphere(ctx, { cx: x, cy: y, cz: z + h + 1.5, r: 2.4, fill: ball });
  return out;
}

/** A road sign shaped as an arrow, in the x–z plane; dir = +1 points to +x. */
export function arrowSign(ctx, { x, y, z, w = 22, h = 8, dir = 1, material = "green" }) {
  const tip = 5;
  const P = dir > 0
    ? [[0, 0], [w - tip, 0], [w, h / 2], [w - tip, h], [0, h]]
    : [[tip, 0], [w, 0], [w, h], [tip, h], [0, h / 2]];
  return slab(ctx, { y, t: 1.8, material, pts: P.map(([u, v]) => [x + u, z + v]) }) +
    onFace(ctx, "left", x, y + 1.8, z + h, `<path d="M${dir > 0 ? 3 : tip + 2} ${h / 2}h${w - tip - 5}" ${ctx.paint({ stroke: "paperwhite-top", sw: 1.2, opacity: 0.9 })}/>`);
}

/** Code lines with indents and a few colours, starting at local (u, v). */
export function codeLines(ctx, u, v, w, n, { gap = 3.6, light = false } = {}) {
  const indent = [0, 3, 6, 6, 3, 0, 3];
  const cols = light
    ? [`aws-developer-tools-top`, "blue-top", "paperwhite-top", "green-top", "paperwhite-top"]
    : [`aws-developer-tools-left`, "blue-left", "ink", "green-left", "ink"];
  let f = "";
  for (let k = 0; k < n; k++) {
    const i = indent[k % indent.length], len = Math.max(4, w - i - ((k * 5) % 9));
    f += `<path d="M${f2(u + i)} ${f2(v + k * gap)}h${f2(len)}" ${ctx.paint({ stroke: cols[k % cols.length], sw: 1.1, opacity: light ? 0.9 : 0.75 })}/>`;
  }
  return f;
}

/** A window header bar with three dots. */
export function header(ctx, W, fill = "stone-top", h = 5) {
  let f = `<rect x="0" y="0" width="${W}" height="${h}" ${ctx.paint({ fill, stroke: "ink", sw: 0.6 })}/>`;
  ["red-top", "yellow-top", "green-top"].forEach((m, k) => {
    f += `<circle cx="${f2(2.5 + k * 3)}" cy="${f2(h / 2)}" r="1" ${ctx.paint({ fill: m, stroke: "ink", sw: 0.4 })}/>`;
  });
  return f;
}

/** The "</>" code sign at local (u, v), half-height s. */
export function codeSign(ctx, u, v, s = 3, color = "ink", sw = 1.4) {
  return `<path d="M${f2(u - s * 0.7)} ${f2(v - s)}L${f2(u - s * 1.7)} ${f2(v)}L${f2(u - s * 0.7)} ${f2(v + s)}` +
    `M${f2(u + s * 0.7)} ${f2(v - s)}L${f2(u + s * 1.7)} ${f2(v)}L${f2(u + s * 0.7)} ${f2(v + s)}` +
    `M${f2(u + s * 0.35)} ${f2(v - s * 1.1)}L${f2(u - s * 0.35)} ${f2(v + s * 1.1)}" ${ctx.paint({ stroke: color, sw })}/>`;
}

/** A terminal prompt "> _" at local (u, v), size s. */
export function prompt(ctx, u, v, s = 1, color = "green-top") {
  return `<path d="M${f2(u)} ${f2(v - 2.4 * s)}L${f2(u + 2.6 * s)} ${f2(v)}L${f2(u)} ${f2(v + 2.4 * s)}M${f2(u + 4 * s)} ${f2(v + 2.6 * s)}h${f2(4 * s)}" ${ctx.paint({ stroke: color, sw: 1.4 * s })}/>`;
}

/** A Git branch graph at local (u, v): a main line, a branch that leaves and merges back. */
export function gitGraph(ctx, u, v, w, { line = "ink", main = "paperwhite-top", branch = "blue-top" } = {}) {
  const a = u + w * 0.2, b = u + w * 0.8, top = v - w * 0.24;
  let f = `<path d="M${f2(u)} ${f2(v)}H${f2(u + w)}" ${ctx.paint({ stroke: line, sw: 1.4 })}/>`;
  f += `<path d="M${f2(a)} ${f2(v)}Q${f2(a + 2)} ${f2(top)} ${f2(a + w * 0.18)} ${f2(top)}H${f2(b - w * 0.18)}Q${f2(b - 2)} ${f2(top)} ${f2(b)} ${f2(v)}" ${ctx.paint({ stroke: line, sw: 1.4 })}/>`;
  for (const p of [u, a, u + w / 2, b, u + w]) f += `<circle cx="${f2(p)}" cy="${f2(v)}" r="1.8" ${ctx.paint({ fill: main, stroke: "ink", sw: 0.6 })}/>`;
  for (const p of [a + w * 0.18, b - w * 0.18]) f += `<circle cx="${f2(p)}" cy="${f2(top)}" r="1.8" ${ctx.paint({ fill: branch, stroke: "ink", sw: 0.6 })}/>`;
  return f;
}

/** A four-point star in the x–z plane, (ox, oz) its centre. */
export function star4(ctx, { ox, y, oz, R, material = "yellow" }) {
  const pts = [];
  for (let k = 0; k < 8; k++) {
    const a = 90 + k * 45, r = k % 2 === 0 ? R : R * 0.32;
    pts.push([ox + r * Math.cos(a * DEG), oz + r * Math.sin(a * DEG)]);
  }
  return slab(ctx, { y, t: 1.6, material, pts });
}

/** A small cloud of balls centred on (x, y, z), s its size. Back balls first. */
export function ballCloud(ctx, x, y, z, s = 1, fill = "paperwhite-top") {
  const balls = [[-6, 0, 0, 4.2], [6, 0, 0, 4.2], [-2, 0, 2.8, 5.4], [3, 0, 3.6, 4.6], [0, 2, -0.5, 4.8]];
  return balls.map(([dx, dy, dz, r]) => sphere(ctx, { cx: x + dx * s, cy: y + dy * s, cz: z + dz * s, r: r * s, fill, shine: false })).join("");
}

/** Signal arcs above a world point, opening upward: a wireless link. */
export function waves(ctx, at, { n = 3, r0 = 4, step = 3.4, color = `aws-iot-left`, sw = 1.5 } = {}) {
  const [px, py] = ctx.P(...at);
  let out = "";
  for (let k = 0; k < n; k++) {
    const r = r0 + k * step, a = r * Math.SQRT1_2;
    const d = `M${f2(px - a)} ${f2(py - a)}A${f2(r)} ${f2(r)} 0 0 1 ${f2(px + a)} ${f2(py - a)}`;
    out += `<path d="${d}" ${ctx.paint({ stroke: "ink", sw: sw + 1.2 })}/>`;
    out += `<path d="${d}" ${ctx.paint({ stroke: color, sw })}/>`;
  }
  return out;
}

/**
 * An IoT device: a small box with a light on its front, an antenna with a
 * ball tip in the group colour and, when `signal`, arcs above the tip.
 */
export function device(ctx, { x, y, z, w = 10, d = 10, h = 8, material = "blue", ant = 8, signal = true, arcs = 2 }) {
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 1.6, material });
  out += onFace(ctx, "left", x, y + d, z + h,
    `<circle cx="${f2(w * 0.28)}" cy="${f2(h * 0.5)}" r="1.1" ${ctx.paint({ fill: "green-top", stroke: "ink", sw: 0.4 })}/>` +
    `<path d="M${f2(w * 0.5)} ${f2(h * 0.5)}h${f2(w * 0.28)}" ${ctx.paint({ stroke: "ink", sw: 0.7, opacity: 0.5 })}/>`);
  const ax = x + w * 0.7, ay = y + d * 0.35, top = z + h + ant;
  out += rod(ctx, [ax, ay, z + h], [ax, ay, top], "charcoal-top", 1);
  out += sphere(ctx, { cx: ax, cy: ay, cz: top + 1.2, r: 1.8, fill: `aws-iot-top` });
  if (signal) out += waves(ctx, [ax, ay, top + 3], { n: arcs, r0: 3.4, step: 2.8, sw: 1.2 });
  return out;
}

/** A factory: a block with a sawtooth roof along x and a chimney at the back. */
export function factory(ctx, { x, y, z, w, d, h, wall = "stone", roof = "aws-iot", teeth = 3, chimney = true }) {
  let out = "";
  if (chimney) out += cylinder(ctx, { cx: x + w * 0.2, cy: y + 3, z, r: 2.6, h: h + 14, material: "metal" });
  out += roundedBox(ctx, { x, y, z, w, d, h, r: 1, material: wall });
  let front = "";
  for (let k = 0; k < 3; k++) front += `<rect x="${f2(3 + k * ((w - 6) / 3))}" y="4" width="${f2((w - 6) / 3 - 2)}" height="5" rx="0.6" ${ctx.paint({ fill: "blue-top", stroke: "ink", sw: 0.6 })}/>`;
  front += `<rect x="${f2(w - 10)}" y="${f2(h - 8)}" width="7" height="8" rx="0.6" ${ctx.paint({ fill: "charcoal-left", stroke: "ink", sw: 0.7 })}/>`;
  out += onFace(ctx, "left", x, y + d, z + h, front);
  // Sawtooth roof: each tooth rises at the back (low y) and slopes to the front.
  const tw = w / teeth, Z = z + h, R = 6;
  for (let k = 0; k < teeth; k++) {
    const x0 = x + k * tw, x1 = x0 + tw;
    out += polyhedron(ctx, {
      material: roof,
      faces: [
        { pts: [[x0, y, Z], [x1, y, Z], [x1, y, Z + R], [x0, y, Z + R]] },
        { pts: [[x0, y, Z + R], [x1, y, Z + R], [x1, y + d, Z], [x0, y + d, Z]] },
        { pts: [[x0, y, Z], [x0, y, Z + R], [x0, y + d, Z]] },
        { pts: [[x1, y, Z], [x1, y, Z + R], [x1, y + d, Z]] },
      ],
    });
  }
  return out;
}

/** A play triangle on a face, centred at (u, v), s its height. */
export const play = (ctx, u, v, s, color = `aws-media-top`) =>
  `<path d="M${f2(u - s * 0.36)} ${f2(v - s / 2)}L${f2(u + s * 0.5)} ${f2(v)}L${f2(u - s * 0.36)} ${f2(v + s / 2)}Z" ${ctx.paint({ fill: color, stroke: "ink", sw: 0.7 })}/>`;

/** A film strip standing upright along x: frames between rows of holes. */
export function filmStrip(ctx, { x, y, z, w, h = 14, d = 1.6, frames = 3, tint = (k) => "blue-top" }) {
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 0.6, material: "charcoal" });
  let face = "";
  const holes = Math.floor((w - 2) / 4);
  for (let k = 0; k < holes; k++) {
    for (const v of [1.2, h - 2.8]) face += `<rect x="${f2(1.6 + k * 4)}" y="${f2(v)}" width="2" height="1.6" rx="0.4" ${ctx.paint({ fill: "paperwhite-top" })}/>`;
  }
  const fw = (w - 2 * (frames + 1)) / frames;
  for (let k = 0; k < frames; k++) {
    face += `<rect x="${f2(2 + k * (fw + 2))}" y="3.6" width="${f2(fw)}" height="${f2(h - 7.2)}" rx="0.6" ${ctx.paint({ fill: tint(k), stroke: "ink", sw: 0.5 })}/>`;
  }
  out += onFace(ctx, "left", x, y + d, z + h, face);
  return out;
}

/** A path through world points, drawn in screen space. */
export function path3(ctx, pts, { color = "ink", sw = 1.4, dash, opacity } = {}) {
  const d = pts.map((p) => ctx.P(...p).map(f2).join(" ")).join("L");
  return `<path d="M${d}" ${ctx.paint({ stroke: color, sw, dash, opacity })}/>`;
}

/** A cable through world points: dark outline, coloured core. */
export const tube = (ctx, pts, core, w) => path3(ctx, pts, { sw: w + 1.8 }) + path3(ctx, pts, { color: core, sw: w });

/** A rectangle on a face. */
export const box2 = (ctx, u, v, w, h, fill, { rx = 0.6, sw = 0.5 } = {}) =>
  `<rect x="${f2(u)}" y="${f2(v)}" width="${f2(w)}" height="${f2(h)}" rx="${rx}" ${ctx.paint({ fill, stroke: "ink", sw })}/>`;

/** A circle on a face. */
export const dot = (ctx, u, v, r, fill, sw = 0.5) =>
  `<circle cx="${f2(u)}" cy="${f2(v)}" r="${f2(r)}" ${ctx.paint({ fill, stroke: "ink", sw })}/>`;

/** A stroked path on a face. */
export const line2 = (ctx, d, color = "ink", sw = 0.8, opacity) =>
  `<path d="${d}" ${ctx.paint({ stroke: color, sw, opacity })}/>`;

/** A filled path on a face. */
export const fill2 = (ctx, d, fill, sw = 0.6) =>
  `<path d="${d}" ${ctx.paint({ fill, stroke: "ink", sw })}/>`;

/** A desktop picture: wallpaper, an open window and a task bar. */
export function desktop(ctx, W, H, { window = true } = {}) {
  const bar = Math.max(2.4, H * 0.12);
  let f = box2(ctx, 0, 0, W, H, `aws-end-user-computing-top`, { rx: 0.8 });
  // App icons down the left side.
  for (let k = 0; k < 3; k++) f += box2(ctx, W * 0.06, H * (0.1 + k * 0.23), H * 0.14, H * 0.14, ["yellow-top", "green-top", "blue-top"][k], { rx: 0.7 });
  if (window) {
    const x = W * 0.3, y = H * 0.16, w = W * 0.6, h = H * 0.56;
    f += box2(ctx, x, y, w, h, "paperwhite-top", { rx: 0.8, sw: 0.7 }) + box2(ctx, x, y, w, h * 0.22, "blue-left", { rx: 0.6 });
    f += line2(ctx, `M${f2(x + 2)} ${f2(y + h * 0.46)}h${f2(w * 0.7)}M${f2(x + 2)} ${f2(y + h * 0.72)}h${f2(w * 0.45)}`, "ink", 0.8, 0.55);
  }
  f += box2(ctx, 0, H - bar, W, bar, "charcoal-left", { rx: 0.6 });
  for (let k = 0; k < 3; k++) f += box2(ctx, W * 0.36 + k * bar * 1.4, H - bar * 0.75, bar * 0.6, bar * 0.5, "paperwhite-top", { rx: 0.2, sw: 0.2 });
  return f;
}

/**
 * A screen on a foot, its front toward the viewer's left (the face at y + d).
 * `draw(W, H)` paints the picture; default a virtual desktop.
 */
export function monitor(ctx, { x, y, z, w, h, d = 3, lift = 6, draw = (W, H) => desktop(ctx, W, H) }) {
  const fw = Math.min(16, w * 0.45);
  let out = roundedBox(ctx, { x: x + w / 2 - fw / 2, y: y - 2, z, w: fw, d: d + 5, h: 1.6, r: 1.4, material: "metal" });
  out += roundedBox(ctx, { x: x + w / 2 - 2, y: y, z: z + 1.6, w: 4, d: 2, h: lift, r: 0.6, material: "metal" });
  const Z = z + 1.6 + lift;
  out += roundedBox(ctx, { x, y, z: Z, w, d, h, r: 1, material: "charcoal" });
  return out + onFace(ctx, "left", x, y + d, Z + h, `<g transform="translate(1.8 1.8)">${draw(w - 3.6, h - 3.6)}</g>`);
}

/** A keyboard lying on the ground, rows of keys on its top. */
export function keyboard(ctx, { x, y, z, w = 26, d = 10 }) {
  let out = roundedBox(ctx, { x, y, z, w, d, h: 2, r: 1.2, material: "stone" });
  const n = Math.floor((w - 3) / 3.2), g = (w - 2.4) / n;
  let keys = "";
  for (let r = 0; r < 2; r++) for (let q = 0; q < n; q++) keys += box2(ctx, 1.4 + q * g, 1.3 + r * 2.6, g - 0.8, 1.9, "paperwhite-top", { rx: 0.4, sw: 0.4 });
  keys += box2(ctx, 1.4, 6.5, g * 1.6, 1.9, `aws-end-user-computing-top`, { rx: 0.4, sw: 0.4 }) + box2(ctx, 1.4 + g * 2, 6.5, g * (n - 4) - 0.8, 1.9, "paperwhite-top", { rx: 0.4, sw: 0.4 }) +
    box2(ctx, 1.4 + g * (n - 1.8), 6.5, g * 1.8 - 0.8, 1.9, "paperwhite-top", { rx: 0.4, sw: 0.4 });
  return out + onFace(ctx, "top", x, y, z + 2, keys);
}

/** A mouse lying on the ground. */
export const mouse = (ctx, { x, y, z }) =>
  roundedBox(ctx, { x, y, z, w: 5, d: 8, h: 2.4, r: 2.4, material: "stone" }) +
  onFace(ctx, "top", x, y, z + 2.4, line2(ctx, "M0.4 3.4H4.6M2.5 0.4V3.4", "ink", 0.6));

/**
 * The move arrow: a thick arc from world point a to world point b, raised
 * by `lift` at its middle, with a head at b. Drawn in screen space.
 */
export function moveArrow(ctx, a, b, { lift = 14, color = "aws-migration", w = 3, head = 5.5, dash } = {}) {
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2 + lift];
  const N = 18, P = [];
  for (let k = 0; k <= N; k++) {
    const t = k / N, s = 1 - t;
    P.push(ctx.P(...[0, 1, 2].map((i) => s * s * a[i] + 2 * s * t * m[i] + t * t * b[i])));
  }
  const [px, py] = P[N], [qx, qy] = P[N - 2];
  const L = Math.hypot(px - qx, py - qy) || 1, ux = (px - qx) / L, uy = (py - qy) / L;
  // Stop the shaft inside the head.
  const body = P.slice(0, N - 1).concat([[px - ux * head * 0.8, py - uy * head * 0.8]]);
  const d = "M" + body.map(([x, y]) => `${f2(x)} ${f2(y)}`).join("L");
  let out = `<path d="${d}" ${ctx.paint({ stroke: "ink", sw: w + 1.6, dash })}/>`;
  out += `<path d="${d}" ${ctx.paint({ stroke: `${color}-top`, sw: w, dash })}/>`;
  const bx = px - ux * head * 1.5, by = py - uy * head * 1.5, nx = -uy * head * 0.85, ny = ux * head * 0.85;
  out += `<path d="M${f2(px)} ${f2(py)}L${f2(bx + nx)} ${f2(by + ny)}L${f2(bx - nx)} ${f2(by - ny)}Z" ${ctx.paint({ fill: `${color}-top`, stroke: "ink", sw: 0.8 })}/>`;
  return out;
}

/** A satellite: a golden box between two solar panels along x, a small antenna under it. (x, y, z) = the middle of the box. */
export function satellite(ctx, { x, y, z, s = 10, wing = 13, depth = 11 }) {
  const panel = (dir) => {
    const x0 = dir > 0 ? x + s / 2 + 4 : x - s / 2 - 4 - wing, y0 = y - depth / 2;
    let g = tube(ctx, [[x + (dir * s) / 2, y, z], [x + dir * (s / 2 + 4), y, z]], "metal-top", 1.4);
    g += polyhedron(ctx, { material: "blue", sw: 1.2, faces: boxFaces(x0, y0, z - 0.7, wing, depth, 1.4) });
    for (const k of [1 / 3, 2 / 3]) g += path3(ctx, [[x0 + wing * k, y0, z + 0.7], [x0 + wing * k, y0 + depth, z + 0.7]], { sw: 0.8, opacity: 0.6 });
    return g + path3(ctx, [[x0, y, z + 0.7], [x0 + wing, y, z + 0.7]], { sw: 0.8, opacity: 0.6 });
  };
  return panel(-1) +
    cylinder(ctx, { cx: x, cy: y, z: z - s / 2 - 5, r: 3.2, h: 6, material: "metal", sw: 1.2 }) +
    polyhedron(ctx, { material: "yellow", faces: boxFaces(x - s / 2, y - s / 2, z - s / 2, s, s, s) }) +
    panel(1);
}

/** A clipboard: a board, a sheet of paper and a clip. `draw(w, h)` fills the paper. */
export function clipboard(ctx, { x, y, z, w, h, draw }) {
  let out = panel(ctx, {
    x, y, z, w, h, t: 2, material: "yellow",
    draw: (W, H) => `<rect x="2" y="5" width="${W - 4}" height="${H - 7}" rx="0.8" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.6 })}/>` + draw(W, H),
  });
  out += roundedBox(ctx, { x: x + w / 2 - 5, y: y - 0.5, z: z + h - 3, w: 10, d: 3, h: 5, r: 1, material: "metal" });
  return out;
}

/** A person: a body and a head, 22·s tall. */
export function person(ctx, { cx, cy, z, s = 1, shirt = "purple" }) {
  return cylinder(ctx, { cx, cy, z, r: 5 * s, h: 13 * s, material: shirt }) +
    sphere(ctx, { cx, cy, cz: z + 13 * s + 4.5 * s, r: 4.5 * s, fill: "skin-top" });
}

/** A microphone on a round foot. Returns the drawing; height is 28. */
export function microphone(ctx, { cx, cy, z, head = "metal", foot = "charcoal" }) {
  let out = cylinder(ctx, { cx, cy, z, r: 8, h: 2.5, material: foot });
  out += cylinder(ctx, { cx, cy, z: z + 2.5, r: 1.4, h: 12, material: foot });
  out += cylinder(ctx, { cx, cy, z: z + 14.5, r: 5, h: 8, material: head });
  out += cylinder(ctx, { cx, cy, z: z + 17.5, r: 5.3, h: 1.6, material: foot });
  out += sphere(ctx, { cx, cy, cz: z + 22.5, r: 5, fill: `${head}-top` });
  return out;
}

/** Bars of a sound wave, side by side across the screen. */
export function waveBars(ctx, { x, y, z, heights, material = "teal" }) {
  return heights.map((h, k) => roundedBox(ctx, { x: x + k * 3.5, y: y - k * 3.5, z, w: 2.4, d: 2.4, h, r: 0.8, material })).join("");
}

/** Text-like lines: (u, v) the first, n lines, `gap` apart. */
export function lines(ctx, u, v, w, n, { gap = 3.4, color = "ink", opacity = 0.5, sw = 1 } = {}) {
  let f = "";
  for (let k = 0; k < n; k++) f += `<path d="M${f2(u)} ${f2(v + k * gap)}h${f2(Math.max(3, w - ((k * 5) % 8)))}" ${ctx.paint({ stroke: color, sw, opacity })}/>`;
  return f;
}

/** A browser window on a foot: a panel with a header in the group colour. */
export function browser(ctx, { x, y, z, w = 36, h = 28, fill = "aws-frontend-mobile-top", draw }) {
  let out = foot(ctx, { x: x + w / 2 - 10, y: y + 0.8, w: 20, z });
  out += panel(ctx, { x, y, z: z + 3, w, h, draw: (W, H) => header(ctx, W, fill) + (draw ? draw(W, H) : "") });
  return out;
}

/**
 * An upright phone facing the viewer's left: a thin dark body, a light
 * screen, a home dot. `screen(w, h)` draws inside the screen, origin at its
 * top-left corner.
 */
export function phone(ctx, { x, y, z, w = 16, h = 28, t = 3, material = "charcoal", screen }) {
  let out = roundedBox(ctx, { x, y, z, w, d: t, h, r: 1.4, material });
  const sw = w - 3.2, sh = h - 7;
  let face = box2(ctx, 1.6, 3, sw, sh, "paperwhite-top", { rx: 1, sw: 0.6 });
  face += `<circle cx="${f2(w / 2)}" cy="${f2(h - 2)}" r="0.9" ${ctx.paint({ fill: "metal-top", stroke: "ink", sw: 0.4 })}/>`;
  if (screen) face += `<g transform="translate(1.6 3)">${screen(sw, sh)}</g>`;
  out += onFace(ctx, "left", x, y + t, z + h, face);
  return out;
}

/** A cone standing on (cx, cy, z), radius r, height h. */
export function cone(ctx, { cx, cy, z, r, h, material = "red", n = 16 }) {
  const base = ring(cx, cy, r, 0, 360, n).slice(0, -1);
  const apex = [cx, cy, z + h];
  const faces = base.map((p, i) => {
    const q = base[(i + 1) % base.length];
    return { pts: [[p[0], p[1], z], [q[0], q[1], z], apex] };
  });
  faces.push({ pts: base.map((p) => [p[0], p[1], z]).reverse() });
  return polyhedron(ctx, { material, faces });
}

/** A classical column: base, fluted shaft, capital. (cx, cy) its axis. */
export function column(ctx, { cx, cy, z, h, r = 5.5, material = "paperwhite", cap = "paperwhite" }) {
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

/** A flat gear sign at local (u, v), outer radius R. */
export function gearSign(ctx, u, v, R = 4, fill = `aws-management-top`) {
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

/** Spokes and hub of a ship's wheel, in local face coordinates around (0, 0). */
export function wheelMarks(ctx, r, spokes = 7, rot = -Math.PI / 2) {
  let out = `<circle r="${r * 0.72}" ${ctx.paint({ stroke: "ink", sw: 0.9 })}/>`;
  for (let k = 0; k < spokes; k++) {
    const a = rot + (k / spokes) * Math.PI * 2;
    out += `<path d="M${(r * 0.22 * Math.cos(a)).toFixed(2)} ${(r * 0.22 * Math.sin(a)).toFixed(2)}L${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}" ${ctx.paint({ stroke: "ink", sw: 1 })}/>`;
  }
  out += `<circle r="${r * 0.22}" ${ctx.paint({ fill: "yellow-top", stroke: "ink", sw: 0.9 })}/>`;
  return out;
}

/** A ship's wheel lying flat, its handles as short pegs around the rim. */
export function flatWheel(ctx, { cx, cy, z, r, material = "blue" }) {
  const n = 7, pegs = [];
  for (let k = 0; k < n; k++) {
    const a = -Math.PI / 2 + (k / n) * Math.PI * 2;
    pegs.push([cx + (r + 3) * Math.cos(a), cy + (r + 3) * Math.sin(a)]);
  }
  const peg = ([px, py]) => cylinder(ctx, { cx: px, cy: py, z, r: 1.8, h: 3, material: "yellow" });
  const behind = pegs.filter(([px, py]) => px + py < cx + cy), front = pegs.filter(([px, py]) => px + py >= cx + cy);
  let out = behind.map(peg).join("");
  out += cylinder(ctx, { cx, cy, z, r, h: 3, material });
  out += onFace(ctx, "top", cx, cy, z + 3, wheelMarks(ctx, r - 1));
  out += front.map(peg).join("");
  return out;
}

/** A ship's wheel standing in the x–z plane, (ox, oz) its hub: Kubernetes. */
export function shipWheel(ctx, { ox, y, oz, R = 18, t = 3, material = "blue" }) {
  const n = 7, pts = [], grip = R / 3;
  for (let k = 0; k < n; k++) {
    const a = -Math.PI / 2 + (k / n) * Math.PI * 2, s = (2 * Math.PI) / n, h = 0.11;
    for (const [da, r] of [[-h, R], [-h, R + grip], [h, R + grip], [h, R]]) pts.push([ox + r * Math.cos(a + da), oz - r * Math.sin(a + da)]);
    for (let j = 1; j < 4; j++) {
      const b = a + h + ((s - 2 * h) * j) / 4;
      pts.push([ox + R * Math.cos(b), oz - R * Math.sin(b)]);
    }
  }
  return slab(ctx, { y, t, material, pts, smooth: true }) +
    onFace(ctx, "left", ox, y + t, oz, wheelMarks(ctx, R - R / 12));
}

/** A market stall centred on c, 39 tall; `goods(z)` draws what stands on its counter. */
export function marketStall(ctx, c, { awning = "red", band = "green-left", goods }) {
  const z = c.z, H = 36;
  const post = (u, v) => cylinder(ctx, { cx: c.x + u, cy: c.y + v, z, r: 1.4, h: H, material: "charcoal" });
  let out = post(-23, -14) + post(23, -14) + post(-23, 14);
  out += roundedBox(ctx, { x: c.x - 21, y: c.y - 4, z, w: 42, d: 14, h: 14, r: 1.5, material: "paperwhite" });
  out += onFace(ctx, "left", c.x - 21, c.y + 10, z + 14, `<path d="M0 3h42" ${ctx.paint({ stroke: band, sw: 2.4 })}/>`);
  out += goods(z + 14);
  out += post(23, 14);
  // Striped awning.
  const ax = c.x - 26, ay = c.y - 17, aw = 52, ad = 34;
  out += roundedBox(ctx, { x: ax, y: ay, z: z + H, w: aw, d: ad, h: 3, r: 1.5, material: awning });
  let stripes = "";
  for (let i = 1; i < 8; i += 2) stripes += `<rect x="${(i * aw) / 8}" y="0" width="${aw / 8}" height="${ad}" ${ctx.paint({ fill: "paperwhite-top" })}/>`;
  out += onFace(ctx, "top", ax, ay, z + H + 3, stripes + `<rect width="${aw}" height="${ad}" rx="1.5" ${ctx.paint({ stroke: "ink" })}/>`);
  let valance = "";
  for (let i = 1; i < 8; i += 2) valance += `<rect x="${(i * aw) / 8}" y="0" width="${aw / 8}" height="3" ${ctx.paint({ fill: "paperwhite-left" })}/>`;
  out += onFace(ctx, "left", ax, ay + ad, z + H + 3, valance);
  return out;
}

/** A rosette standing in the x–z plane: a disc with two ribbon tails, (ox, oz) the disc centre. */
export function rosette(ctx, { ox, y, oz, r = 5.5, material = "aws-cryptography" }) {
  let out = "";
  for (const k of [-1, 1]) {
    out += slab(ctx, { y: y - 0.4, t: 0.8, material: "red", pts: [[ox + k * 1, oz], [ox + k * 4.6, oz - r - 6], [ox + k * 2.6, oz - r - 4.4], [ox + k * 1, oz - r - 6.4], [ox - k * 1.4, oz]] });
  }
  out += slab(ctx, { y, t: 1.8, material, smooth: true, pts: circle(ox, oz, r, 20) });
  out += onFace(ctx, "left", ox - r, y + 1.8, oz + r,
    `<circle cx="${f2(r)}" cy="${f2(r)}" r="${f2(r * 0.66)}" ${ctx.paint({ stroke: "ink", sw: 0.6, opacity: 0.5 })}/>` + tick(ctx, r, r, 0.6, "ink", 1.1));
  return out;
}

/** A city block: a plain box with rows of windows on its two visible sides. */
export function officeTower(ctx, { x, y, z, w, d, h, material }) {
  const rows = Math.floor((h - 3) / 6);
  const side = (len) => {
    const n = Math.floor((len - 2) / 4), g = (len - 2) / n;
    let f = "";
    for (let r = 0; r < rows; r++) for (let q = 0; q < n; q++) f += box2(ctx, 1 + g * q + g / 2 - 1.2, 3 + r * 6, 2.4, 3.4, (r * 2 + q) % 5 === 1 ? "yellow-top" : "paperwhite-top", { rx: 0.3 });
    return f;
  };
  return roundedBox(ctx, { x, y, z, w, d, h, r: 0.8, material }) +
    onFace(ctx, "left", x, y + d, z + h, side(w)) + onFace(ctx, "right", x + w, y + d, z + h, side(d));
}

/**
 * Outline of a puzzle piece with a body s × s at (u, v), v growing upward.
 * Each side is 1 (knob out), -1 (socket) or 0 (flat).
 */
export function puzzlePts(u, v, s, { right = 0, top = 0, left = 0, bottom = 0 }) {
  const k = s * 0.16, n = s * 0.09;
  // One side from (0, 0) to (s, 0); a knob bulges toward -y.
  const side = (dir) => dir === 0 ? [[0, 0]] : [[0, 0], [s / 2 - n, 0], ...ring(s / 2, -(n + k * 0.62) * dir, k, dir > 0 ? 125 : -125, dir > 0 ? 415 : -415, 12), [s / 2 + n, 0]];
  const place = (pts, ox, oy, a) => pts.map(([p, q]) => [ox + p * Math.cos(a) - q * Math.sin(a), oy + p * Math.sin(a) + q * Math.cos(a)]);
  return [
    ...place(side(bottom), u, v, 0), ...place(side(right), u + s, v, Math.PI / 2),
    ...place(side(top), u + s, v + s, Math.PI), ...place(side(left), u, v + s, -Math.PI / 2),
  ];
}

/** A flatbed truck along x, 42 × 18, its cab at low x. `load(z)` draws what stands on the bed, which starts at x + 14. */
export function truck(ctx, { x, y, z, material = "aws-business-apps", load }) {
  const d = 18, wz = z + 4;
  let out = roundedBox(ctx, { x: x + 2, y: y + 1, z, w: 40, d: d - 2, h: 4, r: 1, material: "charcoal" });
  out += roundedBox(ctx, { x: x + 14, y, z: wz, w: 28, d, h: 3, r: 1, material });
  out += load(wz + 3);
  // The cab.
  out += roundedBox(ctx, { x, y, z: wz, w: 13, d, h: 18, r: 2, material });
  out += onFace(ctx, "right", x + 13, y + d, wz + 18, box2(ctx, 3, 2.4, d - 6, 6, "blue-top", { rx: 1 }));
  out += onFace(ctx, "left", x, y + d, wz + 18, box2(ctx, 2, 2.4, 8, 6, "blue-top", { rx: 1 }) +
    `<path d="M1.6 12h3" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.6 })}/>`);
  // Near wheels on the y + d side.
  for (const wx of [x + 7, x + 34]) {
    out += slab(ctx, { y: y + d, t: 2.4, material: "charcoal", smooth: true, pts: ring(wx, z + 4, 4.4, 0, 360, 20).slice(0, -1) });
    out += onFace(ctx, "left", wx - 1.8, y + d + 2.4, z + 5.8, `<circle cx="1.8" cy="1.8" r="1.8" ${ctx.paint({ fill: "metal-top", stroke: "ink", sw: 0.5 })}/>`);
  }
  return out;
}

/** A lighthouse on rocks, its lamp lit, 42 tall. (cx, cy) its axis. */
export function lighthouse(ctx, { cx, cy, z, roof = "aws-management" }) {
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
  out += cone(ctx, { cx, cy, z: Z + 7.5, r: r + 1.5, h: 6, material: roof });
  return out;
}

/** A half-round gauge on a foot: green, yellow and red zones, the needle in the green. ox is its middle. */
export function dialGauge(ctx, { ox, y, z, R = 22, material = "aws-monitoring" }) {
  const oz = z + 4;
  let out = roundedBox(ctx, { x: ox - 18, y: y - 4, z, w: 36, d: 10, h: 4, r: 2, material: "charcoal" });
  out += slab(ctx, { y, t: 3, material, smooth: true, pts: ring(ox, oz, R, 0, 180, 24) });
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

/** A traffic light on a post, green lit, 46 tall. (px, py) its axis. */
export function trafficLight(ctx, { px, py, z }) {
  let out = cylinder(ctx, { cx: px, cy: py, z, r: 6, h: 2.5, material: "stone" });
  out += cylinder(ctx, { cx: px, cy: py, z: z + 2.5, r: 1.6, h: 18, material: "charcoal" });
  const bx = px - 6, by = py - 4, bz = z + 20, bw = 12, bd = 8, bh = 26;
  out += roundedBox(ctx, { x: bx, y: by, z: bz, w: bw, d: bd, h: bh, r: 2, material: "charcoal" });
  out += onFace(ctx, "left", bx, by + bd, bz + bh,
    [["red-left", 0.35], ["yellow-left", 0.35], ["green-top", 1]].map(([m, o], i) =>
      `<circle cx="${bw / 2}" cy="${5 + i * 8}" r="3" ${ctx.paint({ fill: m, stroke: "ink", sw: 0.6, opacity: o })}/>`).join("") +
    `<circle cx="${bw / 2 - 1}" cy="20" r="1" ${ctx.paint({ fill: "#ffffff", opacity: 0.7 })}/>`);
  return out;
}
