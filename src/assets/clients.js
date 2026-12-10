/**
 * General client & endpoint assets: developer laptop, web browser window,
 * smartphone mobile client, and CLI terminal.
 */

import { roundedBox, onFace, groundShadow } from "../core/shapes.js";

/**
 * Isometric open Laptop (developer workstation / desktop client).
 * @param {object} [o]
 * @param {number} [o.x] @param {number} [o.y] @param {number} [o.z]
 * @param {string} [o.material] aluminium shell material
 * @param {string} [o.accent] screen highlight material
 * @param {string} [o.id]
 * @param {string} [o.attrs]
 */
export function laptop(o = {}) {
  const x = o.x ?? 0, y = o.y ?? 0, z = o.z ?? 0;
  const w = 40, d = 32, h = 28;
  const material = o.material ?? "metal";
  const accent = o.accent ?? "blue";
  return {
    kind: "laptop",
    id: o.id,
    attrs: o.attrs,
    steps: o.steps,
    track: o.track,
    bob: o.bob,
    box: { x, y, z, w, d, h },
    shadow: z > 0 ? undefined : (ctx) => groundShadow(ctx, { x, y, w, d, r: 3 }),
    render(ctx) {
      let out = "";
      // Keyboard deck base.
      out += roundedBox(ctx, { x, y, z, w, d, h: 4, r: 3, material });
      // Upright display lid along the back (y) edge.
      out += roundedBox(ctx, { x, y, z: z + 4, w, d: 4, h: h - 4, r: 2, material });

      // Top face of deck: recessed keyboard + trackpad.
      let deck =
        `<rect x="4" y="7" width="${w - 8}" height="13" rx="1.5" ${ctx.paint({ fill: "panel-top", stroke: "ink", sw: 0.8 })}/>` +
        `<rect x="${w / 2 - 6}" y="22.5" width="12" height="6.5" rx="1.2" ${ctx.paint({ fill: `${material}-left`, stroke: "ink", sw: 0.75 })}/>`;
      for (let r = 0; r < 3; r++) {
        deck += `<path d="M6.5 ${10.2 + r * 3.3}h${w - 13}" ${ctx.paint({ stroke: "paperwhite-top", sw: 1, dash: "3 2", opacity: 0.65 })}/>`;
      }
      out += onFace(ctx, "top", x, y, z + 4, deck);

      // Front (left) face of screen lid: bezel + colorful UI/code preview.
      const sh = h - 9;
      const screen =
        `<rect x="3" y="2.5" width="${w - 6}" height="${sh}" rx="1.2" ${ctx.paint({ fill: "panel-left", stroke: "ink", sw: 0.85 })}/>` +
        `<rect x="5" y="4.5" width="${w - 10}" height="3.2" rx="0.8" ${ctx.paint({ fill: `${accent}-top` })}/>` +
        `<path d="M6 11h12M6 14.5h18M6 18h10" ${ctx.paint({ stroke: "teal-top", sw: 1.25 })}/>` +
        `<rect x="26" y="10" width="8.5" height="9" rx="1" ${ctx.paint({ fill: "yellow-top", opacity: 0.85 })}/>`;
      out += onFace(ctx, "left", x, y + 4, z + h, screen);
      return out;
    },
  };
}

/**
 * Standing isometric Web Browser window (web frontend / SPA / portal).
 * @param {object} [o]
 * @param {number} [o.x] @param {number} [o.y] @param {number} [o.z]
 * @param {string} [o.material] window surface material
 * @param {string} [o.accent] top titlebar material
 * @param {string} [o.id]
 * @param {string} [o.attrs]
 */
export function browser(o = {}) {
  const x = o.x ?? 0, y = o.y ?? 0, z = o.z ?? 0;
  const w = 44, d = 8, h = 34;
  const material = o.material ?? "paperwhite";
  const accent = o.accent ?? "teal";
  return {
    kind: "browser",
    id: o.id,
    attrs: o.attrs,
    steps: o.steps,
    track: o.track,
    bob: o.bob,
    box: { x, y, z, w, d, h },
    shadow: z > 0 ? undefined : (ctx) => groundShadow(ctx, { x, y, w, d: d + 4, r: 2 }),
    render(ctx) {
      let out = roundedBox(ctx, { x, y, z, w, d, h, r: 2.5, material });

      // Front (left) face: header bar + traffic-light dots + URL bar + layout blocks.
      const face =
        `<rect x="1.2" y="1.2" width="${w - 2.4}" height="7.5" rx="1.4" ${ctx.paint({ fill: `${accent}-top`, stroke: "ink", sw: 0.9 })}/>` +
        `<circle cx="5" cy="5" r="1.2" ${ctx.paint({ fill: "red-top", stroke: "ink", sw: 0.55 })}/>` +
        `<circle cx="8.8" cy="5" r="1.2" ${ctx.paint({ fill: "yellow-top", stroke: "ink", sw: 0.55 })}/>` +
        `<circle cx="12.6" cy="5" r="1.2" ${ctx.paint({ fill: "green-top", stroke: "ink", sw: 0.55 })}/>` +
        `<rect x="16.5" y="3.2" width="22" height="3.5" rx="1.6" ${ctx.paint({ fill: "label", stroke: "ink", sw: 0.7 })}/>` +
        `<rect x="4" y="11.5" width="${w - 8}" height="8" rx="1.5" ${ctx.paint({ fill: "blue-top", stroke: "ink", sw: 0.85 })}/>` +
        `<rect x="4" y="22" width="16.5" height="8.5" rx="1.5" ${ctx.paint({ fill: "stone-top", stroke: "ink", sw: 0.8 })}/>` +
        `<rect x="23.5" y="22" width="16.5" height="8.5" rx="1.5" ${ctx.paint({ fill: "yellow-top", stroke: "ink", sw: 0.8 })}/>`;
      out += onFace(ctx, "left", x, y + d, z + h, face);
      return out;
    },
  };
}

/**
 * Upright isometric Smartphone (iOS / Android mobile client).
 * @param {object} [o]
 * @param {number} [o.x] @param {number} [o.y] @param {number} [o.z]
 * @param {string} [o.material] phone chassis material
 * @param {string} [o.accent] hero app tile material
 * @param {string} [o.id]
 * @param {string} [o.attrs]
 */
export function mobile(o = {}) {
  const x = o.x ?? 0, y = o.y ?? 0, z = o.z ?? 0;
  const w = 22, d = 7, h = 38;
  const material = o.material ?? "charcoal";
  const accent = o.accent ?? "blue";
  return {
    kind: "mobile",
    id: o.id,
    attrs: o.attrs,
    steps: o.steps,
    track: o.track,
    bob: o.bob,
    box: { x, y, z, w, d, h },
    shadow: z > 0 ? undefined : (ctx) => groundShadow(ctx, { x, y, w, d: d + 4, r: 2 }),
    render(ctx) {
      let out = roundedBox(ctx, { x, y, z, w, d, h, r: 2.5, material });

      // Front (left) face: bright screen + speaker pill + app cards + home indicator.
      const face =
        `<rect x="2.2" y="2.5" width="${w - 4.4}" height="${h - 5}" rx="1.8" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.85 })}/>` +
        `<rect x="${w / 2 - 3}" y="4.2" width="6" height="1.4" rx="0.7" ${ctx.paint({ fill: "ink" })}/>` +
        `<rect x="4.5" y="8" width="${w - 9}" height="9" rx="1.4" ${ctx.paint({ fill: `${accent}-top`, stroke: "ink", sw: 0.75 })}/>` +
        `<rect x="4.5" y="19.5" width="5.5" height="5.5" rx="1.2" ${ctx.paint({ fill: "teal-top", stroke: "ink", sw: 0.7 })}/>` +
        `<rect x="12" y="19.5" width="5.5" height="5.5" rx="1.2" ${ctx.paint({ fill: "yellow-top", stroke: "ink", sw: 0.7 })}/>` +
        `<rect x="4.5" y="27" width="${w - 9}" height="4" rx="1" ${ctx.paint({ fill: "green-top", stroke: "ink", sw: 0.7 })}/>` +
        `<path d="M${w / 2 - 3.5} ${h - 4.3}h7" ${ctx.paint({ stroke: "ink", sw: 1.2, opacity: 0.7 })}/>`;
      out += onFace(ctx, "left", x, y + d, z + h, face);
      return out;
    },
  };
}

/**
 * Standing CLI / Console Terminal window (DevOps, scripts, CI/CD).
 * @param {object} [o]
 * @param {number} [o.x] @param {number} [o.y] @param {number} [o.z]
 * @param {string} [o.material] chassis material
 * @param {string} [o.accent] prompt colour token
 * @param {string} [o.id]
 * @param {string} [o.attrs]
 */
export function terminal(o = {}) {
  const x = o.x ?? 0, y = o.y ?? 0, z = o.z ?? 0;
  const w = 44, d = 9, h = 32;
  const material = o.material ?? "charcoal";
  const accent = o.accent ?? "green-top";
  return {
    kind: "terminal",
    id: o.id,
    attrs: o.attrs,
    steps: o.steps,
    track: o.track,
    bob: o.bob,
    box: { x, y, z, w, d, h },
    shadow: z > 0 ? undefined : (ctx) => groundShadow(ctx, { x, y, w, d: d + 4, r: 2 }),
    render(ctx) {
      let out = roundedBox(ctx, { x, y, z, w, d, h, r: 2.5, material });

      // Front (left) face: header strip + `>_` prompt + command output bars.
      const face =
        `<rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="1.6" ${ctx.paint({ fill: "panel-left", stroke: "ink", sw: 0.9 })}/>` +
        `<path d="M2 8h${w - 4}" ${ctx.paint({ stroke: "ink", sw: 0.85, opacity: 0.7 })}/>` +
        `<circle cx="5.5" cy="5" r="1.1" ${ctx.paint({ fill: "red-top" })}/>` +
        `<circle cx="9" cy="5" r="1.1" ${ctx.paint({ fill: "yellow-top" })}/>` +
        `<circle cx="12.5" cy="5" r="1.1" ${ctx.paint({ fill: "green-top" })}/>` +
        `<path d="M6.5 13 10.5 16 6.5 19M13 19h5.5" ${ctx.paint({ stroke: accent, sw: 1.6 })}/>` +
        `<path d="M6.5 23.5h15" ${ctx.paint({ stroke: "teal-top", sw: 1.3 })}/>` +
        `<path d="M24 23.5h9" ${ctx.paint({ stroke: "yellow-top", sw: 1.3 })}/>` +
        `<path d="M6.5 26.8h22" ${ctx.paint({ stroke: "paperwhite-top", sw: 1.1, opacity: 0.55 })}/>`;
      out += onFace(ctx, "left", x, y + d, z + h, face);
      return out;
    },
  };
}
