/**
 * General data, storage, messaging & observability assets:
 * stacked-platter database, object storage vault, in-memory cache,
 * message queue channel, and metrics/logs observability monitor.
 */

import { roundedBox, cylinder, onFace, groundShadow } from "../core/shapes.js";

/**
 * Vendor-neutral stacked-platter Database.
 * @param {object} [o]
 * @param {number} [o.x] @param {number} [o.y] @param {number} [o.z]
 * @param {number} [o.r] platter radius
 * @param {number} [o.tiers] number of stacked platters (2..4)
 * @param {string} [o.material] platter material
 * @param {string} [o.light] active LED colour token
 * @param {string} [o.id]
 * @param {string} [o.attrs]
 */
export function database(o = {}) {
  const x = o.x ?? 0, y = o.y ?? 0, z = o.z ?? 0;
  const r = o.r ?? 21;
  const tiers = Math.max(2, Math.min(4, Math.round(o.tiers ?? 3)));
  const material = o.material ?? "blue";
  const light = o.light ?? "green-top";
  const cx = x + r, cy = y + r;
  const discH = 12, collarH = 3;
  const h = tiers * discH + (tiers - 1) * collarH + 2;
  return {
    kind: "database",
    id: o.id,
    attrs: o.attrs,
    steps: o.steps,
    track: o.track,
    bob: o.bob,
    box: { x, y, z, w: r * 2, d: r * 2, h },
    shadow: z > 0 ? undefined : (ctx) => groundShadow(ctx, { x, y, w: r * 2, d: r * 2, round: true }),
    render(ctx) {
      let out = "";
      let curZ = z;
      const ledZs = [];
      for (let i = 0; i < tiers; i++) {
        out += cylinder(ctx, { cx, cy, z: curZ, r, h: discH, material });
        ledZs.push(curZ + discH / 2);
        curZ += discH;
        if (i < tiers - 1) {
          out += cylinder(ctx, { cx, cy, z: curZ, r: r - 2.5, h: collarH, material: "panel", sw: 1.2 });
          curZ += collarH;
        }
      }

      // Top platter concentric ring + spindle hub.
      const cap =
        `<circle cx="0" cy="0" r="${r - 6}" ${ctx.paint({ stroke: "ink", sw: 1.1, opacity: 0.35 })}/>` +
        `<circle cx="0" cy="0" r="3.4" ${ctx.paint({ fill: "label", stroke: "ink", sw: 1.2 })}/>`;
      out += onFace(ctx, "top", cx, cy, curZ, cap);

      // Active status LEDs on the viewer-facing wall.
      ledZs.forEach((zLed, i) => {
        const [lx, ly] = ctx.P(cx - 5, cy + r * 0.86, zLed);
        out += `<circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="1.9" ${ctx.paint({ fill: i === tiers - 1 ? light : "yellow-top", stroke: "ink", sw: 0.7 })}/>`;
      });
      return out;
    },
  };
}

/**
 * Vendor-neutral Object Storage / File Vault cabinet.
 * @param {object} [o]
 * @param {number} [o.x] @param {number} [o.y] @param {number} [o.z]
 * @param {string} [o.material] cabinet material
 * @param {string} [o.accent] lid & drawer accent material
 * @param {string} [o.id]
 * @param {string} [o.attrs]
 */
export function storage(o = {}) {
  const x = o.x ?? 0, y = o.y ?? 0, z = o.z ?? 0;
  const w = 42, d = 42, h = 36;
  const material = o.material ?? "stone";
  const accent = o.accent ?? "yellow";
  return {
    kind: "storage",
    id: o.id,
    attrs: o.attrs,
    steps: o.steps,
    track: o.track,
    bob: o.bob,
    box: { x, y, z, w, d, h },
    shadow: z > 0 ? undefined : (ctx) => groundShadow(ctx, { x, y, w, d, r: 4 }),
    render(ctx) {
      let out = roundedBox(ctx, { x, y, z, w, d, h: 5, r: 4, material: "panel" });
      out += roundedBox(ctx, { x, y, z: z + 4, w, d, h: 27, r: 4, material });
      out += roundedBox(ctx, { x: x + 2, y: y + 2, z: z + 30, w: w - 4, d: d - 4, h: 6, r: 3.5, material: accent });

      // Front (left) face: 3 slotted storage drawers with pull bars.
      let front = "";
      for (let i = 0; i < 3; i++) {
        const dy = 4 + i * 7.5;
        front += `<rect x="5" y="${dy}" width="${w - 10}" height="5.6" rx="1.4" ${ctx.paint({ fill: `${accent}-left`, stroke: "ink", sw: 0.9 })}/>`;
        front += `<path d="M13 ${dy + 2.8}h12" ${ctx.paint({ stroke: "ink", sw: 1.1, opacity: 0.65 })}/>`;
        front += `<circle cx="${w - 8.5}" cy="${dy + 2.8}" r="1.2" ${ctx.paint({ fill: i === 0 ? "green-top" : "teal-top", stroke: "ink", sw: 0.55 })}/>`;
      }
      out += onFace(ctx, "left", x, y + d, z + 30, front);

      // Right face: subtle ribbed storage vents.
      let side = "";
      for (let i = 0; i < 3; i++) {
        side += `<path d="M9 ${9 + i * 6.5}h${d - 18}" ${ctx.paint({ stroke: "ink", sw: 1, opacity: 0.4 })}/>`;
      }
      out += onFace(ctx, "right", x + w, y + d, z + 30, side);

      // Top face: 2×2 tiled object-block grid.
      let top = "";
      for (const bx of [7, 21]) {
        for (const by of [7, 21]) {
          top += `<rect x="${bx}" y="${by}" width="10" height="10" rx="2" ${ctx.paint({ fill: "label", stroke: "ink", sw: 1.1, opacity: 0.88 })}/>`;
        }
      }
      out += onFace(ctx, "top", x + 2, y + 2, z + 36, top);
      return out;
    },
  };
}

/**
 * In-memory Cache / high-speed RAM store with lightning mark.
 * @param {object} [o]
 * @param {number} [o.x] @param {number} [o.y] @param {number} [o.z]
 * @param {string} [o.material] module material
 * @param {string} [o.accent] lightning accent token
 * @param {string} [o.id]
 * @param {string} [o.attrs]
 */
export function cache(o = {}) {
  const x = o.x ?? 0, y = o.y ?? 0, z = o.z ?? 0;
  const w = 44, d = 28, h = 22;
  const material = o.material ?? "orange";
  const accent = o.accent ?? "yellow-top";
  return {
    kind: "cache",
    id: o.id,
    attrs: o.attrs,
    steps: o.steps,
    track: o.track,
    bob: o.bob,
    box: { x, y, z, w, d, h },
    shadow: z > 0 ? undefined : (ctx) => groundShadow(ctx, { x, y, w, d, r: 4 }),
    render(ctx) {
      let out = roundedBox(ctx, { x, y, z, w, d, h: 5, r: 3, material: "panel" });
      out += roundedBox(ctx, { x: x + 1, y: y + 1, z: z + 5, w: w - 2, d: d - 2, h: h - 5, r: 3.5, material });

      // Front (left) face: 4 memory IC chips + golden connector pins along bottom.
      let front = "";
      for (let i = 0; i < 4; i++) {
        front += `<rect x="${5 + i * 8.5}" y="3.5" width="6" height="8" rx="1" ${ctx.paint({ fill: "panel-left", stroke: "ink", sw: 0.85 })}/>`;
      }
      out += onFace(ctx, "left", x + 1, y + d - 1, z + h, front);

      let pins = "";
      for (let i = 0; i < 8; i++) {
        pins += `<path d="M${6 + i * 4.5} 1v3" ${ctx.paint({ stroke: "yellow-top", sw: 1.25 })}/>`;
      }
      out += onFace(ctx, "left", x, y + d, z + 5, pins);

      // Top face: fast lightning emblem inside circular badge.
      const bolt =
        `<circle cx="${(w - 2) / 2}" cy="${(d - 2) / 2}" r="9" ${ctx.paint({ fill: "label", stroke: "ink", sw: 1.15 })}/>` +
        `<path d="M${(w - 2) / 2 + 1.5} ${(d - 2) / 2 - 5.5}l-5 6h4l-1.5 5 5.5-6.5h-4Z" ${ctx.paint({ fill: accent, stroke: "ink", sw: 1 })}/>`;
      out += onFace(ctx, "top", x + 1, y + 1, z + h, bolt);
      return out;
    },
  };
}

/**
 * Message Queue / Event Broker channel holding ordered messages.
 * @param {object} [o]
 * @param {number} [o.x] @param {number} [o.y] @param {number} [o.z]
 * @param {number} [o.count] number of queued message blocks (1..4)
 * @param {string} [o.material] channel material
 * @param {string} [o.accent] queued message material
 * @param {string} [o.id]
 * @param {string} [o.attrs]
 */
export function queue(o = {}) {
  const x = o.x ?? 0, y = o.y ?? 0, z = o.z ?? 0;
  const w = 52, d = 24, h = 20;
  const count = Math.max(1, Math.min(4, Math.round(o.count ?? 3)));
  const material = o.material ?? "stone";
  const accent = o.accent ?? "purple";
  return {
    kind: "queue",
    id: o.id,
    attrs: o.attrs,
    steps: o.steps,
    track: o.track,
    bob: o.bob,
    box: { x, y, z, w, d, h },
    shadow: z > 0 ? undefined : (ctx) => groundShadow(ctx, { x, y, w, d, r: 3 }),
    render(ctx) {
      let out = "";
      // Channel floor + back guide wall.
      out += roundedBox(ctx, { x, y, z, w, d, h: 4, r: 3, material });
      out += roundedBox(ctx, { x, y, z: z + 4, w, d: 4, h: 12, r: 1.5, material });

      // Queued message blocks sliding from -x to +x (drawn back to front).
      const bw = 9, bd = 12, bh = 13, gap = 3;
      const startX = x + 4;
      for (let i = 0; i < count; i++) {
        const bx = startX + i * (bw + gap);
        const bm = i === count - 1 ? "yellow" : accent;
        out += roundedBox(ctx, { x: bx, y: y + 6, z: z + 4, w: bw, d: bd, h: bh, r: 1.5, material: bm });
      }

      // Low front guide rail with flow chevron.
      out += roundedBox(ctx, { x, y: y + d - 4, z: z + 4, w, d: 4, h: 6, r: 1.5, material });
      out += onFace(ctx, "left", x, y + d, z + 10,
        `<path d="M12 3h24M33 1.2 36.5 3 33 4.8" ${ctx.paint({ stroke: "ink", sw: 1.1, opacity: 0.7 })}/>`);
      return out;
    },
  };
}

/**
 * Observability / Metrics & Logs Dashboard Monitor.
 * @param {object} [o]
 * @param {number} [o.x] @param {number} [o.y] @param {number} [o.z]
 * @param {string} [o.material] bezel material
 * @param {string} [o.accent] chart accent token
 * @param {string} [o.id]
 * @param {string} [o.attrs]
 */
export function monitor(o = {}) {
  const x = o.x ?? 0, y = o.y ?? 0, z = o.z ?? 0;
  const w = 44, d = 18, h = 38;
  const material = o.material ?? "charcoal";
  const accent = o.accent ?? "green-top";
  return {
    kind: "monitor",
    id: o.id,
    attrs: o.attrs,
    steps: o.steps,
    track: o.track,
    bob: o.bob,
    box: { x, y, z, w, d, h },
    shadow: z > 0 ? undefined : (ctx) => groundShadow(ctx, { x: x + 6, y: y + 2, w: w - 12, d: d - 4, r: 3 }),
    render(ctx) {
      let out = "";
      // Pedestal foot + neck + screen chassis.
      out += roundedBox(ctx, { x: x + 11, y: y + 3, z, w: 22, d: 12, h: 3, r: 2, material: "metal" });
      out += roundedBox(ctx, { x: x + 18, y: y + 6, z: z + 3, w: 8, d: 6, h: 6, r: 1.5, material: "metal" });
      out += roundedBox(ctx, { x, y: y + 5, z: z + 9, w, d: 8, h: h - 9, r: 2.5, material });

      // Front (left) screen: dark viewport + bar chart + trend sparkline.
      const sh = h - 15;
      let screen =
        `<rect x="3" y="3" width="${w - 6}" height="${sh}" rx="1.5" ${ctx.paint({ fill: "panel-left", stroke: "ink", sw: 0.9 })}/>` +
        `<circle cx="7" cy="6.2" r="1.1" ${ctx.paint({ fill: "red-top" })}/>` +
        `<circle cx="10.5" cy="6.2" r="1.1" ${ctx.paint({ fill: "yellow-top" })}/>` +
        `<circle cx="14" cy="6.2" r="1.1" ${ctx.paint({ fill: "green-top" })}/>`;
      // Mini bar chart on left side of screen.
      const bars = [6, 10, 7, 13, 9];
      bars.forEach((bh, i) => {
        screen += `<rect x="${6.5 + i * 3.8}" y="${sh - bh + 1}" width="2.4" height="${bh}" rx="0.6" ${ctx.paint({ fill: i === 3 ? accent : "teal-top" })}/>`;
      });
      // Trend line + log lines on right side.
      screen +=
        `<path d="M27 17l3-4 3.5 2 4-5.5" ${ctx.paint({ stroke: accent, sw: 1.35 })}/>` +
        `<path d="M27 20.5h10M27 23h7" ${ctx.paint({ stroke: "paperwhite-top", sw: 1, opacity: 0.6 })}/>`;
      out += onFace(ctx, "left", x, y + 13, z + h, screen);
      return out;
    },
  };
}
