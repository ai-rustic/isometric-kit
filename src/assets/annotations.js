/**
 * Annotations: pill labels with an icon, and two kinds of link between two
 * world points: a dashed arrow (data or control flows this way) and a jumper
 * wire (these two pins are connected). Labels stay upright (screen space) and sit on the overlay layer.
 */

import { esc, openPath, polyPath } from "../core/context.js";
import { onFace } from "../core/shapes.js";
import { icon } from "./icons.js";

const FONT_SIZE = 11.5;
const CHAR_W = 0.6 * FONT_SIZE; // JetBrains Mono advance width
const PAD_X = 9;
const PILL_H = 22;

/** Width of a pill for this text. */
export function pillWidth(text, withIcon = true) {
  return Math.ceil(PAD_X * 2 + (withIcon ? 17 : 0) + [...text].length * CHAR_W);
}

/**
 * A pill label.
 * @param {object} o
 * @param {number[]} o.at world anchor [x, y, z]
 * @param {string} o.text
 * @param {string} [o.icon] icon name
 * @param {string} [o.tone] fill token: label | yellow | green | purple | teal | red | blue
 * @param {number[]} [o.offset] screen offset [dx, dy] of the pill centre from the anchor
 * @param {string} [o.id]
 * @param {string} [o.attrs] extra attributes on the item group
 */
export function pill(o) {
  const text = o.text ?? "";
  const w = pillWidth(text, !!o.icon);
  const off = o.offset ?? [0, 0];
  const centre = (ctx) => {
    const p = ctx.P(o.at[0], o.at[1], o.at[2] ?? 0);
    return [p[0] + off[0], p[1] + off[1]];
  };
  const fill = !o.tone || o.tone === "label" ? "label" : `${o.tone}-top`;
  return {
    layer: "overlay",
    kind: "pill",
    steps: o.steps,
    track: o.track,
    bob: o.bob,
    id: o.id,
    attrs: o.attrs,
    bounds(ctx) {
      const [cx, cy] = centre(ctx);
      return [cx - w / 2 - 1, cy - PILL_H / 2 - 1, cx + w / 2 + 1, cy + PILL_H / 2 + 3];
    },
    render(ctx) {
      const [cx, cy] = centre(ctx);
      const x = cx - w / 2, y = cy - PILL_H / 2;
      let tx = x + PAD_X;
      let out =
        `<rect x="${x}" y="${y + 2.5}" width="${w}" height="${PILL_H}" rx="${PILL_H / 2}" ${ctx.paint({ fill: "ink", opacity: 0.9 })}/>` +
        `<rect x="${x}" y="${y}" width="${w}" height="${PILL_H}" rx="${PILL_H / 2}" ${ctx.paint({ fill, stroke: "ink", sw: 1.6 })}/>`;
      if (o.icon) {
        out += icon(ctx, o.icon, tx, cy - 6, 12);
        tx += 17;
      }
      out += `<text x="${tx}" y="${cy + 4}" font-size="${FONT_SIZE}" font-weight="600" ${ctx.paint({ fill: "ink" })}>${esc(text)}</text>`;
      return out;
    },
  };
}

/** Screen points of an arch from one world point to another, `lift` high at its middle. */
function arch(ctx, from, to, lift) {
  const a = ctx.P(...from), b = ctx.P(...to);
  const c = ctx.P((from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2 + lift * 2);
  const pts = [];
  for (let k = 0; k <= 40; k++) {
    const t = k / 40, s = 1 - t;
    pts.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
  }
  return pts;
}

/**
 * A dashed arrow from one world point to another, optionally arched upward.
 * @param {object} o
 * @param {number[]} o.from world [x, y, z]
 * @param {number[]} o.to world [x, y, z]
 * @param {number} [o.lift] arch height (world z) at the middle
 * @param {number} [o.gap] px left empty at each end
 * @param {string} [o.tone] stroke token
 * @param {boolean} [o.flow] add the class that animates the dashes
 * @param {"ground"|"overlay"} [o.layer]
 * @param {string} [o.id]
 * @param {string} [o.attrs]
 */
export function arrow(o) {
  const lift = o.lift ?? 0;
  const gap = o.gap ?? 14;
  const curve = (ctx) => {
    const pts = arch(ctx, o.from, o.to, lift);
    // Trim `gap` px off both ends.
    const trim = (list) => {
      let acc = 0;
      for (let i = 1; i < list.length; i++) {
        acc += Math.hypot(list[i][0] - list[i - 1][0], list[i][1] - list[i - 1][1]);
        if (acc >= gap) return list.slice(i);
      }
      return list.slice(-2);
    };
    return trim(trim(pts).reverse()).reverse();
  };
  return {
    layer: o.layer ?? "ground",
    kind: "arrow",
    steps: o.steps,
    track: o.track,
    id: o.id,
    attrs: o.attrs,
    endpoints: [o.from, o.to],
    bounds(ctx) {
      const pts = curve(ctx);
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
      return [Math.min(...xs) - 6, Math.min(...ys) - 6, Math.max(...xs) + 6, Math.max(...ys) + 6];
    },
    render(ctx) {
      const pts = curve(ctx);
      const tip = pts[pts.length - 1], prev = pts[pts.length - 4] ?? pts[0];
      const ang = Math.atan2(tip[1] - prev[1], tip[0] - prev[0]);
      const L = 9, W = 4.5;
      const back = [tip[0] - L * Math.cos(ang), tip[1] - L * Math.sin(ang)];
      const head = [
        tip,
        [back[0] + W * Math.sin(ang), back[1] - W * Math.cos(ang)],
        [back[0] - W * Math.sin(ang), back[1] + W * Math.cos(ang)],
      ];
      const tone = o.tone ?? "ink";
      return (
        `<path class="iso-dash${o.flow ? " iso-flow" : ""}" d="${openPath(pts.slice(0, -2))}" ${ctx.paint({ stroke: tone, sw: 1.6, dash: "5 5" })}/>` +
        `<path d="${polyPath(head)}" ${ctx.paint({ fill: tone, stroke: tone, sw: 1 })}/>`
      );
    },
  };
}

/** The part of a screen path between two distances from its start. */
function cut(pts, from, to) {
  const out = [];
  let at = 0;
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const point = (d) => { const t = len ? (d - at) / len : 0; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
    if (!out.length && at + len >= from) out.push(point(from));
    if (out.length) {
      if (at + len >= to) return [...out, point(to)];
      out.push(b);
    }
    at += len;
  }
  return out.length ? out : [pts[0], pts[0]];
}

/** Ends of a jumper wire, in the order from, to. */
const WIRE_ENDS = Object.freeze(["female-female", "male-male", "male-female", "female-male"]);
/** Lengths along the wire: the metal pin of a male end, and the dark housing of either end. */
const PIN = 6, HOUSING = 8;

/** Smooth rounded polyline through 3+ world waypoints, with quadratic corner fillets. */
function routedPath(ctx, points, cornerRadius = 10) {
  const screen = points.map((p) => ctx.P(p[0], p[1], p[2] ?? 0));
  if (screen.length < 3) return screen;
  const out = [screen[0]];
  for (let i = 1; i < screen.length - 1; i++) {
    const prev = screen[i - 1], cur = screen[i], next = screen[i + 1];
    const d1 = Math.hypot(cur[0] - prev[0], cur[1] - prev[1]);
    const d2 = Math.hypot(next[0] - cur[0], next[1] - cur[1]);
    const r = Math.min(cornerRadius, d1 * 0.45, d2 * 0.45);
    if (r < 0.5) {
      out.push(cur);
      continue;
    }
    const a = [cur[0] - ((cur[0] - prev[0]) * r) / d1, cur[1] - ((cur[1] - prev[1]) * r) / d1];
    const b = [cur[0] + ((next[0] - cur[0]) * r) / d2, cur[1] + ((next[1] - cur[1]) * r) / d2];
    const steps = 8;
    for (let k = 0; k <= steps; k++) {
      const t = k / steps, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * cur[0] + t * t * b[0], s * s * a[1] + 2 * s * t * cur[1] + t * t * b[1]]);
    }
  }
  out.push(screen[screen.length - 1]);
  return out;
}

/**
 * A jumper wire between two world points: a solid coloured cable with a dark
 * plug on each end. It has no direction, so it says "connected" where an arrow
 * says "flows". A male end shows a golden pin, for a breadboard or a socket; a
 * female end is a socket that slips over a pin. Both ends sit exactly on their
 * point; with the pins of an Embedded component:
 * `wire({ from: pinAt(sensor, "Echo"), to: pinAt(board, "IO18") })`.
 * @param {object} o
 * @param {number[]} o.from world [x, y, z]
 * @param {number[]} o.to world [x, y, z]
 * @param {number[][]} [o.via] optional world waypoints `[x, y, z][]` for routed multi-segment wires
 * @param {number} [o.cornerRadius] screen-space bend radius at `via` waypoints (default 10)
 * @param {"female-female"|"male-male"|"male-female"|"female-male"} [o.ends] the ends at `from` and `to` (default female-female)
 * @param {number} [o.lift] arch height (world z) at the middle when `via` is omitted; negative hangs down (default 12)
 * @param {string} [o.tone] colour family: red | blue | yellow | green | orange | purple | charcoal | … (default red)
 * @param {"ground"|"overlay"} [o.layer] above the solids by default; "ground" runs below them, e.g. to a pin under a board
 * @param {number[]} [o.steps]
 * @param {string} [o.id]
 * @param {string} [o.attrs]
 */
export function wire(o) {
  const ends = o.ends ?? "female-female";
  if (!WIRE_ENDS.includes(ends)) throw new Error(`Unknown wire ends "${ends}". Use one of: ${WIRE_ENDS.join(", ")}`);
  const hasVia = Array.isArray(o.via) && o.via.length > 0;
  const run = (ctx) => hasVia
    ? routedPath(ctx, [o.from, ...o.via, o.to], o.cornerRadius ?? 10)
    : arch(ctx, o.from, o.to, o.lift ?? 12);
  return {
    layer: o.layer ?? "overlay",
    kind: "wire",
    steps: o.steps,
    track: o.track,
    id: o.id,
    attrs: o.attrs,
    endpoints: [o.from, o.to],
    bounds(ctx) {
      const pts = run(ctx);
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
      return [Math.min(...xs) - 5, Math.min(...ys) - 5, Math.max(...xs) + 5, Math.max(...ys) + 5];
    },
    render(ctx) {
      const pts = run(ctx);
      const length = pts.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
      const k = Math.min(1, (length * 0.45) / (PIN + HOUSING)); // a short wire gets short plugs
      const line = (name, list, stroke, sw) => `<path class="iso-wire-${name}" d="${openPath(list)}" ${ctx.paint({ stroke, sw, cap: "butt", scaling: true })}/>`;
      const end = (path, male) => {
        const at = male ? PIN * k : 0, housing = cut(path, at, at + HOUSING * k);
        const body = line("rim", housing, "ink", 6) + line("plug", housing, "charcoal-top", 4.4);
        return male
          ? line("tip", cut(path, 0, at), "ink", 3.2) + line("pin", cut(path, 0, at), "yellow-top", 1.8) + body
          : body + line("socket", cut(path, 0, 2 * k), "metal-top", 4.4);
      };
      const bare = ends.split("-").map((e) => (e === "male" ? PIN * k : 0));
      const cable = cut(pts, bare[0], length - bare[1]);
      return (
        line("edge", cable, "ink", 4) +
        line("core", cable, `${o.tone ?? "red"}-top`, 2.2) +
        end(pts, bare[0] > 0) +
        end(pts.slice().reverse(), bare[1] > 0)
      );
    },
  };
}

/**
 * An isometric floor zone / boundary mat drawn on the ground layer to group
 * tiers, VPCs, subnets, clusters, or trust boundaries.
 * @param {object} [o]
 * @param {number} [o.x] @param {number} [o.y] back corner on the ground plane
 * @param {number} [o.w] @param {number} [o.d] footprint size
 * @param {string} [o.label] corner label written flat on the mat
 * @param {string} [o.tone] fill colour family: teal | green | blue | yellow | purple | red | orange | stone
 * @param {boolean} [o.dashed] dashed border (default true)
 * @param {number} [o.r] corner radius (default 10)
 * @param {string} [o.id]
 * @param {string} [o.attrs]
 */
export function zone(o = {}) {
  const x = o.x ?? 0, y = o.y ?? 0;
  const w = o.w ?? 96, d = o.d ?? 84;
  const r = o.r ?? 10;
  const tone = o.tone ?? "teal";
  const dashed = o.dashed !== false;
  const label = o.label ?? "";
  return {
    layer: "ground",
    kind: "zone",
    steps: o.steps,
    track: o.track,
    id: o.id,
    attrs: o.attrs,
    bounds(ctx) {
      const pts = [
        ctx.P(x, y, 0),
        ctx.P(x + w, y, 0),
        ctx.P(x + w, y + d, 0),
        ctx.P(x, y + d, 0),
      ];
      const xs = pts.map((p) => p[0]);
      const ys = pts.map((p) => p[1]);
      return [Math.min(...xs) - 4, Math.min(...ys) - 4, Math.max(...xs) + 4, Math.max(...ys) + 4];
    },
    render(ctx) {
      const border = dashed ? { stroke: "ink", sw: 1.25, dash: "5 4", opacity: 0.36 } : { stroke: "ink", sw: 1.25, opacity: 0.36 };
      return onFace(
        ctx,
        "top",
        x,
        y,
        0,
        `<rect class="iso-zone-fill" x="0" y="0" width="${w}" height="${d}" rx="${r}" ${ctx.paint({ fill: `${tone}-top`, opacity: 0.14 })}/>` +
          `<rect class="iso-zone-border" x="0" y="0" width="${w}" height="${d}" rx="${r}" ${ctx.paint(border)}/>` +
          (label
            ? `<text class="iso-zone-label" x="8" y="${d - 7}" font-size="7.8" font-weight="700" letter-spacing="0.08em" ${ctx.paint({ fill: "ink", opacity: 0.68 })}>${esc(label)}</text>`
            : ""),
      );
    },
  };
}

/**
 * A compact circular step / callout badge (e.g. "1", "2", "A") drawn upright on the overlay layer.
 * @param {object} o
 * @param {number[]} o.at world anchor [x, y, z]
 * @param {string|number} [o.text] short label inside the badge (1–3 chars)
 * @param {string} [o.tone] fill token: yellow | teal | green | purple | red | blue | label
 * @param {number[]} [o.offset] screen offset [dx, dy] from the anchor
 * @param {number} [o.r] badge radius in px (default 11)
 * @param {string} [o.id]
 * @param {string} [o.attrs]
 */
export function badge(o) {
  const text = String(o.text ?? "1");
  const r = o.r ?? 11;
  const off = o.offset ?? [0, 0];
  const centre = (ctx) => {
    const p = ctx.P(o.at[0], o.at[1], o.at[2] ?? 0);
    return [p[0] + off[0], p[1] + off[1]];
  };
  const fill = !o.tone || o.tone === "label" ? "label" : `${o.tone}-top`;
  return {
    layer: "overlay",
    kind: "badge",
    steps: o.steps,
    track: o.track,
    bob: o.bob,
    id: o.id,
    attrs: o.attrs,
    bounds(ctx) {
      const [cx, cy] = centre(ctx);
      return [cx - r - 2, cy - r - 2, cx + r + 2, cy + r + 4.5];
    },
    render(ctx) {
      const [cx, cy] = centre(ctx);
      return (
        `<circle cx="${cx}" cy="${cy + 2.5}" r="${r}" ${ctx.paint({ fill: "ink", opacity: 0.9 })}/>` +
        `<circle cx="${cx}" cy="${cy}" r="${r}" ${ctx.paint({ fill, stroke: "ink", sw: 1.6 })}/>` +
        `<text x="${cx}" y="${cy + 4}" font-size="11.5" font-weight="700" text-anchor="middle" ${ctx.paint({ fill: "ink" })}>${esc(text)}</text>`
      );
    },
  };
}
