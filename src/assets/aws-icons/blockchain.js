/**
 * Icon set · Group 26 · Blockchain (1 item with its own icon, COMP-939).
 *
 * The prop redraws the main shape of the official service icon as solids
 * (COMP-939 option A). It draws around c = the centre of the footprint on
 * the ground and keeps inside ±28.
 */

import { roundedBox, onFace, slab, rod, arcPts, arrowPts } from "./parts.js";
import { iconService } from "./define.js";

const group = "blockchain";
const M = "aws-blockchain";

/* ---------- props ---------- */

/** Managed Blockchain: three linked blocks and an arrow out, inside a broken ring. */
function managedBlockchainProp(ctx, c) {
  const cz = 23, R = 21, w = 3.5;
  const band = (a0, a1) => [...arcPts(c.x - 2, cz, R + w / 2, a0, a1, 16), ...arcPts(c.x - 2, cz, R - w / 2, a1, a0, 16)];
  // The ring: its top half behind the chain, its bottom half in front.
  let out = slab(ctx, { y: c.y - 10, t: 3, material: M, pts: band(28, 152) });
  const s = 11, z = cz - s / 2, y = c.y - s / 2;
  const xs = [c.x - 24, c.x - 9, c.x + 6];
  for (let k = 0; k < xs.length; k++) {
    if (k) out += rod(ctx, [xs[k - 1] + s - 1, c.y, cz], [xs[k] + 1, c.y, cz], { material: "paperwhite", w: 3 });
    out += roundedBox(ctx, { x: xs[k], y, z, w: s, d: s, h: s, r: 1.2, material: M });
    out += onFace(ctx, "left", xs[k], y + s, z + s, `<rect x="2.8" y="2.8" width="${s - 5.6}" height="${s - 5.6}" rx="0.8" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.9 })}/>`);
  }
  // The arrow leaving the last block, with two dashes before it.
  out += slab(ctx, { y: c.y - 1.5, t: 3, material: M, pts: arrowPts([c.x + 19, cz], [c.x + 28, cz], 3.2, 9, 6) });
  out += slab(ctx, { y: c.y + 4, t: 3, material: M, pts: band(208, 332) });
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconManagedBlockchain = svc("managed-blockchain", "Amazon Managed Blockchain", "Quản lý hạ tầng blockchain", "Amazon-Managed-Blockchain", managedBlockchainProp, 46);

/** Group 26 in the icon set, catalog order. */
export const ICON_BLOCKCHAIN_SERVICES = Object.freeze([awsIconManagedBlockchain]);
