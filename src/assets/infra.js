/**
 * General infrastructure & networking assets: compact compute server,
 * container pod, vendor-neutral cloud, API gateway / load balancer,
 * firewall barrier, DNS signpost, and global CDN edge node.
 */

import { roundedBox, cylinder, sphere, sphereRadius, onFace, groundShadow } from "../core/shapes.js";
import { openPath } from "../core/context.js";

/**
 * Compact compute node / microservice server blade.
 * @param {object} [o]
 * @param {number} [o.x] @param {number} [o.y] @param {number} [o.z] world position of the back corner
 * @param {number} [o.w] @param {number} [o.d] @param {number} [o.h] dimensions
 * @param {string} [o.material] chassis material
 * @param {string} [o.accent] top cap material
 * @param {string} [o.light] status LED token
 * @param {string} [o.id]
 * @param {string} [o.attrs]
 */
export function server(o = {}) {
  const x = o.x ?? 0, y = o.y ?? 0, z = o.z ?? 0;
  const w = o.w ?? 42, d = o.d ?? 34, h = o.h ?? 26;
  const material = o.material ?? "metal";
  const accent = o.accent ?? "teal";
  const light = o.light ?? "green-top";
  return {
    kind: "server",
    id: o.id,
    attrs: o.attrs,
    steps: o.steps,
    track: o.track,
    bob: o.bob,
    box: { x, y, z, w, d, h },
    shadow: z > 0 ? undefined : (ctx) => groundShadow(ctx, { x, y, w, d, r: 4 }),
    render(ctx) {
      let out = roundedBox(ctx, { x, y, z, w, d, h: 4, r: 4, material: "panel" });
      out += roundedBox(ctx, { x, y, z: z + 3, w, d, h: h - 7, r: 4, material });
      out += roundedBox(ctx, { x: x + 2, y: y + 2, z: z + h - 5, w: w - 4, d: d - 4, h: 5, r: 3, material: accent });

      // Front (left) face: two horizontal drive blades + LEDs.
      let front = `<rect x="4" y="3" width="${w - 8}" height="${h - 12}" rx="2" ${ctx.paint({ fill: "panel-left", stroke: "ink", sw: 0.9 })}/>`;
      for (let i = 0; i < 2; i++) {
        const by = 5 + i * ((h - 16) / 2);
        const bh = Math.max(4, (h - 18) / 2);
        front += `<rect x="6" y="${by}" width="${w - 12}" height="${bh}" rx="1.2" ${ctx.paint({ fill: `${material}-left`, stroke: "ink", sw: 0.75 })}/>`;
        front += `<path d="M9 ${by + bh / 2}h${w * 0.36}" ${ctx.paint({ stroke: "ink", sw: 0.85, opacity: 0.55 })}/>`;
        front += `<circle cx="${w - 9}" cy="${by + bh / 2}" r="1.45" ${ctx.paint({ fill: i === 0 ? light : "yellow-top", stroke: "ink", sw: 0.6 })}/>`;
      }
      out += onFace(ctx, "left", x, y + d, z + h - 4, front);

      // Right face: cooling louvers.
      let side = "";
      for (let i = 0; i < 4; i++) {
        side += `<path d="M${7 + i * 5.5} 6v${h - 16}" ${ctx.paint({ stroke: "ink", sw: 0.9, opacity: 0.42 })}/>`;
      }
      out += onFace(ctx, "right", x + w, y + d, z + h - 4, side);

      // Top face: subtle recessed vent strips.
      let top = "";
      for (let i = 0; i < 3; i++) {
        top += `<path d="M9 ${8 + i * 6}h${w - 22}" ${ctx.paint({ stroke: "ink", sw: 0.9, opacity: 0.4 })}/>`;
      }
      out += onFace(ctx, "top", x + 2, y + 2, z + h, top);
      return out;
    },
  };
}

/**
 * Isometric shipping container / application container pod.
 * @param {object} [o]
 * @param {number} [o.x] @param {number} [o.y] @param {number} [o.z]
 * @param {number} [o.w] @param {number} [o.d] @param {number} [o.h]
 * @param {string} [o.material] container body material
 * @param {string} [o.id]
 * @param {string} [o.attrs]
 */
export function container(o = {}) {
  const x = o.x ?? 0, y = o.y ?? 0, z = o.z ?? 0;
  const w = o.w ?? 48, d = o.d ?? 28, h = o.h ?? 26;
  const material = o.material ?? "blue";
  return {
    kind: "container",
    id: o.id,
    attrs: o.attrs,
    steps: o.steps,
    track: o.track,
    bob: o.bob,
    box: { x, y, z, w, d, h },
    shadow: z > 0 ? undefined : (ctx) => groundShadow(ctx, { x, y, w, d, r: 2 }),
    render(ctx) {
      let out = roundedBox(ctx, { x, y, z, w, d, h, r: 2, material });

      // Front (left) face: corrugated steel ribs.
      let front = `<rect x="3" y="3" width="${w - 6}" height="${h - 6}" rx="1" ${ctx.paint({ stroke: "ink", sw: 0.85, opacity: 0.35 })}/>`;
      const ribs = 7;
      for (let i = 1; i <= ribs; i++) {
        const rx = 3 + ((w - 6) * i) / (ribs + 1);
        front += `<path d="M${rx.toFixed(1)} 4.5v${h - 9}" ${ctx.paint({ stroke: "ink", sw: 1.15, opacity: 0.45 })}/>`;
      }
      out += onFace(ctx, "left", x, y + d, z + h, front);

      // Right face: double cargo doors with locking bars.
      const door =
        `<rect x="3" y="3" width="${d - 6}" height="${h - 6}" rx="1" ${ctx.paint({ stroke: "ink", sw: 0.9, opacity: 0.5 })}/>` +
        `<path d="M${d / 2} 3v${h - 6}" ${ctx.paint({ stroke: "ink", sw: 1.05, opacity: 0.7 })}/>` +
        `<path d="M${d / 2 - 3.5} 6v${h - 12}M${d / 2 + 3.5} 6v${h - 12}" ${ctx.paint({ stroke: "ink", sw: 1.1, opacity: 0.55 })}/>`;
      out += onFace(ctx, "right", x + w, y + d, z + h, door);

      // Top face: roof ribs + corner castings.
      let top = "";
      for (let i = 1; i <= 5; i++) {
        const tx = 4 + ((w - 8) * i) / 6;
        top += `<path d="M${tx.toFixed(1)} 4v${d - 8}" ${ctx.paint({ stroke: "ink", sw: 0.85, opacity: 0.32 })}/>`;
      }
      for (const [cx, cy] of [[3, 3], [w - 6, 3], [3, d - 6], [w - 6, d - 6]]) {
        top += `<rect x="${cx}" y="${cy}" width="3" height="3" rx="0.6" ${ctx.paint({ fill: "metal-top", stroke: "ink", sw: 0.7 })}/>`;
      }
      out += onFace(ctx, "top", x, y, z + h, top);
      return out;
    },
  };
}

/**
 * Vendor-neutral isometric cloud (Internet, external cloud, or third-party SaaS).
 * @param {object} [o]
 * @param {number} [o.x] @param {number} [o.y] @param {number} [o.z]
 * @param {string} [o.material] cloud body material
 * @param {string} [o.id]
 * @param {string} [o.attrs]
 */
export function cloud(o = {}) {
  const x = o.x ?? 0, y = o.y ?? 0, z = o.z ?? 0;
  const w = 52, d = 34, h = 34;
  const material = o.material ?? "paperwhite";
  return {
    kind: "cloud",
    id: o.id,
    attrs: o.attrs,
    steps: o.steps,
    track: o.track,
    bob: o.bob,
    box: { x, y, z, w, d, h },
    shadow: z > 0 ? undefined : (ctx) => groundShadow(ctx, { x: x + 4, y: y + 4, w: w - 8, d: d - 8, round: true, opacity: 0.14 }),
    render(ctx) {
      // Soft flat cloud pillow base + overlapping volumetric puffs sorted back-to-front.
      let out = roundedBox(ctx, { x: x + 8, y: y + 8, z: z + 4, w: 36, d: 18, h: 8, r: 8, material, edge: false });
      const puffs = [
        { cx: x + 18, cy: y + 14, cz: z + 15, r: 7.5, fill: `${material}-left` },
        { cx: x + 33, cy: y + 13, cz: z + 15, r: 7.5, fill: `${material}-right` },
        { cx: x + 15, cy: y + 20, cz: z + 13, r: 6.5, fill: `${material}-left` },
        { cx: x + 36, cy: y + 19, cz: z + 13, r: 6.5, fill: `${material}-right` },
        { cx: x + 26, cy: y + 17, cz: z + 20, r: 9.2, fill: `${material}-top` },
        { cx: x + 24, cy: y + 22, cz: z + 14, r: 6.8, fill: `${material}-top` },
      ];
      puffs.sort((a, b) => (a.cx + a.cy + a.cz) - (b.cx + b.cy + b.cz));
      for (const p of puffs) {
        out += sphere(ctx, { cx: p.cx, cy: p.cy, cz: p.cz, r: p.r, fill: p.fill, shine: p.r >= 8 });
      }
      return out;
    },
  };
}

/**
 * Vendor-neutral API Gateway / Load Balancer with split-routing arrows on top.
 * @param {object} [o]
 * @param {number} [o.x] @param {number} [o.y] @param {number} [o.z]
 * @param {string} [o.material] body material
 * @param {string} [o.accent] top cap material
 * @param {string} [o.id]
 * @param {string} [o.attrs]
 */
export function gateway(o = {}) {
  const x = o.x ?? 0, y = o.y ?? 0, z = o.z ?? 0;
  const w = 46, d = 46, h = 28;
  const material = o.material ?? "stone";
  const accent = o.accent ?? "teal";
  return {
    kind: "gateway",
    id: o.id,
    attrs: o.attrs,
    steps: o.steps,
    track: o.track,
    bob: o.bob,
    box: { x, y, z, w, d, h },
    shadow: z > 0 ? undefined : (ctx) => groundShadow(ctx, { x, y, w, d, r: 5 }),
    render(ctx) {
      let out = roundedBox(ctx, { x, y, z, w, d, h: 6, r: 5, material: "panel" });
      out += roundedBox(ctx, { x, y, z: z + 5, w, d, h: 18, r: 5, material });
      out += roundedBox(ctx, { x: x + 2, y: y + 2, z: z + 22, w: w - 4, d: d - 4, h: 6, r: 4, material: accent });

      // Top face: load-balancer split-routing arrows.
      const topMark =
        `<path d="M9 21h9l7-8h7M18 21l7 8h7" ${ctx.paint({ stroke: "ink", sw: 1.8 })}/>` +
        `<path d="M29.5 10.5 33 13l-3.5 2.5M29.5 26.5 33 29l-3.5 2.5" ${ctx.paint({ stroke: "ink", sw: 1.7 })}/>` +
        `<circle cx="9" cy="21" r="2.2" ${ctx.paint({ fill: "label", stroke: "ink", sw: 1.3 })}/>`;
      out += onFace(ctx, "top", x + 2, y + 2, z + 28, topMark);

      // Front (left) face: recessed port bar + status LEDs.
      const leds = ["teal-top", "green-top", "green-top", "yellow-top"];
      let front = `<rect x="6" y="10" width="${w - 12}" height="9" rx="2" ${ctx.paint({ fill: "panel-left", stroke: "ink", sw: 1 })}/>`;
      leds.forEach((led, i) => {
        front += `<circle cx="${12 + i * 7.2}" cy="14.5" r="1.8" ${ctx.paint({ fill: led, stroke: "ink", sw: 0.65 })}/>`;
      });
      out += onFace(ctx, "left", x, y + d, z + 23, front);

      // Right face: subtle cooling slots.
      let side = "";
      for (let i = 0; i < 4; i++) {
        side += `<path d="M${10 + i * 7} 9v9" ${ctx.paint({ stroke: "ink", sw: 1, opacity: 0.42 })}/>`;
      }
      out += onFace(ctx, "right", x + w, y + d, z + 23, side);
      return out;
    },
  };
}

/**
 * Network Firewall / WAF brick barrier.
 * @param {object} [o]
 * @param {number} [o.x] @param {number} [o.y] @param {number} [o.z]
 * @param {number} [o.w] @param {number} [o.h]
 * @param {string} [o.material] brick material
 * @param {string} [o.id]
 * @param {string} [o.attrs]
 */
export function firewall(o = {}) {
  const x = o.x ?? 0, y = o.y ?? 0, z = o.z ?? 0;
  const w = o.w ?? 48, d = 16, h = o.h ?? 34;
  const material = o.material ?? "red";
  return {
    kind: "firewall",
    id: o.id,
    attrs: o.attrs,
    steps: o.steps,
    track: o.track,
    bob: o.bob,
    box: { x, y, z, w, d, h },
    shadow: z > 0 ? undefined : (ctx) => groundShadow(ctx, { x, y, w, d, r: 2 }),
    render(ctx) {
      const bw = w - 2, bd = d - 2;
      let out = roundedBox(ctx, { x, y, z, w, d, h: 4, r: 2, material: "stone" });
      out += roundedBox(ctx, { x: x + 1, y: y + 1, z: z + 4, w: bw, d: bd, h: h - 7, r: 2, material });
      out += roundedBox(ctx, { x, y, z: z + h - 3, w, d, h: 3, r: 2, material: "stone" });

      // Front (left) face: staggered brickwork courses.
      const bodyH = h - 7;
      const rows = 4;
      const rowH = bodyH / rows;
      let bricks = "";
      for (let r = 1; r < rows; r++) {
        const ry = r * rowH;
        bricks += `<path d="M1 ${ry.toFixed(1)}h${bw - 2}" ${ctx.paint({ stroke: "ink", sw: 0.9, opacity: 0.55 })}/>`;
      }
      for (let r = 0; r < rows; r++) {
        const y0 = r * rowH, y1 = (r + 1) * rowH;
        const offset = r % 2 === 0 ? 0 : 6;
        for (let bx = 11 + offset; bx < bw - 5; bx += 12) {
          bricks += `<path d="M${bx} ${y0.toFixed(1)}V${y1.toFixed(1)}" ${ctx.paint({ stroke: "ink", sw: 0.9, opacity: 0.55 })}/>`;
        }
      }
      // Center security shield emblem on the brick wall.
      const cx = bw / 2, cy = bodyH / 2;
      bricks +=
        `<path d="M${cx} ${cy - 7}L${cx + 6.5} ${cy - 4.2}v5.2c0 3.6-2.7 6-6.5 7.4-3.8-1.4-6.5-3.8-6.5-7.4v-5.2Z" ${ctx.paint({ fill: "yellow-top", stroke: "ink", sw: 1.15 })}/>` +
        `<path d="M${cx - 2.4} ${cy + 0.4}L${cx - 0.4} ${cy + 2.5}L${cx + 3} ${cy - 1.8}" ${ctx.paint({ stroke: "ink", sw: 1.25 })}/>`;
      out += onFace(ctx, "left", x + 1, y + 1 + bd, z + h - 3, bricks);
      return out;
    },
  };
}

/**
 * DNS / Service Discovery signpost.
 * @param {object} [o]
 * @param {number} [o.x] @param {number} [o.y] @param {number} [o.z]
 * @param {string} [o.material] primary sign material
 * @param {string} [o.accent] secondary sign material
 * @param {string} [o.id]
 * @param {string} [o.attrs]
 */
export function dns(o = {}) {
  const x = o.x ?? 0, y = o.y ?? 0, z = o.z ?? 0;
  const w = 36, d = 36, h = 48;
  const material = o.material ?? "purple";
  const accent = o.accent ?? "teal";
  const cx = x + w / 2, cy = y + d / 2;
  return {
    kind: "dns",
    id: o.id,
    attrs: o.attrs,
    steps: o.steps,
    track: o.track,
    bob: o.bob,
    box: { x, y, z, w, d, h },
    shadow: z > 0 ? undefined : (ctx) => groundShadow(ctx, { x: cx - 12, y: cy - 12, w: 24, d: 24, round: true }),
    render(ctx) {
      let out = "";
      out += cylinder(ctx, { cx, cy, z, r: 12, h: 4, material: "stone" });
      out += cylinder(ctx, { cx, cy, z: z + 4, r: 3, h: 36, material: "metal" });

      // Lower directional blade along +y (left-front).
      out += roundedBox(ctx, { x: cx - 3, y: cy - 2, z: z + 18, w: 6, d: 18, h: 8, r: 1.5, material: accent });
      out += onFace(ctx, "right", cx + 3, cy + 16, z + 26,
        `<path d="M4 4h7M11 2.2 13.5 4 11 5.8" ${ctx.paint({ stroke: "ink", sw: 1.1 })}/>`);

      // Upper directional blade along +x (right-front).
      out += roundedBox(ctx, { x: cx - 2, y: cy - 3, z: z + 29, w: 18, d: 6, h: 8, r: 1.5, material });
      out += onFace(ctx, "left", cx - 2, cy + 3, z + 37,
        `<path d="M4 4h7M11 2.2 13.5 4 11 5.8" ${ctx.paint({ stroke: "ink", sw: 1.1 })}/>`);

      // Top finial ball.
      out += sphere(ctx, { cx, cy, cz: z + 42, r: 3.4, fill: "yellow-top" });
      return out;
    },
  };
}

/**
 * Global CDN / Edge Network globe on a circular pedestal.
 * @param {object} [o]
 * @param {number} [o.x] @param {number} [o.y] @param {number} [o.z]
 * @param {string} [o.material] globe material
 * @param {string} [o.base] pedestal material
 * @param {string} [o.id]
 * @param {string} [o.attrs]
 */
export function cdn(o = {}) {
  const x = o.x ?? 0, y = o.y ?? 0, z = o.z ?? 0;
  const w = 44, d = 44, h = 48;
  const material = o.material ?? "teal";
  const base = o.base ?? "stone";
  const cx = x + w / 2, cy = y + d / 2;
  const gr = 13.5;
  const gcz = z + 24;
  return {
    kind: "cdn",
    id: o.id,
    attrs: o.attrs,
    steps: o.steps,
    track: o.track,
    bob: o.bob,
    box: { x, y, z, w, d, h },
    shadow: z > 0 ? undefined : (ctx) => groundShadow(ctx, { x: x + 4, y: y + 4, w: w - 8, d: d - 8, round: true }),
    render(ctx) {
      let out = "";
      out += cylinder(ctx, { cx, cy, z, r: 16, h: 5, material: base });
      out += cylinder(ctx, { cx, cy, z: z + 5, r: 4, h: 6, material: "metal" });

      // Main globe sphere.
      out += sphere(ctx, { cx, cy, cz: gcz, r: gr, fill: `${material}-top` });

      // Latitude & meridian arcs drawn in screen space inside the sphere.
      const [sx, sy] = ctx.P(cx, cy, gcz);
      const R = sphereRadius(gr);
      out +=
        `<ellipse cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" rx="${(R * 0.96).toFixed(1)}" ry="${(R * 0.36).toFixed(1)}" ${ctx.paint({ stroke: "ink", sw: 1, opacity: 0.45 })}/>` +
        `<ellipse cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" rx="${(R * 0.44).toFixed(1)}" ry="${(R * 0.96).toFixed(1)}" ${ctx.paint({ stroke: "ink", sw: 1, opacity: 0.45 })}/>`;

      // Three glowing edge-PoP nodes connected on the globe face.
      const n1 = [sx - R * 0.46, sy - R * 0.22];
      const n2 = [sx + R * 0.42, sy - R * 0.14];
      const n3 = [sx + R * 0.05, sy + R * 0.36];
      out += `<path d="${openPath([n1, n2, n3, n1])}" ${ctx.paint({ stroke: "ink", sw: 1.05, dash: "2.5 2.5", opacity: 0.7 })}/>`;
      for (const [nx, ny] of [n1, n2, n3]) {
        out += `<circle cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="2.4" ${ctx.paint({ fill: "yellow-top", stroke: "ink", sw: 0.9 })}/>`;
      }
      return out;
    },
  };
}
