/**
 * Group 26 · Blockchain (4 items).
 *
 * Built after the Compute template (`compute.js`):
 *   1. one `service()` per catalog item, each with its own prop drawing
 *   2. the group list `BLOCKCHAIN_SERVICES`, in catalog order
 * Motifs: a cube in the group colour with a white record on its front is a
 * block; a metal link between two cubes makes them a chain; cubes joined by
 * rods are the peers of a blockchain network.
 * Props draw around c = the centre of the footprint; keep them inside ±28.
 */

import { polyPath } from "../../core/context.js";
import { roundedBox, onFace } from "../../core/shapes.js";
import { service } from "./service.js";
import { server, slab } from "./props.js";

const group = "blockchain";
const DEG = Math.PI / 180;
const f2 = (n) => n.toFixed(2);
/** The group colour: the blocks. */
const BC = "aws-blockchain";

/* ---------- shared pieces ---------- */

/** Points of an arc in a plane, angles in degrees. */
function ring(cx, cy, r, a0, a1, n = 16) {
  const out = [];
  for (let k = 0; k <= n; k++) {
    const a = (a0 + ((a1 - a0) * k) / n) * DEG;
    out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return out;
}

/** A path through world points, drawn in screen space. */
function path3(ctx, pts, { color = "ink", sw = 1.4 } = {}) {
  const d = pts.map((p) => ctx.P(...p).map(f2).join(" ")).join("L");
  return `<path d="M${d}" ${ctx.paint({ stroke: color, sw })}/>`;
}

/** A rod or cable through world points: dark outline, coloured core. */
const cable = (ctx, pts, core = "metal-top", w = 2) => path3(ctx, pts, { sw: w + 1.8 }) + path3(ctx, pts, { color: core, sw: w });

/** Points of a cubic curve from a to d. */
const cubic = (a, b, c, d, n = 24) => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n, s = 1 - t;
  return a.map((v, k) => s ** 3 * v + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t ** 3 * d[k]);
});

/** A rectangle, a circle and a line on a face. */
const box2 = (ctx, u, v, w, h, fill, { rx = 0.6, sw = 0.6 } = {}) =>
  `<rect x="${f2(u)}" y="${f2(v)}" width="${f2(w)}" height="${f2(h)}" rx="${rx}" ${ctx.paint({ fill, stroke: "ink", sw })}/>`;
const dot = (ctx, u, v, r, fill, sw = 0.6) =>
  `<circle cx="${f2(u)}" cy="${f2(v)}" r="${f2(r)}" ${ctx.paint({ fill, stroke: "ink", sw })}/>`;
const line2 = (ctx, d, color = "ink", sw = 0.8) => `<path d="${d}" ${ctx.paint({ stroke: color, sw })}/>`;

/** A block: a cube of side s, the record it keeps shown on its front. */
function block(ctx, { x, y, z, s, record = true }) {
  let out = roundedBox(ctx, { x, y, z, w: s, d: s, h: s, r: 1.6, material: BC });
  if (record) {
    const m = s * 0.2, w = s - 2 * m;
    out += onFace(ctx, "left", x, y + s, z + s, box2(ctx, m, m, w, w, "paperwhite-top", { rx: 0.8, sw: 0.8 }) +
      line2(ctx, `M${f2(m + w * 0.2)} ${f2(m + w * 0.34)}h${f2(w * 0.6)}M${f2(m + w * 0.2)} ${f2(m + w * 0.68)}h${f2(w * 0.36)}`, "ink", 1));
  }
  return out;
}

/** An oval metal chain link in front of two blocks: x0–x1 wide, zc the height of its centre, y the front of the blocks. */
function link(ctx, { x0, x1, y, zc, h = 7 }) {
  const oval = (dy, color, sw) => onFace(ctx, "left", x0, y + dy, zc + h / 2,
    `<rect width="${f2(x1 - x0)}" height="${h}" rx="${h / 2}" ${ctx.paint({ stroke: color, sw })}/>`);
  return oval(0.4, "ink", 3.2) + oval(0.4, "metal-right", 1.6) + oval(1, "metal-right", 1.6) + oval(1.6, "ink", 3.2) + oval(1.6, "metal-top", 1.6);
}

/** n blocks of side s in a row along x, joined by links. */
function chain(ctx, { x, y, z, s, gap, n = 3 }) {
  let out = "";
  for (let k = 0; k < n; k++) out += block(ctx, { x: x + k * (s + gap), y, z, s });
  for (let k = 1; k < n; k++) out += link(ctx, { x0: x + k * (s + gap) - gap - 2.4, x1: x + k * (s + gap) + 2.4, y: y + s, zc: z + s / 2 });
  return out;
}

/** A gear standing in the x–z plane on a small foot, centred on ox. */
function gear(ctx, { ox, y, z, r, t = 3.2, teeth = 8, material = "yellow" }) {
  const oz = z + 2.4 + r, pts = [];
  for (let i = 0; i < teeth * 4; i++) {
    const a = ((i + 0.5) * 360 / (teeth * 4)) * DEG, R = i % 4 < 2 ? r : r * 0.76;
    pts.push([ox + R * Math.cos(a), oz + R * Math.sin(a)]);
  }
  return roundedBox(ctx, { x: ox - r * 0.7, y: y - 2, z, w: r * 1.4, d: t + 4, h: 3.6, r: 1.4, material: "charcoal" }) +
    slab(ctx, { y, t, material, pts }) +
    onFace(ctx, "left", ox, y + t, oz, dot(ctx, 0, 0, r * 0.32, "charcoal-left", 0.9));
}

/* ---------- props ---------- */

function managedBlockchainProp(ctx, c) {
  // A server carries the chain on its top, a gear stands beside it: AWS runs the machines under the blockchain.
  const x = c.x - 28, y = c.y - 24, z = c.z, W = 56, D = 22, H = 17;
  return server(ctx, { x, y, z, w: W, d: D, h: H, bays: 1 }) +
    chain(ctx, { x: x + 2, y: y + 4, z: z + H, s: 13, gap: 6.5 }) +
    gear(ctx, { ox: c.x + 13, y: c.y + 9, z, r: 11 });
}

function managedBlockchainAccessProp(ctx, c) {
  // Peers of a public network joined by rods; the nearest one has a socket, and a plug is about to enter it.
  const z = c.z, S = 19, s = 11, bx = c.x - 5, by = c.y - 5;
  const mid = [bx + S / 2, by + S / 2, z + S / 2];
  // Centres of the three far peers: behind left, behind right, above.
  const a = [c.x - 22, mid[1], mid[2] + 9], b = [mid[0], c.y - 22, mid[2] + 9], t = [mid[0], mid[1], z + S + 20];
  const peer = (p) => block(ctx, { x: p[0] - s / 2, y: p[1] - s / 2, z: p[2] - s / 2, s });
  let out = cable(ctx, [a, b]) + cable(ctx, [a, t]) + cable(ctx, [b, t]) + cable(ctx, [a, mid]) + cable(ctx, [b, mid]);
  out += peer(a) + peer(b) + block(ctx, { x: bx, y: by, z, s: S, record: false });
  out += cable(ctx, [[t[0], t[1], z + S], t]) + peer(t);
  // The socket on the front of the near peer.
  const fy = by + S;
  out += onFace(ctx, "left", bx, fy, z + S, box2(ctx, 3, 3, S - 6, S - 6, "paperwhite-top", { rx: 3, sw: 1 }) +
    box2(ctx, S / 2 - 3.4, S / 2 - 3, 2.2, 6, "charcoal-left", { rx: 0.8 }) + box2(ctx, S / 2 + 1.2, S / 2 - 3, 2.2, 6, "charcoal-left", { rx: 0.8 }));
  // The app on the left, its cable and the plug: prongs toward the socket.
  const py = fy + 7, px = mid[0], pz = mid[2], wx = c.x - 28, wy = c.y + 19, w = 17, h = 15;
  for (const u of [-2.3, 2.3]) out += cable(ctx, [[px + u, py - 4.5, pz], [px + u, py, pz]], "metal-top", 1.6);
  out += roundedBox(ctx, { x: px - 5, y: py, z: pz - 4, w: 10, d: 7, h: 8, r: 2, material: "charcoal" });
  out += cable(ctx, cubic([wx + w, wy + 1.5, z + 5], [wx + w + 6, wy + 11, z], [px, py + 21, pz - 5], [px, py + 7, pz]), "charcoal-top", 2.2);
  out += roundedBox(ctx, { x: wx + 3, y: wy - 2, z, w: w - 6, d: 7, h: 2, r: 1, material: "charcoal" });
  out += roundedBox(ctx, { x: wx, y: wy, z: z + 2, w, d: 3, h, r: 1, material: "charcoal" });
  return out + onFace(ctx, "left", wx, wy + 3, z + 2 + h, box2(ctx, 1.4, 1.4, w - 2.8, h - 2.8, "blue-top", { rx: 0.8, sw: 0.8 }) +
    line2(ctx, "M6.4 5L3.8 7.5L6.4 10M10.6 5L13.2 7.5L10.6 10M9.4 4.4L7.6 10.6", "ink", 1.2));
}

function managedBlockchainQueryProp(ctx, c) {
  // A magnifying glass reads the first block of a chain: rows of transactions, the one asked for is marked.
  const z = c.z, s = 15, r = 14, ox = c.x - 9, y = c.y + 8, oz = z + 24;
  let out = chain(ctx, { x: c.x - 28, y: c.y - 18, z, s, gap: 5.5 });
  const k = r * Math.SQRT1_2, L = 12;
  out += cable(ctx, [[ox + k, y + 1.4, oz - k], [ox + k + L, y + 1.4, oz - k - L]], "charcoal-top", 5.6);
  out += slab(ctx, { y, t: 2.8, material: "metal", pts: ring(ox, oz, r, 0, 360, 40).slice(0, -1), smooth: true });
  // Its back edge, as strong as the other outlines.
  out += path3(ctx, [[ox - k, y + 2.8, oz + k], ...ring(ox, oz, r, 135, -45, 24).map(([u, v]) => [u, y, v]), [ox + k, y + 2.8, oz - k]]);
  // Through the lens: two accounts and an amount between them, row by row.
  let f = dot(ctx, 0, 0, r * 0.8, "paperwhite-top", 1);
  [[-5.6, 5.4], [0, 8.6], [5.6, 5.4]].forEach(([v, w], i) => {
    if (i === 1) f += box2(ctx, -w - 1.6, v - 2.4, 2 * w + 3.2, 4.8, "yellow-top", { rx: 1.2, sw: 0.8 });
    f += line2(ctx, `M${-w + 3.4} ${v}H${w - 3.6}M${w - 5.4} ${v - 1.5}L${w - 3.6} ${v}L${w - 5.4} ${v + 1.5}`, "ink", 1);
    f += dot(ctx, -w + 0.8, v, 1.6, `${BC}-top`, 0.8) + dot(ctx, w - 0.8, v, 1.6, "blue-top", 0.8);
  });
  return out + onFace(ctx, "left", ox, y + 2.8, oz, f);
}

function blockchainTemplatesProp(ctx, c) {
  // A stencil with the outline of a chain cut out of it, and the chain made from it in front.
  const z = c.z, x = c.x - 28, y = c.y - 20, W = 56, H = 27, t = 3, Z = z + 3, s = 13, gap = 6;
  const x0 = (W - 3 * s - 2 * gap) / 2;
  let out = "";
  for (const u of [6, W - 14]) out += roundedBox(ctx, { x: x + u, y: y - 3, z, w: 8, d: t + 6, h: 3, r: 1.2, material: "charcoal" });
  out += roundedBox(ctx, { x, y, z: Z, w: W, d: t, h: H, r: 1.2, material: "yellow" });
  // The cut-out as one outline: three squares joined by two bars.
  const v0 = (H - s) / 2, v1 = v0 + s, b0 = H / 2 - 2, b1 = H / 2 + 2;
  const up = [], down = [];
  for (let k = 0; k < 3; k++) {
    const u = x0 + k * (s + gap);
    up.push([u, b0], [u, v0], [u + s, v0], [u + s, b0]);
    down.unshift([u + s, b1], [u + s, v1], [u, v1], [u, b1]);
  }
  const cut = polyPath([...up.slice(1, -1), ...down.slice(1, -1)]);
  let f = `<path d="${cut}" ${ctx.paint({ fill: "charcoal-left", stroke: "ink", sw: 1 })}/>`;
  for (const u of [3, W - 3]) f += dot(ctx, u, 3, 1, "charcoal-left");
  out += onFace(ctx, "left", x, y + t, Z + H, f);
  return out + chain(ctx, { x: x + x0, y: c.y + 4, z, s, gap });
}

/* ---------- services ---------- */

const svc = (id, name, desc, prop, propH) => service({ id, group, name, desc, prop, propH });

export const awsManagedBlockchain = svc("managed-blockchain", "Amazon Managed Blockchain", "Quản lý hạ tầng blockchain", managedBlockchainProp, 30);
export const awsManagedBlockchainAccess = svc("managed-blockchain-access", "Amazon Managed Blockchain Access", "Truy cập mạng blockchain", managedBlockchainAccessProp, 48);
export const awsManagedBlockchainQuery = svc("managed-blockchain-query", "Amazon Managed Blockchain Query", "Truy vấn dữ liệu blockchain", managedBlockchainQueryProp, 40);
export const awsBlockchainTemplates = svc("templates", "AWS Blockchain Templates", "Mẫu triển khai blockchain", blockchainTemplatesProp, 30);

/** The 4 Blockchain items, in catalog order. */
export const BLOCKCHAIN_SERVICES = Object.freeze([awsManagedBlockchain, awsManagedBlockchainAccess, awsManagedBlockchainQuery, awsBlockchainTemplates]);
