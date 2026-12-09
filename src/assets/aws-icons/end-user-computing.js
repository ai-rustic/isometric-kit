/**
 * Icon set · Group 22 · End User Computing – Máy tính và ứng dụng từ xa (2
 * items with their own icon, COMP-939).
 *
 * Each prop redraws the main shape of the official service icon as solids
 * (COMP-939 option A). Props draw around c = the centre of the footprint on
 * the ground; keep them inside ±28.
 */

import { roundedBox, onFace } from "./parts.js";
import { iconService } from "./define.js";

const group = "end-user-computing";
const M = "aws-end-user-computing";

/* ---------- shared pieces ---------- */

/** A thick line through world points: ink rim, body, a thin highlight. */
function wire(ctx, pts, w, material) {
  const d = "M" + pts.map((p) => ctx.P(...p).map((v) => v.toFixed(2)).join(" ")).join("L");
  return `<path d="${d}" ${ctx.paint({ stroke: "ink", sw: w + 2.4 })}/>` +
    `<path d="${d}" ${ctx.paint({ stroke: `${material}-left`, sw: w })}/>` +
    `<path d="${d}" ${ctx.paint({ stroke: `${material}-top`, sw: w * 0.35 })}/>`;
}

/* ---------- props ---------- */

/** WorkSpaces: a large cube with dashed hidden edges, a narrow block standing beside it. */
function workSpacesProp(ctx, c) {
  // The narrow block standing to the left of the cube, as tall as the cube.
  let out = roundedBox(ctx, { x: c.x - 27, y: c.y - 6, z: 0, w: 8, d: 18, h: 30, r: 1.2, material: "paperwhite" });
  const s = 32, x = c.x - 12, y = c.y - 14;
  out += roundedBox(ctx, { x, y, z: 0, w: s, d: s, h: s, r: 2, material: M });
  // The hidden edges of the icon, as dashes across the two visible sides.
  const dash = (d) => `<path d="${d}" ${ctx.paint({ stroke: "paperwhite-top", sw: 2, dash: "3 3" })}/>`;
  out += onFace(ctx, "left", x, y + s, s, dash(`M4 ${s - 9}H${s - 4}`));
  out += onFace(ctx, "right", x + s, y + s, s, dash(`M${s - 9} 4V${s - 4}`));
  return out;
}

/** DCV: an upright ring open at the upper right, crossed by a tilted orbit. */
function dcvProp(ctx, c) {
  const cz = 28, R = 25;
  // The upright ring, open between 15° and 60°.
  const ring = [];
  for (let k = 0; k <= 40; k++) {
    const a = ((60 + (315 * k) / 40) * Math.PI) / 180;
    // On the plane facing the viewer, narrowed so the ring shows as the tall C of the icon.
    const u = R * 0.72 * Math.cos(a) * Math.sqrt(2 / 3);
    ring.push([c.x + u * Math.SQRT1_2, c.y - u * Math.SQRT1_2, cz + R * Math.sin(a)]);
  }
  // The orbit: long axis across the screen rising to the right, short axis
  // toward the viewer, open at its left end.
  const a1 = 28, a2 = 11, orbit = (t0, t1) => {
    const pts = [];
    for (let k = 0; k <= 24; k++) {
      const t = ((t0 + ((t1 - t0) * k) / 24) * Math.PI) / 180;
      const e = a1 * Math.cos(t), f = a2 * Math.sin(t);
      pts.push([c.x + e * 0.707 + f * 0.707, c.y - e * 0.707 + f * 0.707, cz + e * 0.3]);
    }
    return pts;
  };
  // Back half of the orbit (away from the viewer), the ring, then the front half.
  return wire(ctx, orbit(195, 360), 6, "paperwhite") + wire(ctx, ring, 9, M) + wire(ctx, orbit(0, 165), 6, "paperwhite");
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconWorkSpaces = svc("workspaces", "Amazon WorkSpaces", "Máy tính ảo trên cloud", "Amazon-WorkSpaces", workSpacesProp, 32);
export const awsIconDcv = svc("dcv", "Amazon DCV", "Remote desktop hiệu năng cao", "Amazon-DCV", dcvProp, 55);

/** Group 22 in the icon set, catalog order. */
export const ICON_END_USER_COMPUTING_SERVICES = Object.freeze([awsIconWorkSpaces, awsIconDcv]);
