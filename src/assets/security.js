/**
 * General security, identity & artifact assets: cryptographic key,
 * security shield, and document / config / payload sheet.
 */

import { roundedBox, cylinder, onFace, groundShadow } from "../core/shapes.js";
import { polyPath } from "../core/context.js";

/**
 * Cryptographic / API Key lying cleanly on the ground (or floating).
 * @param {object} [o]
 * @param {number} [o.x] @param {number} [o.y] @param {number} [o.z]
 * @param {string} [o.material] key material
 * @param {string} [o.id]
 * @param {string} [o.attrs]
 */
export function key(o = {}) {
  const x = o.x ?? 0, y = o.y ?? 0, z = o.z ?? 0;
  const w = 36, d = 18, h = 10;
  const material = o.material ?? "yellow";
  return {
    kind: "key",
    id: o.id,
    attrs: o.attrs,
    steps: o.steps,
    track: o.track,
    bob: o.bob,
    box: { x, y, z, w, d, h },
    shadow: z > 0 ? undefined : (ctx) => groundShadow(ctx, { x: x + 2, y: y + 2, w: w - 4, d: d - 4, r: 4, grow: 3 }),
    render(ctx) {
      let out = "";
      // Key bow (round head), shaft, and two notched bit teeth (drawn back to front along +x, +y).
      out += cylinder(ctx, { cx: x + 9, cy: y + 9, z, r: 8, h: 6, material });
      out += onFace(ctx, "top", x + 9, y + 9, z + 6,
        `<circle cx="0" cy="0" r="3" ${ctx.paint({ fill: "paper", stroke: "ink", sw: 1.1 })}/>`);
      out += roundedBox(ctx, { x: x + 15, y: y + 6.5, z: z + 1, w: 19, d: 5, h: 4.5, r: 1.5, material });
      out += roundedBox(ctx, { x: x + 24, y: y + 10.5, z: z + 1, w: 3.5, d: 5, h: 4.5, r: 1, material });
      out += roundedBox(ctx, { x: x + 30, y: y + 10.5, z: z + 1, w: 3.5, d: 6, h: 4.5, r: 1, material });
      return out;
    },
  };
}

/**
 * Isometric Protective Security Shield (Auth, Zero Trust, Guard).
 * @param {object} [o]
 * @param {number} [o.x] @param {number} [o.y] @param {number} [o.z]
 * @param {string} [o.material] shield body material
 * @param {string} [o.accent] inner emblem material
 * @param {string} [o.id]
 * @param {string} [o.attrs]
 */
export function shield(o = {}) {
  const x = o.x ?? 0, y = o.y ?? 0, z = o.z ?? 0;
  const w = 30, d = 10, h = 36;
  const material = o.material ?? "green";
  const accent = o.accent ?? "paperwhite";
  return {
    kind: "shield",
    id: o.id,
    attrs: o.attrs,
    steps: o.steps,
    track: o.track,
    bob: o.bob,
    box: { x, y, z, w, d, h },
    shadow: z > 0 ? undefined : (ctx) => groundShadow(ctx, { x: x + 3, y: y + 1, w: w - 6, d: d + 4, r: 3, grow: 3 }),
    render(ctx) {
      // Extruded heraldic crest in the x-z plane (thickness along y from y+2 to y+8).
      const y0 = y + 2, y1 = y + 8;
      const profile = [
        [x + w * 0.5, z + h],       // top center peak
        [x + w - 2, z + h - 5],     // top right shoulder
        [x + w - 3, z + 14],        // right flank
        [x + w * 0.5, z + 2],       // bottom point
        [x + 3, z + 14],            // left flank
        [x + 2, z + h - 5],         // top left shoulder
      ];
      // Visible side extrusion along right-top edge (indices 0->1->2->3).
      const sideRight = [
        [profile[1][0], y0, profile[1][1]],
        [profile[2][0], y0, profile[2][1]],
        [profile[3][0], y0, profile[3][1]],
        [profile[3][0], y1, profile[3][1]],
        [profile[2][0], y1, profile[2][1]],
        [profile[1][0], y1, profile[1][1]],
      ];
      const topRight = [
        [profile[0][0], y0, profile[0][1]],
        [profile[1][0], y0, profile[1][1]],
        [profile[1][0], y1, profile[1][1]],
        [profile[0][0], y1, profile[0][1]],
      ];
      const topLeft = [
        [profile[5][0], y0, profile[5][1]],
        [profile[0][0], y0, profile[0][1]],
        [profile[0][0], y1, profile[0][1]],
        [profile[5][0], y1, profile[5][1]],
      ];
      const front = profile.map(([px, pz]) => ctx.P(px, y1, pz));

      let out =
        `<path d="${polyPath(sideRight.map((p) => ctx.P(...p)))}" ${ctx.paint({ fill: `${material}-right`, stroke: "ink" })}/>` +
        `<path d="${polyPath(topRight.map((p) => ctx.P(...p)))}" ${ctx.paint({ fill: `${material}-top`, stroke: "ink" })}/>` +
        `<path d="${polyPath(topLeft.map((p) => ctx.P(...p)))}" ${ctx.paint({ fill: `${material}-top`, stroke: "ink" })}/>` +
        `<path d="${polyPath(front)}" ${ctx.paint({ fill: `${material}-left`, stroke: "ink" })}/>`;

      // Inner shield emblem + checkmark on the front face.
      const emblem =
        `<path d="M${w / 2} 6L${w - 6.5} 9.5v9c0 5.4-3.6 9-8.5 11.2-4.9-2.2-8.5-5.8-8.5-11.2v-9Z" ${ctx.paint({ fill: `${accent}-top`, stroke: "ink", sw: 1.1 })}/>` +
        `<path d="M${w / 2 - 4} 17.8l3 3.2 5.5-6.2" ${ctx.paint({ stroke: "ink", sw: 1.7 })}/>`;
      out += onFace(ctx, "left", x, y1, z + h, emblem);
      return out;
    },
  };
}

/**
 * Standing isometric File / Document / Config sheet with folded corner.
 * @param {object} [o]
 * @param {number} [o.x] @param {number} [o.y] @param {number} [o.z]
 * @param {string} [o.material] paper material
 * @param {string} [o.accent] header bar material
 * @param {string} [o.id]
 * @param {string} [o.attrs]
 */
export function file(o = {}) {
  const x = o.x ?? 0, y = o.y ?? 0, z = o.z ?? 0;
  const w = 30, d = 9, h = 34;
  const material = o.material ?? "paperwhite";
  const accent = o.accent ?? "blue";
  const sw = w - 2;
  return {
    kind: "file",
    id: o.id,
    attrs: o.attrs,
    steps: o.steps,
    track: o.track,
    bob: o.bob,
    box: { x, y, z, w, d, h },
    shadow: z > 0 ? undefined : (ctx) => groundShadow(ctx, { x, y, w, d: d + 3, r: 2 }),
    render(ctx) {
      // Back sheet slightly offset for subtle stack depth + main front sheet (all strictly inside box).
      let out = roundedBox(ctx, { x, y, z: z + 1, w: sw, d: 3, h: h - 1, r: 1.5, material: "stone" });
      out += roundedBox(ctx, { x: x + 2, y: y + 4, z, w: sw, d: 5, h: h - 1, r: 1.5, material });

      // Front (left) face: colored header band, folded dog-ear corner, and text rows.
      const face =
        `<path d="M${sw - 7} 1v6h6" ${ctx.paint({ fill: "stone-top", stroke: "ink", sw: 0.9 })}/>` +
        `<rect x="3.5" y="4" width="14" height="4.5" rx="1.2" ${ctx.paint({ fill: `${accent}-top`, stroke: "ink", sw: 0.8 })}/>` +
        `<path d="M3.5 13h${sw - 7}M3.5 17h${sw - 10}M3.5 21h${sw - 7}M3.5 25h${sw - 13}M3.5 29h${sw - 9}" ${ctx.paint({ stroke: "ink", sw: 1.2, opacity: 0.55 })}/>`;
      out += onFace(ctx, "left", x + 2, y + d, z + h - 1, face);
      return out;
    },
  };
}
