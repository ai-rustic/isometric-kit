/**
 * Group 17 · Frontend Web & Mobile – Phát triển Web và Mobile (8 items).
 *
 * Built after the Compute template (`compute.js`):
 *   1. one `service()` per catalog item, each with its own prop drawing
 *   2. `reference()` for a service drawn in an earlier group (none here: no
 *      item of this group is listed in groups 1–16)
 *   3. the group list `FRONTEND_MOBILE_SERVICES`, in catalog order
 * Motifs: an upright phone is a mobile app; a browser window with a header
 * in the group colour is a web app; the Amplify family pairs the two or
 * builds on the browser window.
 * Props draw around c = the centre of the footprint; keep them inside ±28.
 */

import { roundedBox, cylinder, onFace } from "../../core/shapes.js";
import { service } from "./service.js";
import { server, slab } from "./props.js";

const group = "frontend-mobile";
const DEG = Math.PI / 180;
const f2 = (n) => n.toFixed(2);
/** The group colour: browser headers, phone app bars, the map pin. */
const FM = "aws-frontend-mobile";

/* ---------- shared pieces ---------- */

/** Points of a circle (or arc) in a plane, angles in degrees. */
function ring(cx, cy, r, a0, a1, n = 16) {
  const out = [];
  for (let k = 0; k <= n; k++) {
    const a = (a0 + ((a1 - a0) * k) / n) * DEG;
    out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return out;
}

/** An upright panel in the x–z plane; `draw(w, h)` fills its front face. */
function panel(ctx, { x, y, z, w, h, t = 1.6, material = "paperwhite", draw }) {
  let out = slab(ctx, { y, t, material, pts: [[x, z], [x + w, z], [x + w, z + h], [x, z + h]] });
  if (draw) out += onFace(ctx, "left", x, y + t, z + h, draw(w, h));
  return out;
}

/** A low foot under an upright panel. */
function foot(ctx, { x, y, w, z, material = "charcoal" }) {
  return roundedBox(ctx, { x, y: y - 2.5, z, w, d: 6, h: 3, r: 1, material });
}

/** A window header bar with three dots. */
function header(ctx, W, fill = `${FM}-top`, h = 5) {
  let f = `<rect x="0" y="0" width="${W}" height="${h}" ${ctx.paint({ fill, stroke: "ink", sw: 0.6 })}/>`;
  ["red-top", "yellow-top", "green-top"].forEach((m, k) => {
    f += `<circle cx="${f2(2.5 + k * 3)}" cy="${f2(h / 2)}" r="1" ${ctx.paint({ fill: m, stroke: "ink", sw: 0.4 })}/>`;
  });
  return f;
}

/** Text-like lines: (u, v) the first, n lines, `gap` apart. */
function lines(ctx, u, v, w, n, { gap = 3.4, color = "ink", opacity = 0.5, sw = 1 } = {}) {
  let f = "";
  for (let k = 0; k < n; k++) f += `<path d="M${f2(u)} ${f2(v + k * gap)}h${f2(Math.max(3, w - ((k * 5) % 8)))}" ${ctx.paint({ stroke: color, sw, opacity })}/>`;
  return f;
}

/** A filled rectangle on a face. */
const box2 = (ctx, u, v, w, h, fill, { rx = 0.8, sw = 0.5, dash } = {}) =>
  `<rect x="${f2(u)}" y="${f2(v)}" width="${f2(w)}" height="${f2(h)}" rx="${rx}" ${ctx.paint({ fill, stroke: "ink", sw, dash })}/>`;

/** A browser window on a foot: a panel with a header in the group colour. */
function browser(ctx, { x, y, z, w = 36, h = 28, draw }) {
  let out = foot(ctx, { x: x + w / 2 - 10, y: y + 0.8, w: 20, z });
  out += panel(ctx, { x, y, z: z + 3, w, h, draw: (W, H) => header(ctx, W) + (draw ? draw(W, H) : "") });
  return out;
}

/**
 * An upright phone facing the viewer's left: a thin dark body, a light
 * screen, a home dot. `screen(w, h)` draws inside the screen, origin at its
 * top-left corner.
 */
function phone(ctx, { x, y, z, w = 16, h = 28, t = 3, material = "charcoal", screen }) {
  let out = roundedBox(ctx, { x, y, z, w, d: t, h, r: 1.4, material });
  const sw = w - 3.2, sh = h - 7;
  let face = box2(ctx, 1.6, 3, sw, sh, "paperwhite-top", { rx: 1, sw: 0.6 });
  face += `<circle cx="${f2(w / 2)}" cy="${f2(h - 2)}" r="0.9" ${ctx.paint({ fill: "metal-top", stroke: "ink", sw: 0.4 })}/>`;
  if (screen) face += `<g transform="translate(1.6 3)">${screen(sw, sh)}</g>`;
  out += onFace(ctx, "left", x, y + t, z + h, face);
  return out;
}

/** An app screen: a bar in the group colour, then a few blocks. */
const appScreen = (ctx) => (W, H) =>
  box2(ctx, 0, 0, W, 3.6, `${FM}-top`, { rx: 0.6 }) +
  box2(ctx, 1.4, 5.2, W - 2.8, H * 0.28, "blue-top") +
  lines(ctx, 1.6, H * 0.28 + 8.4, W - 4, 3, { gap: 2.8, sw: 0.9 });

/** A green check mark on a face, centred at (u, v). */
const check = (ctx, u, v, s = 4) =>
  `<path d="M${f2(u - s)} ${f2(v)}l${f2(s * 0.7)} ${f2(s * 0.7)}l${f2(s * 1.3)} ${f2(-s * 1.4)}" ${ctx.paint({ stroke: "green-left", sw: 1.6 })} stroke-linecap="round" stroke-linejoin="round"/>`;

/* ---------- props ---------- */

function amplifyProp(ctx, c) {
  // A web app and a mobile app built together, a group-colour arrow rising beside them: build and deploy.
  const z = c.z;
  let out = browser(ctx, {
    x: c.x - 28, y: c.y - 8, z, w: 32, h: 28,
    draw: (W, H) => box2(ctx, 3, 8, W * 0.38, H - 12, `${FM}-left`, { rx: 1 }) + lines(ctx, W * 0.38 + 6, 10, W * 0.5 - 6, 5),
  });
  // The deploy arrow at the back right, rising from the ground.
  const ax = c.x + 18, az = z;
  out += slab(ctx, {
    y: c.y - 16, t: 2.6, material: FM,
    pts: [[ax - 3, az], [ax + 3, az], [ax + 3, az + 28], [ax + 8, az + 28], [ax, az + 38], [ax - 8, az + 28], [ax - 3, az + 28]],
  });
  out += phone(ctx, { x: c.x + 4, y: c.y + 6, z, w: 16, h: 30, screen: appScreen(ctx) });
  return out;
}

function amplifyHostingProp(ctx, c) {
  // A server in the group colour carries a browser window on its top: the frontend is hosted.
  const z = c.z, x = c.x - 18, y = c.y - 16, s = 34, h = 18;
  let out = server(ctx, { x, y, z, w: s, d: s, h, bays: 2, material: FM });
  out += browser(ctx, {
    x: c.x - 15, y: c.y - 2, z: z + h, w: 28, h: 22,
    draw: (W, H) => box2(ctx, 3, 8, W - 6, 5, "blue-top") + lines(ctx, 3, 16.5, W - 8, 2, { gap: 3 }) + box2(ctx, W - 10, H - 5, 7, 3, `${FM}-top`, { rx: 1 }),
  });
  return out;
}

function amplifyStudioProp(ctx, c) {
  // A design canvas with dashed UI blocks being laid out, a large pointer placing one: visual app building.
  const z = c.z;
  let out = browser(ctx, {
    x: c.x - 26, y: c.y - 14, z, w: 40, h: 32,
    draw: (W, H) =>
      box2(ctx, 3, 8, W - 6, 6, "stone-top", { dash: "2 1.4" }) +
      box2(ctx, 3, 16, (W - 9) / 2, H - 20, "blue-top", { dash: "2 1.4" }) +
      box2(ctx, (W - 9) / 2 + 6, 16, (W - 9) / 2, 7, `${FM}-top`) +
      box2(ctx, (W - 9) / 2 + 6, 25, (W - 9) / 2, H - 29, "green-top", { dash: "2 1.4" }),
  });
  // The pointer, standing in front.
  const px = c.x + 4, pz = z + 30;
  const P = [[0, 0], [0, 20], [5, 15], [9, 23], [12.4, 21.6], [8.4, 13.8], [15, 13.6]];
  out += slab(ctx, { y: c.y + 10, t: 2.4, material: "paperwhite", pts: P.map(([u, v]) => [px + u, pz - v]) });
  return out;
}

function amplifyLibrariesProp(ctx, c) {
  // A stack of books, the top one in the group colour, one more book standing beside: frontend libraries.
  const z = c.z;
  const books = [
    { dx: -20, dy: -10, m: "blue" }, { dx: -18, dy: -12, m: "yellow" }, { dx: -21, dy: -11, m: "green" }, { dx: -19, dy: -12, m: FM },
  ];
  let out = "";
  books.forEach(({ dx, dy, m }, k) => {
    const x = c.x + dx, y = c.y + dy, bz = z + k * 6, w = 28, d = 22, h = 6;
    out += roundedBox(ctx, { x, y, z: bz, w, d, h, r: 1, material: m });
    // Pages on the right face, a band on the spine (left face).
    out += onFace(ctx, "right", x + w, y + d, bz + h, box2(ctx, 1.4, 1.2, d - 4, h - 2.4, "paperwhite-top", { rx: 0.4, sw: 0.4 }) +
      `<path d="M3 ${f2(h / 2)}h${f2(d - 8)}" ${ctx.paint({ stroke: "ink", sw: 0.4, opacity: 0.4 })}/>`);
    out += onFace(ctx, "left", x, y + d, bz + h, `<path d="M${f2(w * 0.2)} 1V${h - 1}M${f2(w * 0.8)} 1V${h - 1}" ${ctx.paint({ stroke: "paperwhite-top", sw: 1.2, opacity: 0.8 })}/>`);
  });
  // The standing book, spine toward the viewer.
  const x = c.x + 13, y = c.y - 12, w = 7, d = 22, h = 30;
  out += roundedBox(ctx, { x, y, z, w, d, h, r: 1, material: FM });
  out += onFace(ctx, "right", x + w, y + d, z + h, `<rect x="1.6" y="1.4" width="${d - 3.2}" height="${h - 2.8}" rx="0.8" ${ctx.paint({ stroke: "paperwhite-top", sw: 0.8, opacity: 0.7 })}/>`);
  out += onFace(ctx, "left", x, y + d, z + h, `<path d="M1.4 5h${w - 2.8}M1.4 ${h - 5}h${w - 2.8}" ${ctx.paint({ stroke: "paperwhite-top", sw: 1.2 })}/>`);
  return out;
}

function deviceFarmProp(ctx, c) {
  // A row of real phones docked on one rack, each one showing a passed test: testing on real devices.
  const z = c.z;
  let out = roundedBox(ctx, { x: c.x - 27, y: c.y - 6, z, w: 54, d: 12, h: 4, r: 1.6, material: "charcoal" });
  out += onFace(ctx, "left", c.x - 27, c.y + 6, z + 4, [6, 23, 40].map((u) => `<circle cx="${u + 6}" cy="2" r="0.9" ${ctx.paint({ fill: "green-top", stroke: "ink", sw: 0.4 })}/>`).join(""));
  const shells = ["metal", "charcoal", "plum"];
  [-25, -7, 11].forEach((dx, k) => {
    out += phone(ctx, {
      x: c.x + dx, y: c.y - 2, z: z + 4, w: 13, h: 26, material: shells[k],
      screen: (W, H) => box2(ctx, 0, 0, W, 3.2, `${FM}-top`, { rx: 0.6 }) + lines(ctx, 1.4, 6, W - 3, 2, { gap: 2.6, sw: 0.8 }) + check(ctx, W / 2 - 0.6, H - 6, 3.4),
    });
  });
  return out;
}

function locationProp(ctx, c) {
  // A map on the ground with a park, a river and a dashed route, a group-colour pin standing on it: maps and places.
  const z = c.z, x = c.x - 24, y = c.y - 22, w = 48, d = 44;
  let out = roundedBox(ctx, { x, y, z, w, d, h: 1.6, r: 1, material: "paperwhite" });
  const top =
    `<path d="M${w * 0.34} 0V${d}M${w * 0.67} 0V${d}" ${ctx.paint({ stroke: "ink", sw: 0.6, opacity: 0.3 })}/>` +
    `<rect x="4" y="5" width="12" height="10" rx="2" ${ctx.paint({ fill: "green-top", stroke: "ink", sw: 0.5 })}/>` +
    `<path d="M${w} 8C${w - 12} 14 ${w - 18} 6 ${w - 26} 18S${w - 36} ${d - 6} ${w - 44} ${d}" ${ctx.paint({ stroke: "blue-left", sw: 3.2 })} stroke-linecap="round"/>` +
    `<path d="M6 ${d - 6}L18 ${d - 14}L30 ${d - 10}L38 ${d * 0.42}" ${ctx.paint({ stroke: `${FM}-left`, sw: 1.4, dash: "2.6 1.8" })} stroke-linecap="round"/>` +
    `<circle cx="6" cy="${d - 6}" r="1.8" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.6 })}/>`;
  out += onFace(ctx, "top", x, y, z + 1.6, top);
  // Where the pin stands: a group-colour dot on the map.
  const px = x + 38, py = y + d * 0.42, pz = z + 1.6;
  out += onFace(ctx, "top", px - 3, py - 3, pz, `<ellipse cx="3" cy="3" rx="3" ry="3" ${ctx.paint({ fill: `${FM}-left`, opacity: 0.5 })}/>`);
  // The pin: a teardrop standing upright, tip down.
  const R = 8, cz = pz + 22;
  const pts = [[px, pz], ...ring(px, cz, R, -50, 230, 24)];
  out += slab(ctx, { y: py - 1.5, t: 3, material: FM, smooth: true, pts });
  out += onFace(ctx, "left", px - R, py + 1.5, cz + R, `<circle cx="${R}" cy="${R}" r="3.2" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.7 })}/>`);
  return out;
}

function appStudioProp(ctx, c) {
  // An app form on a window, building bricks with studs snapped together in front: low-code business apps.
  const z = c.z;
  let out = browser(ctx, {
    x: c.x - 26, y: c.y - 18, z, w: 38, h: 30,
    draw: (W) => {
      let f = "";
      for (let k = 0; k < 3; k++) f += lines(ctx, 3, 10 + k * 6, 7, 1, { opacity: 0.6 }) + box2(ctx, 12, 8.4 + k * 6, W - 15, 3.6, "paperwhite-top", { rx: 0.6, sw: 0.5 });
      return f + box2(ctx, W - 12, 26.4, 9, 3.4, `${FM}-top`, { rx: 1.2 });
    },
  });
  const brick = (x, y, bz, w, d, m) => {
    let b = roundedBox(ctx, { x, y, z: bz, w, d, h: 7, r: 1, material: m });
    for (let u = 3.5; u < w; u += 7) b += cylinder(ctx, { cx: x + u, cy: y + d / 2, z: bz + 7, r: 2, h: 1.6, material: m });
    return b;
  };
  out += brick(c.x - 10, c.y + 4, z, 14, 10, "yellow");
  out += brick(c.x + 6, c.y + 4, z, 14, 10, "blue");
  out += brick(c.x - 3, c.y + 4, z + 7, 14, 10, FM);
  return out;
}

function mobileSdkProp(ctx, c) {
  // A phone showing code, puzzle pieces that fit into it standing beside: the kit for building mobile apps.
  const z = c.z;
  let out = "";
  // A puzzle piece: a square with a knob on its right and on its top.
  const piece = (x0, z0, s, y, m) => slab(ctx, {
    y, t: 3, material: m, smooth: true,
    pts: [[x0, z0], [x0 + s, z0], [x0 + s, z0 + s * 0.3], ...ring(x0 + s + s * 0.13, z0 + s / 2, s * 0.22, -125, 125, 12),
      [x0 + s, z0 + s * 0.7], [x0 + s, z0 + s], [x0 + s * 0.7, z0 + s], ...ring(x0 + s / 2, z0 + s + s * 0.13, s * 0.22, -35, 215, 12),
      [x0 + s * 0.3, z0 + s], [x0, z0 + s]],
  });
  out += piece(c.x + 12, z, 12, c.y - 20, "yellow");
  out += phone(ctx, {
    x: c.x - 26, y: c.y - 10, z, w: 18, h: 34,
    screen: (W, H) => {
      let f = box2(ctx, 0, 0, W, 3.6, `${FM}-top`, { rx: 0.6 });
      const cols = [`${FM}-left`, "blue-left", "ink", "green-left", "ink", `${FM}-left`];
      [0, 2, 4, 4, 2, 0].forEach((i, k) => {
        f += `<path d="M${f2(1.6 + i)} ${f2(7 + k * 3.2)}h${f2(Math.max(3, W - 4 - i - ((k * 3) % 5)))}" ${ctx.paint({ stroke: cols[k], sw: 1, opacity: 0.8 })}/>`;
      });
      return f;
    },
  });
  out += piece(c.x + 8, z, 16, c.y + 8, FM);
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, prop, propH) => service({ id, group, name, desc, prop, propH });

export const awsAmplify = svc("amplify", "AWS Amplify", "Phát triển và triển khai ứng dụng", amplifyProp, 40);
export const awsAmplifyHosting = svc("amplify-hosting", "AWS Amplify Hosting", "Hosting frontend", amplifyHostingProp, 43);
export const awsAmplifyStudio = svc("amplify-studio", "AWS Amplify Studio", "Phát triển ứng dụng trực quan", amplifyStudioProp, 35);
export const awsAmplifyLibraries = svc("amplify-libraries", "AWS Amplify Libraries", "Thư viện frontend", amplifyLibrariesProp, 30);
export const awsDeviceFarm = svc("device-farm", "AWS Device Farm", "Kiểm thử trên thiết bị thực", deviceFarmProp, 30);
export const awsLocationService = svc("location-service", "Amazon Location Service", "Bản đồ và dữ liệu vị trí", locationProp, 32);
export const awsAppStudio = svc("app-studio", "AWS App Studio", "Xây dựng ứng dụng doanh nghiệp low-code", appStudioProp, 33);
export const awsMobileSdk = svc("mobile-sdk", "AWS Mobile SDK", "SDK dành cho ứng dụng mobile", mobileSdkProp, 34);

/** Group 17, catalog order. */
export const FRONTEND_MOBILE_SERVICES = Object.freeze([
  awsAmplify, awsAmplifyHosting, awsAmplifyStudio, awsAmplifyLibraries,
  awsDeviceFarm, awsLocationService, awsAppStudio, awsMobileSdk,
]);
