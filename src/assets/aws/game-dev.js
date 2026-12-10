/**
 * Group 25 · Game Development – Phát triển trò chơi (4 items).
 *
 * Built after the Compute template (`compute.js`):
 *   1. one `service()` per catalog item, each with its own prop drawing
 *   2. the group list `GAME_DEV_SERVICES`, in catalog order
 * Motifs: a game controller lying on the ground is the player; a server in
 * the group colour is a game server; a small world of blocks is the game it
 * runs; a white cloud is the AWS cloud; pawns in blue and red are players of
 * two teams; gold coins with a "$" are money.
 * Props draw around c = the centre of the footprint; keep them inside ±28.
 */

import { polyPath } from "../../core/context.js";
import { roundedBox, cylinder, onFace, sphere, polyhedron, boxFaces } from "../../core/shapes.js";
import { service } from "./service.js";
import { server, slab, ghostBox } from "./props.js";

const group = "game-dev";
const DEG = Math.PI / 180;
const f2 = (n) => n.toFixed(2);
/** The group colour: game servers, the controller's buttons, the arena. */
const GD = "aws-game-dev";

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
function path3(ctx, pts, { color = "ink", sw = 1.4, dash } = {}) {
  const d = pts.map((p) => ctx.P(...p).map(f2).join(" ")).join("L");
  return `<path d="M${d}" ${ctx.paint({ stroke: color, sw, dash })}/>`;
}

/** A cable through world points: dark outline, coloured core. */
const cable = (ctx, pts, core = "charcoal-top", w = 1.4) => path3(ctx, pts, { sw: w + 1.8 }) + path3(ctx, pts, { color: core, sw: w });

/** Points of a quadratic curve a → b, bent toward m. */
const curve = (a, m, b, n = 16) => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n, s = 1 - t;
  return a.map((v, k) => s * s * v + 2 * s * t * m[k] + t * t * b[k]);
});

/** A rectangle on a face. */
const box2 = (ctx, u, v, w, h, fill, { rx = 0.6, sw = 0.5 } = {}) =>
  `<rect x="${f2(u)}" y="${f2(v)}" width="${f2(w)}" height="${f2(h)}" rx="${rx}" ${ctx.paint({ fill, stroke: "ink", sw })}/>`;

/** A circle on a face. */
const dot = (ctx, u, v, r, fill, sw = 0.5) =>
  `<circle cx="${f2(u)}" cy="${f2(v)}" r="${f2(r)}" ${ctx.paint({ fill, stroke: "ink", sw })}/>`;

/** A stroked or filled path on a face. */
const line2 = (ctx, d, color = "ink", sw = 0.8) => `<path d="${d}" ${ctx.paint({ stroke: color, sw })}/>`;
const fill2 = (ctx, d, fill, sw = 0.6) => `<path d="${d}" ${ctx.paint({ fill, stroke: "ink", sw })}/>`;

/** A flat outline lying on the ground ([x, y] pairs), `t` thick. */
function plate(ctx, { pts, z, t, material }) {
  let area = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    area += a[0] * b[1] - b[0] * a[1];
  }
  const sign = Math.sign(area) || 1, n = pts.length;
  const normal = (i) => { const a = pts[i % n], b = pts[(i + 1) % n]; return [sign * (b[1] - a[1]), -sign * (b[0] - a[0])]; };
  const seen = (i) => { const [nx, ny] = normal(i); return nx + ny > 1e-9; };
  const walls = pts.map((a, i) => ({ i, a, b: pts[(i + 1) % n] })).filter((w) => seen(w.i))
    .sort((p, q) => p.a[0] + p.a[1] + p.b[0] + p.b[1] - q.a[0] - q.a[1] - q.b[0] - q.b[1]);
  let out = "";
  for (const { i, a, b } of walls) {
    const [nx, ny] = normal(i), fill = `${material}-${ny >= nx ? "left" : "right"}`;
    out += `<path d="${polyPath([ctx.P(...a, z), ctx.P(...b, z), ctx.P(...b, z + t), ctx.P(...a, z + t)])}" ${ctx.paint({ fill, stroke: fill, sw: 0.6 })}/>`;
    // The bottom edge, and an upright where the wall turns away from the viewer.
    const edge = [[...a, z], [...b, z]];
    if (!seen(i + n - 1)) edge.unshift([...a, z + t]);
    if (!seen(i + 1)) edge.push([...b, z + t]);
    out += path3(ctx, edge);
  }
  return out + `<path d="${polyPath(pts.map((p) => ctx.P(p[0], p[1], z + t)))}" ${ctx.paint({ fill: `${material}-top`, stroke: "ink" })}/>`;
}

/**
 * A game controller lying on the ground, its grips toward the viewer's left.
 * (cx, cy) is its centre, 30·s wide and 20·s deep.
 */
function controller(ctx, { cx, cy, z, s = 1, material = "paperwhite" }) {
  const t = 4.4 * s;
  const pts = [
    ...ring(-9, -4, 5.4, 180, 270, 6), ...ring(9, -4, 5.4, 270, 360, 6),
    ...ring(10.4, 5.6, 4.6, 0, 150, 9), [4, 3.4], [-4, 3.4], ...ring(-10.4, 5.6, 4.6, 30, 180, 9),
  ].map(([x, y]) => [cx + x * s, cy + y * s]);
  const g = (inner) => `<g transform="scale(${s})">${inner}</g>`;
  let top = fill2(ctx, "M-11.2 -7.4h2.6v2.3h2.3v2.6h-2.3v2.3h-2.6v-2.3h-2.3v-2.6h2.3Z", "charcoal-top", 0.8);
  for (const [u, v, m] of [[9, -5.2, "yellow"], [12, -2.2, "red"], [6, -2.2, "blue"], [9, 0.8, "green"]]) top += dot(ctx, u, v, 1.65, `${m}-top`, 0.7);
  top += dot(ctx, 0, -5.2, 1.7, `${GD}-top`, 0.8);
  return plate(ctx, { pts, z, t, material }) + onFace(ctx, "top", cx, cy, z + t, g(top)) +
    [[-4.6, 1.2], [3.6, 1.2]].map(([x, y]) => cylinder(ctx, { cx: cx + x * s, cy: cy + y * s, z: z + t, r: 1.9 * s, h: 1.4 * s, material: "charcoal", sw: 0.9 })).join("");
}

/** A plain block of the game world. */
const block = (ctx, x, y, z, w, d, h, material) => polyhedron(ctx, { faces: boxFaces(x, y, z, w, d, h), material, sw: 1 });

/** A small cloud of balls centred on (x, y, z), s its size: the AWS cloud. */
function cloud(ctx, x, y, z, s = 1) {
  const balls = [[-4.5, 4.5, 0, 4.2], [4.5, -4.5, 0, 4.2], [-1.6, 1.6, 2.8, 5.2], [2, -2, 3.4, 4.6], [0.6, 0.6, -0.6, 4.6]];
  return balls.map(([dx, dy, dz, r]) => sphere(ctx, { cx: x + dx * s, cy: y + dy * s, cz: z + dz * s, r: r * s, fill: "paperwhite-top", shine: false })).join("");
}

/** The picture of a running platform game, W × H. */
function gameScene(ctx, W, H) {
  const g = H * 0.76, u = W / 32;
  let f = box2(ctx, 0, 0, W, H, "blue-top", { rx: 0.8 });
  f += fill2(ctx, `M0 ${f2(g)}Q${f2(W * 0.18)} ${f2(H * 0.4)} ${f2(W * 0.4)} ${f2(g)}Z`, "teal-top", 0.5);
  f += fill2(ctx, `M${f2(W * 0.5)} ${f2(g)}Q${f2(W * 0.76)} ${f2(H * 0.3)} ${f2(W)} ${f2(g)}Z`, "teal-top", 0.5);
  f += box2(ctx, 0, g, W * 0.56, H - g, "green-top", { rx: 0.4 }) + box2(ctx, W * 0.7, g, W * 0.3, H - g, "green-top", { rx: 0.4 });
  // Floating blocks with coins above them.
  for (let k = 0; k < 3; k++) f += box2(ctx, (13 + k * 3.6) * u, H * 0.48, 3.6 * u, 3.2 * u, k === 1 ? "yellow-top" : "red-left", { rx: 0.3 });
  for (let k = 0; k < 3; k++) f += dot(ctx, (14.8 + k * 3.6) * u, H * 0.34, 1.2 * u, "yellow-top");
  // The hero, and the flag to reach.
  f += box2(ctx, 6.4 * u, g - 4 * u, 4 * u, 4 * u, "red-top", { rx: 0.5, sw: 0.7 }) + box2(ctx, 6.4 * u, g - 7 * u, 4 * u, 3.2 * u, "skin-top", { rx: 0.7, sw: 0.7 }) + line2(ctx, `M${f2(9.3 * u)} ${f2(g - 6 * u)}v${f2(0.9 * u)}`, "ink", 1);
  f += line2(ctx, `M${f2(27.4 * u)} ${f2(g)}V${f2(g - 10 * u)}`, "ink", 1) + fill2(ctx, `M${f2(27.4 * u)} ${f2(g - 10 * u)}l${f2(-4.4 * u)} ${f2(1.7 * u)}l${f2(4.4 * u)} ${f2(1.7 * u)}Z`, `${GD}-top`);
  return f;
}

/** A "$" sign on a face at (u, v), half-height 2.6·s. */
const dollar = (ctx, u, v, s) =>
  `<g transform="translate(${f2(u)} ${f2(v)}) scale(${f2(s)})">${line2(ctx, "M1.6 -1.5C.4 -2.5 -2.4 -1.8 -1.4 -.5C-.6 .4 2.4 .2 1.4 1.4C.6 2.4 -1.2 2.2 -1.8 1.4M0 -2.9V2.9", "ink", 1)}</g>`;

/** A stack of n gold coins lying flat. */
function coins(ctx, { cx, cy, z, n, r = 6, h = 2.6 }) {
  let out = "";
  for (let k = 0; k < n; k++) out += cylinder(ctx, { cx, cy, z: z + k * h, r, h, material: "yellow" });
  return out + onFace(ctx, "top", cx, cy, z + n * h, dollar(ctx, 0, 0, r / 5.2));
}

/** A player as a board-game pawn, 19·s tall. */
function pawn(ctx, { cx, cy, z, s = 1, material }) {
  return cylinder(ctx, { cx, cy, z, r: 5 * s, h: 2.4 * s, material }) +
    cylinder(ctx, { cx, cy, z: z + 2.4 * s, r: 3.2 * s, h: 8 * s, material }) +
    sphere(ctx, { cx, cy, cz: z + 13.6 * s, r: 4 * s, fill: `${material}-top` });
}

/* ---------- props ---------- */

function gameLiftServersProp(ctx, c) {
  // A game server carries the world it hosts on its top; a player's controller is plugged into it.
  const z = c.z, x = c.x - 27, y = c.y - 27, W = 38, D = 28, H = 23, Z = z + H;
  let out = server(ctx, { x, y, z, w: W, d: D, h: H, bays: 2, material: GD });
  // The world: soil and grass, a hill with the flag on it, a tree, a pond, a hero.
  out += block(ctx, x + 2, y + 2, Z, W - 4, D - 4, 3, "yellow") + block(ctx, x + 2, y + 2, Z + 3, W - 4, D - 4, 2.6, "green");
  const G = Z + 5.6;
  out += block(ctx, x + 4, y + 4, G, 16, 12, 6, "stone") + block(ctx, x + 4, y + 4, G + 6, 9, 8, 6, "stone");
  out += path3(ctx, [[x + 8.5, y + 8, G + 12], [x + 8.5, y + 8, G + 25]], { sw: 2 });
  out += slab(ctx, { y: y + 7.4, t: 1, material: "red", pts: [[x + 8.5, G + 25], [x + 8.5, G + 17], [x + 18, G + 21]] });
  out += block(ctx, x + 28, y + 6.5, G, 3, 3, 6, "yellow") + block(ctx, x + 25, y + 3.5, G + 6, 9, 9, 8, "green");
  out += onFace(ctx, "top", x + 5, y + 17.5, G, box2(ctx, 0, 0, 12, 6.4, "blue-top", { rx: 1.4, sw: 0.9 }));
  out += block(ctx, x + 24, y + 18, G, 5, 5, 5.4, "red") + block(ctx, x + 24, y + 18, G + 5.4, 5, 5, 4.6, "skin");
  // The controller on its cable.
  const kx = c.x + 5, ky = c.y + 18;
  out += cable(ctx, curve([kx, ky - 9, z + 2], [kx - 1, ky - 14, z - 3], [kx - 1, y + D, z + 5]));
  return out + controller(ctx, { cx: kx, cy: ky, z, s: 1 });
}

function gameLiftStreamsProp(ctx, c) {
  // The game runs in the cloud; its frames fly to a screen, where a player with only a controller plays it.
  const z = c.z, w = 40, h = 29, sx = c.x - 12, sy = c.y - 22, d = 3, lift = 5;
  let out = roundedBox(ctx, { x: sx + w / 2 - 9, y: sy - 3, z, w: 18, d: 10, h: 1.8, r: 1.4, material: "metal" });
  out += roundedBox(ctx, { x: sx + w / 2 - 2.5, y: sy, z: z + 1.8, w: 5, d: 2, h: lift, r: 0.6, material: "metal" });
  const Z = z + 1.8 + lift;
  out += roundedBox(ctx, { x: sx, y: sy, z: Z, w, d, h, r: 1, material: "charcoal" });
  out += onFace(ctx, "left", sx, sy + d, Z + h, `<g transform="translate(1.8 1.8)">${gameScene(ctx, w - 3.6, h - 3.6)}</g>`);
  // Cloud and stream.
  const kx = c.x - 20, ky = c.y + 18, kz = z + 36;
  out += path3(ctx, curve([kx + 5, ky - 5, kz + 4], [kx + 12, ky - 16, kz + 6], [sx, sy + d, Z + h * 0.45], 20), { sw: 1.2, dash: "0.5 3.5" });
  out += cloud(ctx, kx, ky, kz, 1.2);
  // A frame of the video, on its way to the screen.
  const tile = (x, y, z0, tw, th) => roundedBox(ctx, { x, y, z: z0, w: tw, d: 1.6, h: th, r: 0.6, material: GD }) +
    onFace(ctx, "left", x, y + 1.6, z0 + th, fill2(ctx, `M${f2(tw * 0.34)} ${f2(th * 0.24)}L${f2(tw * 0.72)} ${f2(th * 0.5)}L${f2(tw * 0.34)} ${f2(th * 0.76)}Z`, "paperwhite-top", 0.5));
  out += tile(c.x - 17, c.y - 2, z + 26, 13, 11);
  return out + controller(ctx, { cx: c.x + 6, cy: c.y + 15, z, s: 1.05 });
}

/** A game server: two bays in front, a plus pad and two buttons on its top. */
function gameServer(ctx, { x, y, z, w = 16, d = 16, h }) {
  let front = "";
  for (const v of [4, 12]) front += box2(ctx, 2.4, v, w - 4.8, 6, "panel-left", { rx: 1.2, sw: 0.8 }) + line2(ctx, `M4.6 ${v + 3}h3.6`, "metal-top", 0.8) + dot(ctx, w - 5, v + 3, 1.3, "green-top");
  return roundedBox(ctx, { x, y, z, w, d, h, r: 2.5, material: GD }) + onFace(ctx, "left", x, y + d, z + h, front) + onFace(ctx, "top", x, y, z + h,
    fill2(ctx, `M3.6 ${d / 2 - 3}h2v2h2v2h-2v2h-2v-2h-2v-2h2Z`, "paperwhite-top", 0.8) + dot(ctx, w - 6, d / 2 + 1.6, 1.5, "yellow-top", 0.8) + dot(ctx, w - 3.6, d / 2 - 2, 1.5, "red-top", 0.8));
}

function fleetIqProp(ctx, c) {
  // A fleet of low-priced servers: the one about to be taken back is left out, the gauge stands at its best, coins show the price.
  const z = c.z, y = c.y - 27, h = 25;
  let out = gameServer(ctx, { x: c.x - 28, y, z, h }) + gameServer(ctx, { x: c.x - 8, y, z, h });
  out += ghostBox(ctx, { x: c.x + 12, y, z, w: 16, d: 16, h, material: GD });
  // The gauge: a half disc with three zones, its needle in the green one.
  const gx = c.x - 9, gy = c.y + 8, R = 16, t = 3, gz = z + 3;
  out += roundedBox(ctx, { x: gx - 12, y: gy - 2.5, z, w: 24, d: 8, h: 3, r: 1.6, material: "charcoal" });
  out += slab(ctx, { y: gy, t, material: "paperwhite", smooth: true, pts: [...ring(gx, gz + 3, R, 0, 180, 24), [gx - R, gz], [gx + R, gz]] });
  // Its rounded back edge, as strong as the other outlines.
  out += path3(ctx, [[gx - R * Math.SQRT1_2, gy + t, gz + 3 + R * Math.SQRT1_2], ...ring(gx, gz + 3, R, 135, 0, 18).map(([u, v]) => [u, gy, v]), [gx + R, gy, gz], [gx + R, gy + t, gz]]);
  const arc = (a0, a1, fill) => {
    const pts = [...ring(R, R, 13, 180 + a0, 180 + a1, 8), ...ring(R, R, 7.6, 180 + a1, 180 + a0, 8)];
    return fill2(ctx, `M${pts.map((p) => p.map(f2).join(" ")).join("L")}Z`, fill, 0.8);
  };
  const nx = R + 10.6 * Math.cos(-32 * DEG), ny = R + 10.6 * Math.sin(-32 * DEG);
  out += onFace(ctx, "left", gx - R, gy + t, gz + 3 + R, arc(0, 60, "red-top") + arc(60, 120, "yellow-top") + arc(120, 180, "green-top") +
    line2(ctx, `M${R} ${R}L${f2(nx)} ${f2(ny)}`, "ink", 2.4) + dot(ctx, R, R, 2.2, "charcoal-top", 0.8));
  return out + coins(ctx, { cx: c.x + 18, cy: c.y + 8, z, n: 3, r: 7 });
}

function flexMatchProp(ctx, c) {
  // Two teams of equal skill meet in an arena; the last player drops into the open place.
  const z = c.z, Z = z + 4;
  /** A point of the arena: e toward screen right, f toward the viewer. */
  const at = (e, f) => [c.x + (e + f) * Math.SQRT1_2, c.y + (f - e) * Math.SQRT1_2];
  let out = cylinder(ctx, { cx: c.x, cy: c.y, z, r: 28, h: 4, material: GD });
  const half = (a0, fill) => fill2(ctx, `M${ring(0, 0, 24.5, a0, a0 + 180, 30).map((p) => p.map(f2).join(" ")).join("L")}Z`, fill, 1);
  out += onFace(ctx, "top", c.x, c.y, Z, half(45, "paperwhite-top") + half(225, "paperwhite-top") + dot(ctx, 0, 0, 6, `${GD}-top`, 1));
  // The board behind: both teams add up to the same level.
  const bw = 25, bh = 20, bx = c.x - 24, by = c.y - 10, bz = Z + 9;
  for (const u of [4, bw - 6]) out += roundedBox(ctx, { x: bx + u, y: by, z: Z, w: 2, d: 2, h: 9, r: 0.4, material: "metal" });
  out += roundedBox(ctx, { x: bx, y: by, z: bz, w: bw, d: 2.4, h: bh, r: 0.8, material: "charcoal" });
  let f = "";
  for (const [u, m] of [[2.6, "blue"], [bw - 9.6, "red"]]) for (let k = 0; k < 4; k++) f += box2(ctx, u, bh - 5.6 - k * 4, 7, 2.8, `${m}-top`, { rx: 0.6, sw: 0.6 });
  out += onFace(ctx, "left", bx, by + 2.4, bz + bh, f + line2(ctx, `M${bw / 2 - 1.8} ${bh / 2 - 1.6}h3.6M${bw / 2 - 1.8} ${bh / 2 + 1.6}h3.6`, "paperwhite-top", 1.8));
  const put = (e, fr, material, dz = 0) => { const [cx, cy] = at(e, fr); return pawn(ctx, { cx, cy, z: Z + dz, s: 0.95, material }); };
  out += put(-19.5, -7, "blue") + put(19.5, -7, "red") + put(-11, 11, "blue");
  // The open place, and the player on the way into it.
  const [ox, oy] = at(11, 11);
  out += onFace(ctx, "top", ox, oy, Z, `<circle r="5.4" ${ctx.paint({ fill: "red-top", stroke: "ink", sw: 1.1, dash: "3 2.4" })}/>`);
  for (const e of [-4.4, 4.4]) { const [px, py] = at(11 + e, 11); out += path3(ctx, [[px, py, Z + 1], [px, py, Z + 10]], { sw: 1.2, dash: "2.5 3" }); }
  return out + put(11, 11, "red", 11);
}

/* ---------- services ---------- */

const svc = (id, name, desc, prop, propH) => service({ id, group, name, desc, prop, propH });

export const awsGameLiftServers = svc("gamelift-servers", "Amazon GameLift Servers", "Hosting game server", gameLiftServersProp, 54);
export const awsGameLiftStreams = svc("gamelift-streams", "Amazon GameLift Streams", "Streaming trò chơi", gameLiftStreamsProp, 48);
export const awsGameLiftFleetIq = svc("gamelift-fleetiq", "Amazon GameLift FleetIQ", "Tối ưu hạ tầng game server", fleetIqProp, 26);
export const awsGameLiftFlexMatch = svc("gamelift-flexmatch", "Amazon GameLift FlexMatch", "Ghép người chơi", flexMatchProp, 34);

/** The 4 Game Development items, in catalog order. */
export const GAME_DEV_SERVICES = Object.freeze([awsGameLiftServers, awsGameLiftStreams, awsGameLiftFleetIq, awsGameLiftFlexMatch]);
