/**
 * Group 22 · End User Computing – Máy tính và ứng dụng từ xa (7 items).
 *
 * Built after the Compute template (`compute.js`):
 *   1. one `service()` per catalog item, each with its own prop drawing
 *   2. `reference()` for a service drawn in an earlier group (none here: no
 *      item of this group is listed in groups 1–21)
 *   3. the group list `END_USER_COMPUTING_SERVICES`, in catalog order
 * Motifs: a screen with a wallpaper in the group colour and a task bar is a
 * virtual desktop; a white cloud is AWS; a tower case is a whole remote
 * computer; small tiles with a glyph are applications.
 * Props draw around c = the centre of the footprint; keep them inside ±28.
 */

import { roundedBox, onFace, sphere } from "../../core/shapes.js";
import { service } from "./service.js";
import { slab, server } from "./props.js";

const group = "end-user-computing";
const DEG = Math.PI / 180;
const f2 = (n) => n.toFixed(2);
/** The group colour: wallpapers, cases, title bars. */
const EU = "aws-end-user-computing";

/* ---------- shared pieces ---------- */

/** A path through world points, drawn in screen space. */
function path3(ctx, pts, { color = "ink", sw = 1.4, dash } = {}) {
  const d = pts.map((p) => ctx.P(...p).map(f2).join(" ")).join("L");
  return `<path d="M${d}" ${ctx.paint({ stroke: color, sw, dash })} stroke-linecap="round" stroke-linejoin="round"/>`;
}

/** A cable through world points: dark outline, coloured core. */
const cable = (ctx, pts, core, w) => path3(ctx, pts, { sw: w + 1.8 }) + path3(ctx, pts, { color: core, sw: w });

/** A rectangle on a face. */
const box2 = (ctx, u, v, w, h, fill, { rx = 0.6, sw = 0.5 } = {}) =>
  `<rect x="${f2(u)}" y="${f2(v)}" width="${f2(w)}" height="${f2(h)}" rx="${rx}" ${ctx.paint({ fill, stroke: "ink", sw })}/>`;

/** A circle on a face. */
const dot = (ctx, u, v, r, fill, sw = 0.5) =>
  `<circle cx="${f2(u)}" cy="${f2(v)}" r="${f2(r)}" ${ctx.paint({ fill, stroke: "ink", sw })}/>`;

/** A stroked path on a face. */
const line2 = (ctx, d, color = "ink", sw = 0.8, opacity) =>
  `<path d="${d}" ${ctx.paint({ stroke: color, sw, opacity })} stroke-linecap="round" stroke-linejoin="round"/>`;

/** A filled path on a face. */
const fill2 = (ctx, d, fill, sw = 0.6) =>
  `<path d="${d}" ${ctx.paint({ fill, stroke: "ink", sw })} stroke-linejoin="round"/>`;

/** A small cloud of balls centred on (x, y, z), s its size: the AWS cloud. */
function cloud(ctx, x, y, z, s = 1, fill = "paperwhite-top") {
  const balls = [[-6, 0, 0, 4.2], [6, 0, 0, 4.2], [-2, 0, 2.8, 5.4], [3, 0, 3.6, 4.6], [0, 2, -0.5, 4.8]];
  return balls.map(([dx, dy, dz, r]) => sphere(ctx, { cx: x + dx * s, cy: y + dy * s, cz: z + dz * s, r: r * s, fill, shine: false })).join("");
}

/** A desktop picture: wallpaper, an open window and a task bar. */
function desktop(ctx, W, H, { window = true } = {}) {
  const bar = Math.max(2.4, H * 0.12);
  let f = box2(ctx, 0, 0, W, H, `${EU}-top`, { rx: 0.8 });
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
function monitor(ctx, { x, y, z, w, h, d = 3, lift = 6, draw = (W, H) => desktop(ctx, W, H) }) {
  const fw = Math.min(16, w * 0.45);
  let out = roundedBox(ctx, { x: x + w / 2 - fw / 2, y: y - 2, z, w: fw, d: d + 5, h: 1.6, r: 1.4, material: "metal" });
  out += roundedBox(ctx, { x: x + w / 2 - 2, y: y, z: z + 1.6, w: 4, d: 2, h: lift, r: 0.6, material: "metal" });
  const Z = z + 1.6 + lift;
  out += roundedBox(ctx, { x, y, z: Z, w, d, h, r: 1, material: "charcoal" });
  return out + onFace(ctx, "left", x, y + d, Z + h, `<g transform="translate(1.8 1.8)">${draw(w - 3.6, h - 3.6)}</g>`);
}

/** A keyboard lying on the ground, rows of keys on its top. */
function keyboard(ctx, { x, y, z, w = 26, d = 10 }) {
  let out = roundedBox(ctx, { x, y, z, w, d, h: 2, r: 1.2, material: "stone" });
  const n = Math.floor((w - 3) / 3.2), g = (w - 2.4) / n;
  let keys = "";
  for (let r = 0; r < 2; r++) for (let q = 0; q < n; q++) keys += box2(ctx, 1.4 + q * g, 1.3 + r * 2.6, g - 0.8, 1.9, "paperwhite-top", { rx: 0.4, sw: 0.4 });
  keys += box2(ctx, 1.4, 6.5, g * 1.6, 1.9, `${EU}-top`, { rx: 0.4, sw: 0.4 }) + box2(ctx, 1.4 + g * 2, 6.5, g * (n - 4) - 0.8, 1.9, "paperwhite-top", { rx: 0.4, sw: 0.4 }) +
    box2(ctx, 1.4 + g * (n - 1.8), 6.5, g * 1.8 - 0.8, 1.9, "paperwhite-top", { rx: 0.4, sw: 0.4 });
  return out + onFace(ctx, "top", x, y, z + 2, keys);
}

/** A mouse lying on the ground. */
const mouse = (ctx, { x, y, z }) =>
  roundedBox(ctx, { x, y, z, w: 5, d: 8, h: 2.4, r: 2.4, material: "stone" }) +
  onFace(ctx, "top", x, y, z + 2.4, line2(ctx, "M0.4 3.4H4.6M2.5 0.4V3.4", "ink", 0.6));

/** A padlock drawn on a face, centred at (u, v), s its half width. */
const lockFace = (ctx, u, v, s, fill = "yellow-top") => {
  const R = s * 0.62, top = v - s * 0.2, d = `M${f2(u - R)} ${f2(top)}v${f2(-s * 0.4)}a${f2(R)} ${f2(R)} 0 0 1 ${f2(2 * R)} 0v${f2(s * 0.4)}`;
  return line2(ctx, d, "ink", 4) + line2(ctx, d, "metal-top", 2) + box2(ctx, u - s, top, 2 * s, s * 1.5, fill, { rx: 1, sw: 1 }) +
    dot(ctx, u, v + s * 0.4, s * 0.2, "charcoal-top", 0) + line2(ctx, `M${f2(u)} ${f2(v + s * 0.4)}v${f2(s * 0.45)}`, "charcoal-top", 1.6);
};

/** A fan on a face, centred at (u, v). */
function fan(ctx, u, v, r, hub = `${EU}-top`) {
  let f = dot(ctx, u, v, r, "charcoal-left", 0.8);
  for (let k = 0; k < 6; k++) {
    const a = k * 60 * DEG, b = a + 40 * DEG;
    f += line2(ctx, `M${f2(u + r * 0.3 * Math.cos(a))} ${f2(v + r * 0.3 * Math.sin(a))}Q${f2(u + r * 0.65 * Math.cos(a))} ${f2(v + r * 0.65 * Math.sin(a))} ${f2(u + r * 0.82 * Math.cos(b))} ${f2(v + r * 0.82 * Math.sin(b))}`, "metal-top", 1.1);
  }
  return f + dot(ctx, u, v, r * 0.28, hub, 0.5);
}

/* ---------- props ---------- */

function workSpacesProp(ctx, c) {
  // A full desktop computer whose screen stands on a cloud; the keyboard and mouse are with the user.
  const z = c.z;
  let out = "";
  // The cloud: two rows of balls, flat enough to carry the screen.
  const balls = [[-15, -15, 4, 6], [0, -17, 5, 7], [15, -15, 4, 6], [-21, -8, 3, 5.5], [21, -8, 3, 5.5], [-9, -6, 4, 7], [9, -6, 4, 7], [0, -4, 4, 6.5]];
  for (const [dx, dy, dz, r] of balls) out += sphere(ctx, { cx: c.x + dx, cy: c.y + dy, cz: z + dz, r, fill: "paperwhite-top", shine: false });
  out += monitor(ctx, { x: c.x - 20, y: c.y - 9, z: z + 10, w: 40, h: 28, lift: 4 });
  out += keyboard(ctx, { x: c.x - 19, y: c.y + 15, z, w: 28, d: 10 });
  out += mouse(ctx, { x: c.x + 15, y: c.y + 16, z });
  return out;
}

function workSpacesCoreProp(ctx, c) {
  // A wide server carries a row of virtual desktops on its top: the layer below other people's VDI.
  const z = c.z, h = 15;
  let out = server(ctx, { x: c.x - 27, y: c.y - 13, z, w: 54, d: 26, h, bays: 1, material: EU });
  for (let k = 0; k < 3; k++) out += monitor(ctx, { x: c.x - 25.5 + k * 17.5, y: c.y - 2, z: z + h, w: 16, h: 14, d: 2, lift: 3 });
  return out;
}

function applicationsProp(ctx, c) {
  // Application tiles stream down from a cloud into a laptop.
  const z = c.z, x = c.x - 24, y = c.y - 2, w = 34, d = 24;
  let out = cloud(ctx, c.x + 18, c.y - 20, z + 38, 1.25);
  // The laptop: a flat base and a screen at its back edge.
  out += roundedBox(ctx, { x, y, z, w, d, h: 2.4, r: 1.6, material: "metal" });
  let keys = "";
  for (let r = 0; r < 3; r++) for (let q = 0; q < 8; q++) keys += box2(ctx, 3 + q * 3.55, 5 + r * 3, 2.8, 2.2, "charcoal-top", { rx: 0.4, sw: 0.3 });
  out += onFace(ctx, "top", x, y, z + 2.4, keys + box2(ctx, w / 2 - 5, 15.5, 10, 6, "stone-left", { rx: 0.8 }));
  out += roundedBox(ctx, { x, y, z: z + 2.4, w, d: 2, h: 24, r: 1, material: "charcoal" });
  out += onFace(ctx, "left", x, y + 2, z + 26.4, `<g transform="translate(1.8 1.8)">${box2(ctx, 0, 0, w - 3.6, 20.4, `${EU}-top`, { rx: 0.8 })}` +
    // The window that receives the stream.
    box2(ctx, 4, 3.5, 22.4, 13.4, "paperwhite-top", { rx: 0.8, sw: 0.7 }) + box2(ctx, 4, 3.5, 22.4, 3, "blue-left", { rx: 0.6 }) +
    [6, 4, 8, 5].map((a, k) => box2(ctx, 7.5 + k * 4.4, 15.4 - a, 3, a, ["yellow-top", "green-top", "red-top", "blue-top"][k], { rx: 0.2 })).join("") + "</g>");
  // The stream: three app tiles on a dashed line from the cloud to the screen.
  const at = (t) => [c.x + 18 - 8 * t, c.y - 16 + 14 * t, z + 34 - 22 * t];
  out += path3(ctx, [at(0.1), at(1)], { color: `${EU}-right`, sw: 2, dash: "4 3" });
  const s = 9;
  const tiles = [
    ["blue", (u) => line2(ctx, `M${u - 2.4} ${u - 1.6}h4.8M${u - 2.4} ${u}h4.8M${u - 2.4} ${u + 1.6}h3`, "ink", 0.9)],
    ["yellow", (u) => line2(ctx, `M${u - 2.5} ${u + 2.2}V${u}M${u} ${u + 2.2}V${u - 2.4}M${u + 2.5} ${u + 2.2}V${u - 1}`, "ink", 1.5)],
    ["green", (u) => fill2(ctx, `M${u - 3} ${u + 2.6}l2.2 -4l1.6 2.4l1 -1.2l1.4 2.8Z`, "paperwhite-top", 0.8) + dot(ctx, u + 1.6, u - 2, 0.9, "yellow-top")],
  ];
  tiles.forEach(([material, draw], k) => {
    const [px, py, pz] = at(0.1 + k * 0.45);
    out += roundedBox(ctx, { x: px - s / 2, y: py, z: pz - s / 2, w: s, d: 2.6, h: s, r: 1, material });
    out += onFace(ctx, "left", px - s / 2, py + 2.6, pz + s / 2, draw(s / 2));
  });
  return out;
}

function instancesProp(ctx, c) {
  // A whole PC in a tower case, reached over the network from a small screen: a raw machine to manage yourself.
  const z = c.z, x = c.x - 24, y = c.y - 14, w = 18, d = 32, h = 38;
  const sx = c.x + 8, sy = c.y - 8;
  let out = monitor(ctx, { x: sx, y: sy, z, w: 20, h: 17, d: 2.4, lift: 5 });
  out += path3(ctx, [[x + w, c.y + 6, z], [sx + 10, c.y + 6, z], [sx + 10, sy + 6, z]], { color: `${EU}-right`, sw: 2.2, dash: "4 3" });
  out += roundedBox(ctx, { x, y, z, w, d, h, r: 2, material: EU });
  // The front: two drives, a power button, air slots.
  out += onFace(ctx, "left", x, y + d, z + h, box2(ctx, 2.6, 4, w - 5.2, 4.4, "charcoal-left", { rx: 0.8 }) + box2(ctx, 2.6, 10, w - 5.2, 4.4, "charcoal-left", { rx: 0.8 }) +
    dot(ctx, w - 5.4, 6.2, 0.8, "green-top", 0.3) + dot(ctx, w / 2, 20, 2.4, "paperwhite-top", 0.8) + line2(ctx, `M${w / 2} 18.6v1.5`, "ink", 0.9) +
    line2(ctx, `M4 27h${w - 8}M4 30h${w - 8}M4 33h${w - 8}`, "ink", 0.9, 0.5));
  // The side window shows the parts: a fan, a chip, memory sticks.
  out += onFace(ctx, "right", x + w, y + d, z + h, box2(ctx, 4, 5, d - 8, h - 11, "panel-right", { rx: 1.4, sw: 0.8 }) +
    fan(ctx, 11, 13, 5) + box2(ctx, 18.5, 8.5, 7, 7, "green-top", { sw: 0.7 }) + box2(ctx, 20.3, 10.3, 3.4, 3.4, "metal-top") +
    [0, 1, 2].map((k) => box2(ctx, 7 + k * 3, 21, 1.8, 8, "blue-top", { rx: 0.3 })).join("") + box2(ctx, 18, 21, 7.5, 8, "yellow-top", { sw: 0.7 }));
  return out;
}

function secureBrowserProp(ctx, c) {
  // A browser window in front of a company page; a shield with a padlock guards it.
  const z = c.z, x = c.x - 25, y = c.y - 8, w = 46, h = 34, Z = z + 3;
  let out = roundedBox(ctx, { x: x + w / 2 - 12, y: y - 1.5, z, w: 24, d: 6, h: 3, r: 1, material: "charcoal" });
  out += roundedBox(ctx, { x, y, z: Z, w, d: 3, h, r: 1, material: "paperwhite" });
  let f = box2(ctx, 0, 0, w, 7, `${EU}-top`, { rx: 1, sw: 0.8 });
  ["red-top", "yellow-top", "green-top"].forEach((m, k) => { f += dot(ctx, 3.4 + k * 3.4, 3.5, 1.1, m); });
  // The address bar, with its own small lock.
  f += box2(ctx, 14, 1.7, w - 17, 3.6, "paperwhite-top", { rx: 1.8 }) + box2(ctx, 16, 3.1, 2.2, 1.6, "green-left", { rx: 0.3, sw: 0.3 }) + line2(ctx, "M16.5 3.1v-0.5a0.6 0.6 0 0 1 1.2 0v0.5M20 3.5h12", "ink", 0.6);
  f += box2(ctx, 3.5, 10.5, 17, 11, "blue-top", { sw: 0.6 }) + line2(ctx, "M3.5 25.5h14M3.5 29h10M24 12h17M24 15.5h12", "ink", 0.9, 0.5);
  out += onFace(ctx, "left", x, y + 3, Z + h, f);
  // The shield in front of the lower right corner.
  const ox = c.x + 14, sy = c.y + 8, s = 1.25;
  const half = [[0, 0], [5, 3.5], [8, 8], [9, 13], [9, 19], [4.5, 20], [0, 22.5]];
  const pts = half.concat(half.slice(1, -1).reverse().map(([a, b]) => [-a, b])).map(([a, b]) => [ox + a * s, z + b * s]);
  out += slab(ctx, { y: sy, t: 3, material: EU, pts });
  out += onFace(ctx, "left", ox, sy + 3, z + 28, lockFace(ctx, 0, 13, 5.6));
  return out;
}

function thinClientProp(ctx, c) {
  // The device itself in front: a small flat box with a light; one cable runs to the screen with the remote desktop.
  const z = c.z, x = c.x - 24, y = c.y + 2, s = 25, h = 9;
  const mx = c.x - 8, my = c.y - 20;
  let out = monitor(ctx, { x: mx, y: my, z, w: 34, h: 24, lift: 6 });
  out += cable(ctx, [[mx + 17, my + 6, z + 1], [mx + 17, y + 8, z + 1], [x + s, y + 8, z + 1]], "charcoal-top", 1.6);
  out += roundedBox(ctx, { x, y, z, w: s, d: s, h, r: 6, material: "charcoal" });
  // A lid in the group colour with a power mark.
  out += roundedBox(ctx, { x: x + 1.5, y: y + 1.5, z: z + h, w: s - 3, d: s - 3, h: 2, r: 5, material: EU });
  const m = (s - 3) / 2;
  out += onFace(ctx, "top", x + 1.5, y + 1.5, z + h + 2, line2(ctx, `M${m} ${m - 5}v4.6M${f2(m - 3.2)} ${f2(m - 2.8)}a4.4 4.4 0 1 0 6.4 0`, "paperwhite-top", 2));
  // Front: a light and two ports.
  out += onFace(ctx, "left", x, y + s, z + h, dot(ctx, 7.5, 4.6, 1.2, "green-top") + box2(ctx, 10.5, 3, 4, 3, "metal-top", { rx: 0.4 }) + box2(ctx, 16, 3, 3, 3, "metal-top", { rx: 0.4 }));
  out += mouse(ctx, { x: c.x + 14, y: c.y + 13, z });
  return out;
}

function dcvProp(ctx, c) {
  // A wide screen showing a 3D model, fed by a graphics card: heavy graphics, smooth at a distance.
  const z = c.z;
  let out = monitor(ctx, { x: c.x - 18, y: c.y - 16, z, w: 46, h: 30, lift: 6, draw: (W, H) => {
    let f = box2(ctx, 0, 0, W, H, "panel-left", { rx: 0.8 });
    let grid = "";
    for (let k = 1; k < 6; k++) grid += `M${f2((W * k) / 6)} 0V${f2(H)}`;
    for (let k = 1; k < 4; k++) grid += `M0 ${f2((H * k) / 4)}H${f2(W)}`;
    f += line2(ctx, grid, "metal-top", 0.5, 0.25);
    // The model: a box seen from its front, held by a selection frame.
    const u = W / 2, v = H / 2, a = 13, b = 5.5, x = u - (a + b) / 2, y = v - (a - b) / 2;
    f += fill2(ctx, `M${x} ${y}l${b} ${-b}h${a}l${-b} ${b}Z`, "paperwhite-top", 0.8);
    f += fill2(ctx, `M${x + a} ${y}l${b} ${-b}v${a}l${-b} ${b}Z`, `${EU}-right`, 0.8);
    f += fill2(ctx, `M${x} ${y}h${a}v${a}h${-a}Z`, "yellow-top", 0.8) + dot(ctx, x + a / 2, y + a / 2, 3.4, "teal-top", 0.8);
    f += `<rect x="${f2(u - 12)}" y="${f2(v - 11)}" width="24" height="22" ${ctx.paint({ stroke: "paperwhite-top", sw: 0.8, dash: "2.5 2" })}/>`;
    for (const [p, q] of [[-12, -11], [12, -11], [-12, 11], [12, 11]]) f += box2(ctx, u + p - 1, v + q - 1, 2, 2, "paperwhite-top", { rx: 0.2 });
    return f;
  } });
  // The graphics card in front: a board with two fans on its face and gold contacts below.
  const x = c.x - 26, y = c.y + 12, w = 36, h = 16;
  out += roundedBox(ctx, { x: x + 5, y: y + 0.6, z, w: 22, d: 1.4, h: 3, r: 0.3, material: "yellow" });
  out += roundedBox(ctx, { x, y, z: z + 3, w, d: 5, h, r: 1.2, material: EU });
  out += onFace(ctx, "left", x, y + 5, z + 3 + h, fan(ctx, 9.5, h / 2, 6.2) + fan(ctx, 26.5, h / 2, 6.2) + line2(ctx, "M18 4v8", "ink", 1, 0.5));
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, prop, propH) => service({ id, group, name, desc, prop, propH });

export const amazonWorkSpaces = svc("workspaces", "Amazon WorkSpaces", "Máy tính ảo trên cloud", workSpacesProp, 44);
export const amazonWorkSpacesCore = svc("workspaces-core", "Amazon WorkSpaces Core", "Hạ tầng virtual desktop", workSpacesCoreProp, 34);
export const amazonWorkSpacesApplications = svc("workspaces-applications", "Amazon WorkSpaces Applications", "Streaming ứng dụng, trước đây là AppStream 2.0", applicationsProp, 50);
export const amazonWorkSpacesInstances = svc("workspaces-instances", "Amazon WorkSpaces Instances", "Hạ tầng máy tính từ xa", instancesProp, 38);
export const amazonWorkSpacesSecureBrowser = svc("workspaces-secure-browser", "Amazon WorkSpaces Secure Browser", "Trình duyệt doanh nghiệp bảo mật", secureBrowserProp, 37);
export const amazonWorkSpacesThinClient = svc("workspaces-thin-client", "Amazon WorkSpaces Thin Client", "Thiết bị truy cập desktop ảo", thinClientProp, 32);
export const amazonDcv = svc("dcv", "Amazon DCV", "Remote desktop hiệu năng cao", dcvProp, 38);

/** Group 22, catalog order. */
export const END_USER_COMPUTING_SERVICES = Object.freeze([
  amazonWorkSpaces, amazonWorkSpacesCore, amazonWorkSpacesApplications, amazonWorkSpacesInstances,
  amazonWorkSpacesSecureBrowser, amazonWorkSpacesThinClient, amazonDcv,
]);
